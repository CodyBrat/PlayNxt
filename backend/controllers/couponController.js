const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');

const applyCoupon = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required.' });

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code.' });

    const cart = await Cart.findOne({ user: req.userId });
    if (!cart || cart.items.length === 0) return res.status(400).json({ success: false, message: 'Cart is empty.' });

    const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const validation = coupon.isValid(req.userId, subtotal);
    if (!validation.valid) return res.status(400).json({ success: false, message: validation.message });

    const discount = coupon.calculateDiscount(subtotal);
    cart.couponCode = coupon.code;
    cart.couponDiscount = discount;
    await cart.save();

    res.status(200).json({
      success: true, message: 'Coupon applied!',
      data: { couponCode: coupon.code, discount, description: coupon.description },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error applying coupon.' });
  }
};

const removeCoupon = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId });
    if (cart) { cart.couponCode = null; cart.couponDiscount = 0; await cart.save(); }
    res.status(200).json({ success: true, message: 'Coupon removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error removing coupon.' });
  }
};

const createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, data: { coupon } });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Coupon code exists.' });
    res.status(500).json({ success: false, message: 'Error creating coupon.' });
  }
};

const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({ isActive: true, endDate: { $gt: new Date() } }).sort('-createdAt').lean();
    res.status(200).json({ success: true, data: { coupons } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching coupons.' });
  }
};

module.exports = { applyCoupon, removeCoupon, createCoupon, getCoupons };
