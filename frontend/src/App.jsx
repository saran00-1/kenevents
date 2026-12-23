import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import MobileBottomBar from './components/MobileBottomBar';
import OfflineBanner from './components/OfflineBanner';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import WhatsAppButton from './components/WhatsAppButton';
import PageTransition from './components/PageTransition';
import ScrollToTop from './components/ScrollToTop';
import ScrollTopButton from './components/ScrollTopButton';

import Home from './pages/Home';
import Products from './pages/Products';
import Contact from './pages/Contact';
import About from './pages/About';
import Gallery from './pages/Gallery';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import TrackOrder from './pages/TrackOrder';
import CustomGifts from './pages/CustomGifts';
import CustomerLogin from './pages/CustomerLogin';
import RetailerLogin from './pages/RetailerLogin';
import RetailerDashboard from './pages/RetailerDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import BookEvent from './pages/BookEvent';
import PriceEstimator from './pages/PriceEstimator';
import AvailabilityCalendar from './pages/AvailabilityCalendar';
import Blog from './pages/Blog';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Terms from './pages/Terms';
import RefundPolicy from './pages/RefundPolicy';
import Invoice from './pages/Invoice';
import Wishlist from './pages/Wishlist';
import PersonalisedGiftCreator from './pages/PersonalisedGiftCreator';
import DigitalGiftCards from './pages/DigitalGiftCards';
import GiftTogether from './pages/GiftTogether';
import GroupGiftDetail from './pages/GroupGiftDetail';
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';
import NotFound from './pages/NotFound';

function Layout({ children, noFooter, noBottomBar, noConcierge }) {
  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col">
      <OfflineBanner />
      <Navbar />
      <div className="flex-1">
        <PageTransition>{children}</PageTransition>
      </div>
      {!noFooter && <Footer />}
      {!noBottomBar && <MobileBottomBar />}
      {!noConcierge && <WhatsAppButton />}
      {!noConcierge && <ScrollTopButton />}
      <CartDrawer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <BrowserRouter>
                  <ScrollToTop />
                  <Toaster
                    position="top-right"
                    toastOptions={{
                      duration: 3600,
                      style: {
                        background: 'var(--color-surface-elevated)',
                        color: 'var(--color-ink)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '4px',
                        boxShadow: 'var(--shadow-elevated)',
                        fontSize: '13px',
                        padding: '12px 16px',
                      },
                      success: {
                        iconTheme: { primary: 'var(--color-success)', secondary: 'var(--color-surface-elevated)' },
                      },
                      error: {
                        iconTheme: { primary: 'var(--color-error)', secondary: 'var(--color-surface-elevated)' },
                      },
                    }}
                  />
                  <Routes>
                    {/* Public pages */}
                    <Route path="/" element={<Layout><Home /></Layout>} />
                    <Route path="/events" element={<Layout><Products /></Layout>} />
                    <Route path="/services" element={<Layout><Products /></Layout>} />
                    <Route path="/gallery" element={<Layout><Gallery /></Layout>} />
                    <Route path="/about" element={<Layout><About /></Layout>} />
                    <Route path="/contact" element={<Layout><Contact /></Layout>} />
                    <Route path="/book" element={<Layout><BookEvent /></Layout>} />
                    <Route path="/book-event" element={<Layout><BookEvent /></Layout>} />
                    <Route path="/estimate" element={<Layout><PriceEstimator /></Layout>} />
                    <Route path="/availability" element={<Layout><AvailabilityCalendar /></Layout>} />
                    <Route path="/blog" element={<Layout><Blog /></Layout>} />
                    <Route path="/privacy" element={<Layout><PrivacyPolicy /></Layout>} />
                    <Route path="/terms" element={<Layout><Terms /></Layout>} />
                    <Route path="/refund" element={<Layout><RefundPolicy /></Layout>} />

                    {/* Shop */}
                    <Route path="/shop" element={<Layout><Shop /></Layout>} />
                    <Route path="/personalised-gifts" element={<Layout><PersonalisedGiftCreator /></Layout>} />
                    <Route path="/gift-cards" element={<Layout><DigitalGiftCards /></Layout>} />
                    <Route path="/gift-together" element={<Layout><GiftTogether /></Layout>} />
                    <Route path="/gift-together/:code" element={<Layout><GroupGiftDetail /></Layout>} />
                    <Route path="/cart" element={<Layout><Cart /></Layout>} />
                    <Route path="/wishlist" element={<Layout><Wishlist /></Layout>} />
                    <Route
                      path="/checkout"
                      element={
                        <Layout noFooter noBottomBar noConcierge>
                          <ProtectedRoute><Checkout /></ProtectedRoute>
                        </Layout>
                      }
                    />
                    <Route path="/custom-gifts" element={<Layout><CustomGifts /></Layout>} />
                    <Route path="/track/:code" element={<Layout><TrackOrder /></Layout>} />
                    <Route path="/track" element={<Layout><TrackOrder /></Layout>} />
                    <Route path="/invoice" element={<Layout noFooter noBottomBar noConcierge><Invoice /></Layout>} />

                    {/* Auth */}
                    <Route path="/login" element={<Layout noFooter noBottomBar noConcierge><CustomerLogin /></Layout>} />
                    <Route path="/customer-login" element={<Layout noFooter noBottomBar noConcierge><CustomerLogin /></Layout>} />
                    <Route path="/retailer-login" element={<Layout noFooter noBottomBar noConcierge><RetailerLogin /></Layout>} />
                    <Route path="/admin-login" element={<Layout noFooter noBottomBar noConcierge><AdminLogin /></Layout>} />

                    {/* Dashboards */}
                    <Route
                      path="/customer-dashboard"
                      element={
                        <Layout noFooter>
                          <ProtectedRoute><CustomerDashboard /></ProtectedRoute>
                        </Layout>
                      }
                    />
                    <Route path="/retailer-dashboard" element={<Layout noFooter noBottomBar noConcierge><RetailerDashboard /></Layout>} />
                    <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminPanel /></ProtectedRoute>} />

                    {/* 404 */}
                    <Route path="*" element={<Layout><NotFound /></Layout>} />
                  </Routes>
                </BrowserRouter>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
    </ErrorBoundary>
  );
}
