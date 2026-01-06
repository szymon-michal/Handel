import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Cart } from '../types/api';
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
  mergeGuestCart: (guestCartToken: string) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

const GUEST_CART_TOKEN_KEY = 'dekorillo_cart_token';

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const [guestCartToken, setGuestCartToken] = useState<string | null>(() =>
    localStorage.getItem(GUEST_CART_TOKEN_KEY)
  );
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const persistGuestCartToken = useCallback((token: string | null) => {
    if (token) {
      localStorage.setItem(GUEST_CART_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(GUEST_CART_TOKEN_KEY);
    }
    setGuestCartToken(token);
  }, []);

  const ensureGuestCartToken = useCallback(async () => {
    if (isAuthenticated) {
      return null;
    }
    if (guestCartToken) {
      return guestCartToken;
    }
    const response = await apiClient.cart.createGuestCart();
    const cartData = (response as any).data ?? response ?? null;
    const token = cartData?.cartToken ?? null;
    persistGuestCartToken(token);
    return token;
  }, [guestCartToken, isAuthenticated, persistGuestCartToken]);

  const refreshCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = isAuthenticated ? null : await ensureGuestCartToken();
      const response = await apiClient.cart.getCart(isAuthenticated ? undefined : token ?? undefined);
      const cartData = (response as any).data ?? response ?? null;
      setCart(cartData);
    } catch (error) {
      console.error('Failed to refresh cart:', error);
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  }, [ensureGuestCartToken, isAuthenticated]);

  const mergeGuestCart = useCallback(
    async (token: string) => {
      if (!token) return;
      setIsLoading(true);
      try {
        const response = await apiClient.cart.mergeCart(token);
        const cartData = (response as any).data ?? response ?? null;
        setCart(cartData);
        persistGuestCartToken(null);
      } catch (error) {
        console.error('Failed to merge guest cart:', error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [persistGuestCartToken]
  );

  useEffect(() => {
    const syncCart = async () => {
      if (isAuthenticated && guestCartToken) {
        try {
          await mergeGuestCart(guestCartToken);
        } catch {
          await refreshCart();
        }
        return;
      }
      await refreshCart();
    };

    syncCart();
  }, [isAuthenticated, guestCartToken, mergeGuestCart, refreshCart]);

  const addToCart = useCallback(
    async (productId: string | number, variantId?: string | number, quantity = 1) => {
      setIsLoading(true);
      try {
        const token = isAuthenticated ? null : await ensureGuestCartToken();
        await apiClient.cart.addItem(
          { productId, variantId, quantity },
          isAuthenticated ? null : token
        );
        await refreshCart();
      } catch (error) {
        console.error('Failed to add to cart:', error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [ensureGuestCartToken, isAuthenticated, refreshCart]
  );

  const updateCartItem = async (itemId: string, quantity: number) => {
    try {
      setIsLoading(true);
      const tokenToUse = isAuthenticated ? null : guestCartToken;

      await apiClient.cart.updateItem(itemId, { quantity }, tokenToUse);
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
      const tokenToUse = isAuthenticated ? null : guestCartToken;

      await apiClient.cart.removeItem(itemId, tokenToUse);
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
      localStorage.removeItem(GUEST_CART_TOKEN_KEY);
      setGuestCartToken(null);
    }
  };

  const value: CartContextType = {
    cart,
    isLoading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    refreshCart,
    mergeGuestCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
