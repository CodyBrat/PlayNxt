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
