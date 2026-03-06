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
