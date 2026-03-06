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
