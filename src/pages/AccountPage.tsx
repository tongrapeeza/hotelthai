import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  CreditCard,
  Heart,
  History,
  Lock,
  LogOut,
  MapPin,
  Plus,
  Save,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import type { Booking, Currency } from '../types';
import { hotels } from '../data/hotels';
import { useApp } from '../context/AppContext';
import {
  formatBookedAt,
  formatGuestsShort,
  formatPrice,
  formatStayRange,
  formatThaiDateParts,
  parseISODate,
} from '../lib/format';
import { StarRating } from '../components/StarRating';
import { HotelCard } from '../components/HotelCard';

const accountNav = [
  { section: 'bookings', label: 'การจอง', icon: CalendarDays },
  { section: 'fleet-card', label: 'บัตรเงินสด (Fleet Card)', icon: CreditCard },
  { section: 'settings', label: 'ตั้งค่า', icon: Settings },
  { section: 'profile', label: 'จัดการข้อมูลผู้ใช้', icon: UserRound },
  { section: 'security', label: 'ความปลอดภัยบัญชี', icon: ShieldCheck },
  { section: 'travel-preferences', label: 'ตัวเลือกการเดินทาง', icon: SlidersHorizontal },
  { section: 'saved', label: 'ที่พัก', icon: Heart },
];

const sectionTitles: Record<string, string> = {
  bookings: 'การจอง',
  'fleet-card': 'บัตรเงินสด (Fleet Card)',
  settings: 'ตั้งค่า',
  profile: 'จัดการข้อมูลผู้ใช้',
  security: 'ความปลอดภัยบัญชี',
  'travel-preferences': 'ตัวเลือกการเดินทาง',
  saved: 'ที่พักที่บันทึกไว้',
};

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function bookingStatus(booking: Booking) {
  if (booking.status === 'cancelled') return 'cancelled';
  return parseISODate(booking.checkOut) < startOfToday() ? 'completed' : 'upcoming';
}

