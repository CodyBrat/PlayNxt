const Review = require('../models/Review');
const Order = require('../models/Order');

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [reviews, total] = await Promise.all([
      Review.find({ product: productId, isApproved: true })
        .populate('user', 'firstName lastName avatar')
        .sort(sort).skip(skip).limit(parseInt(limit)).lean(),
      Review.countDocuments({ product: productId, isApproved: true }),
    ]);

    // Rating distribution
    const distribution = await Review.aggregate([
      { $match: { product: require('mongoose').Types.ObjectId(productId), isApproved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        reviews, total,
        distribution: distribution.reduce((acc, d) => { acc[d._id] = d.count; return acc; }, {}),
        pagination: { currentPage: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching reviews.' });
  }
};

const createReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, title, comment } = req.body;

    // Check for existing review
    const existing = await Review.findOne({ user: req.userId, product: productId });
    if (existing) return res.status(400).json({ success: false, message: 'You already reviewed this product.' });

    // Check if user purchased the product
    const purchased = await Order.findOne({
      user: req.userId, 'items.product': productId, status: 'delivered',
    });

    const review = await Review.create({
      user: req.userId, product: productId,
      rating, title, comment,
      isVerifiedPurchase: !!purchased,
    });

    const populated = await Review.findById(review._id).populate('user', 'firstName lastName avatar');

    res.status(201).json({ success: true, message: 'Review submitted.', data: { review: populated } });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Already reviewed.' });
    res.status(500).json({ success: false, message: 'Error submitting review.' });
  }
};

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.reviewId, user: req.userId });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    res.status(200).json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting review.' });
  }
};

module.exports = { getProductReviews, createReview, deleteReview };
