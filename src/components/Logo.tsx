import { Link } from 'react-router-dom';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`logo${light ? ' logo--light' : ''}`} aria-label="HotelThai หน้าแรก">
      <svg className="logo-mark" viewBox="0 0 48 48" role="presentation" aria-hidden="true">
        <circle cx="24" cy="24" r="18.5" fill="none" stroke="#e1252f" strokeWidth="3.6" strokeLinecap="round" strokeDasharray="86 31" transform="rotate(-48 24 24)" />
        <path d="M9 31.5c5.2-4.2 10.2-4.2 15.2-.5 4.7 3.5 9.4 3.7 14.4-.3" fill="none" stroke="#12317c" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M29.6 11.2l8.1 2.7-6.2 6.1-2.1-3.3-4.6-1.5 1.7-2.1 3.6.4.8-2.1-1.3-1 .1.8z" fill="#12317c" transform="rotate(8 30 15)" />
      </svg>
      <span className="logo-type">
        <span className="logo-hotel">Hotel</span>
        <span className="logo-thai">THAI</span>
      </span>
    </Link>
  );
}
