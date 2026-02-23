import React from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import ProductCard from './ProductCard';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const ProductGrid = ({
  products,
  onProductPress,
  numColumns = 2,
  title,
  subtitle,
  headerRight,
  ListEmptyComponent,
  contentContainerStyle,
  ...props
}) => {
  const renderItem = ({ item, index }) => (
    <View
      style={[
        styles.itemWrapper,
        { width: `${(100 / numColumns) - 2}%` },
        index % numColumns !== numColumns - 1 && styles.itemGap,
      ]}
    >
      <ProductCard
        product={item}
        onPress={() => onProductPress?.(item)}
      />
    </View>
  );

  const renderHeader = () => {
    if (!title) return null;
    return (
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {headerRight}
      </View>
    );
  };

  return (
    <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      numColumns={numColumns}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={
        ListEmptyComponent || (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        )
      }
      contentContainerStyle={[styles.content, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.screenHorizontal,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  row: {
    justifyContent: 'space-between',
  },
  itemWrapper: {
    marginBottom: spacing.base,
  },
  itemGap: {
    marginRight: spacing.md,
  },
  empty: {
    padding: spacing['3xl'],
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.text.muted,
  },
});

export default ProductGrid;
