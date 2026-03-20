const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllOrders, getAllUsers } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.get('/users', getAllUsers);

module.exports = router;