export function AccountPage() {
  const { section = 'bookings' } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, bookings, cancelBooking, currency, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('booked-desc');
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);

  const successId = searchParams.get('success');
  const currentTitle = sectionTitles[section];

  useEffect(() => {
    document.title = `${currentTitle ?? 'บัญชีของฉัน'} | HotelThai`;
  }, [currentTitle]);

  useEffect(() => {
    if (!detailBooking) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailBooking(null);
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [detailBooking]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = bookings.filter((booking) => {
      if (q && !booking.id.toLowerCase().includes(q) && !booking.hotelName.toLowerCase().includes(q)) return false;
      const status = bookingStatus(booking);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      return true;
    });
    switch (sortBy) {
      case 'checkin-asc':
        return [...list].sort((a, b) => a.checkIn.localeCompare(b.checkIn));
      case 'total-desc':
        return [...list].sort((a, b) => b.total - a.total);
      default:
        return [...list].sort((a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime());
    }
  }, [bookings, search, statusFilter, sortBy]);

  const handleCancel = (booking: Booking) => {
    if (booking.sample) {
      showToast('การจองนี้เป็นตัวอย่าง ไม่สามารถยกเลิกได้', 'info');
      return;
    }
    if (window.confirm(`ต้องการยกเลิกการจองหมายเลข ${booking.id} ใช่หรือไม่?`)) {
      cancelBooking(booking.id);
      setDetailBooking(null);
      showToast(`ยกเลิกการจองหมายเลข ${booking.id} เรียบร้อยแล้ว`, 'info');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
  };

  if (!user) {
    return (
      <div className="page page--account">
        <div className="container account-login-required">
          <span className="empty-ico"><Lock size={28} /></span>
          <h1>กรุณาเข้าสู่ระบบ</h1>
          <p>เข้าสู่ระบบเพื่อดูการจอง บัตรเงินสด และข้อมูลบัญชีของคุณ</p>
          <Link to={`/login?redirect=/account/${section}`} className="btn btn-primary btn-lg">
            เข้าสู่ระบบ <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  const renderBookings = () => (
    <>
      <div className="account-page-head">
        <h1>การจอง</h1>
        <p>ตรวจสอบ จัดการ และดูรายละเอียดการจองทั้งหมดของคุณได้ในที่เดียว</p>
      </div>

      {successId && (
        <div className="success-banner" role="status">
          <span className="success-banner-ico"><CheckCircle2 size={24} /></span>
          <div>
            <strong>จองและชำระเงินเรียบร้อยแล้ว!</strong>
            <p>หมายเลขการจอง <b>{successId}</b> ได้รับการยืนยันแล้ว รายละเอียดการจองถูกบันทึกไว้ในบัญชีของคุณ</p>
          </div>
          <button type="button" className="icon-btn" aria-label="ปิดข้อความ" onClick={() => setSearchParams({}, { replace: true })}>
            <X size={18} />
          </button>
        </div>
      )}

      <div className="booking-toolbar">
        <div className="input-with-icon booking-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="หมายเลขการจอง หรือชื่อโรงแรม"
            aria-label="ค้นหาการจอง"
          />
        </div>
        <label className="toolbar-field">
          <span>แสดง</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">ทั้งหมด</option>
            <option value="upcoming">กำลังจะมาถึง</option>
            <option value="completed">เข้าพักแล้ว</option>
            <option value="cancelled">ยกเลิกแล้ว</option>
          </select>
        </label>
        <label className="toolbar-field">
          <span>จัดเรียงตาม</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="booked-desc">วันที่จอง (ล่าสุด)</option>
            <option value="checkin-asc">วันเช็คอิน (ใกล้ที่สุด)</option>
            <option value="total-desc">ราคา (สูงไปต่ำ)</option>
          </select>
        </label>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="empty-state empty-state--compact">
          <span className="empty-ico"><CalendarDays size={26} /></span>
          <h2>ไม่พบรายการจอง</h2>
          <p>ลองค้นหาด้วยหมายเลขการจองหรือชื่อโรงแรมอื่น หรือเปลี่ยนตัวกรองที่แสดง</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
            }}
          >
            ล้างตัวกรอง
          </button>
        </div>
      ) : (
        <div className="booking-list">
          {filteredBookings.map((booking) => {
            const status = bookingStatus(booking);
            const checkin = formatThaiDateParts(booking.checkIn);
            const checkout = formatThaiDateParts(booking.checkOut);
            return (
              <article key={booking.id} className={`booking-card${status === 'cancelled' ? ' is-cancelled' : ''}`}>
                <span className="booking-card-accent" />
                <div className="booking-card-body">
                  <div className="booking-top">
                    <Link to={`/hotel/${booking.hotelSlug}`} className="booking-thumb">
                      <img src={booking.hotelImage} alt={booking.hotelName} />
                    </Link>
                    <div className="booking-info">
                      <p className="booking-no">หมายเลขการจอง <strong>{booking.id}</strong></p>
                      <h2>{booking.hotelName}</h2>
                      <StarRating value={booking.stars} size={14} />
                      <p className="booking-address"><MapPin size={14} /> {booking.address}</p>
                      <span className={`booking-status${status === 'cancelled' ? ' is-cancelled' : status === 'completed' ? ' is-completed' : ''}`}>
                        {status === 'cancelled' ? <XCircle size={17} /> : <CheckCircle2 size={17} />}
                        {status === 'cancelled' ? 'ยกเลิกการจองแล้ว' : status === 'completed' ? 'เข้าพักเรียบร้อยแล้ว' : 'จองและชำระเงินเรียบร้อยแล้ว'}
                      </span>
                      <div className="booking-meta-grid">
                        <div>
                          <span>วัน/เวลาจอง :</span>
                          <strong>{formatBookedAt(booking.bookedAt)}</strong>
                        </div>
                        <div>
                          <span>จำนวนห้อง :</span>
                          <strong>{booking.rooms} ห้อง</strong>
                        </div>
                        <div>
                          <span>จำนวนผู้เข้าพักสูงสุดทั้งหมด :</span>
                          <strong>ผู้ใหญ่ {booking.adults} คน{booking.children > 0 ? `, เด็ก ${booking.children} คน` : ''}</strong>
                        </div>
                      </div>
                    </div>
                    <div className="booking-dates">
                      <div>
                        <small>เช็คอิน</small>
                        <strong>{checkin.day}</strong>
                        <span>{checkin.month} {checkin.year}</span>
                      </div>
                      <span className="booking-date-sep"><ArrowRight size={18} /></span>
                      <div>
                        <small>เช็คเอาท์</small>
                        <strong>{checkout.day}</strong>
                        <span>{checkout.month} {checkout.year}</span>
                      </div>
                    </div>
                  </div>
                  <div className="booking-foot">
                    <div className="booking-foot-info">
                      <span>{booking.roomName} · {booking.planName}</span>
                      <strong>{formatPrice(booking.total, currency)} <small>รวมภาษีแล้ว</small></strong>
                    </div>
                    <div className="booking-actions">
                      {status !== 'cancelled' && (
                        <button type="button" className="btn btn-ghost" onClick={() => handleCancel(booking)}>
                          ยกเลิกการจอง
                        </button>
                      )}
                      <button type="button" className="btn btn-primary" onClick={() => setDetailBooking(booking)}>
                        ดูรายละเอียด
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <p className="results-foot">แสดงการจอง {filteredBookings.length} รายการจากทั้งหมด {bookings.length} รายการ</p>
    </>
  );

  const renderFleetCard = () => (
    <>
      <div className="account-page-head">
        <h1>บัตรเงินสด (Fleet Card)</h1>
        <p>เติมเงินและจัดการบัตรสำหรับค่าใช้จ่ายในการเดินทางของทีมหรือครอบครัว</p>
      </div>
      <div className="fleet-layout">
        <div className="fleet-card-visual">
          <div className="fleet-card-top">
            <span className="fleet-brand"><Wallet size={20} /> HotelThai Fleet</span>
            <span className="fleet-chip" />
          </div>
          <span className="fleet-card-number">•••• •••• •••• 4821</span>
          <div className="fleet-card-bottom">
            <div><small>ผู้ถือบัตร</small><strong>{user.name.toUpperCase()}</strong></div>
            <div><small>ใช้ได้ถึง</small><strong>12/29</strong></div>
          </div>
        </div>
        <div className="fleet-balance-card">
          <span className="eyebrow">ยอดเงินคงเหลือ</span>
          <strong className="fleet-balance">{formatPrice(12500, currency)}</strong>
          <p>ใช้เป็นส่วนลดค่าที่พักหรือชำระค่าห้องพักในการจองครั้งถัดไป</p>
          <div className="fleet-actions">
            <button type="button" className="btn btn-primary" onClick={() => showToast('ระบบเติมเงินจะเปิดให้บริการในเร็ว ๆ นี้', 'info')}>
              <Plus size={17} /> เติมเงินเข้าบัตร
            </button>
            <button type="button" className="btn btn-outline" onClick={() => showToast('ยังไม่มีประวัติรายการในรอบเดือนนี้', 'info')}>
              <History size={16} /> ประวัติรายการ
            </button>
          </div>
        </div>
      </div>
      <div className="info-grid-three">
        <div className="simple-info-card"><span><CreditCard size={20} /></span><h3>ชำระเงินได้ทุกการจอง</h3><p>เลือกใช้บัตรเงินสดเป็นวิธีชำระเงินเมื่อยืนยันการจองที่พัก</p></div>
        <div className="simple-info-card"><span><ShieldCheck size={20} /></span><h3>ปลอดภัยด้วย PIN</h3><p>ทุกธุรกรรมต้องยืนยันรหัส PIN และแจ้งเตือนผ่านอีเมลทันที</p></div>
        <div className="simple-info-card"><span><Building2 size={20} /></span><h3>สำหรับองค์กร</h3><p>ออกบัตรให้พนักงานหลายใบและกำหนดวงเงินแยกตามแผนกได้</p></div>
      </div>
    </>
  );

  const renderSettings = () => <SettingsSection />;
  const renderProfile = () => <ProfileSection />;
  const renderSecurity = () => <SecuritySection />;
  const renderPreferences = () => <PreferencesSection />;
  const renderSaved = () => <SavedSection />;

  const renderContent = () => {
    switch (section) {
      case 'bookings':
        return renderBookings();
      case 'fleet-card':
        return renderFleetCard();
      case 'settings':
        return renderSettings();
      case 'profile':
        return renderProfile();
      case 'security':
        return renderSecurity();
      case 'travel-preferences':
        return renderPreferences();
      case 'saved':
        return renderSaved();
      default:
        return (
          <div className="empty-state">
            <span className="empty-ico"><Search size={26} /></span>
            <h2>ไม่พบหน้าที่คุณต้องการ</h2>
            <p>หน้าที่คุณกำลังค้นหาอาจถูกย้ายหรือไม่มีอยู่ในระบบ</p>
            <Link to="/account/bookings" className="btn btn-primary">ไปที่การจองของฉัน</Link>
          </div>
        );
    }
  };

  return (
    <div className="page page--account">
      <div className="container account-layout">
        <aside className="account-sidebar">
          <div className="account-side-head">
            <h2>บัญชีของฉัน</h2>
            <div className="account-side-user">
              <span className="account-side-user-ico"><UserRound size={17} /></span>
              <strong>{user.name}</strong>
            </div>
          </div>
          <nav className="account-nav" aria-label="เมนูบัญชี">
            {accountNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.section}
                  to={`/account/${item.section}`}
                  className={({ isActive }) => `account-nav-item${isActive ? ' is-active' : ''}`}
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
            <button type="button" className="account-nav-item account-nav-logout" onClick={handleLogout}>
              <LogOut size={18} />
              ออกจากระบบ
            </button>
          </nav>
        </aside>
        <main className="account-main">{renderContent()}</main>
      </div>

      {detailBooking && (
        <div className="modal-layer" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
          <div className="modal-backdrop" onClick={() => setDetailBooking(null)} />
          <div className="modal-card booking-modal">
            <header className="modal-head">
              <div>
                <span className="eyebrow">หมายเลขการจอง {detailBooking.id}</span>
                <h2 id="booking-modal-title">รายละเอียดการจอง</h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDetailBooking(null)} aria-label="ปิดรายละเอียดการจอง">
                <X size={20} />
              </button>
            </header>
            <div className="modal-body">
              <div className="modal-hotel">
                <img src={detailBooking.hotelImage} alt={detailBooking.hotelName} />
                <div>
                  <StarRating value={detailBooking.stars} size={13} />
                  <h3>{detailBooking.hotelName}</h3>
                  <p><MapPin size={14} /> {detailBooking.address}</p>
                  <Link to={`/hotel/${detailBooking.hotelSlug}`} className="text-btn" onClick={() => setDetailBooking(null)}>
                    ดูหน้าโรงแรม <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
              <div className={`modal-status${detailBooking.status === 'cancelled' ? ' is-cancelled' : ''}`}>
                {detailBooking.status === 'cancelled' ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
                {detailBooking.status === 'cancelled' ? 'การจองนี้ถูกยกเลิกแล้ว' : 'จองและชำระเงินเรียบร้อยแล้ว'}
              </div>
              <dl className="modal-detail-list">
                <div><dt>วันเช็คอิน</dt><dd>{formatStayRange(detailBooking.checkIn, detailBooking.checkOut)} ({detailBooking.nights} คืน)</dd></div>
                <div><dt>ห้องพัก</dt><dd>{detailBooking.roomName}</dd></div>
                <div><dt>แผนค่าห้อง</dt><dd>{detailBooking.planName}</dd></div>
                <div><dt>จำนวนห้อง</dt><dd>{detailBooking.rooms} ห้อง</dd></div>
                <div><dt>ผู้เข้าพัก</dt><dd>{formatGuestsShort(detailBooking.adults, detailBooking.children, detailBooking.rooms)}</dd></div>
                <div><dt>ผู้จอง</dt><dd>{detailBooking.guestName}</dd></div>
                <div><dt>อีเมล</dt><dd>{detailBooking.guestEmail}</dd></div>
                <div><dt>โทรศัพท์</dt><dd>{detailBooking.guestPhone}</dd></div>
                {detailBooking.note && <div><dt>หมายเหตุ</dt><dd>{detailBooking.note}</dd></div>}
                <div><dt>วันเวลาที่จอง</dt><dd>{formatBookedAt(detailBooking.bookedAt)}</dd></div>
                <div className="modal-total"><dt>ยอดรวมทั้งหมด</dt><dd>{formatPrice(detailBooking.total, currency)}</dd></div>
              </dl>
              <p className="modal-note">ราคารวมภาษีและค่าธรรมเนียมแล้ว · กรุณานำหมายเลขการจองและบัตรประชาชนมาแสดงในวันเข้าพัก</p>
            </div>
            <footer className="modal-foot">
              {detailBooking.status !== 'cancelled' && (
                <button type="button" className="btn btn-ghost" onClick={() => handleCancel(detailBooking)}>
                  ยกเลิกการจอง
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={() => setDetailBooking(null)}>ปิด</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsSection() {
  const { currency, setCurrency, showToast } = useApp();
  const [draftCurrency, setDraftCurrency] = useState<Currency>(currency);
  const [prefs, setPrefs] = useState({ email: true, sms: false, promos: true, line: true });

  const toggle = (key: keyof typeof prefs) => setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <>
      <div className="account-page-head">
        <h1>ตั้งค่า</h1>
        <p>ปรับภาษา สกุลเงิน และการแจ้งเตือนให้เหมาะกับการใช้งานของคุณ</p>
      </div>
      <div className="panel-card">
        <h2>ภาษาและสกุลเงิน</h2>
        <div className="settings-row">
          <div><strong>ภาษา</strong><span>ภาษาที่ใช้แสดงผลบนเว็บไซต์</span></div>
          <select value="th" onChange={() => showToast('ขณะนี้รองรับภาษาไทยเท่านั้น', 'info')} aria-label="ภาษา">
            <option value="th">ภาษาไทย</option>
          </select>
        </div>
        <div className="settings-row">
          <div><strong>สกุลเงิน</strong><span>ใช้แสดงราคาที่พักตลอดการค้นหา</span></div>
          <select value={draftCurrency} onChange={(event) => setDraftCurrency(event.target.value as Currency)} aria-label="สกุลเงิน">
            <option value="THB">ไทยลาก (THB ฿)</option>
            <option value="USD">ดอลลาร์สหรัฐ (USD $)</option>
          </select>
        </div>
      </div>
      <div className="panel-card">
        <h2>การแจ้งเตือน</h2>
        {(
          [
            ['email', 'อีเมล', 'รับการยืนยันการจองและใบเสร็จทางอีเมล'],
            ['sms', 'SMS', 'รับข้อความแจ้งเตือนก่อนวันเข้าพัก 1 วัน'],
            ['line', 'LINE', 'รับข้อเสนอและสถานะการจองผ่าน LINE Official'],
            ['promos', 'ข้อเสนอพิเศษ', 'รับข่าวสารโปรโมชั่นและส่วนลดใหม่ ๆ'],
          ] as [keyof typeof prefs, string, string][]
        ).map(([key, title, desc]) => (
          <div key={key} className="settings-row">
            <div><strong>{title}</strong><span>{desc}</span></div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs[key]}
              aria-label={`เปิดหรือปิดการแจ้งเตือน${title}`}
              className={`switch${prefs[key] ? ' is-on' : ''}`}
              onClick={() => toggle(key)}
            >
              <i />
            </button>
          </div>
        ))}
      </div>
      <div className="panel-actions">
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => {
            setCurrency(draftCurrency);
            showToast('บันทึกการตั้งค่าเรียบร้อยแล้ว', 'success');
          }}
        >
          <Save size={17} /> บันทึกการตั้งค่า
        </button>
      </div>
    </>
  );
}

function ProfileSection() {
  const { user, showToast } = useApp();
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    country: 'ไทย',
    address: '',
  });
  const [saved, setSaved] = useState(false);

  return (
    <>
      <div className="account-page-head">
        <h1>จัดการข้อมูลผู้ใช้</h1>
        <p>อัปเดตข้อมูลส่วนตัวและข้อมูลติดต่อสำหรับการยืนยันตัวตน</p>
      </div>
      <form
        className="panel-card profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (form.name.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            showToast('กรุณากรอกชื่อและอีเมลให้ถูกต้อง', 'error');
            return;
          }
          setSaved(true);
          showToast('บันทึกข้อมูลผู้ใช้เรียบร้อยแล้ว', 'success');
        }}
      >
        <div className="profile-avatar-row">
          <span className="avatar avatar--xl">{user?.initial ?? 'T'}</span>
          <div>
            <strong>{form.name || user?.name}</strong>
            <span>สมาชิก HotelThai · ยืนยันอีเมลแล้ว</span>
          </div>
        </div>
        <div className="form-grid-2">
          <label className="field">
            <span>ชื่อ-นามสกุล *</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" />
          </label>
          <label className="field">
            <span>อีเมล *</span>
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" />
          </label>
          <label className="field">
            <span>เบอร์โทรศัพท์</span>
            <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} autoComplete="tel" />
          </label>
          <label className="field">
            <span>ประเทศ/ภูมิภาค</span>
            <select value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })}>
              <option>ไทย</option>
              <option>สิงคโปร์</option>
              <option>มาเลเซีย</option>
              <option>อื่น ๆ</option>
            </select>
          </label>
          <label className="field form-grid-full">
            <span>ที่อยู่สำหรับออกใบเสร็จ</span>
            <input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์" />
          </label>
        </div>
        <div className="panel-actions panel-actions--inline">
          {saved && <span className="saved-hint"><Check size={15} /> ข้อมูลได้รับการบันทึกแล้ว</span>}
          <button type="submit" className="btn btn-primary btn-lg"><Save size={17} /> บันทึกข้อมูล</button>
        </div>
      </form>
    </>
  );
}

