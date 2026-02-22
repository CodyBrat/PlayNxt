import api from './api';

const productService = {
  /**
   * Get products with pagination and filters
   */
  getProducts: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data.data;
  },

  /**
   * Get single product by ID or slug
   */
  getProduct: async (idOrSlug) => {
    const response = await api.get(`/products/${idOrSlug}`);
    return response.data.data.product;
  },

  /**
   * Get featured products
   */
  getFeaturedProducts: async (limit = 8) => {
    const response = await api.get('/products/featured', { params: { limit } });
    return response.data.data.products;
  },

  /**
   * Get products by category
   */
  getProductsByCategory: async (categoryId, params = {}) => {
    const response = await api.get('/products', {
      params: { ...params, category: categoryId },
    });
    return response.data.data;
  },

  /**
   * Get all categories
   */
  getCategories: async (parent = 'root') => {
    const response = await api.get('/categories', { params: { parent } });
    return response.data.data.categories;
  },

  /**
   * Get single category
   */
  getCategory: async (idOrSlug) => {
    const response = await api.get(`/categories/${idOrSlug}`);
    return response.data.data.category;
  },
};

export default productService;
