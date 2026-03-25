const mongoose = require('mongoose');

const validUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@playnxt.com',
  password: 'TestPass123',
  phone: '9876543210',
};

const adminUser = {
  firstName: 'Admin',
  lastName: 'User',
  email: 'admin@playnxt.com',
  password: 'AdminPass123',
  phone: '9876543211',
  role: 'admin',
};

const validCategory = {
  name: 'Electronics',
  description: 'Electronic devices and gadgets',
  isActive: true,
};

const validProduct = (categoryId) => ({
  name: 'Test Wireless Headphones',
  description: 'High quality wireless headphones with noise cancellation and 30-hour battery life.',
  price: 2999,
  comparePrice: 4999,
  category: categoryId,
  brand: 'TestBrand',
  stock: 50,
  sku: `SKU-${Date.now()}`,
  tags: ['electronics', 'audio', 'wireless'],
  specifications: [
    { key: 'Battery Life', value: '30 hours' },
    { key: 'Connectivity', value: 'Bluetooth 5.3' },
  ],
  images: [
    { url: 'https://example.com/headphones.jpg', alt: 'Headphones', isPrimary: true },
  ],
});

const validAddress = {
  label: 'home',
  fullName: 'Test User',
  phone: '9876543210',
  addressLine1: '123, Test Street',
  addressLine2: 'Test Landmark',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400001',
  country: 'India',
};

const validCoupon = {
  code: 'TEST20',
  description: '20% off on all orders',
  type: 'percentage',
  value: 20,
  maxDiscount: 500,
  minOrderAmount: 500,
  maxUses: 100,
  maxUsesPerUser: 1,
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  isActive: true,
};

module.exports = {
  validUser,
  adminUser,
  validCategory,
  validProduct,
  validAddress,
  validCoupon,
};
