import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import OrderCard from '../../components/order/OrderCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import orderService from '../../services/orderService';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Active' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const OrderHistoryScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async (refresh = false) => {
    try {
      if (!refresh) setIsLoading(true);
      setError(null);

      const params = { limit: 20 };
      if (activeFilter !== 'all') params.status = activeFilter;

      const data = await orderService.getOrders(params);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleRefresh = () => { setIsRefreshing(true); fetchOrders(true); };

  if (isLoading) return <LoadingSpinner fullScreen message="Loading orders..." />;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header
        title="My Orders"
        leftIcon={<Text style={styles.backIcon}>←</Text>}
        leftAction={() => navigation.goBack()}
      />
      {/* Filters */}
      <View style={styles.filterBar}>
        {STATUS_FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[styles.filterChip, activeFilter === filter.key && styles.filterChipActive]}
            onPress={() => setActiveFilter(filter.key)}
          >
            <Text style={[styles.filterText, activeFilter === filter.key && styles.filterTextActive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={orders}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() => navigation.navigate('OrderDetail', { orderId: item._id })}
          />
        )}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.primary[500]} />
        }
        ListEmptyComponent={
          <ErrorMessage message="No orders found" detail="Your orders will appear here" icon="📋" />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  backIcon: { fontSize: 20, color: colors.text.primary },
  filterBar: { flexDirection: 'row', paddingHorizontal: spacing.base, paddingVertical: spacing.md, gap: spacing.sm },
  filterChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2,
    borderRadius: spacing.radius.full, backgroundColor: colors.dark.surface,
    borderWidth: 1, borderColor: colors.dark.border,
  },
  filterChipActive: { backgroundColor: colors.primary[600], borderColor: colors.primary[600] },
  filterText: { ...typography.bodySmall, color: colors.text.tertiary, fontWeight: '500' },
  filterTextActive: { color: colors.white },
  listContent: { padding: spacing.base, flexGrow: 1 },
});

export default OrderHistoryScreen;
