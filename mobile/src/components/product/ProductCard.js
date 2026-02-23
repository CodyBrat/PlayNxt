import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const ProductCard = memo(({ product, onPress, variant = 'grid' }) => {
  const {
    name,
    price,
    comparePrice,
    images,
    ratingsAverage,
    ratingsCount,
    stock,
    isFeatured,
  } = product;

  const primaryImage = images?.[0]?.url;
  const discountPercentage = comparePrice && comparePrice > price
    ? Math.round(((comparePrice - price) / comparePrice) * 100)
    : 0;

  const formatPrice = (amount) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity style={styles.horizontalCard} onPress={onPress} activeOpacity={0.8}>
        <View style={styles.horizontalImageContainer}>
          {primaryImage ? (
            <Image source={{ uri: primaryImage }} style={styles.horizontalImage} />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}>📦</Text>
            </View>
          )}
          {discountPercentage > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discountPercentage}% OFF</Text>
            </View>
          )}
        </View>
        <View style={styles.horizontalInfo}>
          <Text style={styles.name} numberOfLines={2}>{name}</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>★</Text>
            <Text style={styles.ratingText}>
              {ratingsAverage?.toFixed(1) || '0.0'} ({ratingsCount || 0})
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(price)}</Text>
            {comparePrice && comparePrice > price && (
              <Text style={styles.comparePrice}>{formatPrice(comparePrice)}</Text>
            )}
          </View>
          {stock === 0 && (
            <Text style={styles.outOfStock}>Out of Stock</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.gridCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        {primaryImage ? (
          <Image source={{ uri: primaryImage }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>📦</Text>
          </View>
        )}

        {/* Badges */}
        <View style={styles.badgeContainer}>
          {isFeatured && (
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredText}>★ Featured</Text>
            </View>
          )}
          {discountPercentage > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discountPercentage}%</Text>
            </View>
          )}
        </View>

        {stock === 0 && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>SOLD OUT</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{name}</Text>

        {/* Rating */}
        {ratingsCount > 0 && (
          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>★</Text>
            <Text style={styles.ratingText}>
              {ratingsAverage?.toFixed(1)}
            </Text>
            <Text style={styles.ratingCount}>({ratingsCount})</Text>
          </View>
        )}

        {/* Price */}
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(price)}</Text>
          {comparePrice && comparePrice > price && (
            <Text style={styles.comparePrice}>{formatPrice(comparePrice)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  // Grid variant
  gridCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.dark.surfaceLight,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dark.surfaceLight,
  },
  placeholderText: {
    fontSize: 40,
  },
  badgeContainer: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    gap: spacing.xs,
  },
  featuredBadge: {
    backgroundColor: colors.accent.amber,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: spacing.radius.xs,
  },
  featuredText: {
    ...typography.caption,
    color: colors.black,
    fontWeight: '700',
    fontSize: 9,
  },
  discountBadge: {
    backgroundColor: colors.accent.coral,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: spacing.radius.xs,
  },
  discountText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
    fontSize: 10,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    ...typography.labelSmall,
    color: colors.white,
    letterSpacing: 2,
  },
  info: {
    padding: spacing.md,
  },
  name: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  ratingStar: {
    fontSize: 12,
    color: colors.accent.amber,
    marginRight: 3,
  },
  ratingText: {
    ...typography.caption,
    color: colors.accent.amber,
    fontWeight: '600',
  },
  ratingCount: {
    ...typography.caption,
    color: colors.text.muted,
    marginLeft: 3,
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
  },
  outOfStock: {
    ...typography.caption,
    color: colors.status.error,
    fontWeight: '600',
    marginTop: spacing.xs,
  },

  // Horizontal variant
  horizontalCard: {
    flexDirection: 'row',
    backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.dark.border,
    marginBottom: spacing.md,
  },
  horizontalImageContainer: {
    width: 120,
    height: 120,
    backgroundColor: colors.dark.surfaceLight,
    position: 'relative',
  },
  horizontalImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  horizontalInfo: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
  },
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
