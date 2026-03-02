const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrder,
  cancelOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', createOrder);
router.get('/', getUserOrders);
router.get('/:id', getOrder);
router.post('/:id/cancel', cancelOrder);

// Admin
router.put('/:id/status', authorize('admin'), updateOrderStatus);

module.exports = router;
