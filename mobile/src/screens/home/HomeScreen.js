import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProductCard from '../../components/product/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import productService from '../../services/productService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);

  const fetchHomeData = useCallback(async () => {
    try {
      const [featured, arrivals, cats] = await Promise.all([
        productService.getFeaturedProducts(6),
        productService.getProducts({ sort: '-createdAt', limit: 8 }),
        productService.getCategories(),
      ]);

      setFeaturedProducts(featured);
      setNewArrivals(arrivals.products || []);
      setCategories(cats);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchHomeData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const renderHeroSection = () => (
    <View style={styles.heroSection}>
      <View style={styles.heroBg}>
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>NEW COLLECTION</Text>
          <Text style={styles.heroTitle}>Discover{'\n'}Premium Products</Text>
          <Text style={styles.heroSubtitle}>
            Up to 40% off on selected items
          </Text>
          <TouchableOpacity
            style={styles.heroButton}
            onPress={() => navigation.navigate('ProductList', { categoryName: 'All Products' })}
          >
            <Text style={styles.heroButtonText}>Shop Now →</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.heroDecoration}>
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />
        </View>
      </View>
    </View>
  );

  const renderCategories = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat._id}
            style={styles.categoryCard}
            onPress={() =>
              navigation.navigate('ProductList', {
                categoryId: cat._id,
                categoryName: cat.name,
              })
            }
          >
            <View style={styles.categoryIcon}>
              <Text style={styles.categoryEmoji}>
                {cat.image ? '🏷️' : '📦'}
              </Text>
            </View>
            <Text style={styles.categoryName} numberOfLines={1}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderProductSection = (title, products, showSeeAll = true) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {showSeeAll && (
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductList', { categoryName: title })}
          >
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={products}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.productList}
        renderItem={({ item }) => (
          <View style={styles.productCardWrapper}>
            <ProductCard
              product={item}
              onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
            />
          </View>
        )}
        keyExtractor={(item) => item._id}
      />
    </View>
  );

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading PlayNxt..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary[500]}
          />
        }
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>
              {user?.firstName || 'Shopper'} 👋
            </Text>
          </View>
          <View style={styles.topBarRight}>
            <TouchableOpacity
              style={styles.topBarButton}
              onPress={() => navigation.navigate('Search')}
            >
              <Text style={styles.topBarIcon}>🔍</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.topBarButton}
              onPress={() => navigation.navigate('Cart')}
            >
              <Text style={styles.topBarIcon}>🛒</Text>
            </TouchableOpacity>
          </View>
        </View>

        {renderHeroSection()}
        {categories.length > 0 && renderCategories()}
        {featuredProducts.length > 0 && renderProductSection('Featured Products', featuredProducts)}
        {newArrivals.length > 0 && renderProductSection('New Arrivals', newArrivals)}

        <View style={{ height: spacing['4xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.dark.bg,
  },
  scrollView: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
  },
  greeting: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  userName: {
    ...typography.h3,
    color: colors.text.primary,
    marginTop: 2,
  },
  topBarRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  topBarButton: {
    width: 44,
    height: 44,
    borderRadius: spacing.radius.full,
    backgroundColor: colors.dark.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  topBarIcon: {
    fontSize: 18,
  },
  heroSection: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  heroBg: {
    backgroundColor: colors.primary[700],
    borderRadius: spacing.radius.xl,
    padding: spacing.xl,
    overflow: 'hidden',
    minHeight: 180,
    justifyContent: 'center',
    position: 'relative',
  },
  heroContent: {
    zIndex: 1,
  },
  heroLabel: {
    ...typography.labelSmall,
    color: colors.primary[200],
    marginBottom: spacing.sm,
  },
  heroTitle: {
    ...typography.h1,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  heroSubtitle: {
    ...typography.body,
    color: colors.primary[200],
    marginBottom: spacing.base,
  },
  heroButton: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: spacing.radius.full,
    alignSelf: 'flex-start',
  },
  heroButtonText: {
    ...typography.label,
    color: colors.primary[700],
  },
  heroDecoration: {
    position: 'absolute',
    right: -20,
    top: -20,
  },
  heroCircle1: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroCircle2: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    position: 'absolute',
    right: 50,
    top: 60,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.base,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text.primary,
  },
  seeAll: {
    ...typography.label,
    color: colors.primary[400],
  },
  categoryList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  categoryCard: {
    alignItems: 'center',
    width: 80,
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: spacing.radius.lg,
    backgroundColor: colors.dark.surface,
    borderWidth: 1,
    borderColor: colors.dark.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryName: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  productList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  productCardWrapper: {
    width: (SCREEN_WIDTH - spacing.xl * 2 - spacing.md) / 2,
  },
});

export default HomeScreen;
