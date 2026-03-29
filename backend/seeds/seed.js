const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const CATEGORIES = [
  { name: 'Electronics', description: 'Smartphones, laptops, and gadgets', sortOrder: 1 },
  { name: 'Fashion', description: 'Clothing, shoes, and accessories', sortOrder: 2 },
  { name: 'Home & Kitchen', description: 'Furniture, appliances, and decor', sortOrder: 3 },
  { name: 'Beauty & Personal Care', description: 'Skincare, makeup, and grooming', sortOrder: 4 },
  { name: 'Sports & Fitness', description: 'Equipment, activewear, and supplements', sortOrder: 5 },
  { name: 'Books', description: 'Fiction, non-fiction, and academic', sortOrder: 6 },
  { name: 'Toys & Games', description: 'Board games, puzzles, and toys', sortOrder: 7 },
  { name: 'Groceries', description: 'Daily essentials and gourmet food', sortOrder: 8 },
];

const generateProducts = (categories) => {
  const products = [
    { name: 'Wireless Noise-Cancelling Headphones', description: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and comfortable over-ear design. Features Bluetooth 5.3 for seamless connectivity.', price: 2999, comparePrice: 4999, category: categories[0], brand: 'SoundMax', stock: 45, isFeatured: true, tags: ['audio', 'wireless', 'noise-cancelling'], specifications: [{ key: 'Battery', value: '30 hours' }, { key: 'Driver', value: '40mm' }] },
    { name: 'Smart Watch Pro Max', description: 'Advanced smartwatch with AMOLED display, heart rate monitor, SpO2 sensor, GPS tracking, and 7-day battery life. Water resistant up to 50m.', price: 8999, comparePrice: 12999, category: categories[0], brand: 'TechGear', stock: 30, isFeatured: true, tags: ['wearable', 'fitness', 'smartwatch'], specifications: [{ key: 'Display', value: '1.4" AMOLED' }, { key: 'Battery', value: '7 days' }] },
    { name: 'USB-C Fast Charging Cable', description: 'Braided nylon USB-C cable with 100W power delivery support. 2-meter length, durable aluminum connectors.', price: 499, comparePrice: 799, category: categories[0], brand: 'ChargePro', stock: 200, tags: ['cable', 'charging', 'usb-c'] },
    { name: 'Portable Bluetooth Speaker', description: 'Waterproof portable speaker with 360° sound, 12-hour battery, and built-in microphone for calls.', price: 1999, comparePrice: 3499, category: categories[0], brand: 'BassBoost', stock: 60, isFeatured: true, tags: ['speaker', 'bluetooth', 'portable'] },
    { name: 'Premium Cotton T-Shirt', description: 'Soft 100% organic cotton crew neck t-shirt. Available in multiple colors. Pre-shrunk and fade-resistant.', price: 599, comparePrice: 999, category: categories[1], brand: 'UrbanWear', stock: 150, tags: ['cotton', 'casual', 'men'] },
    { name: 'Classic Denim Jeans', description: 'Slim-fit denim jeans with stretch comfort. Made from premium Japanese selvedge denim. Classic 5-pocket design.', price: 1799, comparePrice: 2999, category: categories[1], brand: 'DenimCo', stock: 80, isFeatured: true, tags: ['jeans', 'denim', 'slim-fit'] },
    { name: 'Running Shoes Ultra', description: 'Lightweight running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole.', price: 3499, comparePrice: 5999, category: categories[1], brand: 'SprintMax', stock: 40, isFeatured: true, tags: ['shoes', 'running', 'athletic'] },
    { name: 'Non-Stick Cookware Set (5 Piece)', description: 'Premium non-stick cookware set including 2 frying pans, 2 saucepans, and 1 kadhai. Induction compatible.', price: 2499, comparePrice: 4499, category: categories[2], brand: 'KitchenPro', stock: 35, tags: ['cookware', 'non-stick', 'kitchen'] },
    { name: 'Memory Foam Pillow (Pack of 2)', description: 'Ergonomic memory foam pillows with bamboo fiber covers. Hypoallergenic and temperature-regulating.', price: 1299, comparePrice: 2199, category: categories[2], brand: 'SleepWell', stock: 100, tags: ['pillow', 'memory-foam', 'bedroom'] },
    { name: 'Vitamin C Serum (30ml)', description: 'Advanced 20% Vitamin C face serum with hyaluronic acid and Vitamin E. Brightens skin and reduces dark spots.', price: 699, comparePrice: 1299, category: categories[3], brand: 'GlowUp', stock: 120, isFeatured: true, tags: ['serum', 'vitamin-c', 'skincare'] },
    { name: 'Yoga Mat Premium (6mm)', description: 'High-density TPE yoga mat with alignment lines. Non-slip surface, eco-friendly material. Includes carrying strap.', price: 899, comparePrice: 1499, category: categories[4], brand: 'FitZone', stock: 90, tags: ['yoga', 'mat', 'fitness'] },
    { name: 'Resistance Bands Set', description: 'Set of 5 resistance bands with different tension levels. Comes with door anchor, handles, and ankle straps.', price: 599, comparePrice: 999, category: categories[4], brand: 'FlexFit', stock: 70, tags: ['bands', 'resistance', 'workout'] },
    { name: 'The Psychology of Money', description: 'Timeless lessons on wealth, greed, and happiness by Morgan Housel. A must-read for personal finance.', price: 299, comparePrice: 399, category: categories[5], brand: 'Penguin', stock: 200, tags: ['finance', 'self-help', 'bestseller'] },
    { name: 'Strategic Board Game Collection', description: 'Classic strategy board game for 2-6 players. Hours of family fun with multiple game modes.', price: 1499, comparePrice: 2499, category: categories[6], brand: 'GameNight', stock: 40, tags: ['board-game', 'strategy', 'family'] },
    { name: 'Organic Green Tea (100 Bags)', description: 'Premium organic green tea from Darjeeling. Rich in antioxidants with a smooth, refreshing taste.', price: 349, comparePrice: 599, category: categories[7], brand: 'TeaLeaf', stock: 180, tags: ['tea', 'organic', 'green-tea'] },
    { name: 'Wireless Earbuds Pro', description: 'True wireless earbuds with ANC, transparency mode, and 24-hour total battery. IPX5 water resistance.', price: 4999, comparePrice: 7999, category: categories[0], brand: 'SoundMax', stock: 55, isFeatured: true, tags: ['earbuds', 'wireless', 'anc'] },
  ];
  return products.map((p) => ({ ...p, sku: `SKU-${Math.random().toString(36).substr(2, 8).toUpperCase()}`, images: [{ url: `https://picsum.photos/seed/${p.name.replace(/\s/g, '')}/400/400`, alt: p.name, isPrimary: true }] }));
};

const COUPONS = [
  { code: 'WELCOME10', description: '10% off for new users', type: 'percentage', value: 10, maxDiscount: 200, minOrderAmount: 500, maxUses: 1000, endDate: new Date('2027-12-31') },
  { code: 'FLAT200', description: '₹200 off on orders above ₹1500', type: 'fixed', value: 200, minOrderAmount: 1500, maxUses: 500, endDate: new Date('2027-06-30') },
  { code: 'SUMMER25', description: '25% off — Summer Sale', type: 'percentage', value: 25, maxDiscount: 1000, minOrderAmount: 1000, maxUses: 200, endDate: new Date('2027-08-31') },
];

const seed = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/playnxt';
    await mongoose.connect(uri);
    console.log('🔗 Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({}), Coupon.deleteMany({})]);
    console.log('🧹 Cleared existing data');

    // Create admin
    const admin = await User.create({ firstName: 'Admin', lastName: 'PlayNxt', email: 'admin@playnxt.com', password: 'Admin@123', phone: '9999999999', role: 'admin' });
    console.log(`👤 Admin created: ${admin.email}`);

    // Create demo user
    const user = await User.create({ firstName: 'Demo', lastName: 'User', email: 'demo@playnxt.com', password: 'Demo@1234', phone: '9876543210', addresses: [{ label: 'home', fullName: 'Demo User', phone: '9876543210', addressLine1: '42, MG Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001', isDefault: true }] });
    console.log(`👤 Demo user created: ${user.email}`);

    // Create categories
    const categories = await Category.insertMany(CATEGORIES);
    console.log(`📂 ${categories.length} categories created`);

    // Create products
    const productData = generateProducts(categories.map((c) => c._id));
    const products = await Product.insertMany(productData);
    console.log(`📦 ${products.length} products created`);

    // Create coupons
    const coupons = await Coupon.insertMany(COUPONS);
    console.log(`🎟️ ${coupons.length} coupons created`);

    console.log('\n✅ Seeding complete!\n');
    console.log('Demo credentials:');
    console.log('  Admin: admin@playnxt.com / Admin@123');
    console.log('  User:  demo@playnxt.com / Demo@1234\n');

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
