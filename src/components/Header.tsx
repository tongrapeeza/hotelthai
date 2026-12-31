import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  CreditCard,
  Globe2,
  Heart,
  Info,
  LogOut,
  Menu,
  Plane,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';

const accountItems = [
  { label: 'การจอง', to: '/account/bookings', icon: CalendarDays },
  { label: 'บัตรเงินสด (Fleet Card)', to: '/account/fleet-card', icon: CreditCard },
  { label: 'ตั้งค่า', to: '/account/settings', icon: Settings },
  { label: 'จัดการข้อมูลผู้ใช้', to: '/account/profile', icon: UserRound },
  { label: 'ความปลอดภัยบัญชี', to: '/account/security', icon: ShieldCheck },
  { label: 'ตัวเลือกการเดินทาง', to: '/account/travel-preferences', icon: SlidersHorizontal },
  { label: 'ที่พัก', to: '/account/saved', icon: Heart },
  { label: 'จัดกรุ๊ปองค์กร / อีเวนต์', to: '/events', icon: BriefcaseBusiness },
  { label: 'เกี่ยวกับเรา', to: '/about', icon: Info },
];

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, currency, setCurrency, showToast } = useApp();
  const [accountOpen, setAccountOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const currencyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAccountOpen(false);
    setCurrencyOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (accountRef.current && !accountRef.current.contains(target)) setAccountOpen(false);
      if (currencyRef.current && !currencyRef.current.contains(target)) setCurrencyOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        setCurrencyOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleLogout = () => {
    setAccountOpen(false);
    logout();
    navigate('/');
    showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
  };

  const chooseCurrency = (next: 'THB' | 'USD') => {
    setCurrency(next);
    setCurrencyOpen(false);
    showToast(next === 'THB' ? 'เปลี่ยนสกุลเงินเป็น ไทยลาก (THB)' : 'เปลี่ยนสกุลเงินเป็น ดอลลาร์สหรัฐ (USD)', 'info');
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />

        <nav className="main-nav" aria-label="เมนูหลัก">
          <NavLink to="/search" className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
            ที่พัก
          </NavLink>
          <NavLink to="/coworking" className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
            Co-working space
          </NavLink>
          <NavLink to="/events" className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
            จัดกรุ๊ปองค์กร / อีเวนต์
          </NavLink>
        </nav>

        <div className="header-actions">
          <div className="popover-wrap" ref={currencyRef}>
            <button
              type="button"
              className="header-ghost currency-btn"
              aria-haspopup="menu"
              aria-expanded={currencyOpen}
              onClick={() => {
                setCurrencyOpen((open) => !open);
                setAccountOpen(false);
              }}
            >
              <Globe2 size={19} />
              <span>ไทย / {currency}</span>
              <ChevronDown size={14} className={currencyOpen ? 'chev-up' : ''} />
            </button>
            {currencyOpen && (
              <div className="popover currency-popover" role="menu" aria-label="ภาษาและสกุลเงิน">
                <div className="popover-section">
                  <p className="popover-label">ภาษา</p>
                  <button type="button" className="popover-row is-selected" role="menuitemradio" aria-checked="true">
                    <span>ภาษาไทย</span>
                    <Check size={16} />
                  </button>
                  <button type="button" className="popover-row" role="menuitemradio" aria-checked="false" disabled>
                    <span>English <small>เร็ว ๆ นี้</small></span>
                  </button>
                </div>
                <div className="popover-section">
                  <p className="popover-label">สกุลเงิน</p>
                  <button
                    type="button"
                    className={`popover-row${currency === 'THB' ? ' is-selected' : ''}`}
                    role="menuitemradio"
                    aria-checked={currency === 'THB'}
                    onClick={() => chooseCurrency('THB')}
                  >
                    <span>ไทยลาก (THB ฿)</span>
                    {currency === 'THB' && <Check size={16} />}
                  </button>
                  <button
                    type="button"
                    className={`popover-row${currency === 'USD' ? ' is-selected' : ''}`}
                    role="menuitemradio"
                    aria-checked={currency === 'USD'}
                    onClick={() => chooseCurrency('USD')}
                  >
                    <span>ดอลลาร์สหรัฐ (USD $)</span>
                    {currency === 'USD' && <Check size={16} />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {user ? (
            <div className="popover-wrap" ref={accountRef}>
              <button
                type="button"
                className={`account-pill${accountOpen ? ' is-open' : ''}`}
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                aria-label="บัญชีของฉัน"
                onClick={() => {
                  setAccountOpen((open) => !open);
                  setCurrencyOpen(false);
                }}
              >
                <Menu size={20} />
                <span className="avatar avatar--sm">{user.initial}</span>
              </button>

              {accountOpen && (
                <div className="popover account-popover" role="menu" aria-label="บัญชีของฉัน">
                  <div className="account-popover-head">
                    <span className="avatar avatar--lg">{user.initial}</span>
                    <div>
                      <strong>บัญชีของฉัน</strong>
                      <span>{user.name}</span>
                    </div>
                  </div>

                  <div className="account-popover-mobile-nav">
                    <Link to="/search" className="popover-item">
                      <Search size={18} /> ค้นหาโรงแรม
                    </Link>
                    <Link to="/coworking" className="popover-item">
                      <Plane size={18} /> Co-working space
                    </Link>
                    <Link to="/events" className="popover-item">
                      <BriefcaseBusiness size={18} /> จัดกรุ๊ปองค์กร / อีเวนต์
                    </Link>
                  </div>

                  <div className="account-popover-list">
                    {accountItems.map((item) => {
                      const Icon = item.icon;
                      const active = location.pathname === item.to;
                      return (
                        <Link key={item.to} to={item.to} className={`popover-item${active ? ' is-active' : ''}`} role="menuitem">
                          <Icon size={18} />
                          {item.label}
                        </Link>
                      );
                    })}
                    <button type="button" className="popover-item popover-item--danger" role="menuitem" onClick={handleLogout}>
                      <LogOut size={18} />
                      ออกจากระบบ
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-outline btn-sm login-link">
              <UserRound size={17} /> เข้าสู่ระบบ
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
