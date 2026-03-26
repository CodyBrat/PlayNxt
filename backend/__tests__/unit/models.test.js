const mongoose = require('mongoose');
const User = require('../../models/User');
const Product = require('../../models/Product');
const Category = require('../../models/Category');
const Order = require('../../models/Order');
const Cart = require('../../models/Cart');
const { validUser, validCategory, validProduct } = require('../fixtures/testData');

describe('User Model', () => {
  it('should create a user successfully', async () => {
    const user = await User.create(validUser);
    expect(user._id).toBeDefined();
    expect(user.firstName).toBe(validUser.firstName);
    expect(user.email).toBe(validUser.email.toLowerCase());
    expect(user.role).toBe('customer');
  });

  it('should hash the password before saving', async () => {
    const user = await User.create(validUser);
    const userWithPass = await User.findById(user._id).select('+password');
    expect(userWithPass.password).not.toBe(validUser.password);
    expect(userWithPass.password.startsWith('$2a$') || userWithPass.password.startsWith('$2b$')).toBe(true);
  });

  it('should compare passwords correctly', async () => {
    const user = await User.create(validUser);
    const userWithPass = await User.findById(user._id).select('+password');
    const isMatch = await userWithPass.comparePassword(validUser.password);
    expect(isMatch).toBe(true);
    const isWrong = await userWithPass.comparePassword('wrongpassword');
    expect(isWrong).toBe(false);
  });

  it('should reject invalid email', async () => {
    await expect(User.create({ ...validUser, email: 'invalid-email' })).rejects.toThrow();
  });

  it('should reject duplicate email', async () => {
    await User.create(validUser);
    await expect(User.create(validUser)).rejects.toThrow();
  });

  it('should have virtual fullName', async () => {
    const user = await User.create(validUser);
    expect(user.fullName).toBe(`${validUser.firstName} ${validUser.lastName}`);
  });

  it('should reject password shorter than 8 chars', async () => {
    await expect(User.create({ ...validUser, email: 'short@test.com', password: 'short' })).rejects.toThrow();
  });
});

describe('Category Model', () => {
  it('should create a category with auto-generated slug', async () => {
    const category = await Category.create(validCategory);
    expect(category.slug).toBe('electronics');
    expect(category.isActive).toBe(true);
  });

  it('should reject duplicate category names', async () => {
    await Category.create(validCategory);
    await expect(Category.create(validCategory)).rejects.toThrow();
  });
});

describe('Product Model', () => {
  let categoryId;

  beforeEach(async () => {
    const cat = await Category.create({ ...validCategory, name: `Cat-${Date.now()}` });
    categoryId = cat._id;
  });

  it('should create a product successfully', async () => {
    const productData = validProduct(categoryId);
    const product = await Product.create(productData);
    expect(product._id).toBeDefined();
    expect(product.name).toBe(productData.name);
    expect(product.slug).toBeDefined();
  });

  it('should calculate discount percentage', async () => {
    const product = await Product.create(validProduct(categoryId));
    expect(product.discountPercentage).toBeGreaterThan(0);
  });

  it('should have inStock virtual', async () => {
    const product = await Product.create(validProduct(categoryId));
    expect(product.inStock).toBe(true);
  });

  it('should reject negative price', async () => {
    const data = { ...validProduct(categoryId), price: -100 };
    await expect(Product.create(data)).rejects.toThrow();
  });
});

describe('Cart Model', () => {
  it('should calculate totals correctly', async () => {
    const userId = new mongoose.Types.ObjectId();
    const productId = new mongoose.Types.ObjectId();
    const cart = await Cart.create({
      user: userId,
      items: [{ product: productId, quantity: 2, price: 500 }],
    });
    expect(cart.totalItems).toBe(2);
    expect(cart.subtotal).toBe(1000);
  });

  it('should find item by product id', async () => {
    const userId = new mongoose.Types.ObjectId();
    const productId = new mongoose.Types.ObjectId();
    const cart = await Cart.create({
      user: userId,
      items: [{ product: productId, quantity: 1, price: 500 }],
    });
    const found = cart.findItem(productId);
    expect(found).toBeDefined();
    expect(found.quantity).toBe(1);
  });
});
