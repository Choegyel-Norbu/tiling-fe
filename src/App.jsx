import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useGoogleOneTapLogin } from '@react-oauth/google';
import { Layout } from './components/layout/Layout';
import ScrollToTop from './components/utils/ScrollToTop';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { isInAppBrowser } from './utils/inAppBrowser';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminRoute } from './components/auth/AdminRoute';

// Pages
import { Home } from './pages/Home';
import { Services } from './pages/Services';
import { Booking } from './pages/Booking';
import { Gallery } from './pages/Gallery';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Reviews } from './pages/Reviews';
import { LeaveReview } from './pages/LeaveReview';

const MyBookings = lazy(() => import('./pages/MyBookings').then((m) => ({ default: m.MyBookings })));
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })));

function App() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const { showToast } = useToast();

  useGoogleOneTapLogin({
    onSuccess: async (credentialResponse) => {
      // credentialResponse.credential is the Google ID token
      // Pass it directly to login which will send it to backend
      const result = await login(credentialResponse.credential);
      if (result.success) {
        showToast('You are logged in', 'success', 3000);
      }
    },
    onError: () => {
      console.log('Google One Tap Auth Failed');
    },
    // Don't show One Tap while checking auth, if already logged in,
    // or if inside an in-app browser (WebView) where it won't work
    disabled: isLoading || isAuthenticated || isInAppBrowser(),
  });

  return (
    <Router>
      <ScrollToTop />
      <Suspense fallback={null}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/booking" element={<Booking />} />
          <Route 
            path="/my-bookings" 
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            } 
          />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route
            path="/review"
            element={
              <ProtectedRoute message="Please sign in with your Google account to leave a review.">
                <LeaveReview />
              </ProtectedRoute>
            }
          />
        </Route>
        {/* Admin route - protected and outside main layout for separate admin UI */}
        <Route 
          path="/admin" 
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          } 
        />
      </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