function SecuritySection() {
  const { showToast } = useApp();
  const [twoFactor, setTwoFactor] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });

  return (
    <>
      <div className="account-page-head">
        <h1>ความปลอดภัยบัญชี</h1>
        <p>จัดการรหัสผ่านและเพิ่มชั้นความปลอดภัยให้บัญชีของคุณ</p>
      </div>
      <form
        className="panel-card"
        onSubmit={(event) => {
          event.preventDefault();
          if (!passwords.current) {
            showToast('กรุณากรอกรหัสผ่านปัจจุบัน', 'error');
            return;
          }
          if (passwords.next.length < 8) {
            showToast('รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร', 'error');
            return;
          }
          if (passwords.next !== passwords.confirm) {
            showToast('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน', 'error');
            return;
          }
          setPasswords({ current: '', next: '', confirm: '' });
          showToast('เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', 'success');
        }}
      >
        <h2><Lock size={19} /> เปลี่ยนรหัสผ่าน</h2>
        <div className="form-grid-2">
          <label className="field form-grid-full">
            <span>รหัสผ่านปัจจุบัน</span>
            <input type="password" value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} placeholder="••••••••" autoComplete="current-password" />
          </label>
          <label className="field">
            <span>รหัสผ่านใหม่</span>
            <input type="password" value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} placeholder="อย่างน้อย 8 ตัวอักษร" autoComplete="new-password" />
          </label>
          <label className="field">
            <span>ยืนยันรหัสผ่านใหม่</span>
            <input type="password" value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} placeholder="กรอกรหัสผ่านใหม่อีกครั้ง" autoComplete="new-password" />
          </label>
        </div>
        <div className="panel-actions panel-actions--inline">
          <button type="submit" className="btn btn-primary">อัปเดตรหัสผ่าน</button>
        </div>
      </form>
      <div className="panel-card">
        <h2><ShieldCheck size={19} /> การยืนยันตัวตนสองขั้นตอน (2FA)</h2>
        <div className="settings-row">
          <div>
            <strong>ยืนยันด้วยรหัส OTP ทางอีเมล</strong>
            <span>เพิ่มความปลอดภัยเมื่อเข้าสู่ระบบจากอุปกรณ์ใหม่</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={twoFactor}
            aria-label="เปิดหรือปิดการยืนยันตัวตนสองขั้นตอน"
            className={`switch${twoFactor ? ' is-on' : ''}`}
            onClick={() => {
              setTwoFactor((value) => !value);
              showToast(twoFactor ? 'ปิดการยืนยันตัวตนสองขั้นตอนแล้ว' : 'เปิดการยืนยันตัวตนสองขั้นตอนแล้ว', 'success');
            }}
          >
            <i />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <strong>อุปกรณ์ที่เข้าสู่ระบบ</strong>
            <span>เบราว์เซอร์นี้ · กรุงเทพมหานคร ประเทศไทย · ใช้งานล่าสุดวันนี้</span>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => showToast('ออกจากอุปกรณ์อื่นทั้งหมดเรียบร้อยแล้ว', 'success')}>
            ออกจากอุปกรณ์อื่น
          </button>
        </div>
      </div>
    </>
  );
}

