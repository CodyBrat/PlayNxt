import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Modal, Animated,
} from 'react-native';
import Button from '../common/Button';
import couponService from '../../services/couponService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice } from '../../utils/formatters';

const CouponInput = ({ onApply, onRemove, appliedCoupon, cartSubtotal }) => {
  const [code, setCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState('');
  const [showCoupons, setShowCoupons] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const coupons = await couponService.getCoupons();
      setAvailableCoupons(coupons);
    } catch (e) { /* ignore */ }
  };

  const handleApply = async (couponCode = code) => {
    if (!couponCode.trim()) { setError('Enter a coupon code'); return; }
    try {
      setIsApplying(true); setError('');
      const result = await couponService.applyCoupon(couponCode.trim());
      onApply?.(result);
      setCode('');
      setShowCoupons(false);
    } catch (e) {
      setError(e.message || 'Invalid coupon');
    } finally {
      setIsApplying(false);
    }
  };

  const handleRemove = async () => {
    try {
      await couponService.removeCoupon();
      onRemove?.();
    } catch (e) { /* ignore */ }
  };

  if (appliedCoupon) {
    return (
      <View style={styles.appliedContainer}>
        <View style={styles.appliedInfo}>
          <View style={styles.appliedBadge}>
            <Text style={styles.appliedIcon}>🎟️</Text>
            <Text style={styles.appliedCode}>{appliedCoupon.couponCode}</Text>
          </View>
          <Text style={styles.appliedDiscount}>
            −{formatPrice(appliedCoupon.discount)} saved
          </Text>
        </View>
        <TouchableOpacity onPress={handleRemove} style={styles.removeBtn}>
          <Text style={styles.removeText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={code}
          onChangeText={(v) => { setCode(v.toUpperCase()); setError(''); }}
          placeholder="Enter coupon code"
          placeholderTextColor={colors.text.muted}
          autoCapitalize="characters"
          returnKeyType="done"
          onSubmitEditing={() => handleApply()}
        />
        <Button
          title="Apply"
          size="small"
          onPress={() => handleApply()}
          loading={isApplying}
          disabled={!code.trim()}
          style={styles.applyBtn}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.viewCouponsBtn} onPress={() => setShowCoupons(true)}>
        <Text style={styles.viewCouponsText}>🎟️ View Available Coupons</Text>
      </TouchableOpacity>

      {/* Coupons modal */}
      <Modal visible={showCoupons} transparent animationType="slide" onRequestClose={() => setShowCoupons(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Available Coupons</Text>
              <TouchableOpacity onPress={() => setShowCoupons(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={availableCoupons}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => {
                const eligible = cartSubtotal >= item.minOrderAmount;
                return (
                  <View style={[styles.couponCard, !eligible && styles.couponCardDisabled]}>
                    <View style={styles.couponLeft}>
                      <Text style={styles.couponCode}>{item.code}</Text>
                      <Text style={styles.couponDesc}>{item.description}</Text>
                      {item.minOrderAmount > 0 && (
                        <Text style={styles.couponMin}>Min order: {formatPrice(item.minOrderAmount)}</Text>
                      )}
                    </View>
                    <TouchableOpacity
                      style={[styles.couponApplyBtn, !eligible && styles.couponApplyDisabled]}
                      onPress={() => eligible && handleApply(item.code)}
                      disabled={!eligible}
                    >
                      <Text style={[styles.couponApplyText, !eligible && styles.couponApplyTextDisabled]}>
                        {eligible ? 'Apply' : 'Ineligible'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>No coupons available right now</Text>
                </View>
              }
              contentContainerStyle={styles.couponList}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: spacing.base },
  inputRow: { flexDirection: 'row', gap: spacing.sm },
  input: {
    flex: 1, ...typography.body, color: colors.text.primary,
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.md,
    paddingHorizontal: spacing.base, paddingVertical: spacing.md,
    borderWidth: 1, borderColor: colors.dark.border,
  },
  applyBtn: { paddingHorizontal: spacing.xl },
  error: { ...typography.caption, color: colors.status.error, marginTop: spacing.xs, marginLeft: spacing.xs },
  viewCouponsBtn: { marginTop: spacing.md, alignItems: 'center' },
  viewCouponsText: { ...typography.label, color: colors.primary[400], fontSize: 13 },
  appliedContainer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.08)', borderRadius: spacing.radius.md,
    padding: spacing.md, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.2)',
    marginBottom: spacing.base,
  },
  appliedInfo: { flex: 1 },
  appliedBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  appliedIcon: { fontSize: 14 },
  appliedCode: { ...typography.label, color: colors.status.success },
  appliedDiscount: { ...typography.bodySmall, color: colors.status.success, marginTop: 2 },
  removeBtn: { padding: spacing.sm },
  removeText: { fontSize: 16, color: colors.text.muted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: colors.dark.bg, borderTopLeftRadius: spacing.radius.xl,
    borderTopRightRadius: spacing.radius.xl, maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: spacing.xl, borderBottomWidth: 1, borderBottomColor: colors.dark.border,
  },
  modalTitle: { ...typography.h3, color: colors.text.primary },
  closeBtn: { fontSize: 20, color: colors.text.muted, padding: spacing.xs },
  couponList: { padding: spacing.base },
  couponCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.md,
    padding: spacing.base, marginBottom: spacing.md, borderWidth: 1,
    borderColor: colors.dark.border, borderLeftWidth: 4, borderLeftColor: colors.primary[500],
  },
  couponCardDisabled: { opacity: 0.5, borderLeftColor: colors.dark.borderLight },
  couponLeft: { flex: 1, marginRight: spacing.md },
  couponCode: { ...typography.label, color: colors.primary[400], letterSpacing: 1 },
  couponDesc: { ...typography.bodySmall, color: colors.text.secondary, marginTop: 2 },
  couponMin: { ...typography.caption, color: colors.text.muted, marginTop: spacing.xs },
  couponApplyBtn: {
    paddingHorizontal: spacing.base, paddingVertical: spacing.sm,
    borderRadius: spacing.radius.sm, backgroundColor: colors.primary[600],
  },
  couponApplyDisabled: { backgroundColor: colors.dark.surfaceLight },
  couponApplyText: { ...typography.buttonSmall, color: colors.white },
  couponApplyTextDisabled: { color: colors.text.muted },
  emptyState: { padding: spacing['2xl'], alignItems: 'center' },
  emptyText: { ...typography.body, color: colors.text.muted },
});

export default CouponInput;
