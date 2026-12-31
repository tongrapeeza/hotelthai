import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BookingDrawer } from './components/BookingDrawer';
import { ChatWidget } from './components/ChatWidget';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { HotelPage } from './pages/HotelPage';
import { AccountPage } from './pages/AccountPage';
import { LoginPage } from './pages/LoginPage';
import { AboutPage, CoworkingPage, EventsPage } from './pages/InfoPages';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollManager />
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/hotels" element={<Navigate to="/search" replace />} />
            <Route path="/hotel/:slug" element={<HotelPage />} />
            <Route path="/account" element={<Navigate to="/account/bookings" replace />} />
            <Route path="/account/:section" element={<AccountPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/coworking" element={<CoworkingPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <BookingDrawer />
        <ChatWidget />
        <Toast />
      </BrowserRouter>
    </AppProvider>
  );
}
