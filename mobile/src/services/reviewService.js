import api from './api';

const reviewService = {
  getReviews: async (productId, params = {}) => {
    const response = await api.get(`/reviews/product/${productId}`, { params });
    return response.data.data;
  },
  createReview: async (productId, reviewData) => {
    const response = await api.post(`/reviews/product/${productId}`, reviewData);
    return response.data.data.review;
  },
  deleteReview: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },
};
export default reviewService;
