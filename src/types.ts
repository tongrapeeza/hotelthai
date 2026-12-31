export type Currency = 'THB' | 'USD';

export type RoomPlan = {
  id: string;
  name: string;
  meal: string;
  perks: string[];
  price: number;
  refundable: boolean;
};

export type RoomType = {
  id: string;
  name: string;
  image: string;
  size: number;
  bed: string;
  capacity: number;
  view: string;
  description: string;
  amenities: string[];
  plans: RoomPlan[];
};

export type Hotel = {
  id: number;
  slug: string;
  name: string;
  nameEn: string;
  city: string;
  area: string;
  address: string;
  stars: number;
  rating: number;
  reviewCount: number;
  price: number;
  oldPrice?: number;
  image: string;
  gallery: string[];
  type: string;
  amenities: string[];
  short: string;
  description: string;
  tags: string[];
  featured?: boolean;
  freeCancellation?: boolean;
  breakfast?: boolean;
  checkIn: string;
  checkOut: string;
  rooms: RoomType[];
};

export type SearchQuery = {
  destination: string;
  checkin: string;
  checkout: string;
  adults: number;
  children: number;
  rooms: number;
};

export type Booking = {
  id: string;
  hotelSlug: string;
  hotelName: string;
  hotelImage: string;
  stars: number;
  address: string;
  city: string;
  roomName: string;
  planName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
  total: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  note?: string;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  sample?: boolean;
};

export type User = {
  name: string;
  email: string;
  phone: string;
  initial: string;
};
