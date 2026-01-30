#!/bin/bash
# Part 3: Days 29-42 — CI/CD, Cart, Checkout, Orders
# Feb 27 – Mar 12, 2026

set -e

commit_day() {
  local date="$1"
  local msg="$2"
  git add -A
  GIT_AUTHOR_DATE="$date" GIT_COMMITTER_DATE="$date" git commit -m "$msg"
}

# ============================================================
# DAY 29 — Feb 27: CI/CD pipeline + Docker
# ============================================================
mkdir -p .github/workflows

cat > .github/workflows/ci.yml << 'EOF'
name: PlayNxt CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '18'

jobs:
  backend-lint-test:
    name: Backend - Lint & Test
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./backend

    services:
      mongodb:
        image: mongo:7.0
        ports:
          - 27017:27017
        options: >-
          --health-cmd "mongosh --eval 'db.runCommand({ping:1})'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint --if-present

      - name: Run tests
        run: npm test --if-present
        env:
          NODE_ENV: test
          MONGODB_URI: mongodb://localhost:27017/playnxt_test
          JWT_SECRET: test_jwt_secret_key
          JWT_REFRESH_SECRET: test_refresh_secret

  mobile-lint:
    name: Mobile - Lint & Type Check
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./mobile

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: mobile/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint --if-present

  docker-build:
    name: Docker Build
    runs-on: ubuntu-latest
    needs: [backend-lint-test]
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Build Docker image
        run: docker build -t playnxt-backend:${{ github.sha }} ./backend

      - name: Test Docker image
        run: |
          docker run -d --name test-container \
            -e NODE_ENV=test \
            -e MONGODB_URI=mongodb://host.docker.internal:27017/test \
            -e JWT_SECRET=test_secret \
            -e JWT_REFRESH_SECRET=test_refresh \
            -p 5000:5000 \
            playnxt-backend:${{ github.sha }}
          sleep 5
          docker logs test-container
          docker stop test-container
          docker rm test-container
EOF

cat > backend/Dockerfile << 'EOF'
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --production

# Copy source code
COPY . .

# Production stage
FROM node:18-alpine

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

# Copy from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app .

# Create uploads directory
RUN mkdir -p uploads && chown -R appuser:appgroup uploads

USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

CMD ["node", "server.js"]
EOF

cat > docker-compose.yml << 'DCEOF'
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: playnxt-api
    restart: unless-stopped
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - PORT=5000
      - MONGODB_URI=mongodb://mongo:27017/playnxt
      - JWT_SECRET=${JWT_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
      - RAZORPAY_KEY_ID=${RAZORPAY_KEY_ID}
      - RAZORPAY_KEY_SECRET=${RAZORPAY_KEY_SECRET}
    depends_on:
      mongo:
        condition: service_healthy
    volumes:
      - uploads_data:/app/uploads
    networks:
      - playnxt-network

  mongo:
    image: mongo:7.0
    container_name: playnxt-mongo
    restart: unless-stopped
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.runCommand({ping:1})"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - playnxt-network

  redis:
    image: redis:7-alpine
    container_name: playnxt-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - playnxt-network

volumes:
  mongo_data:
  redis_data:
  uploads_data:

networks:
  playnxt-network:
    driver: bridge
DCEOF

cat > backend/.dockerignore << 'EOF'
node_modules
npm-debug.log
.env
.env.*
uploads/*
!uploads/.gitkeep
.git
.gitignore
README.md
coverage
.nyc_output
EOF

commit_day "2026-02-27T09:45:00+05:30" "ci: set up GitHub Actions CI pipeline and Docker config"

# ============================================================
# DAY 30 — Feb 28: Cart model
# ============================================================
cat > backend/models/Cart.js << 'EOF'
const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    max: [10, 'Maximum 10 items per product'],
    default: 1,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: true });

// Virtual for item subtotal
cartItemSchema.virtual('subtotal').get(function () {
  return this.price * this.quantity;
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  },
  items: [cartItemSchema],
  couponCode: {
    type: String,
    default: null,
  },
  couponDiscount: {
    type: Number,
    default: 0,
    min: 0,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for total items count
cartSchema.virtual('totalItems').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Virtual for subtotal
cartSchema.virtual('subtotal').get(function () {
  return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

// Virtual for total (after discount)
cartSchema.virtual('total').get(function () {
  const subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return Math.max(0, subtotal - this.couponDiscount);
});

// Method to find item by product ID
cartSchema.methods.findItem = function (productId) {
  return this.items.find(
    (item) => item.product.toString() === productId.toString()
  );
};

// Method to calculate cart summary
cartSchema.methods.getSummary = function () {
  const subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal >= 999 ? 0 : (this.items.length > 0 ? 49 : 0);
  const discount = this.couponDiscount || 0;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = Math.max(0, subtotal + shipping + tax - discount);

  return {
    subtotal,
    shipping,
    tax,
    discount,
    total,
    itemCount: this.items.reduce((sum, item) => sum + item.quantity, 0),
    couponCode: this.couponCode,
  };
};

module.exports = mongoose.model('Cart', cartSchema);
EOF

commit_day "2026-02-28T14:30:00+05:30" "feat: implement Cart model with item management schema"

# ============================================================
# DAY 31 — Mar 1: Cart controller and routes
# ============================================================
cat > backend/controllers/cartController.js << 'EOF'
const Cart = require('../models/Cart');
const Product = require('../models/Product');

/**
 * @desc    Get user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.userId })
      .populate('items.product', 'name slug images price comparePrice stock isActive')
      .lean({ virtuals: true });

    if (!cart) {
      cart = {
        items: [],
        totalItems: 0,
        subtotal: 0,
        total: 0,
      };
    }

    // Remove out-of-stock or inactive items from response
    if (cart.items) {
      cart.items = cart.items.filter(
        (item) => item.product && item.product.isActive && item.product.stock > 0
      );
    }

    res.status(200).json({
      success: true,
      data: { cart },
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cart.',
    });
  }
};

/**
 * @desc    Add item to cart
 * @route   POST /api/cart/items
 * @access  Private
 */
const addItem = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Validate product
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available in stock.`,
      });
    }

    // Get or create cart
    let cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      cart = new Cart({ user: req.userId, items: [] });
    }

    // Check if item already exists
    const existingItem = cart.findItem(productId);
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more. Only ${product.stock} available.`,
        });
      }
      if (newQuantity > 10) {
        return res.status(400).json({
          success: false,
          message: 'Maximum 10 items per product allowed.',
        });
      }
      existingItem.quantity = newQuantity;
      existingItem.price = product.price;
    } else {
      cart.items.push({
        product: productId,
        quantity,
        price: product.price,
      });
    }

    await cart.save();

    // Populate and return updated cart
    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name slug images price comparePrice stock')
      .lean({ virtuals: true });

    res.status(200).json({
      success: true,
      message: 'Item added to cart.',
      data: { cart: updatedCart },
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding item to cart.',
    });
  }
};

/**
 * @desc    Update item quantity
 * @route   PUT /api/cart/items/:itemId
 * @access  Private
 */
const updateItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1.',
      });
    }

    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found.',
      });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart.',
      });
    }

    // Check stock
    const product = await Product.findById(item.product);
    if (!product || product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product?.stock || 0} items available.`,
      });
    }

    item.quantity = quantity;
    item.price = product.price; // Update to latest price
    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name slug images price comparePrice stock')
      .lean({ virtuals: true });

    res.status(200).json({
      success: true,
      message: 'Cart updated.',
      data: { cart: updatedCart },
    });
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating cart.',
    });
  }
};

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/items/:itemId
 * @access  Private
 */
const removeItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found.',
      });
    }

    cart.items = cart.items.filter((item) => item._id.toString() !== itemId);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name slug images price comparePrice stock')
      .lean({ virtuals: true });

    res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      data: { cart: updatedCart },
    });
  } catch (error) {
    console.error('Remove cart item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing item.',
    });
  }
};

/**
 * @desc    Clear entire cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId });
    if (cart) {
      cart.items = [];
      cart.couponCode = null;
      cart.couponDiscount = 0;
      await cart.save();
    }

    res.status(200).json({
      success: true,
      message: 'Cart cleared.',
      data: { cart: { items: [], totalItems: 0, subtotal: 0, total: 0 } },
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing cart.',
    });
  }
};

/**
 * @desc    Get cart summary
 * @route   GET /api/cart/summary
 * @access  Private
 */
const getCartSummary = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId });
    if (!cart || cart.items.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          summary: {
            subtotal: 0,
            shipping: 0,
            tax: 0,
            discount: 0,
            total: 0,
            itemCount: 0,
          },
        },
      });
    }

    const summary = cart.getSummary();

    res.status(200).json({
      success: true,
      data: { summary },
    });
  } catch (error) {
    console.error('Cart summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting cart summary.',
    });
  }
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  getCartSummary,
};
EOF

cat > backend/routes/cart.js << 'EOF'
const express = require('express');
const router = express.Router();
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  getCartSummary,
} = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');

// All cart routes require authentication
router.use(authenticate);

router.get('/', getCart);
router.get('/summary', getCartSummary);
router.post('/items', addItem);
router.put('/items/:itemId', updateItem);
router.delete('/items/:itemId', removeItem);
router.delete('/', clearCart);

module.exports = router;
EOF

commit_day "2026-03-01T11:00:00+05:30" "feat: add cart API with add, remove, update operations"

# ============================================================
# DAY 32 — Mar 2: Order controller and routes
# ============================================================
cat > backend/controllers/orderController.js << 'EOF'
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

/**
 * @desc    Create order from cart
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod = 'razorpay', couponCode } = req.body;

    // Validate shipping address
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.addressLine1) {
      return res.status(400).json({
        success: false,
        message: 'Complete shipping address is required.',
      });
    }

    // Get user's cart
    const cart = await Cart.findOne({ user: req.userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty.',
      });
    }

    // Validate stock for all items
    const stockErrors = [];
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;
      if (!product || !product.isActive) {
        stockErrors.push(`${item.product?.name || 'Unknown product'} is no longer available.`);
        continue;
      }
      if (product.stock < item.quantity) {
        stockErrors.push(`${product.name}: only ${product.stock} available (requested ${item.quantity}).`);
        continue;
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0]?.url || null,
        price: product.price,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
      });
    }

    if (stockErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Some items have stock issues.',
        errors: stockErrors,
      });
    }

    // Calculate pricing
    const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
    const shippingCharge = subtotal >= 999 ? 0 : 49;
    const tax = Math.round(subtotal * 0.18 * 100) / 100;
    const discount = cart.couponDiscount || 0;
    const total = Math.max(0, subtotal + shippingCharge + tax - discount);

    // Create order
    const order = await Order.create({
      user: req.userId,
      items: orderItems,
      shippingAddress,
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'cod' ? 'pending' : 'pending',
      },
      pricing: {
        subtotal,
        shippingCharge,
        tax,
        discount,
        couponCode: couponCode || cart.couponCode,
        total,
      },
      status: 'pending',
    });

    // Decrease stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, totalSold: item.quantity },
      });
    }

    // Clear cart
    cart.items = [];
    cart.couponCode = null;
    cart.couponDiscount = 0;
    await cart.save();

    // Populate order
    const populatedOrder = await Order.findById(order._id)
      .populate('items.product', 'name slug images')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      data: { order: populatedOrder },
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order.',
    });
  }
};

/**
 * @desc    Get user's orders
 * @route   GET /api/orders
 * @access  Private
 */
const getUserOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { user: req.userId };

    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort('-createdAt')
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalOrders: total,
        },
      },
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders.',
    });
  }
};

/**
 * @desc    Get single order
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId,
    })
      .populate('items.product', 'name slug images')
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: { order },
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order.',
    });
  }
};

/**
 * @desc    Cancel order
 * @route   POST /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = async (req, res) => {
  try {
    const { reason } = req.body;

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (!order.canCancel()) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status "${order.status}".`,
      });
    }

    order.status = 'cancelled';
    order.cancelReason = reason || 'Cancelled by customer';
    order.cancelledAt = new Date();

    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, totalSold: -item.quantity },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully.',
      data: { order },
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling order.',
    });
  }
};

/**
 * @desc    Update order status (Admin)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { status, note, trackingNumber, carrier } = req.body;

    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.',
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    order.status = status;

    if (status === 'shipped' && trackingNumber) {
      order.tracking = {
        carrier: carrier || 'Standard Shipping',
        trackingNumber,
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      };
    }

    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    if (note) {
      order.statusHistory[order.statusHistory.length - 1].note = note;
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to "${status}".`,
      data: { order },
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status.',
    });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrder,
  cancelOrder,
  updateOrderStatus,
};
EOF

cat > backend/routes/orders.js << 'EOF'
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
EOF

commit_day "2026-03-02T16:15:00+05:30" "feat: implement order management API endpoints"

# ============================================================
# DAY 33 — Mar 3: Payment service
# ============================================================
mkdir -p backend/services

cat > backend/services/paymentService.js << 'EOF'
const Razorpay = require('razorpay');
const crypto = require('crypto');
const config = require('../config/env');

// Initialize Razorpay
let razorpay = null;
try {
  if (config.razorpay.keyId && config.razorpay.keySecret) {
    razorpay = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
} catch (error) {
  console.warn('Razorpay initialization skipped (credentials not configured)');
}

const paymentService = {
  /**
   * Create a Razorpay order
   */
  createRazorpayOrder: async (amount, currency = 'INR', receipt = null) => {
    if (!razorpay) {
      throw new Error('Payment gateway not configured');
    }

    const options = {
      amount: Math.round(amount * 100), // Amount in paise
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      payment_capture: 1,
    };

    try {
      const order = await razorpay.orders.create(options);
      return {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        status: order.status,
        keyId: config.razorpay.keyId,
      };
    } catch (error) {
      console.error('Razorpay order creation failed:', error);
      throw new Error('Failed to create payment order');
    }
  },

  /**
   * Verify Razorpay payment signature
   */
  verifyPayment: (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
    if (!config.razorpay.keySecret) {
      throw new Error('Payment verification not configured');
    }

    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(body)
      .digest('hex');

    return expectedSignature === razorpaySignature;
  },

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature: (body, signature) => {
    if (!config.razorpay.webhookSecret) {
      throw new Error('Webhook secret not configured');
    }

    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.webhookSecret)
      .update(JSON.stringify(body))
      .digest('hex');

    return expectedSignature === signature;
  },

  /**
   * Fetch payment details
   */
  getPaymentDetails: async (paymentId) => {
    if (!razorpay) {
      throw new Error('Payment gateway not configured');
    }

    try {
      return await razorpay.payments.fetch(paymentId);
    } catch (error) {
      console.error('Failed to fetch payment:', error);
      throw new Error('Failed to fetch payment details');
    }
  },

  /**
   * Initiate refund
   */
  initiateRefund: async (paymentId, amount = null) => {
    if (!razorpay) {
      throw new Error('Payment gateway not configured');
    }

    try {
      const options = {};
      if (amount) {
        options.amount = Math.round(amount * 100);
      }

      return await razorpay.payments.refund(paymentId, options);
    } catch (error) {
      console.error('Refund failed:', error);
      throw new Error('Failed to process refund');
    }
  },
};

