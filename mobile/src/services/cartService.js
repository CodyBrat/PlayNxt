import api from './api';

const cartService = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data.data.cart;
  },

  addItem: async (productId, quantity = 1) => {
    const response = await api.post('/cart/items', { productId, quantity });
    return response.data.data.cart;
  },

  updateItem: async (itemId, quantity) => {
    const response = await api.put(`/cart/items/${itemId}`, { quantity });
    return response.data.data.cart;
  },

  removeItem: async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data.data.cart;
  },

  clearCart: async () => {
    const response = await api.delete('/cart');
    return response.data.data.cart;
  },

  getSummary: async () => {
    const response = await api.get('/cart/summary');
    return response.data.data.summary;
  },
};

export default cartService;
