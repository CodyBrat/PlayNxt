const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders, revenueData, recentOrders] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { 'payment.status': 'completed' } },
        { $group: { _id: null, totalRevenue: { $sum: '$pricing.total' }, avgOrderValue: { $avg: '$pricing.total' } } },
      ]),
      Order.find().sort('-createdAt').limit(5).populate('user', 'firstName lastName email').lean(),
    ]);

    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const monthlySales = await Order.aggregate([
      { $match: { 'payment.status': 'completed' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$pricing.total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' }, revenue: { $sum: '$items.subtotal' } } },
      { $sort: { totalSold: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $project: { name: '$product.name', totalSold: 1, revenue: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalProducts,
          totalOrders,
          totalRevenue: revenueData[0]?.totalRevenue || 0,
          avgOrderValue: Math.round(revenueData[0]?.avgOrderValue || 0),
        },
        ordersByStatus: ordersByStatus.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
        monthlySales,
        topProducts,
        recentOrders,
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Error fetching dashboard data.' });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.orderNumber = new RegExp(search, 'i');

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter).sort('-createdAt').skip(skip).limit(parseInt(limit))
        .populate('user', 'firstName lastName email').lean(),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: { orders, pagination: { currentPage: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), total } },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching orders.' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find().sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
      User.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: { users, pagination: { currentPage: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), total } },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching users.' });
  }
};

module.exports = { getDashboardStats, getAllOrders, getAllUsers };
