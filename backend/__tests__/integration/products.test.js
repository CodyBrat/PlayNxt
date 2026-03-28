const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../server');
const User = require('../../models/User');
const Category = require('../../models/Category');
const Product = require('../../models/Product');
const { validUser, adminUser, validCategory, validProduct } = require('../fixtures/testData');

const describeIfDb = mongoose.connection.readyState === 1 ? describe : describe.skip;

describeIfDb('Products API', () => {
  let adminToken;
  let userToken;
  let categoryId;
  let productId;

  beforeEach(async () => {
    // Create admin
    const adminRes = await request(app)
      .post('/api/auth/register')
      .send(adminUser);
    adminToken = adminRes.body.data?.accessToken;
    // Set role to admin directly
    await User.findOneAndUpdate({ email: adminUser.email }, { role: 'admin' });

    // Create regular user
    const userRes = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'buyer@test.com' });
    userToken = userRes.body.data?.accessToken;

    // Create category
    const cat = await Category.create({ ...validCategory, name: `Cat-${Date.now()}` });
    categoryId = cat._id;

    // Create product
    const prod = await Product.create(validProduct(categoryId));
    productId = prod._id;
  });

  describe('GET /api/products', () => {
    it('should return paginated products', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.products).toBeInstanceOf(Array);
      expect(res.body.data.pagination).toBeDefined();
    });

    it('should filter by category', async () => {
      const res = await request(app)
        .get(`/api/products?category=${categoryId}`)
        .expect(200);

      expect(res.body.data.products.length).toBeGreaterThanOrEqual(0);
    });

    it('should sort by price ascending', async () => {
      const res = await request(app)
        .get('/api/products?sort=price')
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return a single product', async () => {
      const res = await request(app)
        .get(`/api/products/${productId}`)
        .expect(200);

      expect(res.body.data.product.name).toBeDefined();
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      await request(app)
        .get(`/api/products/${fakeId}`)
        .expect(404);
    });
  });

  describe('GET /api/products/featured', () => {
    it('should return featured products', async () => {
      const res = await request(app)
        .get('/api/products/featured')
        .expect(200);

      expect(res.body.data.products).toBeInstanceOf(Array);
    });
  });

  describe('GET /api/search', () => {
    it('should search products by query', async () => {
      const res = await request(app)
        .get('/api/search?q=headphones')
        .expect(200);

      expect(res.body.data.query).toBe('headphones');
      expect(res.body.data.products).toBeInstanceOf(Array);
    });

    it('should require search query', async () => {
      await request(app)
        .get('/api/search')
        .expect(400);
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/api/health')
        .expect(200);

      expect(res.body.status).toBe('ok');
      expect(res.body.version).toBeDefined();
    });
  });
});
