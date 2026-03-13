import api from './api';

const searchService = {
  search: async (query, params = {}) => {
    const response = await api.get('/search', { params: { q: query, ...params } });
    return response.data.data;
  },

  getSuggestions: async (query) => {
    const response = await api.get('/search/suggestions', { params: { q: query } });
    return response.data.data.suggestions;
  },
};

export default searchService;
