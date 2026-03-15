import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

// Auth screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main screens
import HomeScreen from '../screens/home/HomeScreen';
import SearchScreen from '../screens/search/SearchScreen';
import CartScreen from '../screens/cart/CartScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

// Product screens
import ProductListScreen from '../screens/product/ProductListScreen';
import ProductDetailScreen from '../screens/product/ProductDetailScreen';

// Checkout screens
import AddressScreen from '../screens/checkout/AddressScreen';
import OrderSummaryScreen from '../screens/checkout/OrderSummaryScreen';
import PaymentScreen from '../screens/checkout/PaymentScreen';

// Order screens
import OrderHistoryScreen from '../screens/orders/OrderHistoryScreen';
import OrderDetailScreen from '../screens/orders/OrderDetailScreen';

// Wishlist
import WishlistScreen from '../screens/wishlist/WishlistScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = { headerShown: false, contentStyle: { backgroundColor: colors.dark.bg } };

const TabIcon = ({ icon, label, focused }) => (
  <View style={tabStyles.container}>
    <Text style={[tabStyles.icon, focused && tabStyles.iconActive]}>{icon}</Text>
    <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
  </View>
);

const tabStyles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', paddingTop: 8 },
  icon: { fontSize: 22, marginBottom: 2 },
  iconActive: { fontSize: 24 },
  label: { ...typography.caption, color: colors.text.muted, fontSize: 10 },
  labelActive: { color: colors.primary[400], fontWeight: '600' },
});

// Main tab navigator
const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: colors.dark.surface,
        borderTopColor: colors.dark.border,
        borderTopWidth: 1,
        height: 65,
        paddingBottom: 8,
      },
      tabBarShowLabel: false,
    }}
  >
    <Tab.Screen
      name="HomeTab"
      component={HomeScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🏠" label="Home" focused={focused} /> }}
    />
    <Tab.Screen
      name="SearchTab"
      component={SearchScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🔍" label="Search" focused={focused} /> }}
    />
    <Tab.Screen
      name="CartTab"
      component={CartScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🛒" label="Cart" focused={focused} /> }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon icon="👤" label="Profile" focused={focused} /> }}
    />
  </Tab.Navigator>
);

// Auth stack
const AuthStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

// Main app stack
const AppStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen name="Home" component={MainTabs} />
    <Stack.Screen name="ProductList" component={ProductListScreen} />
    <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
    <Stack.Screen name="Cart" component={CartScreen} />
    <Stack.Screen name="Search" component={SearchScreen} />
    <Stack.Screen name="Address" component={AddressScreen} />
    <Stack.Screen name="OrderSummary" component={OrderSummaryScreen} />
    <Stack.Screen name="Payment" component={PaymentScreen} />
    <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
    <Stack.Screen name="Wishlist" component={WishlistScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading PlayNxt..." />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;
