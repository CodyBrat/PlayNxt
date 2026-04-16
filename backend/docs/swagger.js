const swaggerSpec = {
  openapi: '3.0.3',
  info: { title: 'PlayNxt E-Commerce API', version: '1.0.0',
    description: 'Full-featured e-commerce API with auth, products, cart, orders, payments, wishlist, reviews, coupons, and admin.' },
  servers: [
    { url: 'http://localhost:5000/api', description: 'Development' },
    { url: 'https://api.playnxt.com/api', description: 'Production' },
  ],
  tags: [
    { name: 'Auth' }, { name: 'Products' }, { name: 'Categories' }, { name: 'Search' },
    { name: 'Cart' }, { name: 'Orders' }, { name: 'Payments' }, { name: 'Wishlist' },
    { name: 'Reviews' }, { name: 'Coupons' }, { name: 'Admin' }, { name: 'Monitoring' },
  ],
  paths: {
    '/auth/register': { post: { tags: ['Auth'], summary: 'Register user', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['firstName','lastName','email','password'], properties: { firstName: {type:'string'}, lastName: {type:'string'}, email: {type:'string',format:'email'}, password: {type:'string',minLength:8}, phone: {type:'string'} }}}}}, responses: { 201: { description: 'Registered' }, 400: { description: 'Validation error' }}}},
    '/auth/login': { post: { tags: ['Auth'], summary: 'Login', responses: { 200: { description: 'Login success' }, 401: { description: 'Invalid credentials' }}}},
    '/products': { get: { tags: ['Products'], summary: 'List products', parameters: [{ name: 'page', in: 'query', schema: {type:'integer'} }, { name: 'limit', in: 'query', schema: {type:'integer'} }, { name: 'category', in: 'query', schema: {type:'string'} }, { name: 'sort', in: 'query', schema: {type:'string'} }], responses: { 200: { description: 'Product list' }}}},
    '/cart': { get: { tags: ['Cart'], summary: 'Get cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cart data' }}}},
    '/cart/items': { post: { tags: ['Cart'], summary: 'Add item', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Item added' }}}},
    '/orders': { post: { tags: ['Orders'], summary: 'Create order', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Order created' }}}, get: { tags: ['Orders'], summary: 'List orders', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Order list' }}}},
    '/health': { get: { tags: ['Monitoring'], summary: 'Health check', responses: { 200: { description: 'Healthy' }}}},
  },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
};
module.exports = swaggerSpec;
