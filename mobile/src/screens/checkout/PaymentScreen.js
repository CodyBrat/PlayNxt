import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Card from '../../components/common/Card';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice } from '../../utils/formatters';

const PaymentScreen = ({ navigation, route }) => {
  const { shippingAddress, paymentMethod, summary } = route.params;
  const { items, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const handlePlaceOrder = async () => {
    try {
      setIsProcessing(true);

      // Create order
      const response = await api.post('/orders', {
        shippingAddress,
        paymentMethod,
      });

      const order = response.data.data.order;
      setOrderId(order._id);

      if (paymentMethod === 'cod') {
        setOrderCreated(true);
        await clearCart();
      } else {
        // Create Razorpay payment order
        const paymentResponse = await api.post('/payments/create-order', {
          orderId: order._id,
        });

        const paymentOrder = paymentResponse.data.data.paymentOrder;

        // In a real app, this would open Razorpay SDK
        // For now, simulate payment success
        Alert.alert(
          'Payment',
          `Razorpay Payment Order created: ${paymentOrder.orderId}\nAmount: ${formatPrice(summary.total)}\n\nIn production, this would open the Razorpay checkout.`,
          [
            {
              text: 'Simulate Success',
              onPress: async () => {
                // Simulate payment verification
                try {
                  await api.post('/payments/verify', {
                    orderId: order._id,
                    razorpayPaymentId: `pay_simulated_${Date.now()}`,
                    razorpayOrderId: paymentOrder.orderId,
                    razorpaySignature: 'simulated_signature',
                  });
                } catch (e) {
                  // Continue anyway for demo
                }
                setOrderCreated(true);
                await clearCart();
              },
            },
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => setIsProcessing(false),
            },
          ]
        );
        return;
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create order');
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderCreated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Text style={styles.successEmoji}>🎉</Text>
          </View>
          <Text style={styles.successTitle}>Order Placed!</Text>
          <Text style={styles.successMessage}>
            Your order has been placed successfully.
            {paymentMethod === 'cod'
              ? ' Pay on delivery.'
              : ' Payment confirmed.'}
          </Text>
          <Text style={styles.orderIdText}>
            Order will appear in your order history
          </Text>
          <View style={styles.successActions}>
            <Button
              title="View Orders"
              onPress={() => navigation.navigate('OrderHistory')}
              fullWidth
              style={styles.successBtn}
            />
            <Button
              title="Continue Shopping"
              variant="outline"
              onPress={() => navigation.navigate('Home')}
              fullWidth
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (isProcessing) {
    return <LoadingSpinner fullScreen message="Processing your order..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Payment"
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <View style={styles.content}>
        <Card style={styles.paymentCard}>
          <Text style={styles.paymentIcon}>
            {paymentMethod === 'cod' ? '💵' : '💳'}
          </Text>
          <Text style={styles.paymentTitle}>
            {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
          </Text>
          <Text style={styles.paymentDesc}>
            {paymentMethod === 'cod'
              ? 'Pay cash when your order is delivered'
              : 'Pay securely via UPI, Cards, or Net Banking'}
          </Text>
          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>Amount to Pay</Text>
            <Text style={styles.amountValue}>{formatPrice(summary.total)}</Text>
          </View>
        </Card>

        <Button
          title={paymentMethod === 'cod' ? 'Confirm Order' : 'Proceed to Pay'}
          onPress={handlePlaceOrder}
          fullWidth
          size="large"
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { flex: 1, padding: spacing.xl, justifyContent: 'center' },
  paymentCard: { alignItems: 'center', padding: spacing['2xl'], marginBottom: spacing['2xl'] },
  paymentIcon: { fontSize: 56, marginBottom: spacing.base },
  paymentTitle: { ...typography.h2, color: colors.text.primary, marginBottom: spacing.sm },
  paymentDesc: { ...typography.body, color: colors.text.tertiary, textAlign: 'center', marginBottom: spacing.xl },
  amountBox: {
    backgroundColor: colors.dark.surfaceLight, borderRadius: spacing.radius.lg,
    padding: spacing.xl, alignItems: 'center', width: '100%',
  },
  amountLabel: { ...typography.bodySmall, color: colors.text.tertiary, marginBottom: spacing.xs },
  amountValue: { fontSize: 36, fontWeight: '800', color: colors.primary[400] },
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing['2xl'] },
  successIcon: { marginBottom: spacing.xl },
  successEmoji: { fontSize: 80 },
  successTitle: { ...typography.h1, color: colors.text.primary, marginBottom: spacing.md },
  successMessage: {
    ...typography.body, color: colors.text.secondary, textAlign: 'center', marginBottom: spacing.sm, maxWidth: 300,
  },
  orderIdText: { ...typography.bodySmall, color: colors.text.muted, marginBottom: spacing['2xl'] },
  successActions: { width: '100%', gap: spacing.md },
  successBtn: { marginBottom: spacing.sm },
});

export default PaymentScreen;
