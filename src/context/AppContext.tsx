import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Booking, Currency, RoomPlan, RoomType, Hotel, SearchQuery, User } from '../types';
import { SAMPLE_BOOKING } from '../data/hotels';

export type BookingSelection = {
  hotel: Hotel;
  room: RoomType;
  plan: RoomPlan;
  qty: number;
  query: SearchQuery;
};

type Toast = {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
};

type AppContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
  cancelBooking: (id: string) => void;
  favorites: string[];
  toggleFavorite: (slug: string) => void;
  bookingSelection: BookingSelection | null;
  openBooking: (selection: BookingSelection) => void;
  closeBooking: () => void;
  toast: Toast | null;
  showToast: (message: string, tone?: Toast['tone']) => void;
};

const DEFAULT_USER: User = {
  name: 'Teerapong Chulabutra',
  email: 'teerapong.c@example.com',
  phone: '+66 81 234 5678',
  initial: 'T',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>(() => readStorage<Currency>('hotelthai_currency', 'THB'));
  const [user, setUser] = useState<User | null>(() => {
    try {
      if (window.localStorage.getItem('hotelthai_logged_out') === '1') return null;
    } catch {
      /* ignore */
    }
    return DEFAULT_USER;
  });
  const [savedBookings, setSavedBookings] = useState<Booking[]>(() => readStorage<Booking[]>('hotelthai_bookings', []));
  const [favorites, setFavorites] = useState<string[]>(() => readStorage<string[]>('hotelthai_favorites', ['sala-rimnam-ayutthaya-resort', 'phuket-blue-cove-resort']));
  const [bookingSelection, setBookingSelection] = useState<BookingSelection | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('hotelthai_currency', JSON.stringify(currency));
    } catch {
      /* ignore */
    }
  }, [currency]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hotelthai_bookings', JSON.stringify(savedBookings));
    } catch {
      /* ignore */
    }
  }, [savedBookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hotelthai_favorites', JSON.stringify(favorites));
    } catch {
      /* ignore */
    }
  }, [favorites]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
  }, []);

  const login = useCallback((email: string) => {
    try {
      window.localStorage.removeItem('hotelthai_logged_out');
    } catch {
      /* ignore */
    }
    setUser({ ...DEFAULT_USER, email: email || DEFAULT_USER.email });
  }, []);

  const logout = useCallback(() => {
    try {
      window.localStorage.setItem('hotelthai_logged_out', '1');
    } catch {
      /* ignore */
    }
    setUser(null);
  }, []);

  const bookings = useMemo(() => {
    const sample: Booking = { ...SAMPLE_BOOKING };
    return [...savedBookings, sample];
  }, [savedBookings]);

  const addBooking = useCallback((booking: Booking) => {
    setSavedBookings((prev) => [booking, ...prev]);
  }, []);

  const cancelBooking = useCallback((id: string) => {
    setSavedBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
  }, []);

  const toggleFavorite = useCallback(
    (slug: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(slug);
        showToast(exists ? 'นำออกจากรายการโปรดแล้ว' : 'บันทึกไว้ในรายการโปรดแล้ว', 'success');
        return exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      });
    },
    [showToast],
  );

  const openBooking = useCallback((selection: BookingSelection) => setBookingSelection(selection), []);
  const closeBooking = useCallback(() => setBookingSelection(null), []);

  const value: AppContextValue = {
    currency,
    setCurrency,
    user,
    login,
    logout,
    bookings,
    addBooking,
    cancelBooking,
    favorites,
    toggleFavorite,
    bookingSelection,
    openBooking,
    closeBooking,
    toast,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
