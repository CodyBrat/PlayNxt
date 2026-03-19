import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { formatRelativeTime } from '../../utils/formatters';

const ReviewCard = memo(({ review }) => {
  const { user, rating, title, comment, isVerifiedPurchase, createdAt } = review;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.firstName?.[0] || 'U'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user?.firstName} {user?.lastName?.[0]}.</Text>
            <Text style={styles.date}>{formatRelativeTime(createdAt)}</Text>
          </View>
        </View>
        {isVerifiedPurchase && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedText}>✓ Verified</Text>
          </View>
        )}
      </View>

      <View style={styles.ratingRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Text key={star} style={[styles.star, star <= rating && styles.starFilled]}>★</Text>
        ))}
      </View>

      {title && <Text style={styles.title}>{title}</Text>}
      <Text style={styles.comment}>{comment}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.lg,
    padding: spacing.base, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.dark.border,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary[600],
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  userName: { ...typography.label, color: colors.text.primary, fontSize: 13 },
  date: { ...typography.caption, color: colors.text.muted },
  verifiedBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)', paddingHorizontal: spacing.sm,
    paddingVertical: 2, borderRadius: spacing.radius.xs,
  },
  verifiedText: { ...typography.caption, color: colors.status.success, fontWeight: '600', fontSize: 10 },
  ratingRow: { flexDirection: 'row', gap: 2, marginBottom: spacing.sm },
  star: { fontSize: 14, color: colors.dark.borderLight },
  starFilled: { color: colors.accent.amber },
  title: { ...typography.label, color: colors.text.primary, marginBottom: spacing.xs },
  comment: { ...typography.body, color: colors.text.secondary, lineHeight: 22 },
});

ReviewCard.displayName = 'ReviewCard';
export default ReviewCard;
