const express = require('express');
const router = express.Router();
const { applyCoupon, removeCoupon, createCoupon, getCoupons } = require('../controllers/couponController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/apply', authenticate, applyCoupon);
router.post('/remove', authenticate, removeCoupon);
router.get('/', authenticate, getCoupons);
router.post('/', authenticate, authorize('admin'), createCoupon);

module.exports = router;
