import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import ProductCard from '../../components/product/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useWishlist } from '../../context/WishlistContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const WishlistScreen = ({ navigation }) => {
  const { items, isLoading, fetchWishlist } = useWishlist();

  const renderProduct = ({ item, index }) => (
    <View style={[styles.productWrapper, index % 2 === 0 ? { marginRight: spacing.sm } : { marginLeft: spacing.sm }]}>
      <ProductCard
        product={item.product}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.product._id })}
      />
    </View>
  );

  if (isLoading && items.length === 0) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="Wishlist"
        subtitle={items.length > 0 ? `${items.length} items` : undefined}
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      <FlatList
        data={items}
        renderItem={renderProduct}
        keyExtractor={(item) => item.product?._id || item._id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchWishlist} tintColor={colors.primary[500]} />}
        ListEmptyComponent={
          <ErrorMessage message="Your wishlist is empty" detail="Save items you love for later" icon="❤️" />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  content: { padding: spacing.base, flexGrow: 1 },
  row: { justifyContent: 'space-between' },
  productWrapper: { width: '48%', marginBottom: spacing.base },
});

export default WishlistScreen;
