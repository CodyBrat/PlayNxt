import api from './api';

const couponService = {
  getCoupons: async () => {
    const response = await api.get('/coupons');
    return response.data.data.coupons;
  },

  applyCoupon: async (code) => {
    const response = await api.post('/coupons/apply', { code });
    return response.data.data;
  },

  removeCoupon: async () => {
    const response = await api.post('/coupons/remove');
    return response.data;
  },
};

export default couponService;
