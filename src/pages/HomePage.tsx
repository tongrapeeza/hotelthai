import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Laptop,
  MapPin,
  Minus,
  Plus,
  Search,
  Sparkles,
  Ticket,
  UsersRound,
} from 'lucide-react';
import { DEFAULT_SEARCH, destinations, hotels } from '../data/hotels';
import { useApp } from '../context/AppContext';
import { addDays, buildSearchParams } from '../lib/format';
import { asset } from '../lib/asset';
import { HotelCard } from '../components/HotelCard';

type SearchTab = 'stay' | 'activity' | 'coworking';

const promos = [
  {
    tag: 'UOB',
    titleA: 'รับเครดิตเงินคืน',
    highlight: '10%',
    titleB: 'เมื่อจองที่พักผ่านเว็บไซต์',
    desc: 'รับเครดิตเงินคืนสูงสุด 1,000 บาท เมื่อชำระด้วยบัตรเครดิต UOB ที่ร่วมรายการ',
    overlayTitle: 'ไฮไลต์! โรงแรมยอดนิยม',
    overlaySub: 'โรงแรมคัดสรรพร้อมข้อเสนอพิเศษ',
    image: asset('images/img-32.jpg'),
    cta: 'ดูข้อเสนอที่ร่วมรายการ',
  },
  {
    tag: 'HOTELTHAI',
    titleA: 'สมาชิกใหม่รับส่วนลด',
    highlight: '25%',
    titleB: 'สำหรับการจองครั้งแรก',
    desc: 'เพลิดเพลินกับที่พักคัดสรรทั่วไทย พร้อมอาหารเช้าฟรีเมื่อจองล่วงหน้า 14 วัน',
    overlayTitle: 'พักผ่อนริมน้ำอย่างมีสไตล์',
    overlaySub: 'รีสอร์ทและบูทีคโฮเทลคัดสรรโดย HotelThai',
    image: asset('images/img-26.jpg'),
    cta: 'เริ่มต้นค้นหาที่พัก',
  },
  {
    tag: 'LONG WEEKEND',
    titleA: 'เที่ยววันหยุดยาว',
    highlight: 'คุ้มกว่า',
    titleB: 'กับที่พักใกล้กรุงเทพฯ',
    desc: 'โรงแรมริมน้ำและรีสอร์ทบรรยากาศดี เริ่มต้นเพียงวันละ 1,090 บาท รวมอาหารเช้า',
    overlayTitle: 'หลบเมืองไปพักใจใกล้ ๆ',
    overlaySub: 'ใช้เวลาเดินทางน้อย แต่ได้พักผ่อนเต็มที่',
    image: asset('images/img-04.jpg'),
    cta: 'เลือกที่พักวันหยุดยาว',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const [tab, setTab] = useState<SearchTab>('stay');
  const [destination, setDestination] = useState('');
  const [destOpen, setDestOpen] = useState(false);
  const [checkin, setCheckin] = useState(DEFAULT_SEARCH.checkin);
  const [checkout, setCheckout] = useState(DEFAULT_SEARCH.checkout);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [promoIndex, setPromoIndex] = useState(0);
  const destRef = useRef<HTMLDivElement>(null);
  const guestsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (destRef.current && !destRef.current.contains(target)) setDestOpen(false);
      if (guestsRef.current && !guestsRef.current.contains(target)) setGuestsOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  useEffect(() => {
    if (tab !== 'stay') return;
    const timer = window.setInterval(() => setPromoIndex((index) => (index + 1) % promos.length), 6000);
    return () => window.clearInterval(timer);
  }, [tab]);

  const suggestions = useMemo(() => {
    const q = destination.trim().toLowerCase();
    if (!q) {
      return {
        cities: destinations,
        hotelMatches: [] as typeof hotels,
      };
    }
    return {
      cities: destinations.filter((d) => d.label.toLowerCase().includes(q) || d.en.toLowerCase().includes(q)),
      hotelMatches: hotels
        .filter(
          (h) =>
            h.name.toLowerCase().includes(q) ||
            h.nameEn.toLowerCase().includes(q) ||
            h.city.toLowerCase().includes(q),
        )
        .slice(0, 5),
    };
  }, [destination]);

  const handleCheckin = (value: string) => {
    setCheckin(value);
    if (value && checkout <= value) setCheckout(addDays(value, 1));
  };

  const handleSearch = (event?: FormEvent) => {
    event?.preventDefault();
    if (tab !== 'stay') {
      showToast(tab === 'activity' ? 'บริการกิจกรรมกำลังจะเปิดให้บริการเร็ว ๆ นี้' : 'บริการ Co-working Space กำลังจะเปิดให้บริการเร็ว ๆ นี้', 'info');
      return;
    }
    if (!checkin || !checkout || checkout <= checkin) {
      showToast('กรุณาเลือกวันเช็คเอาท์หลังจากวันเช็คอิน', 'error');
      return;
    }
    const params = buildSearchParams({ destination: destination.trim(), checkin, checkout, adults, children, rooms });
    navigate(`/search?${params.toString()}`);
  };

  const promo = promos[promoIndex];

  return (
    <>
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice">
            <defs>
              <linearGradient id="skyGlow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1b55c4" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#062a76" stopOpacity="0.2" />
              </linearGradient>
            </defs>
            <rect width="1440" height="520" fill="url(#skyGlow)" />
            <g fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1.6">
              <path d="M0 102h330c40 0 62-22 62-52" />
              <path d="M1440 92h-270c-44 0-68-24-68-56" />
              <path d="M1110 332c82-12 145-58 168-128 12-36 42-58 92-64" />
              <path d="M1064 332h376" />
              <path d="M0 390h262c46 0 72-22 86-58" />
              <circle cx="1280" cy="76" r="34" />
              <circle cx="92" cy="196" r="14" />
              <path d="M60 196h-38M124 196h28M92 164v-24M92 228v26" />
            </g>
            <g fill="rgba(255,255,255,.09)">
              <path d="M0 520V392h48v-34h34v58h44V336h56v46h30v68h42V370h58v80h42v-36h38v-58h42V300h16V270h8v30h18v62h30v-22h52v44h32v-98h20v-26h8v26h20v106h42v-52h44v52h32v78h52v-70h42v-24h26v24h40v90h46v-58h44v36h42V360h48v62h40v42h48v-70h58v126H0z" />
            </g>
            <g fill="rgba(8,28,80,.34)">
              <path d="M0 520V446h60v-44h42v74h52v-36h40v54h56v-86h56v82h40v-42h62v74h48v-52h76v70h58v-36h50v58h56v-80h62v50h48v-26h70v50h58v-64h66v44h58v-32h50v62h54v-62h56v42h48v-28h58v70H0z" />
            </g>
          </svg>
        </div>

        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-kicker"><Sparkles size={15} /> ที่พักคัดสรรทั่วไทย ในที่เดียว</span>
            <h1>
              แพลตฟอร์มการจองที่พักที่ดีที่สุด
              <br />
              <span>ที่คุณไว้วางใจได้จากทุกการเดินทาง</span>
            </h1>
            <p>เปรียบเทียบราคาโรงแรม รีสอร์ท และที่พักเอกลักษณ์ทั่วประเทศไทย พร้อมข้อเสนอพิเศษทุกวัน</p>
          </div>

          <form className="search-card" onSubmit={handleSearch}>
            <div className="search-tabs" role="tablist" aria-label="ประเภทการค้นหา">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'stay'}
                className={`search-tab${tab === 'stay' ? ' is-active' : ''}`}
                onClick={() => setTab('stay')}
              >
                <BedDouble size={18} /> ที่พัก
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'activity'}
                className={`search-tab${tab === 'activity' ? ' is-active' : ''}`}
                onClick={() => setTab('activity')}
              >
                <Ticket size={18} /> กิจกรรม
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'coworking'}
                className={`search-tab${tab === 'coworking' ? ' is-active' : ''}`}
                onClick={() => setTab('coworking')}
              >
                <Laptop size={18} /> Co-working Space
              </button>
            </div>

            {tab === 'stay' ? (
              <div className="search-fields">
                <div className="search-field search-field--dest" ref={destRef}>
                  <label htmlFor="home-destination"><MapPin size={15} /> ปลายทาง</label>
                  <input
                    id="home-destination"
                    value={destination}
                    onChange={(event) => {
                      setDestination(event.target.value);
                      setDestOpen(true);
                    }}
                    onFocus={() => setDestOpen(true)}
                    placeholder="คุณต้องการไปที่ไหน?"
                    autoComplete="off"
                    aria-expanded={destOpen}
                  />
                  {destOpen && (
                    <div className="suggest-panel">
                      <button
                        type="button"
                        className="suggest-row suggest-all"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          setDestination('');
                          setDestOpen(false);
                        }}
                      >
                        <span className="suggest-ico"><Search size={16} /></span>
                        <span>
                          <strong>ค้นหาทั่วประเทศไทย</strong>
                          <small>ดูที่พักทั้งหมด {hotels.length} แห่ง</small>
                        </span>
                      </button>
                      {suggestions.cities.length > 0 && <p className="suggest-label">จุดหมายยอดนิยม</p>}
                      {suggestions.cities.map((city) => (
                        <button
                          key={city.label}
                          type="button"
                          className="suggest-row"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setDestination(city.label);
                            setDestOpen(false);
                          }}
                        >
                          <img src={city.image} alt="" />
                          <span>
                            <strong>{city.label}</strong>
                            <small>{city.en} · {city.count} ที่พัก</small>
                          </span>
                        </button>
                      ))}
                      {suggestions.hotelMatches.length > 0 && <p className="suggest-label">โรงแรมและที่พัก</p>}
                      {suggestions.hotelMatches.map((hotel) => (
                        <button
                          key={hotel.slug}
                          type="button"
                          className="suggest-row"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setDestination(hotel.name);
                            setDestOpen(false);
                          }}
                        >
                          <span className="suggest-ico"><Building2 size={16} /></span>
                          <span>
                            <strong>{hotel.name}</strong>
                            <small>{hotel.area}, {hotel.city}</small>
                          </span>
                        </button>
                      ))}
                      {suggestions.cities.length === 0 && suggestions.hotelMatches.length === 0 && (
                        <p className="suggest-empty">ไม่พบจุดหมายที่ค้นหา ลองค้นหาทั่วประเทศไทยได้เลย</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="search-field">
                  <label htmlFor="home-checkin"><CalendarDays size={15} /> เช็คอิน</label>
                  <input
                    id="home-checkin"
                    type="date"
                    value={checkin}
                    onChange={(event) => handleCheckin(event.target.value)}
                  />
                </div>

                <div className="search-field">
                  <label htmlFor="home-checkout"><CalendarDays size={15} /> เช็คเอาท์</label>
                  <input
                    id="home-checkout"
                    type="date"
                    value={checkout}
                    min={addDays(checkin, 1)}
                    onChange={(event) => setCheckout(event.target.value)}
                  />
                </div>

                <div className="search-field search-field--guests" ref={guestsRef}>
                  <label htmlFor="home-guests"><UsersRound size={15} /> ผู้เข้าพัก</label>
                  <button
                    id="home-guests"
                    type="button"
                    className="guests-trigger"
                    onClick={() => setGuestsOpen((open) => !open)}
                    aria-expanded={guestsOpen}
                  >
                    <span>{rooms} ห้อง · {adults} ผู้ใหญ่{children > 0 ? ` · ${children} เด็ก` : ''}</span>
                    <ChevronDown size={16} className={guestsOpen ? 'chev-up' : ''} />
                  </button>
                  {guestsOpen && (
                    <div className="guests-panel">
                      <div className="guest-row">
                        <div><strong>ผู้ใหญ่</strong><small>อายุ 12 ปีขึ้นไป</small></div>
                        <div className="stepper">
                          <button type="button" onClick={() => setAdults((v) => Math.max(1, v - 1))} disabled={adults <= 1} aria-label="ลดจำนวนผู้ใหญ่"><Minus size={15} /></button>
                          <span>{adults}</span>
                          <button type="button" onClick={() => setAdults((v) => Math.min(10, v + 1))} disabled={adults >= 10} aria-label="เพิ่มจำนวนผู้ใหญ่"><Plus size={15} /></button>
                        </div>
                      </div>
                      <div className="guest-row">
                        <div><strong>เด็ก</strong><small>อายุ 0-11 ปี</small></div>
                        <div className="stepper">
                          <button type="button" onClick={() => setChildren((v) => Math.max(0, v - 1))} disabled={children <= 0} aria-label="ลดจำนวนเด็ก"><Minus size={15} /></button>
                          <span>{children}</span>
                          <button type="button" onClick={() => setChildren((v) => Math.min(6, v + 1))} disabled={children >= 6} aria-label="เพิ่มจำนวนเด็ก"><Plus size={15} /></button>
                        </div>
                      </div>
                      <div className="guest-row">
                        <div><strong>จำนวนห้อง</strong><small>สูงสุด 5 ห้อง</small></div>
                        <div className="stepper">
                          <button type="button" onClick={() => setRooms((v) => Math.max(1, v - 1))} disabled={rooms <= 1} aria-label="ลดจำนวนห้อง"><Minus size={15} /></button>
                          <span>{rooms}</span>
                          <button type="button" onClick={() => setRooms((v) => Math.min(5, v + 1))} disabled={rooms >= 5} aria-label="เพิ่มจำนวนห้อง"><Plus size={15} /></button>
                        </div>
                      </div>
                      <button type="button" className="btn btn-primary btn-block btn-sm" onClick={() => setGuestsOpen(false)}>เสร็จสิ้น</button>
                    </div>
                  )}
                </div>

                <button type="submit" className="btn btn-primary search-submit">
                  <Search size={18} /> ค้นหา
                </button>
              </div>
            ) : (
              <div className="search-coming">
                <span className="search-coming-ico">{tab === 'activity' ? <Ticket size={24} /> : <Laptop size={24} />}</span>
                <div>
                  <strong>{tab === 'activity' ? 'กิจกรรมและตั๋วเที่ยว' : 'พื้นที่ทำงานและ Co-working Space'}</strong>
                  <p>เรากำลังคัดสรรประสบการณ์ดี ๆ ในเมืองไทยให้คุณเร็ว ๆ นี้ กดกลับไปที่แท็บ “ที่พัก” เพื่อค้นหาโรงแรมได้ทันที</p>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('stay')}>กลับไปค้นหาที่พัก</button>
              </div>
            )}

            <div className="search-trust">
              <span>✓ ยกเลิกฟรีในโรงแรมที่ร่วมรายการ</span>
              <span>✓ ราคารวมภาษีและค่าธรรมเนียม</span>
              <span>✓ ยืนยันการจองทันที</span>
            </div>
          </form>
        </div>
      </section>

      <section className="promo-section">
        <div className="container">
          <div className="promo-card">
            <div className="promo-copy">
              <span className="promo-tag">{promo.tag}</span>
              <h2>
                {promo.titleA}
                <span className="promo-highlight">{promo.highlight}</span>
                <br />
                {promo.titleB}
              </h2>
              <p>{promo.desc}</p>
              <Link to="/search" className="promo-cta">
                {promo.cta} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="promo-visual">
              <img key={promo.image} src={promo.image} alt="" />
              <div className="promo-visual-overlay">
                <small>HotelThai Selection</small>
                <strong>{promo.overlayTitle}</strong>
                <span>{promo.overlaySub}</span>
              </div>
            </div>
            <button
              type="button"
              className="promo-arrow promo-arrow--prev"
              aria-label="โปรโมชั่นก่อนหน้า"
              onClick={() => setPromoIndex((index) => (index - 1 + promos.length) % promos.length)}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="promo-arrow promo-arrow--next"
              aria-label="โปรโมชั่นถัดไป"
              onClick={() => setPromoIndex((index) => (index + 1) % promos.length)}
            >
              <ChevronRight size={20} />
            </button>
            <div className="promo-dots" role="tablist" aria-label="เลือกสไลด์โปรโมชั่น">
              {promos.map((item, index) => (
                <button
                  key={item.tag}
                  type="button"
                  className={index === promoIndex ? 'is-active' : ''}
                  aria-label={`สไลด์ที่ ${index + 1}: ${item.titleA}`}
                  aria-selected={index === promoIndex}
                  onClick={() => setPromoIndex(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section deals-section" id="deals">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-kicker"><Sparkles size={15} /> ข้อเสนอพิเศษ</span>
              <h2>ข้อเสนอสุดพิเศษสำหรับคุณ</h2>
              <p>โรงแรมและที่พักคัดสรรพร้อมราคาพิเศษ อัปเดตใหม่ทุกสัปดาห์</p>
            </div>
            <Link to="/search" className="link-more">
              ดูทั้งหมด <ArrowRight size={16} />
            </Link>
          </div>

          <div className="deals-grid">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.slug} hotel={hotel} />
            ))}
          </div>

          <div className="deals-more">
            <Link to="/search" className="btn btn-outline btn-lg">
              ดูที่พักทั้งหมดในประเทศไทย <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
