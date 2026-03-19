import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Input from '../common/Input';
import Button from '../common/Button';
import Card from '../common/Card';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const ReviewForm = ({ onSubmit, isLoading = false }) => {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (rating === 0) { setError('Please select a rating'); return; }
    if (!comment.trim()) { setError('Please write a review'); return; }
    setError('');
    onSubmit({ rating, title, comment });
  };

  return (
    <Card style={styles.container}>
      <Text style={styles.title}>Write a Review</Text>

      <Text style={styles.label}>Rating</Text>
      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => setRating(star)}>
            <Text style={[styles.star, star <= rating && styles.starActive]}>★</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Input label="Title (Optional)" value={title} onChangeText={setTitle}
        placeholder="Summarize your experience" maxLength={200} />

      <Input label="Your Review" value={comment} onChangeText={setComment}
        placeholder="Share your thoughts about this product..."
        multiline numberOfLines={4} maxLength={2000} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Submit Review" onPress={handleSubmit} loading={isLoading} fullWidth />
    </Card>
  );
};

const styles = StyleSheet.create({
  container: { padding: spacing.xl },
  title: { ...typography.h4, color: colors.text.primary, marginBottom: spacing.base },
  label: { ...typography.label, color: colors.text.secondary, marginBottom: spacing.sm },
  starRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  star: { fontSize: 32, color: colors.dark.borderLight },
  starActive: { color: colors.accent.amber },
  error: { ...typography.bodySmall, color: colors.status.error, marginBottom: spacing.md },
});

export default ReviewForm;
