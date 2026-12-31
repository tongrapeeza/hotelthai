import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpDown,
  Bath,
  BedDouble,
  BellRing,
  Bike,
  CalendarCheck2,
  CalendarDays,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  DoorOpen,
  Dumbbell,
  ExternalLink,
  Flower2,
  Heart,
  Images,
  KeyRound,
  Leaf,
  Lock,
  MapPin,
  Maximize2,
  Mountain,
  Presentation,
  Refrigerator,
  Shirt,
  Sparkles,
  Tv,
  Umbrella,
  UsersRound,
  Waves,
  Wifi,
  Wind,
  X,
} from 'lucide-react';
import { findHotel } from '../data/hotels';
import type { Hotel } from '../types';
import { useApp } from '../context/AppContext';
import {
  buildSearchParams,
  formatGuestsShort,
  formatPrice,
  formatStayRange,
  getNights,
  parseSearchParams,
} from '../lib/format';
import { StarRating } from '../components/StarRating';
import { NotFoundPage } from './NotFoundPage';

const tabs = [
  { id: 'overview', label: 'ภาพรวม' },
  { id: 'rooms', label: 'ห้องพัก' },
  { id: 'amenities', label: 'สิ่งอำนวยความสะดวก' },
  { id: 'policies', label: 'นโยบายและที่ตั้ง' },
  { id: 'reviews', label: 'บทวิจารณ์จากผู้เข้าพัก' },
];

function scoreLabel(score: number) {
  if (score >= 9) return 'ยอดเยี่ยม';
  if (score >= 8.5) return 'ดีมาก';
  if (score >= 8) return 'ดี';
  return 'พอใช้';
}

function AmenityIcon({ name, size = 20 }: { name: string; size?: number }) {
  const n = name.toLowerCase();
  let Icon = CheckCircle2;
  if (n.includes('wi-fi')) Icon = Wifi;
  else if (n.includes('ที่จอดรถ')) Icon = Car;
  else if (n.includes('อาหารเช้า')) Icon = Coffee;
  else if (n.includes('สระว่ายน้ำ')) Icon = Waves;
  else if (n.includes('ฟิตเนส')) Icon = Dumbbell;
  else if (n.includes('สปา')) Icon = Flower2;
  else if (n.includes('รูมเซอร์วิส')) Icon = BellRing;
  else if (n.includes('24')) Icon = Clock3;
  else if (n.includes('ปรับอากาศ')) Icon = Wind;
  else if (n.includes('ลิฟต์')) Icon = ArrowUpDown;
  else if (n.includes('ซักรีด')) Icon = Shirt;
  else if (n.includes('ประชุม')) Icon = Presentation;
  else if (n.includes('วิว') || n.includes('ภูเขา')) Icon = Mountain;
  else if (n.includes('ชายหาด')) Icon = Umbrella;
  else if (n.includes('สวน')) Icon = Leaf;
  else if (n.includes('ระเบียง')) Icon = DoorOpen;
  else if (n.includes('จักรยาน')) Icon = Bike;
  else if (n.includes('ล็อกเกอร์')) Icon = KeyRound;
  else if (n.includes('ทีวี')) Icon = Tv;
  else if (n.includes('ตู้เย็น') || n.includes('มินิบาร์')) Icon = Refrigerator;
  else if (n.includes('น้ำดื่ม') || n.includes('ชากาแฟ')) Icon = Coffee;
  else if (n.includes('อาบน้ำ') || n.includes('ห้องน้ำ') || n.includes('ฝักบัว')) Icon = Bath;
  else if (n.includes('ตู้')) Icon = Lock;
  return <Icon size={size} strokeWidth={1.9} aria-hidden="true" />;
}

function uniqueImages(hotel: Hotel) {
  const list = [hotel.image, ...hotel.gallery, ...hotel.rooms.map((room) => room.image)];
  return list.filter((image, index) => list.indexOf(image) === index);
}

