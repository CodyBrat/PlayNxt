import { Linking, Share, Platform } from 'react-native';

const APP_SCHEME = 'playnxt';
const WEB_BASE = 'https://playnxt.com';

/**
 * Deep linking configuration for React Navigation
 */
export const linkingConfig = {
  prefixes: [`${APP_SCHEME}://`, WEB_BASE],
  config: {
    screens: {
      Home: {
        screens: {
          HomeTab: 'home',
          SearchTab: 'search',
          CartTab: 'cart',
          ProfileTab: 'profile',
        },
      },
      ProductDetail: 'product/:productId',
      ProductList: 'category/:categoryId',
      OrderDetail: 'order/:orderId',
      Cart: 'cart',
      Search: 'search',
    },
  },
};

/**
 * Generate a deep link URL for a product
 */
export const getProductLink = (productId, slug) => {
  return `${WEB_BASE}/product/${slug || productId}`;
};

/**
 * Share a product
 */
export const shareProduct = async (product) => {
  try {
    const url = getProductLink(product._id, product.slug);
    const message = `Check out ${product.name} on PlayNxt!`;
    const price = `₹${product.price.toLocaleString('en-IN')}`;

    const result = await Share.share({
      title: product.name,
      message: Platform.OS === 'ios'
        ? message
        : `${message}\n${price}\n${url}`,
      url: Platform.OS === 'ios' ? url : undefined,
    });

    return result.action === Share.sharedAction;
  } catch (error) {
    console.error('Share error:', error);
    return false;
  }
};

/**
 * Handle incoming deep link
 */
export const handleDeepLink = (url) => {
  if (!url) return null;

  // Parse the URL to extract route info
  const parsed = url.replace(`${APP_SCHEME}://`, '').replace(`${WEB_BASE}/`, '');
  const parts = parsed.split('/');

  if (parts[0] === 'product' && parts[1]) {
    return { screen: 'ProductDetail', params: { productId: parts[1] } };
  }
  if (parts[0] === 'category' && parts[1]) {
    return { screen: 'ProductList', params: { categoryId: parts[1] } };
  }
  if (parts[0] === 'order' && parts[1]) {
    return { screen: 'OrderDetail', params: { orderId: parts[1] } };
  }

  return null;
};

/**
 * Open external URL
 */
export const openUrl = async (url) => {
  const supported = await Linking.canOpenURL(url);
  if (supported) {
    await Linking.openURL(url);
  }
};

export default {
  linkingConfig,
  getProductLink,
  shareProduct,
  handleDeepLink,
  openUrl,
};
