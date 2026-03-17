import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import wishlistService from '../services/wishlistService';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) fetchWishlist();
    else setItems([]);
  }, [isAuthenticated]);

  const fetchWishlist = useCallback(async () => {
    try {
      setIsLoading(true);
      const wishlist = await wishlistService.getWishlist();
      setItems(wishlist.products || []);
    } catch (e) { setItems([]); }
    finally { setIsLoading(false); }
  }, []);

  const addItem = useCallback(async (productId) => {
    try {
      await wishlistService.addToWishlist(productId);
      await fetchWishlist();
      return { success: true };
    } catch (e) { return { success: false, error: e.message }; }
  }, [fetchWishlist]);

  const removeItem = useCallback(async (productId) => {
    try {
      await wishlistService.removeFromWishlist(productId);
      setItems((prev) => prev.filter((p) => p.product?._id !== productId));
      return { success: true };
    } catch (e) { return { success: false, error: e.message }; }
  }, []);

  const isInWishlist = useCallback((productId) => {
    return items.some((p) => p.product?._id === productId || p.product === productId);
  }, [items]);

  return (
    <WishlistContext.Provider value={{ items, isLoading, fetchWishlist, addItem, removeItem, isInWishlist, count: items.length }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
};
