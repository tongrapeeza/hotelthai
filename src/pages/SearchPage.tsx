import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Coffee,
  Heart,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  UsersRound,
  X,
} from 'lucide-react';
import {
  DEFAULT_SEARCH,
  allAmenityFilters,
  destinations,
  hotelTypes,
  hotels,
} from '../data/hotels';
import type { Hotel, SearchQuery } from '../types';
import { useApp } from '../context/AppContext';
import {
  addDays,
  buildHotelUrl,
  buildSearchParams,
  formatGuests,
  formatGuestsShort,
  formatPrice,
  formatStayRange,
  parseSearchParams,
} from '../lib/format';
import { StarRating } from '../components/StarRating';

type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'rating-desc' | 'stars-desc';

const PRICE_MIN = 0;
const PRICE_MAX = 5000;

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'recommended', label: 'แนะนำ' },
  { value: 'price-asc', label: 'ราคาต่ำไปสูง' },
  { value: 'price-desc', label: 'ราคาสูงไปต่ำ' },
  { value: 'rating-desc', label: 'คะแนนสูงสุด' },
  { value: 'stars-desc', label: 'ดาวมากไปน้อย' },
];

const starOptions = [5, 4, 3, 2];

function ratingLabel(score: number) {
  if (score >= 9) return 'ยอดเยี่ยม';
  if (score >= 8.5) return 'ดีมาก';
  if (score >= 8) return 'ดี';
  return 'พอใช้';
}

function matchesAmenity(hotel: Hotel, amenity: string) {
  return hotel.amenities.some((item) => item === amenity || item.includes(amenity) || amenity.includes(item));
}

