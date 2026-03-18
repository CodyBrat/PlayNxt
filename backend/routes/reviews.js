const express = require('express');
const router = express.Router();
const { getProductReviews, createReview, deleteReview } = require('../controllers/reviewController');
const { authenticate, optionalAuth } = require('../middleware/auth');

router.get('/product/:productId', optionalAuth, getProductReviews);
router.post('/product/:productId', authenticate, createReview);
router.delete('/:reviewId', authenticate, deleteReview);

module.exports = router;
