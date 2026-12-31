import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, CalendarDays, Check, ChevronLeft, ChevronRight, MapPin, ShieldCheck, UsersRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatGuestsShort,
  formatPrice,
  formatThaiDate,
  getNights,
} from '../lib/format';
import { StarRating } from './StarRating';

type FormErrors = {
  name?: string;
  email?: string;
  phone?: string;
  terms?: string;
};

export function BookingDrawer() {
  const { bookingSelection, closeBooking, currency, addBooking, showToast, user } = useApp();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [note, setNote] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!bookingSelection) return;
    setQty(bookingSelection.qty);
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setPhone(user?.phone ?? '');
    setNote('');
    setTerms(false);
    setErrors({});
  }, [bookingSelection, user]);

  useEffect(() => {
    if (!bookingSelection) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBooking();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [bookingSelection, closeBooking]);

  if (!bookingSelection) return null;

  const { hotel, room, plan, query } = bookingSelection;
  const nights = getNights(query.checkin, query.checkout);
  const roomTotal = plan.price * qty * nights;
  const total = roomTotal;

  const validate = () => {
    const next: FormErrors = {};
    if (name.trim().length < 3) next.name = 'กรุณากรอกชื่อ-นามสกุลผู้เข้าพัก';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'กรุณากรอกอีเมลให้ถูกต้อง';
    if (phone.replace(/\D/g, '').length < 9) next.phone = 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง';
    if (!terms) next.terms = 'กรุณายอมรับเงื่อนไขการจองก่อนดำเนินการ';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleConfirm = () => {
    if (!validate()) return;
    if (!user) {
      showToast('กรุณาเข้าสู่ระบบก่อนยืนยันการจอง', 'info');
      closeBooking();
      navigate(`/login?redirect=/hotel/${hotel.slug}`);
      return;
    }
    const id = String(Math.floor(2000000 + Math.random() * 7000000));
    addBooking({
      id,
      hotelSlug: hotel.slug,
      hotelName: hotel.name,
      hotelImage: hotel.image,
      stars: hotel.stars,
      address: hotel.address,
      city: hotel.city,
      roomName: room.name,
      planName: plan.name,
      checkIn: query.checkin,
      checkOut: query.checkout,
      nights,
      rooms: qty,
      adults: query.adults,
      children: query.children,
      total,
      guestName: name.trim(),
      guestEmail: email.trim(),
      guestPhone: phone.trim(),
      note: note.trim() || undefined,
      status: 'confirmed',
      bookedAt: new Date().toISOString(),
    });
    closeBooking();
    navigate(`/account/bookings?success=${id}`);
  };

  return (
    <div className="drawer-layer">
      <div className="drawer-backdrop" onClick={closeBooking} />
      <aside className="booking-drawer" role="dialog" aria-modal="true" aria-labelledby="booking-drawer-title">
        <header className="drawer-head">
          <div>
            <span className="eyebrow">ขั้นตอนสุดท้าย</span>
            <h2 id="booking-drawer-title">รายละเอียดการจอง</h2>
          </div>
          <button type="button" className="icon-btn" onClick={closeBooking} aria-label="ปิดหน้าต่างการจอง">
            <X size={20} />
          </button>
        </header>

        <div className="drawer-body">
          <div className="drawer-hotel">
            <img src={hotel.image} alt={hotel.name} />
            <div>
              <StarRating value={hotel.stars} size={12} />
              <h3>{hotel.name}</h3>
              <p>
                <MapPin size={14} /> {hotel.area}, {hotel.city}
              </p>
              <span className="rating-pill">{hotel.rating.toFixed(1)} ดีเยี่ยม</span>
            </div>
          </div>

          <div className="drawer-stay">
            <div>
              <span><CalendarDays size={15} /> เช็คอิน</span>
              <strong>{formatThaiDate(query.checkin)}</strong>
              <small>หลังเวลา 14:00</small>
            </div>
            <div className="drawer-stay-nights">
              <span>{nights} คืน</span>
            </div>
            <div>
              <span><CalendarDays size={15} /> เช็คเอาท์</span>
              <strong>{formatThaiDate(query.checkout)}</strong>
              <small>ก่อนเวลา 12:00</small>
            </div>
          </div>
          <p className="drawer-guests">
            <UsersRound size={15} /> {formatGuestsShort(query.adults, query.children, qty)}
          </p>

          <div className="drawer-room">
            <img src={room.image} alt={room.name} />
            <div>
              <span className="eyebrow">ห้องพักที่เลือก</span>
              <h4>{room.name}</h4>
              <p>
                <BedDouble size={14} /> {room.bed} · {room.size} ตร.ม.
              </p>
              <p className="drawer-plan"><Check size={14} /> {plan.name} · {plan.meal}</p>
            </div>
          </div>

          <div className="drawer-qty">
            <div>
              <strong>จำนวนห้อง</strong>
              <span>สูงสุด 5 ห้องต่อการจอง</span>
            </div>
            <div className="stepper">
              <button type="button" onClick={() => setQty((v) => Math.max(1, v - 1))} disabled={qty <= 1} aria-label="ลดจำนวนห้อง">
                <ChevronLeft size={16} />
              </button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((v) => Math.min(5, v + 1))} disabled={qty >= 5} aria-label="เพิ่มจำนวนห้อง">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="price-box">
            <div>
              <span>ค่าห้องพัก ({formatPrice(plan.price, currency)} × {qty} ห้อง × {nights} คืน)</span>
              <strong>{formatPrice(roomTotal, currency)}</strong>
            </div>
            <div>
              <span>ภาษีและค่าธรรมเนียม</span>
              <strong>รวมแล้ว</strong>
            </div>
            <div className="price-box-total">
              <span>ยอดรวมทั้งหมด</span>
              <strong>{formatPrice(total, currency)}</strong>
            </div>
          </div>

          <div className="drawer-form">
            <h4>ข้อมูลผู้เข้าพัก</h4>
            <div className="form-row">
              <label className="field">
                <span>ชื่อ-นามสกุล *</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="เช่น สมชาย ใจดี"
                  className={errors.name ? 'has-error' : ''}
                  autoComplete="name"
                />
                {errors.name && <em>{errors.name}</em>}
              </label>
              <label className="field">
                <span>อีเมล *</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  className={errors.email ? 'has-error' : ''}
                  autoComplete="email"
                />
                {errors.email && <em>{errors.email}</em>}
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>เบอร์โทรศัพท์ *</span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className={errors.phone ? 'has-error' : ''}
                  autoComplete="tel"
                />
                {errors.phone && <em>{errors.phone}</em>}
              </label>
              <label className="field">
                <span>หมายเหตุ (ไม่บังคับ)</span>
                <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="เช่น ขอห้องชั้นสูง" />
              </label>
            </div>
            <label className={`check-field${errors.terms ? ' has-error' : ''}`}>
              <input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} />
              <span>
                ฉันยอมรับ<strong>เงื่อนไขการใช้บริการ</strong>และ<strong>นโยบายความเป็นส่วนตัว</strong>ของ HotelThai
              </span>
            </label>
            {errors.terms && <em className="field-error">{errors.terms}</em>}
          </div>
        </div>

        <footer className="drawer-foot">
          <div className="drawer-total">
            <span>ยอดชำระทั้งหมด</span>
            <strong>{formatPrice(total, currency)}</strong>
            <small><ShieldCheck size={13} /> ชำระเงินปลอดภัย · ยืนยันการจองทันที</small>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={handleConfirm}>
            ยืนยันการจอง
          </button>
        </footer>
      </aside>
    </div>
  );
}