function matchesDestination(hotel: Hotel, destination: string) {
  const q = destination.trim().toLowerCase();
  if (!q) return true;
  return (
    hotel.city.toLowerCase().includes(q) ||
    hotel.area.toLowerCase().includes(q) ||
    hotel.name.toLowerCase().includes(q) ||
    hotel.nameEn.toLowerCase().includes(q)
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currency, favorites, toggleFavorite, showToast } = useApp();
  const query = useMemo(() => parseSearchParams(searchParams), [searchParams]);

  const [minPrice, setMinPrice] = useState(PRICE_MIN);
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);
  const [selectedStars, setSelectedStars] = useState<number[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>('recommended');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [draftDestination, setDraftDestination] = useState(query.destination);
  const [draftCheckin, setDraftCheckin] = useState(query.checkin);
  const [draftCheckout, setDraftCheckout] = useState(query.checkout);
  const [draftAdults, setDraftAdults] = useState(query.adults);
  const [draftChildren, setDraftChildren] = useState(query.children);
  const [draftRooms, setDraftRooms] = useState(query.rooms);

  useEffect(() => {
    setDraftDestination(query.destination);
    setDraftCheckin(query.checkin);
    setDraftCheckout(query.checkout);
    setDraftAdults(query.adults);
    setDraftChildren(query.children);
    setDraftRooms(query.rooms);
  }, [query]);

  useEffect(() => {
    document.title = `${query.destination ? `ที่พักใน${query.destination}` : 'ค้นหาโรงแรมและที่พัก'} | HotelThai`;
  }, [query.destination]);

  useEffect(() => {
    document.body.style.overflow = filtersOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [filtersOpen]);

  const activeFilterCount =
    (minPrice > PRICE_MIN ? 1 : 0) +
    (maxPrice < PRICE_MAX ? 1 : 0) +
    selectedStars.length +
    selectedTypes.length +
    selectedAmenities.length;

  const clearFilters = () => {
    setMinPrice(PRICE_MIN);
    setMaxPrice(PRICE_MAX);
    setSelectedStars([]);
    setSelectedTypes([]);
    setSelectedAmenities([]);
  };

  const toggleNumber = (value: number, list: number[], setter: (next: number[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const toggleString = (value: string, list: string[], setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const results = useMemo(() => {
    const list = hotels.filter((hotel) => {
      if (!matchesDestination(hotel, query.destination)) return false;
      if (hotel.price < minPrice || hotel.price > maxPrice) return false;
      if (selectedStars.length > 0 && !selectedStars.includes(hotel.stars)) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(hotel.type)) return false;
      if (selectedAmenities.length > 0 && !selectedAmenities.every((amenity) => matchesAmenity(hotel, amenity))) return false;
      return true;
    });

    switch (sort) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'rating-desc':
        return [...list].sort((a, b) => b.rating - a.rating);
      case 'stars-desc':
        return [...list].sort((a, b) => b.stars - a.stars || b.rating - a.rating);
      default:
        return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating);
    }
  }, [query.destination, minPrice, maxPrice, selectedStars, selectedTypes, selectedAmenities, sort]);

  const isCity = destinations.some((d) => d.label === query.destination);
  const pageTitle = !query.destination
    ? 'โรงแรมและที่พักทั่วไทย'
    : isCity
      ? `โรงแรมใน${query.destination}`
      : `ผลการค้นหาสำหรับ “${query.destination}”`;

  const applySearch = (event: FormEvent) => {
    event.preventDefault();
    if (!draftCheckin || !draftCheckout || draftCheckout <= draftCheckin) {
      showToast('กรุณาเลือกวันเช็คเอาท์หลังจากวันเช็คอิน', 'error');
      return;
    }
    const next: SearchQuery = {
      destination: draftDestination.trim(),
      checkin: draftCheckin,
      checkout: draftCheckout,
      adults: Math.max(1, draftAdults),
      children: Math.max(0, draftChildren),
      rooms: Math.max(1, draftRooms),
    };
    setSearchParams(buildSearchParams(next));
    setEditOpen(false);
  };

  const renderFilters = (idPrefix: string) => (
    <div className="filter-panel">
      <div className="filter-head">
        <h2><SlidersHorizontal size={18} /> ตัวกรอง</h2>
        <button type="button" className="text-btn" onClick={clearFilters} disabled={activeFilterCount === 0}>
          ล้างทั้งหมด
        </button>
      </div>

      <div className="filter-block">
        <h3>ราคาต่อคืน</h3>
        <div className="price-range-inputs">
          <label htmlFor={`${idPrefix}-min`}>
            <span>ต่ำสุด</span>
            <input
              id={`${idPrefix}-min`}
              type="number"
              min={PRICE_MIN}
              max={maxPrice}
              step={50}
              value={minPrice}
              onChange={(event) => {
                const value = Number(event.target.value) || 0;
                setMinPrice(Math.min(Math.max(PRICE_MIN, value), maxPrice));
              }}
            />
          </label>
          <span className="price-dash">–</span>
          <label htmlFor={`${idPrefix}-max`}>
            <span>สูงสุด</span>
            <input
              id={`${idPrefix}-max`}
              type="number"
              min={minPrice}
              max={PRICE_MAX}
              step={50}
              value={maxPrice}
              onChange={(event) => {
                const value = Number(event.target.value) || 0;
                setMaxPrice(Math.max(Math.min(PRICE_MAX, value), minPrice));
              }}
            />
          </label>
        </div>
        <div className="range-group">
          <label>
            <span className="sr-only">เลื่อนราคาต่ำสุด</span>
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={50}
              value={minPrice}
              onChange={(event) => setMinPrice(Math.min(Number(event.target.value), maxPrice))}
            />
          </label>
          <label>
            <span className="sr-only">เลื่อนราคาสูงสุด</span>
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={50}
              value={maxPrice}
              onChange={(event) => setMaxPrice(Math.max(Number(event.target.value), minPrice))}
            />
          </label>
        </div>
        <p className="filter-hint">ราคาสูงสุด {formatPrice(maxPrice, currency)} ต่อคืน</p>
      </div>

      <div className="filter-block">
        <h3>ระดับดาว</h3>
        <div className="star-chips">
          {starOptions.map((star) => (
            <button
              key={star}
              type="button"
              className={`star-chip${selectedStars.includes(star) ? ' is-active' : ''}`}
              aria-pressed={selectedStars.includes(star)}
              onClick={() => toggleNumber(star, selectedStars, setSelectedStars)}
            >
              {star} <Star size={13} fill="currentColor" /> ดาว
            </button>
          ))}
        </div>
      </div>

      <div className="filter-block">
        <h3>ประเภทที่พัก</h3>
        <div className="check-list">
          {hotelTypes.map((type) => (
            <label key={type} className="check-row">
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => toggleString(type, selectedTypes, setSelectedTypes)}
              />
              <span className="fake-check" />
              <span className="check-label">{type}</span>
              <small>{hotels.filter((h) => h.type === type).length}</small>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-block">
        <h3>สิ่งอำนวยความสะดวก</h3>
        <div className="check-list">
          {allAmenityFilters.map((amenity) => (
            <label key={amenity} className="check-row">
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity)}
                onChange={() => toggleString(amenity, selectedAmenities, setSelectedAmenities)}
              />
              <span className="fake-check" />
              <span className="check-label">{amenity}</span>
              <small>{hotels.filter((h) => matchesAmenity(h, amenity)).length}</small>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-ghost btn-block filter-clear"
        onClick={clearFilters}
        disabled={activeFilterCount === 0}
      >
        <RotateCcw size={15} /> ล้างตัวกรองทั้งหมด
      </button>
    </div>
  );

  return (
    <div className="page page--search">
      <div className="container search-top">
        <div className="search-summary-card">
          <div className="summary-main">
            <div className="summary-item summary-item--dest">
              <MapPin size={17} />
              <div>
                <small>ปลายทาง</small>
                <strong>{query.destination || 'ทั่วประเทศไทย'}</strong>
              </div>
            </div>
            <div className="summary-item">
              <CalendarDays size={17} />
              <div>
                <small>เช็คอิน – เช็คเอาท์</small>
                <strong>{formatStayRange(query.checkin, query.checkout)}</strong>
              </div>
            </div>
            <div className="summary-item">
              <UsersRound size={17} />
              <div>
                <small>ผู้เข้าพัก</small>
                <strong>{formatGuestsShort(query.adults, query.children, query.rooms)}</strong>
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditOpen((open) => !open)} aria-expanded={editOpen}>
            {editOpen ? 'ซ่อนการแก้ไข' : 'แก้ไขการค้นหา'}
          </button>
        </div>

        {editOpen && (
          <form className="search-edit-form" onSubmit={applySearch}>
            <label className="field field--dest">
              <span>ปลายทาง</span>
              <div className="input-with-icon">
                <Search size={16} />
                <input
                  value={draftDestination}
                  onChange={(event) => setDraftDestination(event.target.value)}
                  placeholder="จังหวัด หรือชื่อโรงแรม"
                  list="hotelthai-destinations"
                />
              </div>
              <datalist id="hotelthai-destinations">
                {destinations.map((city) => (
                  <option key={city.label} value={city.label} />
                ))}
                {hotels.map((hotel) => (
                  <option key={hotel.slug} value={hotel.name} />
                ))}
              </datalist>
            </label>
            <label className="field">
              <span>เช็คอิน</span>
              <input
                type="date"
                value={draftCheckin}
                onChange={(event) => {
                  const value = event.target.value;
                  setDraftCheckin(value);
                  if (value && draftCheckout <= value) setDraftCheckout(addDays(value, 1));
                }}
              />
            </label>
            <label className="field">
              <span>เช็คเอาท์</span>
              <input
                type="date"
                value={draftCheckout}
                min={addDays(draftCheckin, 1)}
                onChange={(event) => setDraftCheckout(event.target.value)}
              />
            </label>
            <label className="field field--num">
              <span>ผู้ใหญ่</span>
              <input
                type="number"
                min={1}
                max={10}
                value={draftAdults}
                onChange={(event) => setDraftAdults(Math.min(10, Math.max(1, Number(event.target.value) || 1)))}
              />
            </label>
            <label className="field field--num">
              <span>เด็ก</span>
              <input
                type="number"
                min={0}
                max={6}
                value={draftChildren}
                onChange={(event) => setDraftChildren(Math.min(6, Math.max(0, Number(event.target.value) || 0)))}
              />
            </label>
            <label className="field field--num">
              <span>ห้อง</span>
              <input
                type="number"
                min={1}
                max={5}
                value={draftRooms}
                onChange={(event) => setDraftRooms(Math.min(5, Math.max(1, Number(event.target.value) || 1)))}
              />
            </label>
            <button type="submit" className="btn btn-primary search-edit-submit">
              <Search size={17} /> ค้นหา
            </button>
          </form>
        )}
      </div>

      <div className="container search-layout">
        <aside className="search-sidebar">{renderFilters('side')}</aside>

        <main className="search-results">
          <div className="results-head">
            <div>
              <h1>{pageTitle}</h1>
              <p>
                พบ <strong>{results.length}</strong> แห่ง · {formatStayRange(query.checkin, query.checkout)} · {formatGuests(query.adults, query.children, query.rooms)}
              </p>
            </div>
            <div className="results-tools">
              <button type="button" className="btn btn-outline btn-sm filter-mobile-btn" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal size={16} /> ตัวกรอง{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </button>
              <label className="sort-select">
                <span>จัดเรียงตาม</span>
                <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="empty-state">
              <span className="empty-ico"><Search size={28} /></span>
              <h2>ไม่พบที่พักที่ตรงกับเงื่อนไข</h2>
              <p>ลองปรับช่วงราคา ระดับดาว หรือล้างตัวกรองเพื่อดูตัวเลือกอื่น ๆ</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  clearFilters();
                  setSearchParams(buildSearchParams({ ...DEFAULT_SEARCH, destination: query.destination, checkin: query.checkin, checkout: query.checkout }));
                }}
              >
                ล้างตัวกรองและค้นหาใหม่
              </button>
            </div>
          ) : (
            <div className="result-list">
              {results.map((hotel) => {
                const url = buildHotelUrl(hotel.slug, query);
                const isFavorite = favorites.includes(hotel.slug);
                return (
                  <article key={hotel.slug} className={`result-card${hotel.featured ? ' is-featured' : ''}`}>
                    {hotel.featured && <span className="result-featured-badge">ข้อเสนอพิเศษ</span>}
                    <div className="result-media">
                      <Link to={url} aria-label={`ดูรายละเอียด ${hotel.name}`}>
                        <img src={hotel.image} alt={hotel.name} loading="lazy" />
                      </Link>
                      <button
                        type="button"
                        className={`result-heart${isFavorite ? ' is-active' : ''}`}
                        aria-label={isFavorite ? 'นำออกจากรายการโปรด' : 'บันทึกรายการโปรด'}
                        aria-pressed={isFavorite}
                        onClick={() => toggleFavorite(hotel.slug)}
                      >
                        <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="result-main">
                      <div className="result-title-row">
                        <div>
                          <h2><Link to={url}>{hotel.name}</Link></h2>
                          <div className="result-sub">
                            <StarRating value={hotel.stars} size={13} />
                            <span>{hotel.type}</span>
                            <span className="dot">·</span>
                            <span>{hotel.area}</span>
                          </div>
                        </div>
                        <div className="result-rating">
                          <span className="rating-box">{hotel.rating.toFixed(1)}</span>
                          <div>
                            <strong>{ratingLabel(hotel.rating)}</strong>
                            <small>{hotel.reviewCount.toLocaleString('en-US')} รีวิว</small>
                          </div>
                        </div>
                      </div>

                      <p className="result-loc">
                        <MapPin size={14} /> {hotel.area}, {hotel.city}
                      </p>
                      <p className="result-desc">{hotel.short}</p>

                      <div className="result-amenities">
                        {hotel.amenities.slice(0, 4).map((amenity) => (
                          <span key={amenity}>{amenity}</span>
                        ))}
                        {hotel.amenities.length > 4 && <span className="more">+{hotel.amenities.length - 4}</span>}
                      </div>

                      <div className="result-perks">
                        <span className="perk perk--green"><CheckCircle2 size={14} /> มีห้องว่าง</span>
                        {hotel.breakfast && <span className="perk"><Coffee size={14} /> มีอาหารเช้า</span>}
                        {hotel.freeCancellation && <span className="perk"><CalendarCheck size={14} /> ยกเลิกฟรี</span>}
                      </div>
                    </div>

                    <div className="result-price">
                      {hotel.oldPrice && <del>{formatPrice(hotel.oldPrice, currency)}</del>}
                      <strong>{formatPrice(hotel.price, currency)}</strong>
                      <small>ราคารวมภาษีและค่าธรรมเนียม</small>
                      <Link to={url} className="btn btn-primary">ดูรายละเอียด</Link>
                      <span className="result-left">เหลือ {3 + (hotel.id % 5)} ห้อง</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {results.length > 0 && (
            <p className="results-foot">
              แสดงที่พักทั้งหมด {results.length} แห่ง · ราคาอัปเดตล่าสุดวันนี้
            </p>
          )}
        </main>
      </div>

      {filtersOpen && (
        <div className="drawer-layer drawer-layer--left">
          <div className="drawer-backdrop" onClick={() => setFiltersOpen(false)} />
          <aside className="filter-drawer" role="dialog" aria-modal="true" aria-label="ตัวกรองการค้นหา">
            <div className="filter-drawer-head">
              <strong>ตัวกรองการค้นหา</strong>
              <button type="button" className="icon-btn" onClick={() => setFiltersOpen(false)} aria-label="ปิดตัวกรอง">
                <X size={20} />
              </button>
            </div>
            <div className="filter-drawer-body">{renderFilters('mobile')}</div>
            <div className="filter-drawer-foot">
              <button type="button" className="btn btn-primary btn-block" onClick={() => setFiltersOpen(false)}>
                ดูผลลัพธ์ {results.length} แห่ง
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