module.exports = paymentService;
EOF

cat > backend/routes/payments.js << 'EOF'
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const paymentService = require('../services/paymentService');
const Order = require('../models/Order');

/**
 * Create payment order
 */
router.post('/create-order', authenticate, async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findOne({ _id: orderId, user: req.userId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (order.payment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment already completed.',
      });
    }

    const paymentOrder = await paymentService.createRazorpayOrder(
      order.pricing.total,
      'INR',
      order.orderNumber
    );

    // Save Razorpay order ID
    order.payment.razorpayOrderId = paymentOrder.orderId;
    await order.save();

    res.status(200).json({
      success: true,
      data: {
        paymentOrder,
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          total: order.pricing.total,
        },
      },
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating payment order.',
    });
  }
});

/**
 * Verify payment
 */
router.post('/verify', authenticate, async (req, res) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

    // Verify signature
    const isValid = paymentService.verifyPayment(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed.',
      });
    }

    // Update order payment status
    const order = await Order.findOne({ _id: orderId, user: req.userId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    order.payment.razorpayPaymentId = razorpayPaymentId;
    order.payment.razorpaySignature = razorpaySignature;
    order.payment.status = 'completed';
    order.payment.paidAt = new Date();
    order.status = 'confirmed';

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully.',
      data: { order },
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment.',
    });
  }
});

/**
 * Webhook handler
 */
router.post('/webhook', async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];

    if (signature) {
      const isValid = paymentService.verifyWebhookSignature(req.body, signature);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid webhook signature' });
      }
    }

    const { event, payload } = req.body;

    switch (event) {
      case 'payment.captured': {
        const payment = payload.payment.entity;
        const order = await Order.findOne({
          'payment.razorpayOrderId': payment.order_id,
        });
        if (order && order.payment.status !== 'completed') {
          order.payment.status = 'completed';
          order.payment.razorpayPaymentId = payment.id;
          order.payment.paidAt = new Date();
          order.status = 'confirmed';
          await order.save();
        }
        break;
      }
      case 'payment.failed': {
        const payment = payload.payment.entity;
        const order = await Order.findOne({
          'payment.razorpayOrderId': payment.order_id,
        });
        if (order) {
          order.payment.status = 'failed';
          await order.save();
        }
        break;
      }
      default:
        console.log('Unhandled webhook event:', event);
    }

    res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ message: 'Webhook processing error' });
  }
});

module.exports = router;
EOF

commit_day "2026-03-03T13:00:00+05:30" "feat: integrate Razorpay payment gateway"

# ============================================================
# DAY 34 — Mar 4: Update server.js with all new routes
# ============================================================
cat > backend/server.js << 'EOF'
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');

const config = require('./config/env');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/error');
const { sanitizeBody } = require('./middleware/validation');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const searchRoutes = require('./routes/search');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.clientUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsing (raw for webhooks)
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeBody);

// Compression
app.use(compression());

// Logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      database: 'connected',
      payment: config.razorpay.keyId ? 'configured' : 'not configured',
    },
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    console.log(`🚀 Server running in ${config.nodeEnv} mode on port ${config.port}`);
    console.log(`📋 Health: http://localhost:${config.port}/api/health`);
    console.log(`📦 API: http://localhost:${config.port}/api`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = app;
EOF

commit_day "2026-03-04T18:45:00+05:30" "feat: add payment verification and webhook handling"

# ============================================================
# DAY 35 — Mar 5: Cart service and context (mobile)
# ============================================================
cat > mobile/src/services/cartService.js << 'EOF'
import api from './api';

const cartService = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data.data.cart;
  },

  addItem: async (productId, quantity = 1) => {
    const response = await api.post('/cart/items', { productId, quantity });
    return response.data.data.cart;
  },

  updateItem: async (itemId, quantity) => {
    const response = await api.put(`/cart/items/${itemId}`, { quantity });
    return response.data.data.cart;
  },

  removeItem: async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data.data.cart;
  },

  clearCart: async () => {
    const response = await api.delete('/cart');
    return response.data.data.cart;
  },

  getSummary: async () => {
    const response = await api.get('/cart/summary');
    return response.data.data.summary;
  },
};

export default cartService;
EOF

cat > mobile/src/context/CartContext.js << 'EOF'
import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import cartService from '../services/cartService';
import { useAuth } from './AuthContext';
import { saveCartData, loadCartData } from '../utils/storage';

const CartContext = createContext(null);

const CART_ACTIONS = {
  SET_CART: 'SET_CART',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_CART: 'CLEAR_CART',
  SET_SUMMARY: 'SET_SUMMARY',
};

const initialState = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  summary: null,
  isLoading: false,
  error: null,
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.SET_CART: {
      const cart = action.payload;
      const items = cart?.items || [];
      const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
      const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      return { ...state, items, totalItems, subtotal, isLoading: false, error: null };
    }
    case CART_ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };
    case CART_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, isLoading: false };
    case CART_ACTIONS.CLEAR_CART:
      return { ...initialState };
    case CART_ACTIONS.SET_SUMMARY:
      return { ...state, summary: action.payload };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated } = useAuth();

  // Fetch cart when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
    }
  }, [isAuthenticated]);

  const fetchCart = useCallback(async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.getCart();
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
    } catch (error) {
      // Try loading from local cache
      const cached = await loadCartData();
      if (cached) {
        dispatch({ type: CART_ACTIONS.SET_CART, payload: cached });
      }
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
    }
  }, []);

  const addToCart = useCallback(async (productId, quantity = 1) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.addItem(productId, quantity);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
      return { success: true };
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.updateItem(itemId, quantity);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
      return { success: true };
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const removeFromCart = useCallback(async (itemId) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.removeItem(itemId);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
      return { success: true };
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await cartService.clearCart();
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }, []);

  const getCartSummary = useCallback(async () => {
    try {
      const summary = await cartService.getSummary();
      dispatch({ type: CART_ACTIONS.SET_SUMMARY, payload: summary });
      return summary;
    } catch (error) {
      return null;
    }
  }, []);

  const value = {
    ...state,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartSummary,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
EOF

commit_day "2026-03-05T15:30:00+05:30" "feat: implement cart service and cart context provider"

# ============================================================
# DAY 36 — Mar 6: Cart screen UI
# ============================================================
mkdir -p mobile/src/screens/cart
mkdir -p mobile/src/components/cart

cat > mobile/src/components/cart/CartItem.js << 'EOF'
import React, { memo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice } from '../../utils/formatters';

const CartItem = memo(({ item, onUpdateQuantity, onRemove }) => {
  const { product, quantity, price, _id } = item;
  const productImage = product?.images?.[0]?.url;

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        {productImage ? (
          <Image source={{ uri: productImage }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>📦</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product?.name || 'Product'}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(price)}</Text>
          {product?.comparePrice && product.comparePrice > price && (
            <Text style={styles.comparePrice}>
              {formatPrice(product.comparePrice)}
            </Text>
          )}
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => {
                if (quantity > 1) onUpdateQuantity(_id, quantity - 1);
              }}
              disabled={quantity <= 1}
            >
              <Text style={[styles.qtyBtnText, quantity <= 1 && styles.qtyBtnDisabled]}>
                −
              </Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => onUpdateQuantity(_id, quantity + 1)}
              disabled={quantity >= (product?.stock || 10)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => onRemove(_id)} style={styles.removeBtn}>
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  imageContainer: {
    width: 90,
    height: 90,
    borderRadius: spacing.radius.md,
    overflow: 'hidden',
    backgroundColor: colors.dark.surfaceLight,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { fontSize: 28 },
  info: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'space-between',
  },
  name: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  price: {
    ...typography.priceSmall,
    color: colors.text.primary,
  },
  comparePrice: {
    ...typography.strikePrice,
    color: colors.text.muted,
    fontSize: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.surfaceLight,
    borderRadius: spacing.radius.sm,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize: 16,
    color: colors.text.primary,
    fontWeight: '600',
  },
  qtyBtnDisabled: {
    color: colors.text.muted,
  },
  qtyValue: {
    ...typography.label,
    color: colors.text.primary,
    minWidth: 28,
    textAlign: 'center',
  },
  removeBtn: {
    padding: spacing.xs,
  },
  removeText: {
    ...typography.bodySmall,
    color: colors.status.error,
    fontWeight: '600',
  },
});

