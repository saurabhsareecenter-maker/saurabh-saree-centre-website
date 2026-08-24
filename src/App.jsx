import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext';
import { AnnouncementBar } from './components/common/AnnouncementBar';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { MobileNavDrawer } from './components/navigation/MobileNavDrawer';
import { MobileBottomNav } from './components/navigation/MobileBottomNav';
import { SearchOverlay } from './components/navigation/SearchOverlay';
import { QuickViewModal } from './components/product/QuickViewModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { Toast } from './components/common/Toast';
import { WhatsAppButton } from './components/common/WhatsAppButton';

import { Homepage } from './pages/Homepage';
import { ShopPage } from './pages/ShopPage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { AccountPage } from './pages/AccountPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { AboutHeritagePage } from './pages/info/AboutHeritagePage';
import { ArtisanStoryPage } from './pages/info/ArtisanStoryPage';
import { SustainabilityPage } from './pages/info/SustainabilityPage';
import { StoreLocatorPage } from './pages/info/StoreLocatorPage';
import { PrivacyPolicyPage } from './pages/info/PrivacyPolicyPage';
import { TermsPage } from './pages/info/TermsPage';
import { ShippingPolicyPage } from './pages/info/ShippingPolicyPage';
import { ReturnsPolicyPage } from './pages/info/ReturnsPolicyPage';
import { SizeGuidePage } from './pages/info/SizeGuidePage';
import { ContactPage } from './pages/info/ContactPage';
import { ReviewsPage } from './pages/info/ReviewsPage';

// Admin Imports
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminCouponsPage } from './pages/admin/AdminCouponsPage';
import { AdminHomepageCMSPage } from './pages/admin/AdminHomepageCMSPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppContent() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <>
        <ScrollToTop />
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="offers" element={<AdminCouponsPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="homepage" element={<AdminHomepageCMSPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
        <Toast />
      </>
    );
  }

  return (
    <>
      <ScrollToTop />
      <AnnouncementBar />
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      
      {/* Customer Store Routes */}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/sarees" element={<CategoryPage categorySlug="sarees" />} />
          <Route path="/kurtis" element={<CategoryPage categorySlug="kurtis" />} />
          <Route path="/kurta-sets" element={<CategoryPage categorySlug="kurta-sets" />} />
          <Route path="/dresses" element={<CategoryPage categorySlug="dresses" />} />
          <Route path="/dupattas" element={<CategoryPage categorySlug="dupattas" />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          
          {/* Dedicated Informational & Legal Routes */}
          <Route path="/about" element={<AboutHeritagePage />} />
          <Route path="/heritage" element={<AboutHeritagePage />} />
          <Route path="/artisan-story" element={<ArtisanStoryPage />} />
          <Route path="/sustainability" element={<SustainabilityPage />} />
          <Route path="/store-locator" element={<StoreLocatorPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
          <Route path="/returns-policy" element={<ReturnsPolicyPage />} />
          <Route path="/size-guide" element={<SizeGuidePage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />

      {/* Customer Modals & Drawers */}
      <MobileNavDrawer isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      <MobileBottomNav />
      <SearchOverlay />
      <QuickViewModal />
      <CartDrawer />
      <WhatsAppButton />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <Router>
        <AppContent />
      </Router>
    </ShopProvider>
  );
}
