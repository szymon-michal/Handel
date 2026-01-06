import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, Lock, ShieldCheck, Smartphone, Truck, Wallet } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { apiClient } from '../services/api';

const toNumber = (value?: number | string) => {
  if (value === undefined || value === null) return 0;
  const parsed = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatCurrency = (value?: number | string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(toNumber(value));

export const CheckoutPage: React.FC = () => {
  const { cart, isLoading, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'parcel'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod' | 'blik'>('card');
  const [parcelLocker, setParcelLocker] = useState('');
  const [address, setAddress] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: '',
    phone: '',
    notes: '',
  });
  const [uiNotice, setUiNotice] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState(false);
  const [placing, setPlacing] = useState(false);

  const computedItemCount = useMemo(
    () => cart?.items?.reduce((sum, item) => sum + (item.quantity ?? 0), 0) ?? 0,
    [cart]
  );
  const itemCount = cart?.itemCount ?? computedItemCount;
  const isSuccess = orderComplete || (uiNotice && uiNotice.includes('Zamówienie potwierdzone'));

  const itemsSubtotal = useMemo(() => {
    if (!cart?.items?.length) return 0;
    if (cart.itemsAmount !== undefined) return toNumber(cart.itemsAmount);
    return cart.items.reduce((sum, item) => sum + ((item.totalPrice ?? item.unitPrice * item.quantity) || 0), 0);
  }, [cart]);

  const shippingEstimate = useMemo(() => {
    if (shippingMethod === 'express') return 30;
    if (shippingMethod === 'parcel') return 12;
    if (cart?.shippingCostEstimate !== undefined) return toNumber(cart.shippingCostEstimate);
    return 15;
  }, [cart, shippingMethod]);

  const orderTotal = cart?.totalAmount !== undefined ? toNumber(cart.totalAmount) : itemsSubtotal + shippingEstimate;

  const handlePlaceOrder = async () => {
    if (!cart?.id) {
      setUiNotice('Brak koszyka – odśwież stronę i spróbuj ponownie.');
      return;
    }

    if (shippingMethod === 'parcel' && !parcelLocker.trim()) {
      setUiNotice('Wybierz paczkomat lub przełącz dostawę.');
      return;
    }

    setUiNotice(null);
    setPlacing(true);

    try {
      const shippingMethodBackend = shippingMethod === 'parcel' ? 'PARCEL_LOCKER' : 'COURIER';
      const paymentMethodBackend = paymentMethod.toUpperCase();

      await apiClient.checkout.createOrder({
        cartId: Number(cart.id),
        shippingMethod: shippingMethodBackend,
        paymentMethod: paymentMethodBackend,
        parcelLockerId: shippingMethod === 'parcel' ? Number(parcelLocker) || undefined : undefined,
        shippingAddress: {
          firstName: user?.firstName || 'Klient',
          lastName: user?.lastName || 'Dekorillo',
          street: address.street,
          postalCode: address.postalCode,
          city: address.city,
          country: address.country || 'Polska',
        },
        billingAddress: {
          firstName: user?.firstName || 'Klient',
          lastName: user?.lastName || 'Dekorillo',
          street: address.street,
          postalCode: address.postalCode,
          city: address.city,
          country: address.country || 'Polska',
        },
      });

      setUiNotice('Zamówienie potwierdzone! Pracujemy nad wysyłką.');
      setOrderComplete(true);
      clearCart();
    } catch (error) {
      console.error('Failed to place order', error);
      setUiNotice('Nie udało się złożyć zamówienia. Spróbuj ponownie.');
    } finally {
      setPlacing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-light-gray">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="bg-light-gray min-h-[70vh] py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center bg-white border rounded-2xl shadow-sm p-10 space-y-4">
          <div className="w-16 h-16 bg-green-50 border border-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-navy">Zamówienie potwierdzone</h1>
          <p className="text-gray-600">Płatność przyjęta. Przygotowujemy przesyłkę do nadania.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
            <Button onClick={() => navigate('/products')}>Wróć do zakupów</Button>
            <Button variant="outline" onClick={() => navigate('/account')}>Zobacz konto</Button>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || itemCount === 0) {
    return (
      <div className="bg-light-gray min-h-[70vh] py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center bg-white border rounded-2xl shadow-sm p-10">
          <div className="w-16 h-16 bg-coral/10 border border-coral/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="h-8 w-8 text-coral" />
          </div>
          <h1 className="text-3xl font-bold text-navy mb-3">Your cart is empty</h1>
          <p className="text-gray-600 mb-8">Add products to proceed to checkout.</p>
          <Link to="/products">
            <Button size="lg">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const hasPendingQuote = cart?.hasPendingCustomDesign || cart?.items?.some((item) => item.isPendingQuote) || false;
  const disabled = !isAuthenticated || hasPendingQuote;

  return (
    <div className="bg-light-gray min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-wide text-gray-500">Checkout</p>
            <h1 className="text-3xl font-bold text-navy">Complete your order</h1>
            <p className="text-gray-600">Secure payment and tracked delivery.</p>
          </div>
          <div className="flex items-center space-x-3 text-sm font-medium text-gray-700">
            <span className="px-3 py-1 rounded-full bg-white border">1. Details</span>
            <span className="px-3 py-1 rounded-full bg-white border">2. Shipping</span>
            <span className="px-3 py-1 rounded-full bg-coral text-white border border-coral">3. Payment</span>
          </div>
        </div>

        {!isAuthenticated && (
          <div className="bg-white border border-coral/30 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-full bg-coral/10 flex items-center justify-center">
                <Lock className="h-5 w-5 text-coral" />
              </div>
              <div>
                <p className="font-semibold text-navy">Log in to place your order</p>
                <p className="text-sm text-gray-600">Sign in so we can save your order and prefill your details.</p>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-xl border shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-navy">Contact information</h2>
                  <p className="text-sm text-gray-600">We use this to share order updates.</p>
                </div>
                {isAuthenticated && (
                  <span className="text-sm text-green-700 bg-green-50 border border-green-100 px-3 py-1 rounded-full flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Account verified</span>
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="First name" value={user?.firstName ?? ''} disabled placeholder="First name" />
                <Input label="Last name" value={user?.lastName ?? ''} disabled placeholder="Last name" />
                <Input label="Email" value={user?.email ?? ''} disabled placeholder="Email" className="md:col-span-2" />
              </div>
            </section>

            <section className="bg-white rounded-xl border shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-navy">Shipping details</h2>
                  <p className="text-sm text-gray-600">Where should we deliver your order?</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Street and number"
                  type="text"
                  required
                  placeholder="123 Main St"
                  value={address.street}
                  onChange={(e) => setAddress((prev) => ({ ...prev, street: e.target.value }))}
                />
                <Input
                  label="City"
                  type="text"
                  required
                  placeholder="New York"
                  value={address.city}
                  onChange={(e) => setAddress((prev) => ({ ...prev, city: e.target.value }))}
                />
                <Input
                  label="Postal code"
                  type="text"
                  required
                  placeholder="10001"
                  value={address.postalCode}
                  onChange={(e) => setAddress((prev) => ({ ...prev, postalCode: e.target.value }))}
                />
                <Input
                  label="Country"
                  type="text"
                  required
                  placeholder="USA"
                  value={address.country}
                  onChange={(e) => setAddress((prev) => ({ ...prev, country: e.target.value }))}
                />
                <Input
                  label="Phone"
                  type="tel"
                  required
                  placeholder="+1 555 123 456"
                  value={address.phone}
                  onChange={(e) => setAddress((prev) => ({ ...prev, phone: e.target.value }))}
                  className="md:col-span-2"
                />
                <Input
                  label="Notes for courier (optional)"
                  type="text"
                  placeholder="Gate code, leave at reception, etc."
                  value={address.notes}
                  onChange={(e) => setAddress((prev) => ({ ...prev, notes: e.target.value }))}
                  className="md:col-span-2"
                />
              </div>
            </section>

            <section className="bg-white rounded-xl border shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-navy">Shipping method</h2>
                  <p className="text-sm text-gray-600">Select a delivery option.</p>
                </div>
              </div>
              <div className="space-y-3">
                <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer ${shippingMethod === 'standard' ? 'border-coral bg-coral/5' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="shipping"
                      value="standard"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                    />
                    <div>
                      <p className="font-medium text-navy">Standard</p>
                      <p className="text-sm text-gray-600">3-5 business days</p>
                    </div>
                  </div>
                  <span className="font-semibold text-navy">{formatCurrency(cart?.shippingCostEstimate ?? 15)}</span>
                </label>

                <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer ${shippingMethod === 'express' ? 'border-coral bg-coral/5' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="shipping"
                      value="express"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                    />
                    <div>
                      <p className="font-medium text-navy">Express</p>
                      <p className="text-sm text-gray-600">1-2 business days</p>
                    </div>
                  </div>
                  <span className="font-semibold text-navy">{formatCurrency(30)}</span>
                </label>

                <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer ${shippingMethod === 'parcel' ? 'border-coral bg-coral/5' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="shipping"
                      value="parcel"
                      checked={shippingMethod === 'parcel'}
                      onChange={() => setShippingMethod('parcel')}
                    />
                    <div>
                      <p className="font-medium text-navy">Parcel locker</p>
                      <p className="text-sm text-gray-600">Odbiór w automacie paczkowym</p>
                    </div>
                  </div>
                  <span className="font-semibold text-navy">{formatCurrency(12)}</span>
                </label>

                {shippingMethod === 'parcel' && (
                  <div className="grid grid-cols-1 gap-4 border rounded-lg p-4 bg-light-gray">
                    <Input
                      label="Wybierz paczkomat"
                      type="text"
                      placeholder="Np. WAW123, ul. Przykładowa 1"
                      value={parcelLocker}
                      onChange={(e) => setParcelLocker(e.target.value)}
                      required
                    />
                    <p className="text-sm text-gray-600">Dodaj kod lub adres paczkomatu, w którym chcesz odebrać paczkę.</p>
                  </div>
                )}
              </div>
            </section>

            <section className="bg-white rounded-xl border shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-navy">Payment</h2>
                  <p className="text-sm text-gray-600">Choose how you want to pay.</p>
                </div>
              </div>
              <div className="space-y-3">
                <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer ${paymentMethod === 'card' ? 'border-coral bg-coral/5' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                    />
                    <div>
                      <p className="font-medium text-navy">Card payment</p>
                      <p className="text-sm text-gray-600">Visa, Mastercard, AmEx</p>
                    </div>
                  </div>
                  <Wallet className="h-5 w-5 text-navy" />
                </label>

                <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer ${paymentMethod === 'cod' ? 'border-coral bg-coral/5' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    <div>
                      <p className="font-medium text-navy">Cash on delivery</p>
                      <p className="text-sm text-gray-600">Pay the courier upon delivery</p>
                    </div>
                  </div>
                  <Truck className="h-5 w-5 text-navy" />
                </label>

                <label className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer ${paymentMethod === 'blik' ? 'border-coral bg-coral/5' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="payment"
                      value="blik"
                      checked={paymentMethod === 'blik'}
                      onChange={() => setPaymentMethod('blik')}
                    />
                    <div>
                      <p className="font-medium text-navy">BLIK</p>
                      <p className="text-sm text-gray-600">Zapłać kodem BLIK z aplikacji banku</p>
                    </div>
                  </div>
                  <Smartphone className="h-5 w-5 text-navy" />
                </label>

                {paymentMethod === 'blik' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border rounded-lg p-4 bg-light-gray">
                    <Input
                      label="Numer telefonu"
                      placeholder="+48 600 000 000"
                      value={address.phone}
                      onChange={(e) => setAddress((prev) => ({ ...prev, phone: e.target.value }))}
                      required
                    />
                    <Input
                      label="Kod BLIK"
                      placeholder="123456"
                      maxLength={6}
                      pattern="[0-9]{6}"
                    />
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl border shadow-sm p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-navy mb-4">Order summary</h3>

              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-gray-600">
                  <span>Items ({itemCount})</span>
                  <span className="font-medium text-navy">{formatCurrency(itemsSubtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="font-medium text-navy">{shippingEstimate > 0 ? formatCurrency(shippingEstimate) : 'Free'}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-semibold text-navy">
                  <span>Total</span>
                  <span>{formatCurrency(orderTotal)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <Button size="lg" className="w-full" onClick={handlePlaceOrder} disabled={disabled || placing} loading={placing}>
                  {uiNotice === 'Zamówienie potwierdzone! Pracujemy nad wysyłką.' ? 'Order confirmed' : 'Confirm and pay'}
                </Button>
                {!isAuthenticated && (
                  <p className="text-sm text-gray-600 text-center">Log in to enable checkout.</p>
                )}
                {hasPendingQuote && (
                  <p className="text-sm text-amber-700 text-center">Projekt custom oczekuje na wycenę – finalizacja będzie dostępna po jej akceptacji.</p>
                )}
                {uiNotice && (
                  <div className="flex items-start space-x-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded">
                    <Info className="h-4 w-4 mt-0.5" />
                    <span>{uiNotice}</span>
                  </div>
                )}
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={() => navigate('/cart')}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to cart
                </Button>
              </div>

              <div className="mt-6 pt-4 border-t space-y-2 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="h-4 w-4 text-navy" />
                  <span>Secure and encrypted checkout</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Truck className="h-4 w-4 text-navy" />
                  <span>Trackable delivery</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-navy" />
                  <span>30-day returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
