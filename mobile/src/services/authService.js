import api, { setTokens, clearTokens } from './api';
import { saveUserData, clearUserData } from '../utils/storage';

const authService = {
  /**
   * Register a new user
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    const { user, accessToken, refreshToken } = response.data.data;

    await setTokens(accessToken, refreshToken);
    await saveUserData(user);

    return { user, accessToken };
  },

  /**
   * Login user
   */
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { user, accessToken, refreshToken } = response.data.data;

    await setTokens(accessToken, refreshToken);
    await saveUserData(user);

    return { user, accessToken };
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Continue with local logout even if API fails
      console.warn('Logout API error:', error);
    }

    await clearTokens();
    await clearUserData();
  },

  /**
   * Get current user profile
   */
  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data.data.user;
  },

  /**
   * Update user profile
   */
  updateProfile: async (updates) => {
    const response = await api.put('/auth/me', updates);
    const user = response.data.data.user;
    await saveUserData(user);
    return user;
  },

  /**
   * Add address
   */
  addAddress: async (address) => {
    const response = await api.post('/auth/me/addresses', address);
    return response.data.data;
  },

  /**
   * Update address
   */
  updateAddress: async (addressId, address) => {
    const response = await api.put(`/auth/me/addresses/${addressId}`, address);
    return response.data.data;
  },

  /**
   * Delete address
   */
  deleteAddress: async (addressId) => {
    const response = await api.delete(`/auth/me/addresses/${addressId}`);
    return response.data;
  },
};

export default authService;
