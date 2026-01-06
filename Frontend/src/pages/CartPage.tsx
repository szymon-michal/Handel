import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { CartItem } from '../components/cart/CartItem';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const toNumber = (value?: number | string) => {
  if (value === undefined || value === null) return 0;
  const parsed = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatCurrency = (value?: number | string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(toNumber(value));

export const CartPage: React.FC = () => {
  const { cart, updateCartItem, removeFromCart, isLoading } = useCart();
  const { isAuthenticated } = useAuth();

  const computedItemCount = cart?.items?.reduce((sum, item) => sum + (item.quantity ?? 0), 0) ?? 0;
  const itemCount = cart?.itemCount ?? computedItemCount;
  const hasPendingQuote = cart?.hasPendingCustomDesign || cart?.items?.some((item) => item.isPendingQuote) || false;
  const itemsSubtotal = cart?.items?.length
    ? (cart.itemsAmount !== undefined
        ? toNumber(cart.itemsAmount)
        : cart.items.reduce(
            (sum, item) => sum + ((item.totalPrice ?? item.unitPrice * item.quantity) || 0),
            0
          ))
    : 0;
  const shippingEstimate = cart?.shippingCostEstimate !== undefined ? toNumber(cart.shippingCostEstimate) : 0;
  const totalFromApi = cart?.totalAmount !== undefined ? toNumber(cart.totalAmount) : undefined;
  const orderTotal = totalFromApi ?? itemsSubtotal + shippingEstimate;
  const lastUpdated = cart?.updatedAt ? new Date(cart.updatedAt).toLocaleString() : null;
  const needsAuth = !isAuthenticated && itemCount > 0;
  const checkoutLink = isAuthenticated ? (hasPendingQuote ? '#' : '/checkout') : '/login';
  const checkoutLabel = hasPendingQuote
    ? 'Czekamy na wycenę custom'
    : isAuthenticated
      ? 'Proceed to checkout'
      : 'Log in to checkout';

  if (isLoading) {
    return (
      <div className="bg-light-gray min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (!cart || itemCount === 0) {
    return (
      <div className="bg-light-gray min-h-[70vh] py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 items-center bg-white border rounded-2xl shadow-sm p-10">
            <div>
              <div className="w-16 h-16 bg-coral/10 border border-coral/20 rounded-full flex items-center justify-center mb-6">
                <ShoppingBag className="h-8 w-8 text-coral" />
              </div>
              <h1 className="text-3xl font-bold text-navy mb-3">Your cart is empty</h1>
              <p className="text-gray-600 mb-8 max-w-xl">
                Browse our latest designs and add products to your cart. We will keep your selections here
                so they are ready when you return.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/products">
                  <Button size="lg">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Start shopping
                  </Button>
                </Link>
                <Link to="/categories">
                  <Button variant="outline" size="lg">
                    Explore categories
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-light-gray rounded-xl border border-dashed border-gray-200 p-6 space-y-4">
              <div className="flex items-start space-x-3">
                <ShieldCheck className="h-5 w-5 text-navy mt-0.5" />
                <div>
                  <p className="font-semibold text-navy">Secure checkout</p>
                  <p className="text-sm text-gray-600">Payments are protected and encrypted when you are ready to order.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Truck className="h-5 w-5 text-navy mt-0.5" />
                <div>
                  <p className="font-semibold text-navy">Fast delivery</p>
                  <p className="text-sm text-gray-600">Trackable shipping options with clear delivery timelines.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Sparkles className="h-5 w-5 text-navy mt-0.5" />
                <div>
                  <p className="font-semibold text-navy">Saved selections</p>
                  <p className="text-sm text-gray-600">Add items now and we will keep them for you even if you continue later.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light-gray min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm uppercase tracking-wide text-gray-500">Cart overview</p>
            <h1 className="text-3xl font-bold text-navy">Review your items</h1>
            <p className="text-gray-600">{itemCount} {itemCount === 1 ? 'item' : 'items'} in your bag</p>
          </div>
          <div className="flex items-center space-x-3 text-sm font-medium text-gray-700">
            <span className="px-3 py-1 rounded-full bg-white border">1. Cart</span>
            <span className="px-3 py-1 rounded-full border border-dashed">2. Delivery</span>
            <span className="px-3 py-1 rounded-full border border-dashed">3. Payment</span>
          </div>
        </div>

        {needsAuth && (
          <div className="bg-white border border-coral/30 rounded-xl p-5 mb-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-full bg-coral/10 flex items-center justify-center">
                <Lock className="h-5 w-5 text-coral" />
              </div>
              <div>
                <p className="font-semibold text-navy">Log in to secure your cart</p>
                <p className="text-sm text-gray-600">Create an account or sign in to save your cart across devices and finish checkout.</p>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Link to="/login">
                <Button size="sm">Log in</Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" size="sm">Create account</Button>
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
              {cart.items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateCartItem}
                  onRemove={removeFromCart}
                  loading={isLoading}
                />
              ))}
            </div>

            <div className="bg-white rounded-xl border shadow-sm p-4 flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <Clock3 className="h-4 w-4" />
                <span>Last updated</span>
              </div>
              <span className="font-medium text-navy">{lastUpdated ?? 'Just now'}</span>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl border shadow-sm p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-navy mb-4">Order summary</h3>

              {hasPendingQuote && (
                <div className="mb-4 flex items-start space-x-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  <Clock3 className="h-4 w-4 mt-0.5" />
                  <span>Masz projekt custom w koszyku. Zamówienie będzie dostępne po wycenie – na razie nie można sfinalizować zakupu.</span>
                </div>
              )}

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Items ({itemCount})</span>
                  <span className="font-medium text-navy">{formatCurrency(itemsSubtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping estimate</span>
                  <span className="font-medium text-navy">{shippingEstimate > 0 ? formatCurrency(shippingEstimate) : 'Calculated at checkout'}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-semibold text-navy">
                  <span>Total</span>
                  <span>{formatCurrency(orderTotal)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <Link to={checkoutLink} className="block" aria-disabled={hasPendingQuote}>
                  <Button size="lg" className="w-full" disabled={hasPendingQuote}>
                    {checkoutLabel}
                  </Button>
                </Link>
                <Link to="/products" className="block">
                  <Button variant="outline" size="lg" className="w-full">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Continue shopping
                  </Button>
                </Link>
              </div>

              <div className="mt-6 pt-4 border-t space-y-2 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="h-4 w-4 text-navy" />
                  <span>Secure and encrypted checkout</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Truck className="h-4 w-4 text-navy" />
                  <span>Real-time shipping calculation</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-navy" />
                  <span>Easy returns within 30 days</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border shadow-sm p-5 space-y-3">
              <div className="flex items-center space-x-3">
                <Sparkles className="h-5 w-5 text-coral" />
                <div>
                  <p className="font-semibold text-navy">Need inspiration?</p>
                  <p className="text-sm text-gray-600">Browse categories to complement what is already in your cart.</p>
                </div>
              </div>
              <div className="flex gap-3 flex-wrap">
                <Link to="/categories">
                  <Button variant="outline" size="sm">Categories</Button>
                </Link>
                <Link to="/custom-designs">
                  <Button variant="ghost" size="sm">Custom designs</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};