function reviewTemplates(hotel: Hotel, rating: number) {
  const top = (rating + 0.2).toFixed(1);
  return [
    {
      name: 'สมหญิง รัตนากร',
      initial: 'ส',
      date: 'ธันวาคม 2026',
      score: rating >= 9 ? '10' : top,
      title: 'ประทับใจมาก จะกลับมาพักอีกแน่นอน',
      text: `ห้องพักสะอาดและกว้างขวาง พนักงานต้อนรับเป็นกันเองมากค่ะ ทำเลดี เดินทางไปเที่ยวสะดวก อาหารเช้าอร่อยและมีให้เลือกหลากหลาย ${hotel.name} เป็นตัวเลือกที่ดีมากสำหรับทริปนี้`,
    },
    {
      name: 'ณัฐพล กิจเจริญ',
      initial: 'ณ',
      date: 'พฤศจิกายน 2026',
      score: (Math.max(7.5, rating - 0.2)).toFixed(1),
      title: 'คุ้มค่าระดับดีมาก',
      text: `โดยรวมดีมากครับ ห้องพักตรงกับรูป ราคารวมภาษีแล้วคุ้มค่า การเช็คอินรวดเร็ว พนักงานช่วยเหลือดี โดยเฉพาะเรื่องข้อมูลสถานที่ท่องเที่ยวรอบ ๆ ${hotel.area}`,
    },
    {
      name: 'Jessica Miller',
      initial: 'J',
      date: 'ตุลาคม 2026',
      score: (Math.max(7.5, rating - 0.4)).toFixed(1),
      title: 'Great stay and friendly staff',
      text: `We really enjoyed our stay at ${hotel.nameEn}. The room was clean and comfortable, the location was convenient, and the staff were always helpful. Breakfast was good with plenty of choices. Highly recommended!`,
    },
  ];
}

