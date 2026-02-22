import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import ProductCard from '../../components/product/ProductCard';
import productService from '../../services/productService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const SORT_OPTIONS = [
  { label: 'Newest', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Rating', value: '-ratingsAverage' },
  { label: 'Popular', value: '-totalSold' },
];

const ProductListScreen = ({ navigation, route }) => {
  const categoryId = route?.params?.categoryId;
  const categoryName = route?.params?.categoryName || 'All Products';

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('-createdAt');
  const [page, setPage] = useState(1);

  const fetchProducts = useCallback(
    async (pageNum = 1, refresh = false) => {
      try {
        if (pageNum === 1 && !refresh) setIsLoading(true);
        setError(null);

        const params = {
          page: pageNum,
          limit: 12,
          sort: sortBy,
        };
        if (categoryId) params.category = categoryId;

        const data = await productService.getProducts(params);

        if (pageNum === 1) {
          setProducts(data.products);
        } else {
          setProducts((prev) => [...prev, ...data.products]);
        }
        setPagination(data.pagination);
        setPage(pageNum);
      } catch (err) {
        setError(err.message || 'Failed to load products');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    [categoryId, sortBy]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchProducts(1, true);
  };

  const handleLoadMore = () => {
    if (
      isLoadingMore ||
      !pagination?.hasNextPage
    ) return;
    setIsLoadingMore(true);
    fetchProducts(page + 1);
  };

  const renderProduct = ({ item, index }) => (
    <View style={[styles.productWrapper, index % 2 === 0 ? styles.leftProduct : styles.rightProduct]}>
      <ProductCard
        product={item}
        onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
      />
    </View>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary[500]} />
      </View>
    );
  };

  const renderSortBar = () => (
    <View style={styles.sortBar}>
      <Text style={styles.resultCount}>
        {pagination?.totalProducts || 0} products
      </Text>
      <View style={styles.sortOptions}>
        {SORT_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.sortChip,
              sortBy === option.value && styles.sortChipActive,
            ]}
            onPress={() => {
              setSortBy(option.value);
              setPage(1);
            }}
          >
            <Text
              style={[
                styles.sortChipText,
                sortBy === option.value && styles.sortChipTextActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading products..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        fullScreen
        message="Failed to load products"
        detail={error}
        onRetry={() => fetchProducts()}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title={categoryName}
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      {renderSortBar()}
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary[500]}
            colors={[colors.primary[500]]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <ErrorMessage
            message="No products found"
            detail="Try adjusting your filters"
            icon="🛍️"
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  backIcon: {
    fontSize: 20,
    color: colors.text.primary,
  },
  sortBar: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  resultCount: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginBottom: spacing.sm,
  },
  sortOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sortChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.dark.surface,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  sortChipActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  sortChipText: {
    ...typography.caption,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  sortChipTextActive: {
    color: colors.white,
  },
  listContent: {
    padding: spacing.screenHorizontal,
  },
  row: {
    justifyContent: 'space-between',
  },
  productWrapper: {
    width: '48%',
    marginBottom: spacing.base,
  },
  leftProduct: {},
  rightProduct: {},
  footer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
});

export default ProductListScreen;
