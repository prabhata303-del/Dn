import React, { useState, useEffect, useCallback } from 'react';
import LoginPage from './components/Auth/LoginPage';
import RegisterPage from './components/Auth/RegisterPage';
import HomePage from './components/Home/HomePage';
import ProductDetailPage from './components/ProductDetail/ProductDetailPage';
import WishlistPage from './components/Wishlist/WishlistPage';
import CartPage from './components/Cart/CartPage';
import CheckoutPage from './components/Checkout/CheckoutPage';
import ProfilePage from './components/Profile/ProfilePage';
import OrdersPage from './components/Orders/OrdersPage';
import ThankYouPage from './components/ThankYou/ThankYouPage';
import TermsAndConditionsPage from './components/Legal/TermsAndConditionsPage';
import PrivacyPolicyPage from './components/Legal/PrivacyPolicyPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppConfigProvider, useAppConfig } from './context/AppConfigContext';
import { CartWishlistProvider, useCartWishlist } from './context/CartWishlistContext';
import { FirebaseService } from './services/firebaseService';
import PageContainer from './components/common/PageContainer';
import NavBar from './components/common/NavBar';
import CartFAB from './components/common/CartFAB';
import type { Dish } from './types'; // Import Dish type

// Define possible page IDs
export type PageId =
  | 'loginPage'
  | 'registerPage'
  | 'appContainer'
  | 'productDetailPage'
  | 'wishlistPage'
  | 'cartPage'
  | 'checkoutPage'
  | 'profilePage'
  | 'ordersPage'
  | 'thankYouPage'
  | 'termsPage'
  | 'privacyPage';

