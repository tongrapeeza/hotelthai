import { Star } from 'lucide-react';

export function StarRating({ value, size = 14, className = '' }: { value: number; size?: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={`stars ${className}`} aria-label={`${value} ดาว`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={size}
          strokeWidth={1.5}
          className={index < rounded ? 'star star--on' : 'star star--off'}
          fill="currentColor"
        />
      ))}
    </span>
  );
}
