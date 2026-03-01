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
