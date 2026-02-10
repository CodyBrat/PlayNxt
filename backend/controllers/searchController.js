const Product = require('../models/Product');
const Category = require('../models/Category');

/**
 * @desc    Search products with full-text search
 * @route   GET /api/search
 * @access  Public
 */
const searchProducts = async (req, res) => {
  try {
    const {
      q,
      page = 1,
      limit = 20,
      sort = 'relevance',
      category,
      minPrice,
      maxPrice,
      brand,
      rating,
      inStock,
    } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required.',
      });
    }

    const filter = {
      isActive: true,
      $text: { $search: q },
    };

    if (category) filter.category = category;
    if (brand) filter.brand = new RegExp(brand, 'i');
    if (rating) filter.ratingsAverage = { $gte: parseFloat(rating) };
    if (inStock === 'true') filter.stock = { $gt: 0 };

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Sort options
    let sortOptions = {};
    switch (sort) {
      case 'price_asc':
        sortOptions = { price: 1 };
        break;
      case 'price_desc':
        sortOptions = { price: -1 };
        break;
      case 'rating':
        sortOptions = { ratingsAverage: -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      case 'popularity':
        sortOptions = { totalSold: -1 };
        break;
      case 'relevance':
      default:
        sortOptions = { score: { $meta: 'textScore' } };
        break;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [products, total] = await Promise.all([
      Product.find(filter, { score: { $meta: 'textScore' } })
        .populate('category', 'name slug')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments(filter),
    ]);

    // Get available filters for the search results
    const aggregation = await Product.aggregate([
      { $match: { isActive: true, $text: { $search: q } } },
      {
        $facet: {
          brands: [
            { $group: { _id: '$brand', count: { $sum: 1 } } },
            { $match: { _id: { $ne: null } } },
            { $sort: { count: -1 } },
            { $limit: 20 },
          ],
          priceRange: [
            {
              $group: {
                _id: null,
                min: { $min: '$price' },
                max: { $max: '$price' },
                avg: { $avg: '$price' },
              },
            },
          ],
          categories: [
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
          ],
        },
      },
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        query: q,
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalResults: total,
          limit: parseInt(limit),
          hasNextPage: parseInt(page) < totalPages,
        },
        filters: {
          brands: aggregation[0]?.brands || [],
          priceRange: aggregation[0]?.priceRange[0] || null,
          categories: aggregation[0]?.categories || [],
        },
      },
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing search.',
    });
  }
};

/**
 * @desc    Get search suggestions (autocomplete)
 * @route   GET /api/search/suggestions
 * @access  Public
 */
const getSearchSuggestions = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(200).json({
        success: true,
        data: { suggestions: [] },
      });
    }

    const regex = new RegExp(q, 'i');

    const [products, categories] = await Promise.all([
      Product.find({ name: regex, isActive: true })
        .select('name slug images price')
        .limit(5)
        .lean(),
      Category.find({ name: regex, isActive: true })
        .select('name slug')
        .limit(3)
        .lean(),
    ]);

    const suggestions = [
      ...categories.map((cat) => ({
        type: 'category',
        id: cat._id,
        name: cat.name,
        slug: cat.slug,
      })),
      ...products.map((prod) => ({
        type: 'product',
        id: prod._id,
        name: prod.name,
        slug: prod.slug,
        price: prod.price,
        image: prod.images?.[0]?.url || null,
      })),
    ];

    res.status(200).json({
      success: true,
      data: { suggestions },
    });
  } catch (error) {
    console.error('Suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching suggestions.',
    });
  }
};

module.exports = {
  searchProducts,
  getSearchSuggestions,
};
