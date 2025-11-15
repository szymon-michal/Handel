import React, { createContext, useContext, useState, useEffect } from 'react';
import { Cart, CartItem } from '../types/api';
import { apiClient } from '../services/api';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
  addToCart: (productId: string, variantId?: string, quantity?: number) => Promise<void>;
  updateCartItem: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    // Generate session ID for guest users
    if (!isAuthenticated && !sessionId) {
      const newSessionId = `guest-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      setSessionId(newSessionId);
      localStorage.setItem('cartSessionId', newSessionId);
    } else if (!isAuthenticated) {
      const storedSessionId = localStorage.getItem('cartSessionId');
      if (storedSessionId) {
        setSessionId(storedSessionId);
      }
    }
  }, [isAuthenticated, sessionId]);

  useEffect(() => {
    if (isAuthenticated || sessionId) {
      refreshCart();
    }
  }, [isAuthenticated, sessionId]);

  useEffect(() => {
    // Merge guest cart when user logs in
    if (isAuthenticated && sessionId) {
      mergeGuestCart();
    }
  }, [isAuthenticated, user, sessionId]);

  const mergeGuestCart = async () => {
    if (!sessionId) return;
    
    try {
      await apiClient.cart.mergeCart(sessionId);
      localStorage.removeItem('cartSessionId');
      setSessionId(null);
      await refreshCart();
    } catch (error) {
      console.error('Failed to merge cart:', error);
    }
  };

  const refreshCart = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.cart.getCart(isAuthenticated ? undefined : sessionId || undefined);
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = async (productId: string, variantId?: string, quantity: number = 1) => {
    try {
      setIsLoading(true);
      await apiClient.cart.addItem({
        productId,
        variantId,
        quantity,
        sessionId: isAuthenticated ? undefined : sessionId || undefined,
      });
      await refreshCart();
    } catch (error) {
      console.error('Failed to add to cart:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateCartItem = async (itemId: string, quantity: number) => {
    try {
      setIsLoading(true);
      await apiClient.cart.updateItem(itemId, { quantity });
      await refreshCart();
    } catch (error) {
      console.error('Failed to update cart item:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromCart = async (itemId: string) => {
    try {
      setIsLoading(true);
      await apiClient.cart.removeItem(itemId);
      await refreshCart();
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = () => {
    setCart(null);
    if (!isAuthenticated) {
      localStorage.removeItem('cartSessionId');
      setSessionId(null);
    }
  };

  const value = {
    cart,
    isLoading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};