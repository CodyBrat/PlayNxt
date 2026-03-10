import api from './api';

const orderService = {
  getOrders: async (params = {}) => {
    const response = await api.get('/orders', { params });
    return response.data.data;
  },

  getOrder: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data.data.order;
  },

  createOrder: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data.data.order;
  },

  cancelOrder: async (orderId, reason) => {
    const response = await api.post(`/orders/${orderId}/cancel`, { reason });
    return response.data.data.order;
  },

  createPaymentOrder: async (orderId) => {
    const response = await api.post('/payments/create-order', { orderId });
    return response.data.data;
  },

  verifyPayment: async (data) => {
    const response = await api.post('/payments/verify', data);
    return response.data.data;
  },
};

export default orderService;