function PreferencesSection() {
  const { showToast } = useApp();
  const [prefs, setPrefs] = useState({
    bed: 'เตียงใหญ่ (King)',
    floor: 'ชั้นสูง',
    quiet: true,
    breakfast: true,
    lateCheckout: false,
    vegan: false,
  });

  const toggle = (key: 'quiet' | 'breakfast' | 'lateCheckout' | 'vegan') => setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <>
      <div className="account-page-head">
        <h1>ตัวเลือกการเดินทาง</h1>
        <p>บอกความต้องการของคุณล่วงหน้า เพื่อให้เราช่วยเลือกห้องพักที่เหมาะที่สุด</p>
      </div>
      <div className="panel-card">
        <h2>ห้องพักที่ชอบ</h2>
        <div className="form-grid-2">
          <label className="field">
            <span>ประเภทเตียง</span>
            <select value={prefs.bed} onChange={(event) => setPrefs({ ...prefs, bed: event.target.value })}>
              <option>เตียงใหญ่ (King)</option>
              <option>เตียงควีน (Queen)</option>
              <option>เตียงเดี่ยว 2 เตียง (Twin)</option>
            </select>
          </label>
          <label className="field">
            <span>ชั้นที่ต้องการ</span>
            <select value={prefs.floor} onChange={(event) => setPrefs({ ...prefs, floor: event.target.value })}>
              <option>ชั้นสูง</option>
              <option>ชั้นกลาง</option>
              <option>ชั้นล่าง</option>
              <option>ไม่ระบุ</option>
            </select>
          </label>
        </div>
      </div>
      <div className="panel-card">
        <h2>ความต้องการเพิ่มเติม</h2>
        {(
          [
            ['quiet', 'ห้องเงียบ', 'ขอห้องที่อยู่ห่างจากลิฟต์และพื้นที่ส่วนกลาง'],
            ['breakfast', 'รวมอาหารเช้า', 'แสดงตัวเลือกที่มีอาหารเช้าเป็นค่าเริ่มต้น'],
            ['lateCheckout', 'เช็คเอาท์สาย', 'สนใจตัวเลือกเช็คเอาท์สาย (มีค่าใช้จ่ายเพิ่มเติม)'],
            ['vegan', 'อาหารมังสวิรัติ/วีแกน', 'แจ้งโรงแรมล่วงหน้าเรื่องข้อจำกัดด้านอาหาร'],
          ] as ['quiet' | 'breakfast' | 'lateCheckout' | 'vegan', string, string][]
        ).map(([key, title, desc]) => (
          <label key={key} className="pref-check-row">
            <input type="checkbox" checked={prefs[key]} onChange={() => toggle(key)} />
            <span className="fake-check" />
            <span>
              <strong>{title}</strong>
              <small>{desc}</small>
            </span>
          </label>
        ))}
      </div>
      <div className="panel-actions">
        <button type="button" className="btn btn-primary btn-lg" onClick={() => showToast('บันทึกตัวเลือกการเดินทางเรียบร้อยแล้ว', 'success')}>
          <Save size={17} /> บันทึกตัวเลือก
        </button>
      </div>
    </>
  );
}

function SavedSection() {
  const { favorites } = useApp();
  const savedHotels = hotels.filter((hotel) => favorites.includes(hotel.slug));

  return (
    <>
      <div className="account-page-head">
        <h1>ที่พักที่บันทึกไว้</h1>
        <p>เก็บโรงแรมและที่พักที่คุณชื่นชอบไว้เปรียบเทียบและจองได้ในภายหลัง</p>
      </div>
      {savedHotels.length === 0 ? (
        <div className="empty-state">
          <span className="empty-ico"><Heart size={26} /></span>
          <h2>ยังไม่มีที่พักที่บันทึกไว้</h2>
          <p>กดไอคอนหัวใจที่การ์ดโรงแรมหรือหน้ารายละเอียด เพื่อเก็บไว้ดูภายหลัง</p>
          <Link to="/search" className="btn btn-primary">ค้นหาโรงแรม <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <>
          <p className="saved-count">คุณบันทึกที่พักไว้ {savedHotels.length} แห่ง</p>
          <div className="saved-grid">
            {savedHotels.map((hotel) => (
              <HotelCard key={hotel.slug} hotel={hotel} compact />
            ))}
          </div>
        </>
      )}
    </>
  );
}
