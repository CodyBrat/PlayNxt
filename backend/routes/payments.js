const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const paymentService = require('../services/paymentService');
const Order = require('../models/Order');

/**
 * Create payment order
 */
router.post('/create-order', authenticate, async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findOne({ _id: orderId, user: req.userId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (order.payment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment already completed.',
      });
    }

    const paymentOrder = await paymentService.createRazorpayOrder(
      order.pricing.total,
      'INR',
      order.orderNumber
    );

    // Save Razorpay order ID
    order.payment.razorpayOrderId = paymentOrder.orderId;
    await order.save();

    res.status(200).json({
      success: true,
      data: {
        paymentOrder,
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          total: order.pricing.total,
        },
      },
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating payment order.',
    });
  }
});

/**
 * Verify payment
 */
router.post('/verify', authenticate, async (req, res) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

    // Verify signature
    const isValid = paymentService.verifyPayment(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed.',
      });
    }

    // Update order payment status
    const order = await Order.findOne({ _id: orderId, user: req.userId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    order.payment.razorpayPaymentId = razorpayPaymentId;
    order.payment.razorpaySignature = razorpaySignature;
    order.payment.status = 'completed';
    order.payment.paidAt = new Date();
    order.status = 'confirmed';

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully.',
      data: { order },
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment.',
    });
  }
});

/**
 * Webhook handler
 */
router.post('/webhook', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];

    if (signature) {
      const isValid = paymentService.verifyWebhookSignature(req.body, signature);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid webhook signature' });
      }
    }

    const { event, payload } = req.body;

    switch (event) {
      case 'payment.captured': {
        const payment = payload.payment.entity;
        const order = await Order.findOne({
          'payment.razorpayOrderId': payment.order_id,
        });
        if (order && order.payment.status !== 'completed') {
          order.payment.status = 'completed';
          order.payment.razorpayPaymentId = payment.id;
          order.payment.paidAt = new Date();
          order.status = 'confirmed';
          await order.save();
        }
        break;
      }
      case 'payment.failed': {
        const payment = payload.payment.entity;
        const order = await Order.findOne({
          'payment.razorpayOrderId': payment.order_id,
        });
        if (order) {
          order.payment.status = 'failed';
          await order.save();
        }
        break;
      }
      default:
        console.log('Unhandled webhook event:', event);
    }

    res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ message: 'Webhook processing error' });
  }
});

module.exports = router;
