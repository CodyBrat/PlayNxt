const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  products: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    addedAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

wishlistSchema.index({ user: 1 }, { unique: true });

wishlistSchema.methods.hasProduct = function (productId) {
  return this.products.some((p) => p.product.toString() === productId.toString());
};

module.exports = mongoose.model('Wishlist', wishlistSchema);