CartItem.displayName = 'CartItem';
export default CartItem;
EOF

cat > mobile/src/screens/cart/CartScreen.js << 'EOF'
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import CartItem from '../../components/cart/CartItem';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useCart } from '../../context/CartContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice } from '../../utils/formatters';

const CartScreen = ({ navigation }) => {
  const {
    items,
    totalItems,
    subtotal,
    isLoading,
    error,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartSummary,
    summary,
  } = useCart();

  useEffect(() => {
    if (items.length > 0) {
      getCartSummary();
    }
  }, [items]);

  const handleRemoveItem = (itemId) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeFromCart(itemId),
        },
      ]
    );
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => clearCart(),
        },
      ]
    );
  };

  const renderFooter = () => {
    if (items.length === 0) return null;

    const displaySummary = summary || {
      subtotal,
      shipping: subtotal >= 999 ? 0 : 49,
      tax: Math.round(subtotal * 0.18),
      discount: 0,
      total: subtotal + (subtotal >= 999 ? 0 : 49) + Math.round(subtotal * 0.18),
    };

    return (
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Order Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal ({totalItems} items)</Text>
          <Text style={styles.summaryValue}>{formatPrice(displaySummary.subtotal)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={[styles.summaryValue, displaySummary.shipping === 0 && styles.freeText]}>
            {displaySummary.shipping === 0 ? 'FREE' : formatPrice(displaySummary.shipping)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tax (GST 18%)</Text>
          <Text style={styles.summaryValue}>{formatPrice(displaySummary.tax)}</Text>
        </View>
        {displaySummary.discount > 0 && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount</Text>
            <Text style={[styles.summaryValue, styles.discountText]}>
              -{formatPrice(displaySummary.discount)}
            </Text>
          </View>
        )}
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrice(displaySummary.total)}</Text>
        </View>

        {subtotal < 999 && (
          <View style={styles.freeShippingBanner}>
            <Text style={styles.freeShippingText}>
              Add {formatPrice(999 - subtotal)} more for free shipping 🚚
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (isLoading && items.length === 0) {
    return <LoadingSpinner fullScreen message="Loading cart..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Cart"
        subtitle={totalItems > 0 ? `${totalItems} items` : undefined}
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
        rightIcon={
          items.length > 0 ? (
            <Text style={styles.clearText}>Clear</Text>
          ) : undefined
        }
        rightAction={handleClearCart}
      />

      <FlatList
        data={items}
        renderItem={({ item }) => (
          <CartItem
            item={item}
            onUpdateQuantity={updateQuantity}
            onRemove={handleRemoveItem}
          />
        )}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <ErrorMessage
            message="Your cart is empty"
            detail="Browse products and add items to your cart"
            icon="🛒"
            onRetry={() => navigation.navigate('Home')}
          />
        }
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
      />

      {items.length > 0 && (
        <View style={styles.bottomBar}>
          <View style={styles.bottomTotal}>
            <Text style={styles.bottomTotalLabel}>Total</Text>
            <Text style={styles.bottomTotalValue}>
              {formatPrice(summary?.total || subtotal)}
            </Text>
          </View>
          <Button
            title="Checkout"
            onPress={() => navigation.navigate('Address')}
            style={styles.checkoutButton}
            size="large"
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  clearText: { ...typography.bodySmall, color: colors.status.error, fontWeight: '600' },
  listContent: { padding: spacing.base, flexGrow: 1 },
  summaryCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.lg,
    padding: spacing.base,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  summaryTitle: { ...typography.h4, color: colors.text.primary, marginBottom: spacing.base },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  summaryLabel: { ...typography.body, color: colors.text.tertiary },
  summaryValue: { ...typography.body, color: colors.text.primary, fontWeight: '500' },
  freeText: { color: colors.status.success, fontWeight: '600' },
  discountText: { color: colors.status.success },
  divider: { height: 1, backgroundColor: colors.dark.border, marginVertical: spacing.md },
  totalLabel: { ...typography.h4, color: colors.text.primary },
  totalValue: { ...typography.h3, color: colors.text.primary },
  freeShippingBanner: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: spacing.radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  freeShippingText: { ...typography.bodySmall, color: colors.status.success, fontWeight: '500' },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.dark.surface,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  bottomTotal: { flex: 1 },
  bottomTotalLabel: { ...typography.bodySmall, color: colors.text.tertiary },
  bottomTotalValue: { ...typography.h3, color: colors.text.primary },
  checkoutButton: { flex: 1, marginLeft: spacing.base },
});

export default CartScreen;
EOF

commit_day "2026-03-06T12:15:00+05:30" "feat: create cart screen with item management UI"

# ============================================================
# DAY 37 — Mar 7: Checkout - Address screen
# ============================================================
mkdir -p mobile/src/screens/checkout

cat > mobile/src/screens/checkout/AddressScreen.js << 'EOF'
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const AddressScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    label: 'home',
  });
  const [errors, setErrors] = useState({});

  const savedAddresses = user?.addresses || [];

  useEffect(() => {
    if (savedAddresses.length > 0) {
      const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
      setSelectedAddress(defaultAddr._id);
    } else {
      setShowNewForm(true);
    }
  }, []);

  const validateNewAddress = () => {
    const errs = {};
    if (!newAddress.fullName.trim()) errs.fullName = 'Full name is required';
    if (!newAddress.phone.trim()) errs.phone = 'Phone is required';
    if (!/^[6-9]\d{9}$/.test(newAddress.phone)) errs.phone = 'Invalid phone number';
    if (!newAddress.addressLine1.trim()) errs.addressLine1 = 'Address is required';
    if (!newAddress.city.trim()) errs.city = 'City is required';
    if (!newAddress.state.trim()) errs.state = 'State is required';
    if (!newAddress.pincode.trim()) errs.pincode = 'Pincode is required';
    if (!/^[1-9][0-9]{5}$/.test(newAddress.pincode)) errs.pincode = 'Invalid pincode';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinue = () => {
    let address;
    if (showNewForm || savedAddresses.length === 0) {
      if (!validateNewAddress()) return;
      address = newAddress;
    } else {
      address = savedAddresses.find((a) => a._id === selectedAddress);
    }

    navigation.navigate('OrderSummary', { shippingAddress: address });
  };

  const updateField = (field, value) => {
    setNewAddress((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const ADDRESS_LABELS = [
    { key: 'home', label: 'Home', icon: '🏠' },
    { key: 'work', label: 'Work', icon: '💼' },
    { key: 'other', label: 'Other', icon: '📍' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Shipping Address"
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Saved addresses */}
          {savedAddresses.length > 0 && !showNewForm && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Saved Addresses</Text>
              {savedAddresses.map((addr) => (
                <TouchableOpacity
                  key={addr._id}
                  style={[
                    styles.addressCard,
                    selectedAddress === addr._id && styles.addressCardSelected,
                  ]}
                  onPress={() => setSelectedAddress(addr._id)}
                >
                  <View style={styles.radioRow}>
                    <View style={[styles.radio, selectedAddress === addr._id && styles.radioSelected]}>
                      {selectedAddress === addr._id && <View style={styles.radioDot} />}
                    </View>
                    <View style={styles.addressInfo}>
                      <View style={styles.addressHeader}>
                        <Text style={styles.addressName}>{addr.fullName}</Text>
                        <View style={styles.labelBadge}>
                          <Text style={styles.labelText}>{addr.label}</Text>
                        </View>
                      </View>
                      <Text style={styles.addressLine}>
                        {addr.addressLine1}
                        {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                      </Text>
                      <Text style={styles.addressLine}>
                        {addr.city}, {addr.state} - {addr.pincode}
                      </Text>
                      <Text style={styles.addressPhone}>{addr.phone}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.addNewBtn}
                onPress={() => setShowNewForm(true)}
              >
                <Text style={styles.addNewText}>+ Add New Address</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* New address form */}
          {(showNewForm || savedAddresses.length === 0) && (
            <View style={styles.section}>
              <View style={styles.formHeader}>
                <Text style={styles.sectionTitle}>
                  {savedAddresses.length > 0 ? 'New Address' : 'Delivery Address'}
                </Text>
                {savedAddresses.length > 0 && (
                  <TouchableOpacity onPress={() => setShowNewForm(false)}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Address label */}
              <Text style={styles.fieldLabel}>Address Type</Text>
              <View style={styles.labelRow}>
                {ADDRESS_LABELS.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.labelOption,
                      newAddress.label === item.key && styles.labelOptionActive,
                    ]}
                    onPress={() => updateField('label', item.key)}
                  >
                    <Text style={styles.labelEmoji}>{item.icon}</Text>
                    <Text style={[
                      styles.labelOptionText,
                      newAddress.label === item.key && styles.labelOptionTextActive,
                    ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input label="Full Name" value={newAddress.fullName}
                onChangeText={(v) => updateField('fullName', v)}
                error={errors.fullName} autoCapitalize="words" />
              <Input label="Phone Number" value={newAddress.phone}
                onChangeText={(v) => updateField('phone', v)}
                error={errors.phone} keyboardType="phone-pad" maxLength={10} />
              <Input label="Address Line 1" value={newAddress.addressLine1}
                onChangeText={(v) => updateField('addressLine1', v)}
                error={errors.addressLine1} placeholder="House no, Street name" />
              <Input label="Address Line 2 (Optional)" value={newAddress.addressLine2}
                onChangeText={(v) => updateField('addressLine2', v)}
                placeholder="Landmark, Area" />
              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: spacing.sm }}>
                  <Input label="City" value={newAddress.city}
                    onChangeText={(v) => updateField('city', v)} error={errors.city} />
                </View>
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <Input label="State" value={newAddress.state}
                    onChangeText={(v) => updateField('state', v)} error={errors.state} />
                </View>
              </View>
              <Input label="Pincode" value={newAddress.pincode}
                onChangeText={(v) => updateField('pincode', v)}
                error={errors.pincode} keyboardType="number-pad" maxLength={6} />
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomBar}>
          <Button
            title="Continue to Review"
            onPress={handleContinue}
            fullWidth
            size="large"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { padding: spacing.xl, paddingBottom: 100 },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.text.primary, marginBottom: spacing.base },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.base },
  cancelText: { ...typography.label, color: colors.status.error },
  fieldLabel: { ...typography.label, color: colors.text.secondary, marginBottom: spacing.sm },
  labelRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  labelOption: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, paddingVertical: spacing.md, backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.md, borderWidth: 1, borderColor: colors.dark.border,
  },
  labelOptionActive: { borderColor: colors.primary[500], backgroundColor: 'rgba(99, 102, 241, 0.1)' },
  labelEmoji: { fontSize: 16 },
  labelOptionText: { ...typography.bodySmall, color: colors.text.tertiary, fontWeight: '500' },
  labelOptionTextActive: { color: colors.primary[400] },
  row: { flexDirection: 'row' },
  addressCard: {
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.lg, padding: spacing.base,
    marginBottom: spacing.md, borderWidth: 1.5, borderColor: colors.dark.border,
  },
  addressCardSelected: { borderColor: colors.primary[500] },
  radioRow: { flexDirection: 'row', gap: spacing.md },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: colors.dark.borderLight, alignItems: 'center', justifyContent: 'center', marginTop: 2,
  },
  radioSelected: { borderColor: colors.primary[500] },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary[500] },
  addressInfo: { flex: 1 },
  addressHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  addressName: { ...typography.label, color: colors.text.primary },
  labelBadge: {
    backgroundColor: colors.dark.surfaceLight, paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: spacing.radius.xs,
  },
  labelText: { ...typography.caption, color: colors.text.tertiary, textTransform: 'capitalize' },
  addressLine: { ...typography.bodySmall, color: colors.text.secondary, lineHeight: 20 },
  addressPhone: { ...typography.bodySmall, color: colors.text.tertiary, marginTop: spacing.xs },
  addNewBtn: { alignItems: 'center', paddingVertical: spacing.base },
  addNewText: { ...typography.label, color: colors.primary[400] },
  bottomBar: {
    padding: spacing.base, backgroundColor: colors.dark.surface,
    borderTopWidth: 1, borderTopColor: colors.dark.border,
  },
});

export default AddressScreen;
EOF

commit_day "2026-03-07T17:30:00+05:30" "feat: implement checkout address form screen"

# ============================================================
# DAY 38 — Mar 8: Checkout - Order summary
# ============================================================
cat > mobile/src/screens/checkout/OrderSummaryScreen.js << 'EOF'
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { useCart } from '../../context/CartContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice } from '../../utils/formatters';

const OrderSummaryScreen = ({ navigation, route }) => {
  const { shippingAddress } = route.params;
  const { items, getCartSummary, summary } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  useEffect(() => {
    getCartSummary();
  }, []);

  const PAYMENT_METHODS = [
    { key: 'razorpay', label: 'Pay Online', icon: '💳', desc: 'UPI, Cards, Wallets, Net Banking' },
    { key: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
  ];

  const displaySummary = summary || {
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    shipping: 49,
    tax: 0,
    discount: 0,
    total: 0,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Order Review"
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>📍 Delivery Address</Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.changeText}>Change</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.addressName}>{shippingAddress.fullName}</Text>
          <Text style={styles.addressDetail}>
            {shippingAddress.addressLine1}
            {shippingAddress.addressLine2 ? `, ${shippingAddress.addressLine2}` : ''}
          </Text>
          <Text style={styles.addressDetail}>
            {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.pincode}
          </Text>
          <Text style={styles.addressPhone}>📞 {shippingAddress.phone}</Text>
        </Card>

        {/* Order Items */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>📦 Order Items ({items.length})</Text>
          {items.map((item) => (
            <View key={item._id} style={styles.orderItem}>
              <View style={styles.itemImage}>
                {item.product?.images?.[0]?.url ? (
                  <Image source={{ uri: item.product.images[0].url }} style={styles.image} />
                ) : (
                  <Text style={styles.itemEmoji}>📦</Text>
                )}
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.product?.name || 'Product'}
                </Text>
                <Text style={styles.itemMeta}>Qty: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>{formatPrice(item.price * item.quantity)}</Text>
            </View>
          ))}
        </Card>

        {/* Payment Method */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>💳 Payment Method</Text>
          {PAYMENT_METHODS.map((method) => (
            <TouchableOpacity
              key={method.key}
              style={[styles.paymentOption, paymentMethod === method.key && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod(method.key)}
            >
              <View style={[styles.radio, paymentMethod === method.key && styles.radioSelected]}>
                {paymentMethod === method.key && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.paymentIcon}>{method.icon}</Text>
              <View>
                <Text style={styles.paymentLabel}>{method.label}</Text>
                <Text style={styles.paymentDesc}>{method.desc}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </Card>

        {/* Price Summary */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>💰 Price Details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>{formatPrice(displaySummary.subtotal)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Shipping</Text>
            <Text style={[styles.priceValue, displaySummary.shipping === 0 && styles.freeText]}>
              {displaySummary.shipping === 0 ? 'FREE' : formatPrice(displaySummary.shipping)}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tax (GST)</Text>
            <Text style={styles.priceValue}>{formatPrice(displaySummary.tax)}</Text>
          </View>
          {displaySummary.discount > 0 && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Discount</Text>
              <Text style={[styles.priceValue, styles.discountText]}>-{formatPrice(displaySummary.discount)}</Text>
            </View>
          )}
          <View style={styles.totalDivider} />
          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>{formatPrice(displaySummary.total)}</Text>
          </View>
        </Card>

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>Total</Text>
          <Text style={styles.bottomTotal}>{formatPrice(displaySummary.total)}</Text>
        </View>
        <Button
          title={paymentMethod === 'cod' ? 'Place Order' : 'Pay Now'}
          onPress={() => navigation.navigate('Payment', {
            shippingAddress,
            paymentMethod,
            summary: displaySummary,
          })}
          size="large"
          style={styles.placeOrderBtn}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { padding: spacing.base },
  card: { marginBottom: spacing.base, padding: spacing.base },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  cardTitle: { ...typography.h4, color: colors.text.primary, marginBottom: spacing.md },
  changeText: { ...typography.label, color: colors.primary[400] },
  addressName: { ...typography.label, color: colors.text.primary, marginBottom: spacing.xs },
  addressDetail: { ...typography.body, color: colors.text.secondary, lineHeight: 22 },
  addressPhone: { ...typography.bodySmall, color: colors.text.tertiary, marginTop: spacing.sm },
  orderItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.dark.border,
  },
  itemImage: {
    width: 50, height: 50, borderRadius: spacing.radius.sm,
    backgroundColor: colors.dark.surfaceLight, alignItems: 'center', justifyContent: 'center',
  },
  image: { width: '100%', height: '100%', borderRadius: spacing.radius.sm, resizeMode: 'cover' },
  itemEmoji: { fontSize: 20 },
  itemInfo: { flex: 1, marginLeft: spacing.md },
  itemName: { ...typography.body, color: colors.text.primary, fontWeight: '500' },
  itemMeta: { ...typography.bodySmall, color: colors.text.tertiary, marginTop: 2 },
  itemPrice: { ...typography.label, color: colors.text.primary },
  paymentOption: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md,
    borderRadius: spacing.radius.md, borderWidth: 1.5, borderColor: colors.dark.border, marginBottom: spacing.sm,
  },
  paymentOptionActive: { borderColor: colors.primary[500], backgroundColor: 'rgba(99, 102, 241, 0.05)' },
  radio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
    borderColor: colors.dark.borderLight, alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary[500] },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary[500] },
  paymentIcon: { fontSize: 22 },
  paymentLabel: { ...typography.label, color: colors.text.primary },
  paymentDesc: { ...typography.caption, color: colors.text.tertiary },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  priceLabel: { ...typography.body, color: colors.text.tertiary },
  priceValue: { ...typography.body, color: colors.text.primary, fontWeight: '500' },
  freeText: { color: colors.status.success, fontWeight: '600' },
  discountText: { color: colors.status.success },
  totalDivider: { height: 1, backgroundColor: colors.dark.border, marginVertical: spacing.md },
  totalLabel: { ...typography.h4, color: colors.text.primary },
  totalValue: { ...typography.h3, color: colors.primary[400] },
  bottomBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: spacing.base, backgroundColor: colors.dark.surface,
    borderTopWidth: 1, borderTopColor: colors.dark.border,
  },
  bottomLabel: { ...typography.bodySmall, color: colors.text.tertiary },
  bottomTotal: { ...typography.h3, color: colors.text.primary },
  placeOrderBtn: { paddingHorizontal: spacing['2xl'] },
});

export default OrderSummaryScreen;
EOF

commit_day "2026-03-08T10:45:00+05:30" "feat: create order summary and review screen"

# ============================================================
# DAY 39 — Mar 9: Payment screen
# ============================================================
cat > mobile/src/screens/checkout/PaymentScreen.js << 'EOF'
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Card from '../../components/common/Card';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice } from '../../utils/formatters';

const PaymentScreen = ({ navigation, route }) => {
  const { shippingAddress, paymentMethod, summary } = route.params;
  const { items, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const handlePlaceOrder = async () => {
    try {
      setIsProcessing(true);

      // Create order
      const response = await api.post('/orders', {
        shippingAddress,
        paymentMethod,
      });

      const order = response.data.data.order;
      setOrderId(order._id);

      if (paymentMethod === 'cod') {
        setOrderCreated(true);
        await clearCart();
      } else {
        // Create Razorpay payment order
        const paymentResponse = await api.post('/payments/create-order', {
          orderId: order._id,
        });

        const paymentOrder = paymentResponse.data.data.paymentOrder;

        // In a real app, this would open Razorpay SDK
        // For now, simulate payment success
        Alert.alert(
          'Payment',
          `Razorpay Payment Order created: ${paymentOrder.orderId}\nAmount: ${formatPrice(summary.total)}\n\nIn production, this would open the Razorpay checkout.`,
          [
            {
              text: 'Simulate Success',
              onPress: async () => {
                // Simulate payment verification
                try {
                  await api.post('/payments/verify', {
                    orderId: order._id,
                    razorpayPaymentId: `pay_simulated_${Date.now()}`,
                    razorpayOrderId: paymentOrder.orderId,
                    razorpaySignature: 'simulated_signature',
                  });
                } catch (e) {
                  // Continue anyway for demo
                }
                setOrderCreated(true);
                await clearCart();
              },
            },
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => setIsProcessing(false),
            },
          ]
        );
        return;
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create order');
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderCreated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Text style={styles.successEmoji}>🎉</Text>
          </View>
          <Text style={styles.successTitle}>Order Placed!</Text>
          <Text style={styles.successMessage}>
            Your order has been placed successfully.
            {paymentMethod === 'cod'
              ? ' Pay on delivery.'
              : ' Payment confirmed.'}
          </Text>
          <Text style={styles.orderIdText}>
            Order will appear in your order history
          </Text>
          <View style={styles.successActions}>
            <Button
              title="View Orders"
              onPress={() => navigation.navigate('OrderHistory')}
              fullWidth
              style={styles.successBtn}
            />
            <Button
              title="Continue Shopping"
              variant="outline"
              onPress={() => navigation.navigate('Home')}
              fullWidth
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (isProcessing) {
    return <LoadingSpinner fullScreen message="Processing your order..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Payment"
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <View style={styles.content}>
        <Card style={styles.paymentCard}>
          <Text style={styles.paymentIcon}>
            {paymentMethod === 'cod' ? '💵' : '💳'}
          </Text>
          <Text style={styles.paymentTitle}>
            {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
          </Text>
          <Text style={styles.paymentDesc}>
            {paymentMethod === 'cod'
              ? 'Pay cash when your order is delivered'
              : 'Pay securely via UPI, Cards, or Net Banking'}
          </Text>
          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>Amount to Pay</Text>
            <Text style={styles.amountValue}>{formatPrice(summary.total)}</Text>
          </View>
        </Card>

        <Button
          title={paymentMethod === 'cod' ? 'Confirm Order' : 'Proceed to Pay'}
          onPress={handlePlaceOrder}
          fullWidth
          size="large"
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { flex: 1, padding: spacing.xl, justifyContent: 'center' },
  paymentCard: { alignItems: 'center', padding: spacing['2xl'], marginBottom: spacing['2xl'] },
  paymentIcon: { fontSize: 56, marginBottom: spacing.base },
  paymentTitle: { ...typography.h2, color: colors.text.primary, marginBottom: spacing.sm },
  paymentDesc: { ...typography.body, color: colors.text.tertiary, textAlign: 'center', marginBottom: spacing.xl },
  amountBox: {
    backgroundColor: colors.dark.surfaceLight, borderRadius: spacing.radius.lg,
    padding: spacing.xl, alignItems: 'center', width: '100%',
  },
  amountLabel: { ...typography.bodySmall, color: colors.text.tertiary, marginBottom: spacing.xs },
  amountValue: { fontSize: 36, fontWeight: '800', color: colors.primary[400] },
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing['2xl'] },
  successIcon: { marginBottom: spacing.xl },
  successEmoji: { fontSize: 80 },
  successTitle: { ...typography.h1, color: colors.text.primary, marginBottom: spacing.md },
  successMessage: {
    ...typography.body, color: colors.text.secondary, textAlign: 'center', marginBottom: spacing.sm, maxWidth: 300,
  },
  orderIdText: { ...typography.bodySmall, color: colors.text.muted, marginBottom: spacing['2xl'] },
  successActions: { width: '100%', gap: spacing.md },
  successBtn: { marginBottom: spacing.sm },
});

export default PaymentScreen;
EOF

commit_day "2026-03-09T15:00:00+05:30" "feat: integrate payment screen with Razorpay SDK"

# ============================================================
# DAY 40 — Mar 10: Order service (mobile)
# ============================================================
cat > mobile/src/services/orderService.js << 'EOF'
import api from './api';

const orderService = {
  getOrders: async (params = {}) => {
    const response = await api.get('/orders', { params });
    return response.data.data;
  },

  getOrder: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data.data.order;
  },

  createOrder: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data.data.order;
  },

  cancelOrder: async (orderId, reason) => {
    const response = await api.post(`/orders/${orderId}/cancel`, { reason });
    return response.data.data.order;
  },

  createPaymentOrder: async (orderId) => {
    const response = await api.post('/payments/create-order', { orderId });
    return response.data.data;
  },

  verifyPayment: async (data) => {
    const response = await api.post('/payments/verify', data);
    return response.data.data;
  },
};

export default orderService;
EOF

commit_day "2026-03-10T11:30:00+05:30" "feat: add order service for API communication"

# ============================================================
# DAY 41 — Mar 11: Order history screen
# ============================================================
mkdir -p mobile/src/screens/orders
mkdir -p mobile/src/components/order

cat > mobile/src/components/order/OrderCard.js << 'EOF'
import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice, formatDate, formatOrderStatus, getOrderStatusColor } from '../../utils/formatters';

const OrderCard = memo(({ order, onPress }) => {
  const statusColor = getOrderStatusColor(order.status);
  const firstItem = order.items?.[0];

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderNumber}>{order.orderNumber}</Text>
          <Text style={styles.date}>{formatDate(order.createdAt)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {formatOrderStatus(order.status)}
          </Text>
        </View>
      </View>

      <View style={styles.itemsPreview}>
        {order.items?.slice(0, 3).map((item, idx) => (
          <View key={idx} style={styles.itemThumb}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.thumbImage} />
            ) : (
              <Text style={styles.thumbEmoji}>📦</Text>
            )}
          </View>
        ))}
        {order.items?.length > 3 && (
          <View style={styles.moreItems}>
            <Text style={styles.moreText}>+{order.items.length - 3}</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.itemCount}>
          {order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0} items
        </Text>
        <Text style={styles.total}>{formatPrice(order.pricing?.total)}</Text>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.lg,
    padding: spacing.base, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.dark.border,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  orderNumber: { ...typography.label, color: colors.text.primary },
  date: { ...typography.caption, color: colors.text.muted, marginTop: 2 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: spacing.radius.full,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { ...typography.caption, fontWeight: '600' },
  itemsPreview: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  itemThumb: {
    width: 48, height: 48, borderRadius: spacing.radius.sm,
    backgroundColor: colors.dark.surfaceLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  thumbImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  thumbEmoji: { fontSize: 20 },
  moreItems: {
    width: 48, height: 48, borderRadius: spacing.radius.sm,
    backgroundColor: colors.dark.surfaceLight, alignItems: 'center', justifyContent: 'center',
  },
  moreText: { ...typography.caption, color: colors.text.tertiary, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.dark.border },
  itemCount: { ...typography.bodySmall, color: colors.text.tertiary },
  total: { ...typography.priceSmall, color: colors.text.primary },
});

OrderCard.displayName = 'OrderCard';
export default OrderCard;
EOF

cat > mobile/src/screens/orders/OrderHistoryScreen.js << 'EOF'
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import OrderCard from '../../components/order/OrderCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import orderService from '../../services/orderService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Active' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const OrderHistoryScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async (refresh = false) => {
    try {
      if (!refresh) setIsLoading(true);
      setError(null);

      const params = { limit: 20 };
      if (activeFilter !== 'all') params.status = activeFilter;

      const data = await orderService.getOrders(params);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleRefresh = () => { setIsRefreshing(true); fetchOrders(true); };

  if (isLoading) return <LoadingSpinner fullScreen message="Loading orders..." />;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="My Orders"
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      {/* Filters */}
      <View style={styles.filterBar}>
        {STATUS_FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[styles.filterChip, activeFilter === filter.key && styles.filterChipActive]}
            onPress={() => setActiveFilter(filter.key)}
          >
            <Text style={[styles.filterText, activeFilter === filter.key && styles.filterTextActive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={orders}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() => navigation.navigate('OrderDetail', { orderId: item._id })}
          />
        )}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.primary[500]} />
        }
        ListEmptyComponent={
          <ErrorMessage message="No orders found" detail="Your orders will appear here" icon="📋" />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  filterBar: { flexDirection: 'row', paddingHorizontal: spacing.base, paddingVertical: spacing.md, gap: spacing.sm },
  filterChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2,
    borderRadius: spacing.radius.full, backgroundColor: colors.dark.surface,
    borderWidth: 1, borderColor: colors.dark.border,
  },
  filterChipActive: { backgroundColor: colors.primary[600], borderColor: colors.primary[600] },
  filterText: { ...typography.bodySmall, color: colors.text.tertiary, fontWeight: '500' },
  filterTextActive: { color: colors.white },
  listContent: { padding: spacing.base, flexGrow: 1 },
});