export function HotelPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const hotel = findHotel(slug);
  const query = useMemo(() => parseSearchParams(searchParams), [searchParams]);
  const { currency, favorites, toggleFavorite, openBooking } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [expandedRooms, setExpandedRooms] = useState<string[]>([]);
  const [planQty, setPlanQty] = useState<Record<string, number>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setActiveTab('overview');
  }, [slug]);

  useEffect(() => {
    if (hotel) document.title = `${hotel.name} | HotelThai`;
  }, [hotel]);

  useEffect(() => {
    const onScroll = () => {
      let current = tabs[0].id;
      for (const tab of tabs) {
        const element = document.getElementById(tab.id);
        if (element && element.getBoundingClientRect().top <= 190) current = tab.id;
      }
      setActiveTab(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const count = hotel ? uniqueImages(hotel).length : 1;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      if (event.key === 'ArrowRight') {
        setLightboxIndex((index) => (index === null ? index : (index + 1) % count));
      }
      if (event.key === 'ArrowLeft') {
        setLightboxIndex((index) => (index === null ? index : (index - 1 + count) % count));
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxIndex, hotel]);

  if (!hotel) return <NotFoundPage />;

  const nights = getNights(query.checkin, query.checkout);
  const allImages = uniqueImages(hotel);
  const totalImages = allImages.length;
  const galleryPreview = allImages.slice(0, 5);
  const isFavorite = favorites.includes(hotel.slug);
  const hasPool = hotel.amenities.some((amenity) => amenity.includes('สระว่ายน้ำ'));
  const hasSpa = hotel.amenities.some((amenity) => amenity.includes('สปา'));
  const searchUrl = `/search?${buildSearchParams({ ...query, destination: query.destination || hotel.city }).toString()}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name} ${hotel.address}`)}`;
  const discount = Math.max(10, Math.round((1 - hotel.price / (hotel.oldPrice ?? hotel.price * 1.2)) * 100));

  const cleanScore = Math.min(10, hotel.rating + 0.2);
  const locationScore = Math.min(10, hotel.rating + 0.1);
  const serviceScore = hotel.rating;
  const valueScore = Math.max(7.5, hotel.rating - 0.2);
  const categoryScores = [
    { label: 'ความสะอาด', score: cleanScore },
    { label: 'ทำเลที่ตั้ง', score: locationScore },
    { label: 'การให้บริการ', score: serviceScore },
    { label: 'ความคุ้มค่า', score: valueScore },
  ];

  const quickAmenities = [
    { label: 'Wi-Fi ฟรี', icon: <Wifi size={20} /> },
    { label: 'ที่จอดรถ', icon: <Car size={20} /> },
    { label: hotel.breakfast ? 'อาหารเช้า' : 'อาหารเช้า (ไม่รวม)', icon: <Coffee size={20} /> },
    hasPool
      ? { label: 'สระว่ายน้ำ', icon: <Waves size={20} /> }
      : hasSpa
        ? { label: 'สปา', icon: <Flower2 size={20} /> }
        : { label: 'เครื่องปรับอากาศ', icon: <Wind size={20} /> },
  ];

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    const element = document.getElementById(id);
    if (element) {
      const top = element.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const toggleRoomDetails = (roomId: string) => {
    setExpandedRooms((prev) => (prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]));
  };

  const openLightbox = (index: number) => setLightboxIndex(index);

  const reviews = reviewTemplates(hotel, hotel.rating);

  return (
    <div className="page page--hotel">
      <div className="detail-topbar">
        <div className="container detail-topbar-inner">
          <button type="button" className="topbar-item topbar-button" onClick={() => scrollToSection('policies')}>
            <MapPin size={15} />
            <span>แผนที่ {hotel.area} {hotel.city}</span>
          </button>
          <span className="topbar-item">
            <CalendarDays size={15} />
            <span>{formatStayRange(query.checkin, query.checkout, true)} ({nights} คืน)</span>
          </span>
          <span className="topbar-item">
            <UsersRound size={15} />
            <span>{formatGuestsShort(query.adults, query.children, query.rooms)}</span>
          </span>
          <Link to={searchUrl} className="topbar-link">เปลี่ยนการค้นหา</Link>
        </div>
      </div>

      <div className="container detail-container">
        <section className="detail-gallery" aria-label="รูปภาพโรงแรม">
          {galleryPreview.map((image, index) => (
            <button
              key={image}
              type="button"
              className={`gallery-item gallery-item--${index}`}
              onClick={() => openLightbox(index)}
              aria-label={`ดูรูปภาพที่ ${index + 1} ของ ${hotel.name}`}
            >
              <img src={image} alt={`${hotel.name} รูปที่ ${index + 1}`} />
            </button>
          ))}
          <button type="button" className="gallery-all-btn" onClick={() => openLightbox(0)}>
            <Images size={17} /> ดูรูปภาพทั้งหมด ({totalImages})
          </button>
        </section>

        <div className="detail-tabs">
          <div className="detail-tabs-inner" role="tablist" aria-label="ข้อมูลโรงแรม">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`detail-tab${activeTab === tab.id ? ' is-active' : ''}`}
                onClick={() => scrollToSection(tab.id)}
              >
                {tab.label}
              </button>
            ))}
            <button type="button" className="detail-tab detail-tab--action" onClick={() => scrollToSection('rooms')}>
              จองห้องพัก <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <section className="detail-head" id="overview">
          <div className="detail-head-main">
            <div className="detail-badges">
              <span className="badge badge--promo"><Sparkles size={13} /> ส่วนลดพิเศษ {discount}%</span>
              {hotel.featured && <span className="badge badge--outline">ข้อเสนอแนะนำ</span>}
            </div>
            <h1>{hotel.name}</h1>
            <div className="detail-title-meta">
              <StarRating value={hotel.stars} size={15} />
              <span>{hotel.type}</span>
              <span className="dot">·</span>
              <span>{hotel.area}</span>
              <span className="dot">·</span>
              <span>{hotel.city}</span>
            </div>
            <p className="detail-address">
              <MapPin size={16} />
              <span>{hotel.address}</span>
            </p>
            <div className="detail-head-actions">
              <button
                type="button"
                className={`btn btn-outline btn-sm${isFavorite ? ' is-favorited' : ''}`}
                onClick={() => toggleFavorite(hotel.slug)}
                aria-pressed={isFavorite}
              >
                <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                {isFavorite ? 'บันทึกในรายการโปรดแล้ว' : 'บันทึกไว้ในรายการโปรด'}
              </button>
              <a href={mapUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                <MapPin size={16} /> เปิดในแผนที่
              </a>
            </div>
          </div>

          <aside className="detail-score-card" aria-label="คะแนนจากผู้เข้าพัก">
            <div className="detail-score-top">
              <span className="detail-score">{hotel.rating.toFixed(1)}</span>
              <div>
                <strong>{scoreLabel(hotel.rating)}</strong>
                <small>{hotel.reviewCount.toLocaleString('en-US')} รีวิวจากผู้เข้าพัก</small>
              </div>
            </div>
            <div className="detail-score-grid">
              {[
                { label: 'ความสะอาด', score: cleanScore, icon: <Sparkles size={16} /> },
                { label: 'ทำเลที่ตั้ง', score: locationScore, icon: <MapPin size={16} /> },
                { label: 'การบริการ', score: serviceScore, icon: <BellRing size={16} /> },
                { label: 'ความคุ้มค่า', score: valueScore, icon: <CheckCircle2 size={16} /> },
              ].map((item) => (
                <div key={item.label} className="score-mini">
                  <span className="score-mini-ico">{item.icon}</span>
                  <div>
                    <strong>{item.score.toFixed(1)}</strong>
                    <small>{item.label}</small>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </section>

        <section className="detail-overview-grid">
          <div className="detail-overview-left">
            <div className="info-card">
              <div className="quick-amenities">
                {quickAmenities.map((item) => (
                  <div key={item.label} className="quick-amenity">
                    <span>{item.icon}</span>
                    <strong>{item.label}</strong>
                  </div>
                ))}
                <button type="button" className="text-btn quick-more" onClick={() => scrollToSection('amenities')}>
                  ดูทั้งหมด <ArrowRight size={14} />
                </button>
              </div>
              <div className="info-divider" />
              <div className="checkin-grid">
                <div>
                  <span className="info-label">เช็คอิน</span>
                  <strong>เริ่มต้น {hotel.checkIn}</strong>
                  <small>ต้องแสดงบัตรประชาชนหรือหนังสือเดินทางตอนเช็คอิน</small>
                </div>
                <div>
                  <span className="info-label">เช็คเอาท์</span>
                  <strong>ก่อนเวลา {hotel.checkOut}</strong>
                  <small>{hotel.freeCancellation ? 'มีตัวเลือกยกเลิกฟรีในห้องพักที่ร่วมรายการ' : 'กรุณาตรวจสอบเงื่อนไขการยกเลิกก่อนจอง'}</small>
                </div>
              </div>
              <button type="button" className="info-link-row" onClick={() => scrollToSection('policies')}>
                <span><MapPin size={16} /> ดูนโยบายที่พักและทำเลที่ตั้ง</span>
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="promo-banner">
              <span className="promo-banner-ico"><Sparkles size={22} /></span>
              <div>
                <strong>ลดพิเศษสำหรับการจองล่วงหน้า</strong>
                <span>ยกเว้นวันหยุดนักขัตฤกษ์ · จำนวนห้องจำกัด · จองวันนี้ถึง 31 ม.ค. 2027</span>
              </div>
            </div>
          </div>

          <aside className="map-card">
            <div className="map-visual" aria-hidden="true">
              <svg viewBox="0 0 420 210" preserveAspectRatio="none">
                <rect width="420" height="210" fill="#e8f0ea" />
                <path d="M-20 150 C70 108 150 170 228 128 S360 82 450 108" fill="none" stroke="#a9d8ef" strokeWidth="34" />
                <path d="M-20 150 C70 108 150 170 228 128 S360 82 450 108" fill="none" stroke="#c7e8f7" strokeWidth="20" />
                <rect x="48" y="28" width="92" height="48" rx="8" fill="#cfe5c9" />
                <rect x="300" y="22" width="80" height="40" rx="8" fill="#cfe5c9" />
                <rect x="70" y="166" width="70" height="32" rx="6" fill="#cfe5c9" />
                <g stroke="#ffffff" strokeWidth="9" strokeLinecap="round">
                  <path d="M-10 86 H430" />
                  <path d="M155 -10 V225" />
                  <path d="M318 -10 V225" />
                  <path d="M0 182 H430" />
                </g>
                <g stroke="#d5ded8" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M0 54 H430" />
                  <path d="M0 118 H430" />
                  <path d="M80 -10 V225" />
                  <path d="M235 -10 V225" />
                  <path d="M380 -10 V225" />
                  <path d="M0 200 H430" />
                </g>
                <path d="M155 -10 V225" stroke="#f3c767" strokeWidth="6" strokeLinecap="round" />
                <g fill="#b7c7bc">
                  <rect x="104" y="92" width="22" height="14" rx="3" />
                  <rect x="268" y="58" width="24" height="14" rx="3" />
                  <rect x="190" y="160" width="24" height="14" rx="3" />
                  <rect x="344" y="128" width="22" height="14" rx="3" />
                </g>
              </svg>
              <span className="map-pin-label">{hotel.area}</span>
              <span className="map-pin-mark"><MapPin size={22} fill="#e1252f" /></span>
            </div>
            <div className="map-card-foot">
              <div>
                <small>ทำเลที่ตั้ง</small>
                <strong>{hotel.area}, {hotel.city}</strong>
              </div>
              <a href={mapUrl} target="_blank" rel="noreferrer" className="text-btn">
                ดูแผนที่ <ExternalLink size={14} />
              </a>
            </div>
          </aside>
        </section>

        <section className="detail-section" id="rooms">
          <div className="detail-section-head">
            <div>
              <span className="section-kicker">ห้องพัก</span>
              <h2>เลือกห้องพักที่คุณต้องการ</h2>
              <p>ราคารวมภาษีและค่าธรรมเนียมแล้ว · {nights} คืน · {formatGuestsShort(query.adults, query.children, query.rooms)}</p>
            </div>
            <span className="legend-pill"><CheckCircle2 size={15} /> ยืนยันการจองทันที</span>
          </div>

          <div className="room-list">
            {hotel.rooms.map((room) => {
              const expanded = expandedRooms.includes(room.id);
              return (
                <article key={room.id} className="room-card">
                  <div className="room-photo">
                    <img src={room.image} alt={room.name} loading="lazy" />
                    <span className="room-photo-badge">เหลือ {3 + (hotel.id % 4)} ห้อง</span>
                  </div>
                  <div className="room-info">
                    <h3>{room.name}</h3>
                    <div className="room-specs">
                      <span><Maximize2 size={14} /> {room.size} ตร.ม.</span>
                      <span><BedDouble size={14} /> {room.bed}</span>
                      <span><UsersRound size={14} /> ผู้ใหญ่ {room.capacity} คน</span>
                      <span><Mountain size={14} /> {room.view}</span>
                    </div>
                    <div className="room-amenity-tags">
                      {room.amenities.slice(0, 4).map((amenity) => (
                        <span key={amenity}><Check size={12} /> {amenity}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="text-btn room-more-btn"
                      onClick={() => toggleRoomDetails(room.id)}
                      aria-expanded={expanded}
                    >
                      {expanded ? 'ซ่อนรายละเอียด' : 'รายละเอียดเพิ่มเติม'}
                      <ChevronDown size={15} className={expanded ? 'chev-up' : ''} />
                    </button>
                    {expanded && (
                      <div className="room-extra">
                        <p>{room.description}</p>
                        <div className="room-extra-list">
                          {room.amenities.map((amenity) => (
                            <span key={amenity}><Check size={13} /> {amenity}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="room-plans">
                    {room.plans.map((plan) => {
                      const qty = planQty[plan.id] ?? 1;
                      return (
                        <div key={plan.id} className={`plan-row${plan.refundable ? ' is-flexible' : ''}`}>
                          <div className="plan-info">
                            <strong>{plan.name}</strong>
                            <span>{plan.meal}</span>
                            <div className="plan-perks">
                              {plan.perks.map((perk) => {
                                const positive = perk.includes('ยกเลิกฟรี') || perk.includes('อาหารเช้า');
                                return (
                                  <small key={perk} className={positive ? 'perk-positive' : ''}>
                                    <Check size={12} /> {perk}
                                  </small>
                                );
                              })}
                            </div>
                          </div>
                          <div className="plan-price">
                            <small>ราคารวมภาษี</small>
                            <strong>{formatPrice(plan.price, currency)}</strong>
                          </div>
                          <select
                            className="plan-qty"
                            value={qty}
                            aria-label={`จำนวนห้องสำหรับ ${room.name} ${plan.name}`}
                            onChange={(event) => setPlanQty((prev) => ({ ...prev, [plan.id]: Number(event.target.value) }))}
                          >
                            {[1, 2, 3, 4, 5].map((value) => (
                              <option key={value} value={value}>{value}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-primary plan-btn"
                            onClick={() => openBooking({ hotel, room, plan, qty, query })}
                          >
                            จองเลย
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="detail-section detail-text-section">
          <span className="section-kicker">เกี่ยวกับที่พัก</span>
          <h2>ข้อมูลที่พัก</h2>
          <p>{hotel.description}</p>
          <p className="detail-short-highlight"><Sparkles size={16} /> {hotel.short}</p>
        </section>

        <section className="detail-section" id="amenities">
          <div className="detail-section-head">
            <div>
              <span className="section-kicker">สิ่งอำนวยความสะดวก</span>
              <h2>สิ่งอำนวยความสะดวกในที่พัก</h2>
              <p>ทุกสิ่งที่คุณต้องการสำหรับการเข้าพักที่สะดวกสบาย</p>
            </div>
          </div>
          <div className="amenity-grid">
            {hotel.amenities.map((amenity) => (
              <div key={amenity} className="amenity-item">
                <span className="amenity-item-ico"><AmenityIcon name={amenity} /></span>
                <span>{amenity}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="detail-section" id="policies">
          <div className="detail-section-head">
            <div>
              <span className="section-kicker">นโยบายและที่ตั้ง</span>
              <h2>ข้อมูลที่ควรทราบก่อนเข้าพัก</h2>
              <p>นโยบายของ {hotel.name} เพื่อการเข้าพักที่เป็นไปอย่างราบรื่น</p>
            </div>
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
              <MapPin size={15} /> นำทางไปที่พัก
            </a>
          </div>
          <div className="policy-grid">
            <div className="policy-card">
              <span className="policy-ico"><Clock3 size={20} /></span>
              <h3>เวลาเช็คอินและเช็คเอาท์</h3>
              <p><strong>เช็คอิน:</strong> เริ่มต้นเวลา {hotel.checkIn} น.</p>
              <p><strong>เช็คเอาท์:</strong> ก่อนเวลา {hotel.checkOut} น.</p>
              <small>Early check-in / Late check-out ขึ้นอยู่กับห้องว่างในวันเข้าพัก</small>
            </div>
            <div className="policy-card">
              <span className="policy-ico"><UsersRound size={20} /></span>
              <h3>นโยบายเด็กและผู้เข้าพัก</h3>
              <p>เด็กอายุต่ำกว่า 6 ปีพักฟรีเมื่อใช้เตียงเดิมที่มีอยู่</p>
              <p>ผู้ใหญ่สูงสุด 2 คนต่อห้องพัก ({hotel.rooms[0]?.bed})</p>
              <small>กรุณาระบุจำนวนผู้เข้าพักให้ถูกต้องขณะทำการจอง</small>
            </div>
            <div className="policy-card">
              <span className="policy-ico"><CalendarCheck2 size={20} /></span>
              <h3>การยกเลิกและการชำระเงิน</h3>
              <p>{hotel.freeCancellation ? 'มีตัวเลือกห้องพักที่ยกเลิกฟรีก่อนเข้าพัก 24 ชั่วโมง' : 'อัตราค่าห้องบางประเภทไม่สามารถขอเงินคืนได้'}</p>
              <p>ชำระผ่านบัตรเครดิต/เดบิต หรือโอนผ่านธนาคาร</p>
              <small>ราคาที่แสดงรวมภาษีและค่าธรรมเนียมแล้ว ไม่มีค่าใช้จ่ายแอบแฝง</small>
            </div>
            <div className="policy-card">
              <span className="policy-ico"><MapPin size={20} /></span>
              <h3>ที่ตั้งและการเดินทาง</h3>
              <p>{hotel.address}</p>
              <p>อยู่ในย่าน{hotel.area} ใกล้ร้านอาหารและแหล่งท่องเที่ยวสำคัญ</p>
              <a href={mapUrl} target="_blank" rel="noreferrer" className="text-btn">
                เปิดแผนที่ใน Google Maps <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </section>

        <section className="detail-section" id="reviews">
          <div className="detail-section-head">
            <div>
              <span className="section-kicker">บทวิจารณ์</span>
              <h2>คะแนนจากผู้เข้าพัก</h2>
              <p>รีวิวจากผู้ที่เข้าพักจริงกับ HotelThai</p>
            </div>
          </div>

          <div className="review-summary">
            <div className="review-overall">
              <span className="review-big-score">{hotel.rating.toFixed(1)}</span>
              <strong>{scoreLabel(hotel.rating)}</strong>
              <small>{hotel.reviewCount.toLocaleString('en-US')} รีวิว</small>
            </div>
            <div className="review-bars">
              {categoryScores.map((item) => (
                <div key={item.label} className="review-bar-row">
                  <span>{item.label}</span>
                  <div className="review-bar-track">
                    <i style={{ width: `${item.score * 10}%` }} />
                  </div>
                  <strong>{item.score.toFixed(1)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="review-tags">
            {['ความสะอาด', 'ทำเลที่ตั้ง', 'การให้บริการ', 'ความคุ้มค่า', 'อาหารเช้า'].map((label) => (
              <span key={label}><CheckCircle2 size={14} /> {label}</span>
            ))}
          </div>

          <div className="review-list">
            {reviews.map((review) => (
              <article key={review.name} className="review-card">
                <header>
                  <span className="avatar avatar--review">{review.initial}</span>
                  <div>
                    <strong>{review.name}</strong>
                    <small>{review.date} · ผู้เข้าพักจริง</small>
                  </div>
                  <span className="review-score">{review.score}</span>
                </header>
                <h3>{review.title}</h3>
                <p>{review.text}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="mobile-book-bar">
        <div>
          <small>เริ่มต้น</small>
          <strong>{formatPrice(hotel.price, currency)}</strong>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => scrollToSection('rooms')}>
          ดูห้องว่าง
        </button>
      </div>

      {lightboxIndex !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`รูปภาพ ${hotel.name}`}>
          <button type="button" className="lightbox-close" onClick={() => setLightboxIndex(null)} aria-label="ปิดรูปภาพ">
            <X size={24} />
          </button>
          <button
            type="button"
            className="lightbox-nav lightbox-nav--prev"
            aria-label="รูปก่อนหน้า"
            onClick={() => setLightboxIndex((lightboxIndex - 1 + totalImages) % totalImages)}
          >
            <ChevronLeft size={28} />
          </button>
          <figure>
            <img src={allImages[lightboxIndex]} alt={`${hotel.name} รูปที่ ${lightboxIndex + 1}`} />
            <figcaption>
              {hotel.name} · {lightboxIndex + 1} / {totalImages}
            </figcaption>
          </figure>
          <button
            type="button"
            className="lightbox-nav lightbox-nav--next"
            aria-label="รูปถัดไป"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % totalImages)}
          >
            <ChevronRight size={28} />
          </button>
          <div className="lightbox-thumbs">
            {allImages.map((image, index) => (
              <button
                key={image}
                type="button"
                className={index === lightboxIndex ? 'is-active' : ''}
                onClick={() => setLightboxIndex(index)}
                aria-label={`ไปที่รูปที่ ${index + 1}`}
              >
                <img src={image} alt="" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
