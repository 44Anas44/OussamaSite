export type LocationId = string;

export interface OpeningHours {
  days: string;
  hours: string;
}

export interface ClinicLocation {
  id: LocationId;
  name: string;
  label: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  transit: string;
  image?: string;
  hours: OpeningHours[];
  serviceIds: string[];
}

export type ServiceIconKey = 'stethoscope' | 'baby' | 'heart' | 'sparkles' | 'flask' | 'activity';

export interface Service {
  id: string;
  name: string;
  summary: string;
  description: string;
  durationMin: number;
  price: number;
  priceFrom?: boolean;
  icon: ServiceIconKey;
  includes: string[];
}

export interface Doctor {
  id: string;
  name: string;
  title: string;
  serviceIds: string[];
  locationIds: LocationId[];
  languages: string[];
  image?: string;
}

export type ProductCategory = string;

export type ProductIconKey =
  | 'thermometer'
  | 'gauge'
  | 'heartPulse'
  | 'pill'
  | 'sun'
  | 'droplet'
  | 'briefcase'
  | 'bandage'
  | 'footprints'
  | 'hand'
  | 'droplets';

export interface ProductReview {
  author: string;
  rating: number;
  date: string;
  text: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  addedAt: string;
  short: string;
  description: string;
  specs: ProductSpec[];
  usage: string;
  warnings: string[];
  stock: Record<LocationId, number>;
  icon: ProductIconKey;
  images?: string[];
  reviews: ProductReview[];
}

export interface CategoryOption {
  id: ProductCategory;
  label: string;
  labelFr?: string;
}

export interface Testimonial {
  name: string;
  context: string;
  quote: string;
  rating: number;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export type StockLevel = 'in' | 'low' | 'out';

export interface TimeSlotGroups {
  morning: string[];
  afternoon: string[];
}

export interface CartItem {
  productId: string;
  qty: number;
}
