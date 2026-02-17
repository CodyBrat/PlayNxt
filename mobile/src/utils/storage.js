import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = '@playnxt_';

/**
 * Save data to AsyncStorage
 */
export const saveData = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(`${STORAGE_PREFIX}${key}`, jsonValue);
    return true;
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
    return false;
  }
};

/**
 * Load data from AsyncStorage
 */
export const loadData = async (key) => {
  try {
    const jsonValue = await AsyncStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Error loading ${key}:`, error);
    return null;
  }
};

/**
 * Remove data from AsyncStorage
 */
export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    return true;
  } catch (error) {
    console.error(`Error removing ${key}:`, error);
    return false;
  }
};

/**
 * Clear all app data
 */
export const clearAllData = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const appKeys = keys.filter((key) => key.startsWith(STORAGE_PREFIX));
    await AsyncStorage.multiRemove(appKeys);
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

/**
 * Save user data
 */
export const saveUserData = (userData) => saveData('user', userData);
export const loadUserData = () => loadData('user');
export const clearUserData = () => removeData('user');

/**
 * Save cart data
 */
export const saveCartData = (cartData) => saveData('cart', cartData);
export const loadCartData = () => loadData('cart');
export const clearCartData = () => removeData('cart');

/**
 * Save recent searches
 */
export const saveRecentSearches = (searches) => saveData('recent_searches', searches);
export const loadRecentSearches = () => loadData('recent_searches');

export default {
  saveData,
  loadData,
  removeData,
  clearAllData,
};
