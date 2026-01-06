import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AccountPage } from './pages/account/AccountPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CustomDesignsPage } from './pages/CustomDesignsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AboutPage } from './pages/static/AboutPage';
import { ContactPage } from './pages/static/ContactPage';
import { ShippingInfoPage } from './pages/static/ShippingInfoPage';
import { ReturnsPage } from './pages/static/ReturnsPage';
import { FaqPage } from './pages/static/FaqPage';
import { PrivacyPolicyPage } from './pages/static/PrivacyPolicyPage';
import { TermsPage } from './pages/static/TermsPage';
import { CookiePolicyPage } from './pages/static/CookiePolicyPage';
import { OrdersPage } from './pages/OrdersPage';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Routes>
            {/* Auth Routes (no layout) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Main Routes (with layout) */}
            <Route path="/*" element={
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/account/*" element={<AccountPage />} />
                  <Route path="/custom-designs" element={<CustomDesignsPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/shipping" element={<ShippingInfoPage />} />
                  <Route path="/returns" element={<ReturnsPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/cookies" element={<CookiePolicyPage />} />
                  <Route path="*" element={
                    <div className="min-h-[50vh] flex items-center justify-center">
                      <div className="text-center">
                        <h1 className="text-4xl font-bold text-navy mb-4">404</h1>
                        <p className="text-gray-600">Page not found</p>
                      </div>
                    </div>
                  } />
                </Routes>
              </Layout>
            } />
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;