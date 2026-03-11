import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatPrice, formatDate, formatOrderStatus, getOrderStatusColor } from '../../utils/formatters';

const OrderCard = memo(({ order, onPress }) => {
  const statusColor = getOrderStatusColor(order.status);
  const firstItem = order.items?.[0];

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderNumber}>{order.orderNumber}</Text>
          <Text style={styles.date}>{formatDate(order.createdAt)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {formatOrderStatus(order.status)}
          </Text>
        </View>
      </View>

      <View style={styles.itemsPreview}>
        {order.items?.slice(0, 3).map((item, idx) => (
          <View key={idx} style={styles.itemThumb}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.thumbImage} />
            ) : (
              <Text style={styles.thumbEmoji}>📦</Text>
            )}
          </View>
        ))}
        {order.items?.length > 3 && (
          <View style={styles.moreItems}>
            <Text style={styles.moreText}>+{order.items.length - 3}</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.itemCount}>
          {order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0} items
        </Text>
        <Text style={styles.total}>{formatPrice(order.pricing?.total)}</Text>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.lg,
    padding: spacing.base, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.dark.border,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  orderNumber: { ...typography.label, color: colors.text.primary },
  date: { ...typography.caption, color: colors.text.muted, marginTop: 2 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: spacing.radius.full,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { ...typography.caption, fontWeight: '600' },
  itemsPreview: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  itemThumb: {
    width: 48, height: 48, borderRadius: spacing.radius.sm,
    backgroundColor: colors.dark.surfaceLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  thumbImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  thumbEmoji: { fontSize: 20 },
  moreItems: {
    width: 48, height: 48, borderRadius: spacing.radius.sm,
    backgroundColor: colors.dark.surfaceLight, alignItems: 'center', justifyContent: 'center',
  },
  moreText: { ...typography.caption, color: colors.text.tertiary, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.dark.border },
  itemCount: { ...typography.bodySmall, color: colors.text.tertiary },
  total: { ...typography.priceSmall, color: colors.text.primary },
});

OrderCard.displayName = 'OrderCard';
export default OrderCard;
