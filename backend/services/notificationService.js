const config = require('../config/env');

const notificationService = {
  // Send order confirmation
  sendOrderConfirmation: async (user, order) => {
    console.log(`📧 Order confirmation sent to ${user.email}: ${order.orderNumber}`);
    // In production: integrate with email service (SendGrid, SES) and push notifications
  },

  // Send order status update
  sendOrderStatusUpdate: async (user, order, newStatus) => {
    const statusMessages = {
      confirmed: 'Your order has been confirmed!',
      processing: 'Your order is being processed.',
      shipped: 'Your order has been shipped!',
      out_for_delivery: 'Your order is out for delivery!',
      delivered: 'Your order has been delivered!',
      cancelled: 'Your order has been cancelled.',
    };

    const message = statusMessages[newStatus] || `Order status: ${newStatus}`;
    console.log(`🔔 Notification to ${user.email}: ${message} (${order.orderNumber})`);
  },

  // Send payment confirmation
  sendPaymentConfirmation: async (user, order) => {
    console.log(`💳 Payment confirmed for ${user.email}: ${order.orderNumber}`);
  },

  // Send welcome email
  sendWelcomeEmail: async (user) => {
    console.log(`👋 Welcome email sent to ${user.email}`);
  },
};

module.exports = notificationService;
