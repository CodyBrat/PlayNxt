const Razorpay = require('razorpay');
const crypto = require('crypto');
const config = require('../config/env');

// Initialize Razorpay
let razorpay = null;
try {
  if (config.razorpay.keyId && config.razorpay.keySecret) {
    razorpay = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
} catch (error) {
  console.warn('Razorpay initialization skipped (credentials not configured)');
}

const paymentService = {
  /**
   * Create a Razorpay order
   */
  createRazorpayOrder: async (amount, currency = 'INR', receipt = null) => {
    if (!razorpay) {
      throw new Error('Payment gateway not configured');
    }

    const options = {
      amount: Math.round(amount * 100), // Amount in paise
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      payment_capture: 1,
    };

    try {
      const order = await razorpay.orders.create(options);
      return {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        status: order.status,
        keyId: config.razorpay.keyId,
      };
    } catch (error) {
      console.error('Razorpay order creation failed:', error);
      throw new Error('Failed to create payment order');
    }
  },

  /**
   * Verify Razorpay payment signature
   */
  verifyPayment: (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
    if (!config.razorpay.keySecret) {
      throw new Error('Payment verification not configured');
    }

    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(body)
      .digest('hex');

    return expectedSignature === razorpaySignature;
  },

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature: (body, signature) => {
    if (!config.razorpay.webhookSecret) {
      throw new Error('Webhook secret not configured');
    }

    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.webhookSecret)
      .update(JSON.stringify(body))
      .digest('hex');

    return expectedSignature === signature;
  },

  /**
   * Fetch payment details
   */
  getPaymentDetails: async (paymentId) => {
    if (!razorpay) {
      throw new Error('Payment gateway not configured');
    }

    try {
      return await razorpay.payments.fetch(paymentId);
    } catch (error) {
      console.error('Failed to fetch payment:', error);
      throw new Error('Failed to fetch payment details');
    }
  },

  /**
   * Initiate refund
   */
  initiateRefund: async (paymentId, amount = null) => {
    if (!razorpay) {
      throw new Error('Payment gateway not configured');
    }

    try {
      const options = {};
      if (amount) {
        options.amount = Math.round(amount * 100);
      }

      return await razorpay.payments.refund(paymentId, options);
    } catch (error) {
      console.error('Refund failed:', error);
      throw new Error('Failed to process refund');
    }
  },
};

module.exports = paymentService;
