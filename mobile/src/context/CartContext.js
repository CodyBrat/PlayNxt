import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import cartService from '../services/cartService';
import { useAuth } from './AuthContext';
import { saveCartData, loadCartData } from '../utils/storage';

const CartContext = createContext(null);

const CART_ACTIONS = {
  SET_CART: 'SET_CART',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_CART: 'CLEAR_CART',
  SET_SUMMARY: 'SET_SUMMARY',
};

const initialState = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  summary: null,
  isLoading: false,
  error: null,
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.SET_CART: {
      const cart = action.payload;
      const items = cart?.items || [];
      const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
      const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      return { ...state, items, totalItems, subtotal, isLoading: false, error: null };
    }
    case CART_ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };
    case CART_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, isLoading: false };
    case CART_ACTIONS.CLEAR_CART:
      return { ...initialState };
    case CART_ACTIONS.SET_SUMMARY:
      return { ...state, summary: action.payload };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated } = useAuth();

  // Fetch cart when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
    }
  }, [isAuthenticated]);

  const fetchCart = useCallback(async () => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.getCart();
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
    } catch (error) {
      // Try loading from local cache
      const cached = await loadCartData();
      if (cached) {
        dispatch({ type: CART_ACTIONS.SET_CART, payload: cached });
      }
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
    }
  }, []);

  const addToCart = useCallback(async (productId, quantity = 1) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.addItem(productId, quantity);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
      return { success: true };
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.updateItem(itemId, quantity);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
      return { success: true };
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const removeFromCart = useCallback(async (itemId) => {
    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      const cart = await cartService.removeItem(itemId);
      dispatch({ type: CART_ACTIONS.SET_CART, payload: cart });
      await saveCartData(cart);
      return { success: true };
    } catch (error) {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await cartService.clearCart();
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }, []);

  const getCartSummary = useCallback(async () => {
    try {
      const summary = await cartService.getSummary();
      dispatch({ type: CART_ACTIONS.SET_SUMMARY, payload: summary });
      return summary;
    } catch (error) {
      return null;
    }
  }, []);

  const value = {
    ...state,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartSummary,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
