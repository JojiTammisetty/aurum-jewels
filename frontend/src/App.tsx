import React, { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { EntryGate } from './components/layout/EntryGate';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Home } from './pages/Home';
import { Collections } from './pages/Collections';
import { ProductDetail } from './pages/ProductDetail';
import { About } from './pages/About';
import { Appointment } from './pages/Appointment';
import { Wishlist } from './pages/Wishlist';
import { Cart } from './pages/Cart';
import { Contact } from './pages/Contact';
import { RingSizeGuide } from './pages/RingSizeGuide';
import { Auth } from './pages/Auth';
import { AdminLogin } from './pages/AdminLogin';
import { Store } from './pages/Store';
import { Admin } from './pages/Admin';
import { useLenis } from './hooks/useLenis';
import { useAuth } from './context/AuthContext';

function AppContent() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, guestMode, loading: authLoading } = useAuth();

  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [followerPos, setFollowerPos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useLenis();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
      setTimeout(() => setFollowerPos({ x: e.clientX, y: e.clientY }), 50);
    };
    const handleHoverStart = () => setIsHovering(true);
    const handleHoverEnd = () => setIsHovering(false);
    window.addEventListener('mousemove', moveCursor);
    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [role="button"]');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', handleHoverStart);
      el.addEventListener('mouseleave', handleHoverEnd);
    });
    return () => {
      window.removeEventListener('mousemove', moveCursor);
      interactiveElements.forEach(el => {
        el.removeEventListener('mouseenter', handleHoverStart);
        el.removeEventListener('mouseleave', handleHoverEnd);
      });
    };
  }, [loading]);

  // Show entry gate to unauthenticated users (except on auth page)
  const showEntryGate = !authLoading && !loading && !isAuthenticated && !guestMode && location.pathname !== '/auth';

  if (loading || authLoading) {
    return (
      <div className="loading-screen">
        <h2 className="font-heading text-4xl tracking-[0.2em] uppercase text-pure-white animate-pulse">Aurum</h2>
        <div className="loading-bar" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-matte-black text-pure-white selection:bg-champagne/30">
      {showEntryGate && <EntryGate />}

      <div className={`cursor hidden lg:block ${showEntryGate ? 'hidden' : ''}`}
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px`, transform: `translate(-50%, -50%) scale(${isHovering ? 2.5 : 1})`, opacity: isHovering ? 0.3 : 1 }}
      />
      <div className={`cursor-follower hidden lg:block ${showEntryGate ? 'hidden' : ''}`}
        style={{ left: `${followerPos.x}px`, top: `${followerPos.y}px`, transform: `translate(-50%, -50%) scale(${isHovering ? 0.5 : 1})`, borderColor: isHovering ? '#FAF9F6' : 'rgba(212, 175, 55, 0.5)' }}
      />

      {!showEntryGate && <Navbar />}

      <main className={`flex-grow ${showEntryGate ? 'hidden' : ''}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/store" element={<Store />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/appointment" element={<ProtectedRoute><Appointment /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
          <Route path="/ring-size-guide" element={<RingSizeGuide />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/admin_login" element={<AdminLogin />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/:tab" element={<Admin />} />
        </Routes>
      </main>

      {!showEntryGate && <Footer />}
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
