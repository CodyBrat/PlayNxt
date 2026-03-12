import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import orderService from '../../services/orderService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice, formatDate, formatDateTime, formatOrderStatus, getOrderStatusColor } from '../../utils/formatters';

const OrderDetailScreen = ({ navigation, route }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { fetchOrder(); }, [orderId]);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const data = await orderService.getOrder(orderId);
      setOrder(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert('Cancel Order', 'Are you sure you want to cancel this order?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await orderService.cancelOrder(orderId, 'Customer cancelled');
            fetchOrder();
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (error || !order) {
    return <ErrorMessage fullScreen message="Order not found" onRetry={fetchOrder} />;
  }

  const statusColor = getOrderStatusColor(order.status);
  const canCancel = ['pending', 'confirmed', 'processing'].includes(order.status);

  const TRACKING_STEPS = [
    { key: 'pending', label: 'Order Placed' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' },
  ];

  const activeStepIndex = TRACKING_STEPS.findIndex((s) => s.key === order.status);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title={`Order ${order.orderNumber}`}
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status */}
        <Card style={styles.card}>
          <View style={[styles.statusBanner, { backgroundColor: `${statusColor}15` }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusLabel, { color: statusColor }]}>
              {formatOrderStatus(order.status)}
            </Text>
          </View>

          {/* Tracking timeline */}
          {!['cancelled', 'returned'].includes(order.status) && (
            <View style={styles.timeline}>
              {TRACKING_STEPS.map((step, idx) => {
                const isActive = idx <= activeStepIndex;
                const isCurrent = idx === activeStepIndex;
                return (
                  <View key={step.key} style={styles.timelineStep}>
                    <View style={styles.timelineLine}>
                      <View style={[styles.dot, isActive && styles.dotActive, isCurrent && styles.dotCurrent]} />
                      {idx < TRACKING_STEPS.length - 1 && (
                        <View style={[styles.connector, isActive && idx < activeStepIndex && styles.connectorActive]} />
                      )}
                    </View>
                    <Text style={[styles.stepLabel, isActive && styles.stepLabelActive]}>
                      {step.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </Card>

        {/* Items */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Items</Text>
          {order.items?.map((item, idx) => (
            <View key={idx} style={styles.orderItem}>
              <View style={styles.itemThumb}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.thumbImg} />
                ) : (
                  <Text>📦</Text>
                )}
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>{formatPrice(item.subtotal)}</Text>
            </View>
          ))}
        </Card>

        {/* Address */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>📍 Delivery Address</Text>
          <Text style={styles.addrName}>{order.shippingAddress?.fullName}</Text>
          <Text style={styles.addrLine}>{order.shippingAddress?.addressLine1}</Text>
          <Text style={styles.addrLine}>
            {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
          </Text>
        </Card>

        {/* Pricing */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>💰 Payment Summary</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceVal}>{formatPrice(order.pricing?.subtotal)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Shipping</Text>
            <Text style={styles.priceVal}>{formatPrice(order.pricing?.shippingCharge)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tax</Text>
            <Text style={styles.priceVal}>{formatPrice(order.pricing?.tax)}</Text>
          </View>
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>{formatPrice(order.pricing?.total)}</Text>
          </View>
          <Text style={styles.paymentMethod}>
            Paid via {order.payment?.method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
          </Text>
        </Card>

        {canCancel && (
          <Button title="Cancel Order" variant="danger" onPress={handleCancel} fullWidth style={styles.cancelBtn} />
        )}

        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { padding: spacing.base },
  card: { marginBottom: spacing.base, padding: spacing.base },
  cardTitle: { ...typography.h4, color: colors.text.primary, marginBottom: spacing.base },
  statusBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    padding: spacing.md, borderRadius: spacing.radius.md, marginBottom: spacing.base,
  },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { ...typography.label, fontSize: 16 },
  timeline: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.sm },
  timelineStep: { alignItems: 'center', flex: 1 },
  timelineLine: { flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: spacing.sm },
  dot: {
    width: 14, height: 14, borderRadius: 7, backgroundColor: colors.dark.borderLight,
    borderWidth: 2, borderColor: colors.dark.border, zIndex: 1,
  },
  dotActive: { backgroundColor: colors.primary[500], borderColor: colors.primary[500] },
  dotCurrent: { width: 18, height: 18, borderRadius: 9, borderWidth: 3 },
  connector: { flex: 1, height: 2, backgroundColor: colors.dark.border, marginHorizontal: -2 },
  connectorActive: { backgroundColor: colors.primary[500] },
  stepLabel: { ...typography.caption, color: colors.text.muted, textAlign: 'center', fontSize: 9 },
  stepLabelActive: { color: colors.text.primary, fontWeight: '600' },
  orderItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.dark.border,
  },
  itemThumb: {
    width: 50, height: 50, borderRadius: spacing.radius.sm,
    backgroundColor: colors.dark.surfaceLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  thumbImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  itemInfo: { flex: 1, marginLeft: spacing.md },
  itemName: { ...typography.body, color: colors.text.primary, fontWeight: '500' },
  itemQty: { ...typography.caption, color: colors.text.muted, marginTop: 2 },
  itemPrice: { ...typography.label, color: colors.text.primary },
  addrName: { ...typography.label, color: colors.text.primary, marginBottom: spacing.xs },
  addrLine: { ...typography.body, color: colors.text.secondary, lineHeight: 22 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  priceLabel: { ...typography.body, color: colors.text.tertiary },
  priceVal: { ...typography.body, color: colors.text.primary },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.dark.border, paddingTop: spacing.md, marginTop: spacing.sm },
  totalLabel: { ...typography.h4, color: colors.text.primary },
  totalVal: { ...typography.h3, color: colors.primary[400] },
  paymentMethod: { ...typography.caption, color: colors.text.muted, marginTop: spacing.md },
  cancelBtn: { marginTop: spacing.sm },
});

export default OrderDetailScreen;
