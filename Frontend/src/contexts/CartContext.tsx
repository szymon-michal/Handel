import React, { createContext, useContext, useState, useEffect } from 'react';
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
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

const GUEST_CART_TOKEN_KEY = 'dek_guest_cart_token';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const [guestCartToken, setGuestCartToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(GUEST_CART_TOKEN_KEY);
  });

  // helper: utworzenie koszyka gościa przy pierwszej akcji
  const ensureGuestCart = async (): Promise<string | null> => {
    if (isAuthenticated) return null;

    if (guestCartToken) {
      return guestCartToken;
    }

    try {
      const sessionId = `guest-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const response = await apiClient.cart.createGuestCart(sessionId);

      const tokenFromResponse =
        (response as any).data?.cartToken ?? (response as any).cartToken;

      if (!tokenFromResponse) {
        console.warn('Cart created but no cartToken returned from backend');
        return null;
      }

      localStorage.setItem(GUEST_CART_TOKEN_KEY, tokenFromResponse);
      setGuestCartToken(tokenFromResponse);
      return tokenFromResponse;
    } catch (error) {
      console.error('Failed to create guest cart:', error);
      return null;
    }
  };

  const refreshCart = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.cart.getCart(
        isAuthenticated ? null : guestCartToken
      );
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  };

  const mergeGuestCart = async () => {
    if (!guestCartToken) return;

    try {
      setIsLoading(true);
      const response = await apiClient.cart.mergeCart(guestCartToken);
      setCart(response.data);

      localStorage.removeItem(GUEST_CART_TOKEN_KEY);
      setGuestCartToken(null);
    } catch (error) {
      console.error('Failed to merge cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Po zmianie auth/guest token – odśwież koszyk
  useEffect(() => {
    // Zalogowany bez guestCartToken -> pobierz koszyk użytkownika
    if (isAuthenticated && !guestCartToken) {
      void refreshCart();
      return;
    }

    // Gość z istniejącym tokenem -> pobierz koszyk gościa
    if (!isAuthenticated && guestCartToken) {
      void refreshCart();
    }
  }, [isAuthenticated, guestCartToken]);

  // Po zalogowaniu z istniejącym koszykiem gościa -> merge
  useEffect(() => {
    if (isAuthenticated && guestCartToken) {
      void mergeGuestCart();
    }
  }, [isAuthenticated, guestCartToken]);

  const addToCart = async (productId: string, variantId?: string, quantity: number = 1) => {
    try {
      setIsLoading(true);

      let tokenToUse: string | null = null;
      if (!isAuthenticated) {
        tokenToUse = await ensureGuestCart();
      }

      await apiClient.cart.addItem(
        { productId, variantId, quantity },
        isAuthenticated ? null : tokenToUse
      );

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
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