const AppContent: React.FC = () => {
  const { currentUser, userData, loading: authLoading, fetchUserPincodeAndData } = useAuth();
  const { appConfig, loading: appConfigLoading, fetchThemeAndDeliverySettings } = useAppConfig(); // Destructure loading from useAppConfig
  const { cart, wishlist, updateCartUI, listenForWishlistUpdates } = useCartWishlist();
  const [currentPage, setCurrentPage] = useState<PageId>('loginPage'); // Default to login
  const [currentPdpDish, setCurrentPdpDish] = useState<Dish | null>(null);
  const [allDishesData, setAllDishesData] = useState<Dish[]>([]);

  // Show a global loading indicator if auth or app config is still loading
  const showGlobalLoading = authLoading || appConfigLoading;

  // Function to switch pages
  const showPage = useCallback((id: PageId, dish?: Dish) => {
    const restrictedPages: PageId[] = [
      'productDetailPage',
      'wishlistPage',
      'cartPage',
      'checkoutPage',
      'profilePage',
      'ordersPage',
    ];

    if (restrictedPages.includes(id) && !currentUser) {
      if (id !== 'appContainer') {
        // Only redirect to login if attempting a restricted action
        setCurrentPage('loginPage');
      }
      return;
    }

    if (id === 'productDetailPage' && dish) {
      setCurrentPdpDish(dish);
    } else if (id !== 'productDetailPage') {
      setCurrentPdpDish(null);
    }

    setCurrentPage(id);
  }, [currentUser]);

  // Initial data fetching on auth state change or component mount
  useEffect(() => {
    fetchThemeAndDeliverySettings();
    // Only fetch general app data once auth is not loading and user data is available (or user is null)
    if (!authLoading && (currentUser || userData?.pincode === null)) { // Ensure userData is checked for pincode
      FirebaseService.fetchData(currentUser, userData?.pincode)
        .then((data) => {
          setAllDishesData(data.dishes);
        })
        .catch((error) => console.error("Error fetching initial app data:", error));
    }
  }, [currentUser, userData?.pincode, authLoading, fetchThemeAndDeliverySettings]);

  // Auth state listener for initial redirection and data load
  useEffect(() => {
    if (authLoading || appConfigLoading) return; // Wait for both auth and app config to load

    if (currentUser) {
      fetchUserPincodeAndData(); // Fetch user data upon login (this might re-trigger `fetchData` in the effect above)
      listenForWishlistUpdates(currentUser.uid); // Listen for wishlist changes
      if (
        currentPage === 'loginPage' ||
        currentPage === 'registerPage' ||
        currentPage === 'thankYouPage'
      ) {
        // If current page is an auth page or thank you, redirect to home
        setCurrentPage('appContainer');
      }
    } else {
      // User logged out
      setCurrentPage('loginPage');
      updateCartUI([]); // Clear cart locally
      listenForWishlistUpdates(null); // Detach wishlist listener
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, appConfigLoading, currentUser]); // currentPage is intentionally excluded to avoid re-running on every page change.

  // Update cart UI whenever cart state changes
  useEffect(() => {
    updateCartUI(cart);
  }, [cart, updateCartUI]);

  // Memoized elements for better performance
  const showFab = currentPage === 'appContainer' || currentPage === 'productDetailPage';
  const showNavBar =
    currentPage === 'appContainer' ||
    currentPage === 'ordersPage' ||
    currentPage === 'wishlistPage' ||
    currentPage === 'profilePage';

  if (showGlobalLoading) {
    return (
      <div className="mobile-container relative flex h-screen w-full max-w-[414px] flex-col items-center justify-center rounded-none bg-secondary text-textColor sm:h-[90vh] sm:rounded-3xl sm:shadow-xl">
        <div className="flex flex-col items-center justify-center p-5">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
          <p className="mt-4 text-lg font-semibold text-primary">Loading Shuvidha Seva...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container relative flex h-screen w-full max-w-[414px] flex-col overflow-hidden rounded-none bg-secondary text-textColor sm:h-[90vh] sm:rounded-3xl sm:shadow-xl">
      {/* Auth Pages */}
      <PageContainer id="loginPage" isActive={currentPage === 'loginPage'}>
        <LoginPage showPage={showPage} />
      </PageContainer>
      <PageContainer id="registerPage" isActive={currentPage === 'registerPage'}>
        <RegisterPage showPage={showPage} />
      </PageContainer>

      {/* Main App Pages */}
      <PageContainer id="appContainer" isActive={currentPage === 'appContainer'}>
        <HomePage showPage={showPage} allDishesData={allDishesData} setAllDishesData={setAllDishesData} />
      </PageContainer>
      <PageContainer id="productDetailPage" isActive={currentPage === 'productDetailPage'}>
        <ProductDetailPage showPage={showPage} dish={currentPdpDish} allDishesData={allDishesData} />
      </PageContainer>
      <PageContainer id="wishlistPage" isActive={currentPage === 'wishlistPage'}>
        <WishlistPage showPage={showPage} />
      </PageContainer>
      <PageContainer id="cartPage" isActive={currentPage === 'cartPage'}>
        <CartPage showPage={showPage} />
      </PageContainer>
      <PageContainer id="checkoutPage" isActive={currentPage === 'checkoutPage'}>
        <CheckoutPage showPage={showPage} allDishesData={allDishesData} />
      </PageContainer>
      <PageContainer id="profilePage" isActive={currentPage === 'profilePage'}>
        <ProfilePage showPage={showPage} />
      </PageContainer>
      <PageContainer id="ordersPage" isActive={currentPage === 'ordersPage'}>
        <OrdersPage showPage={showPage} />
      </PageContainer>
      <PageContainer id="thankYouPage" isActive={currentPage === 'thankYouPage'}>
        <ThankYouPage showPage={showPage} />
      </PageContainer>
      <PageContainer id="termsPage" isActive={currentPage === 'termsPage'}>
        <TermsAndConditionsPage showPage={showPage} />
      </PageContainer>
      <PageContainer id="privacyPage" isActive={currentPage === 'privacyPage'}>
        <PrivacyPolicyPage showPage={showPage} />
      </PageContainer>

      {showFab && <CartFAB showPage={showPage} cartItemCount={cart.reduce((sum, item) => sum + item.quantity, 0)} />}
      {showNavBar && <NavBar currentPage={currentPage} showPage={showPage} />}
    </div>
  );
};

const App: React.FC = () => (
  <AuthProvider>
    <AppConfigProvider>
      <CartWishlistProvider>
        <AppContent />
      </CartWishlistProvider>
    </AppConfigProvider>
  </AuthProvider>
);

export default App;