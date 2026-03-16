const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

const getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.userId })
      .populate('products.product', 'name slug images price comparePrice stock ratingsAverage isActive')
      .lean();

    if (!wishlist) wishlist = { products: [] };

    // Filter out inactive products
    wishlist.products = (wishlist.products || []).filter((p) => p.product && p.product.isActive);

    res.status(200).json({ success: true, data: { wishlist } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching wishlist.' });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    let wishlist = await Wishlist.findOne({ user: req.userId });
    if (!wishlist) wishlist = new Wishlist({ user: req.userId, products: [] });

    if (wishlist.hasProduct(productId)) {
      return res.status(400).json({ success: false, message: 'Product already in wishlist.' });
    }

    wishlist.products.push({ product: productId });
    await wishlist.save();

    res.status(200).json({ success: true, message: 'Added to wishlist.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding to wishlist.' });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const wishlist = await Wishlist.findOne({ user: req.userId });
    if (!wishlist) return res.status(404).json({ success: false, message: 'Wishlist not found.' });

    wishlist.products = wishlist.products.filter((p) => p.product.toString() !== productId);
    await wishlist.save();

    res.status(200).json({ success: true, message: 'Removed from wishlist.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error removing from wishlist.' });
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