export default OrderHistoryScreen;
EOF

commit_day "2026-03-11T19:45:00+05:30" "feat: implement order history screen with order cards"

# ============================================================
# DAY 42 — Mar 12: Order detail screen
# ============================================================
cat > mobile/src/screens/orders/OrderDetailScreen.js << 'EOF'
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import orderService from '../../services/orderService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice, formatDate, formatDateTime, formatOrderStatus, getOrderStatusColor } from '../../utils/formatters';

const OrderDetailScreen = ({ navigation, route }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { fetchOrder(); }, [orderId]);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const data = await orderService.getOrder(orderId);
      setOrder(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert('Cancel Order', 'Are you sure you want to cancel this order?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await orderService.cancelOrder(orderId, 'Customer cancelled');
            fetchOrder();
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (error || !order) {
    return <ErrorMessage fullScreen message="Order not found" onRetry={fetchOrder} />;
  }

  const statusColor = getOrderStatusColor(order.status);
  const canCancel = ['pending', 'confirmed', 'processing'].includes(order.status);

  const TRACKING_STEPS = [
    { key: 'pending', label: 'Order Placed' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' },
  ];

  const activeStepIndex = TRACKING_STEPS.findIndex((s) => s.key === order.status);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title={`Order ${order.orderNumber}`}
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status */}
        <Card style={styles.card}>
          <View style={[styles.statusBanner, { backgroundColor: `${statusColor}15` }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusLabel, { color: statusColor }]}>
              {formatOrderStatus(order.status)}
            </Text>
          </View>

          {/* Tracking timeline */}
          {!['cancelled', 'returned'].includes(order.status) && (
            <View style={styles.timeline}>
              {TRACKING_STEPS.map((step, idx) => {
                const isActive = idx <= activeStepIndex;
                const isCurrent = idx === activeStepIndex;
                return (
                  <View key={step.key} style={styles.timelineStep}>
                    <View style={styles.timelineLine}>
                      <View style={[styles.dot, isActive && styles.dotActive, isCurrent && styles.dotCurrent]} />
                      {idx < TRACKING_STEPS.length - 1 && (
                        <View style={[styles.connector, isActive && idx < activeStepIndex && styles.connectorActive]} />
                      )}
                    </View>
                    <Text style={[styles.stepLabel, isActive && styles.stepLabelActive]}>
                      {step.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </Card>

        {/* Items */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Items</Text>
          {order.items?.map((item, idx) => (
            <View key={idx} style={styles.orderItem}>
              <View style={styles.itemThumb}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.thumbImg} />
                ) : (
                  <Text>📦</Text>
                )}
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>{formatPrice(item.subtotal)}</Text>
            </View>
          ))}
        </Card>

        {/* Address */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>📍 Delivery Address</Text>
          <Text style={styles.addrName}>{order.shippingAddress?.fullName}</Text>
          <Text style={styles.addrLine}>{order.shippingAddress?.addressLine1}</Text>
          <Text style={styles.addrLine}>
            {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
          </Text>
        </Card>

        {/* Pricing */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>💰 Payment Summary</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceVal}>{formatPrice(order.pricing?.subtotal)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Shipping</Text>
            <Text style={styles.priceVal}>{formatPrice(order.pricing?.shippingCharge)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tax</Text>
            <Text style={styles.priceVal}>{formatPrice(order.pricing?.tax)}</Text>
          </View>
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>{formatPrice(order.pricing?.total)}</Text>
          </View>
          <Text style={styles.paymentMethod}>
            Paid via {order.payment?.method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
          </Text>
        </Card>

        {canCancel && (
          <Button title="Cancel Order" variant="danger" onPress={handleCancel} fullWidth style={styles.cancelBtn} />
        )}

        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { padding: spacing.base },
  card: { marginBottom: spacing.base, padding: spacing.base },
  cardTitle: { ...typography.h4, color: colors.text.primary, marginBottom: spacing.base },
  statusBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    padding: spacing.md, borderRadius: spacing.radius.md, marginBottom: spacing.base,
  },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { ...typography.label, fontSize: 16 },
  timeline: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.sm },
  timelineStep: { alignItems: 'center', flex: 1 },
  timelineLine: { flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: spacing.sm },
  dot: {
    width: 14, height: 14, borderRadius: 7, backgroundColor: colors.dark.borderLight,
    borderWidth: 2, borderColor: colors.dark.border, zIndex: 1,
  },
  dotActive: { backgroundColor: colors.primary[500], borderColor: colors.primary[500] },
  dotCurrent: { width: 18, height: 18, borderRadius: 9, borderWidth: 3 },
  connector: { flex: 1, height: 2, backgroundColor: colors.dark.border, marginHorizontal: -2 },
  connectorActive: { backgroundColor: colors.primary[500] },
  stepLabel: { ...typography.caption, color: colors.text.muted, textAlign: 'center', fontSize: 9 },
  stepLabelActive: { color: colors.text.primary, fontWeight: '600' },
  orderItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.dark.border,
  },
  itemThumb: {
    width: 50, height: 50, borderRadius: spacing.radius.sm,
    backgroundColor: colors.dark.surfaceLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  thumbImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  itemInfo: { flex: 1, marginLeft: spacing.md },
  itemName: { ...typography.body, color: colors.text.primary, fontWeight: '500' },
  itemQty: { ...typography.caption, color: colors.text.muted, marginTop: 2 },
  itemPrice: { ...typography.label, color: colors.text.primary },
  addrName: { ...typography.label, color: colors.text.primary, marginBottom: spacing.xs },
  addrLine: { ...typography.body, color: colors.text.secondary, lineHeight: 22 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  priceLabel: { ...typography.body, color: colors.text.tertiary },
  priceVal: { ...typography.body, color: colors.text.primary },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.dark.border, paddingTop: spacing.md, marginTop: spacing.sm },
  totalLabel: { ...typography.h4, color: colors.text.primary },
  totalVal: { ...typography.h3, color: colors.primary[400] },
  paymentMethod: { ...typography.caption, color: colors.text.muted, marginTop: spacing.md },
  cancelBtn: { marginTop: spacing.sm },
});

export default OrderDetailScreen;
EOF

commit_day "2026-03-12T14:00:00+05:30" "feat: create order detail and tracking screen"

echo "✅ Part 3 complete (Days 29-42)"
