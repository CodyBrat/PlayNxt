import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  FlatList,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import productService from '../../services/productService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ProductDetailScreen = ({ navigation, route }) => {
  const { productId } = route.params;

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setIsLoading(true);
      const data = await productService.getProduct(productId);
      setProduct(data);
    } catch (err) {
      setError(err.message || 'Failed to load product');
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (amount) => {
    return `₹${amount?.toLocaleString('en-IN')}`;
  };

  const handleAddToCart = () => {
    // Will be connected to CartContext later
    console.log('Add to cart:', product._id, quantity);
  };

  const handleBuyNow = () => {
    // Navigate to checkout
    console.log('Buy now:', product._id, quantity);
  };

  const renderImageCarousel = () => {
    const images = product?.images || [];

    return (
      <View style={styles.carouselContainer}>
        <FlatList
          data={images.length > 0 ? images : [{ url: null }]}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveImageIndex(index);
          }}
          renderItem={({ item }) => (
            <View style={styles.imageSlide}>
              {item.url ? (
                <Image source={{ uri: item.url }} style={styles.productImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderEmoji}>📦</Text>
                  <Text style={styles.placeholderText}>No image available</Text>
                </View>
              )}
            </View>
          )}
          keyExtractor={(_, index) => index.toString()}
        />

        {/* Pagination dots */}
        {images.length > 1 && (
          <View style={styles.pagination}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  index === activeImageIndex && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        )}

        {/* Back button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        {/* Badges */}
        <View style={styles.badgeRow}>
          {product?.isFeatured && (
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredText}>★ Featured</Text>
            </View>
          )}
          {product?.discountPercentage > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>
                {product.discountPercentage}% OFF
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !product) {
    return (
      <ErrorMessage
        fullScreen
        message="Product not found"
        detail={error}
        onRetry={fetchProduct}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {renderImageCarousel()}

        <View style={styles.content}>
          {/* Category + Brand */}
          <View style={styles.metaRow}>
            {product.category?.name && (
              <Text style={styles.categoryTag}>{product.category.name}</Text>
            )}
            {product.brand && (
              <Text style={styles.brand}>{product.brand}</Text>
            )}
          </View>

          {/* Title */}
          <Text style={styles.productName}>{product.name}</Text>

          {/* Rating */}
          {product.ratingsCount > 0 && (
            <TouchableOpacity style={styles.ratingSection}>
              <View style={styles.ratingStars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Text
                    key={star}
                    style={[
                      styles.star,
                      star <= Math.round(product.ratingsAverage) && styles.starFilled,
                    ]}
                  >
                    ★
                  </Text>
                ))}
              </View>
              <Text style={styles.ratingText}>
                {product.ratingsAverage?.toFixed(1)} ({product.ratingsCount} reviews)
              </Text>
            </TouchableOpacity>
          )}

          {/* Price section */}
          <View style={styles.priceSection}>
            <Text style={styles.currentPrice}>{formatPrice(product.price)}</Text>
            {product.comparePrice && product.comparePrice > product.price && (
              <>
                <Text style={styles.originalPrice}>
                  {formatPrice(product.comparePrice)}
                </Text>
                <View style={styles.savingsBadge}>
                  <Text style={styles.savingsText}>
                    Save {formatPrice(product.comparePrice - product.price)}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Stock status */}
          <View style={styles.stockRow}>
            <View
              style={[
                styles.stockIndicator,
                { backgroundColor: product.stock > 0 ? colors.status.success : colors.status.error },
              ]}
            />
            <Text
              style={[
                styles.stockText,
                { color: product.stock > 0 ? colors.status.success : colors.status.error },
              ]}
            >
              {product.stock > 0
                ? product.stock <= 10
                  ? `Only ${product.stock} left in stock`
                  : 'In Stock'
                : 'Out of Stock'}
            </Text>
          </View>

          {/* Quantity selector */}
          {product.stock > 0 && (
            <View style={styles.quantitySection}>
              <Text style={styles.sectionLabel}>Quantity</Text>
              <View style={styles.quantitySelector}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantityValue}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text
              style={styles.description}
              numberOfLines={showFullDescription ? undefined : 4}
            >
              {product.description}
            </Text>
            {product.description?.length > 200 && (
              <TouchableOpacity onPress={() => setShowFullDescription(!showFullDescription)}>
                <Text style={styles.readMore}>
                  {showFullDescription ? 'Show Less' : 'Read More'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Specifications */}
          {product.specifications?.length > 0 && (
            <View style={styles.specsSection}>
              <Text style={styles.sectionLabel}>Specifications</Text>
              {product.specifications.map((spec, index) => (
                <View key={index} style={styles.specRow}>
                  <Text style={styles.specKey}>{spec.key}</Text>
                  <Text style={styles.specValue}>{spec.value}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Spacer for bottom bar */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      {product.stock > 0 && (
        <View style={styles.bottomBar}>
          <Button
            title="Add to Cart"
            variant="secondary"
            onPress={handleAddToCart}
            style={styles.cartButton}
          />
          <Button
            title="Buy Now"
            onPress={handleBuyNow}
            style={styles.buyButton}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  scrollView: {
    flex: 1,
  },
  carouselContainer: {
    width: SCREEN_WIDTH,
    aspectRatio: 1,
    backgroundColor: colors.dark.surfaceLight,
    position: 'relative',
  },
  imageSlide: {
    width: SCREEN_WIDTH,
    aspectRatio: 1,
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 64,
    marginBottom: spacing.sm,
  },
  placeholderText: {
    ...typography.body,
    color: colors.text.muted,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    bottom: spacing.base,
    left: 0,
    right: 0,
    gap: spacing.sm,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  paginationDotActive: {
    backgroundColor: colors.white,
    width: 24,
  },
  backButton: {
    position: 'absolute',
    top: spacing['4xl'],
    left: spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 20,
    color: colors.white,
  },
  badgeRow: {
    position: 'absolute',
    top: spacing['4xl'],
    right: spacing.base,
    gap: spacing.xs,
  },
  featuredBadge: {
    backgroundColor: colors.accent.amber,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.radius.sm,
  },
  featuredText: {
    ...typography.caption,
    color: colors.black,
    fontWeight: '700',
  },
  discountBadge: {
    backgroundColor: colors.accent.coral,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.radius.sm,
  },
  discountBadgeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
  },
  content: {
    padding: spacing.xl,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  categoryTag: {
    ...typography.caption,
    color: colors.primary[400],
    fontWeight: '600',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: spacing.radius.xs,
  },
  brand: {
    ...typography.caption,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  productName: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
    gap: spacing.sm,
  },
  ratingStars: {
    flexDirection: 'row',
    gap: 2,
  },
  star: {
    fontSize: 16,
    color: colors.dark.borderLight,
  },
  starFilled: {
    color: colors.accent.amber,
  },
  ratingText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.base,
    flexWrap: 'wrap',
  },
  currentPrice: {
    ...typography.h1,
    color: colors.text.primary,
  },
  originalPrice: {
    ...typography.strikePrice,
    color: colors.text.muted,
    fontSize: 18,
  },
  savingsBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: spacing.radius.xs,
  },
  savingsText: {
    ...typography.caption,
    color: colors.status.success,
    fontWeight: '600',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  stockIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockText: {
    ...typography.bodySmall,
    fontWeight: '500',
  },
  quantitySection: {
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    ...typography.label,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.md,
    borderWidth: 1,
    borderColor: colors.dark.border,
    alignSelf: 'flex-start',
  },
  quantityButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    color: colors.text.primary,
    fontWeight: '600',
  },
  quantityValue: {
    ...typography.h4,
    color: colors.text.primary,
    minWidth: 40,
    textAlign: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.dark.border,
    paddingVertical: spacing.sm,
  },
  descriptionSection: {
    marginBottom: spacing.xl,
  },
  description: {
    ...typography.body,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  readMore: {
    ...typography.label,
    color: colors.primary[400],
    marginTop: spacing.sm,
  },
  specsSection: {
    marginBottom: spacing.xl,
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  specKey: {
    ...typography.body,
    color: colors.text.tertiary,
    flex: 1,
  },
  specValue: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.dark.surface,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
    gap: spacing.md,
  },
  cartButton: {
    flex: 1,
  },
  buyButton: {
    flex: 1,
  },
});

export default ProductDetailScreen;
