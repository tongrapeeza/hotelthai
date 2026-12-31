import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, CalendarDays, Heart, MapPin, UsersRound } from 'lucide-react';
import type { Hotel } from '../types';
import { useApp } from '../context/AppContext';
import { buildHotelUrl, formatPrice } from '../lib/format';
import { StarRating } from './StarRating';

type Props = {
  hotel: Hotel;
  compact?: boolean;
};

export function HotelCard({ hotel, compact = false }: Props) {
  const { currency, favorites, toggleFavorite } = useApp();
  const isFavorite = favorites.includes(hotel.slug);
  const url = buildHotelUrl(hotel.slug);

  return (
    <article className={`deal-card${compact ? ' deal-card--compact' : ''}`}>
      <div className="deal-media">
        <Link to={url} aria-label={`ดูรายละเอียด ${hotel.name}`}>
          <img src={hotel.image} alt={hotel.name} loading="lazy" />
          <span className="deal-shade" />
        </Link>
        <span className="deal-brand">
          <span className="deal-brand-dot">H</span>
          HotelThai
        </span>
        <button
          type="button"
          className={`deal-heart${isFavorite ? ' is-active' : ''}`}
          aria-label={isFavorite ? 'นำออกจากรายการโปรด' : 'บันทึกรายการโปรด'}
          aria-pressed={isFavorite}
          onClick={() => toggleFavorite(hotel.slug)}
        >
          <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <div className="deal-caption">
          <StarRating value={hotel.stars} size={12} />
          <h3>
            <Link to={url}>{hotel.name}</Link>
          </h3>
          <p>
            <MapPin size={13} />
            {hotel.area}, {hotel.city}
          </p>
        </div>
      </div>
      <div className="deal-body">
        <p className="deal-type">
          <BedDouble size={15} />
          {hotel.type}
        </p>
        <p className="deal-meta">
          <CalendarDays size={15} />
          31 ธ.ค. 2026 - 1 ม.ค. 2027
        </p>
        <p className="deal-meta">
          <UsersRound size={15} />
          ห้องพัก 1 ห้อง, ผู้ใหญ่ 2 คน
        </p>
        {!compact && <p className="deal-room">{hotel.rooms[0]?.name} · รวมภาษีและค่าธรรมเนียม</p>}
        <div className="deal-footer">
          <span className="deal-price">
            เริ่มต้น <strong>{formatPrice(hotel.price, currency)}</strong>
          </span>
          <Link to={url} className="deal-link">
            ดูรายละเอียด <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
