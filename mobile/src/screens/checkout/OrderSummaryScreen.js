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
