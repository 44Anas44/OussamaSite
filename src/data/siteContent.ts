// Central content model for the site. Everything here is editable from /admin,
// cached in localStorage, and published to MongoDB when an admin saves.
// The seed values live in ./clinic and ./homeCopy.
import {
  clinicInfo,
  doctors,
  faqs,
  featuredProductIds,
  locations,
  productCategories,
  products,
  services,
  testimonials,
  timeSlots
} from './clinic';
import { homeCopy, type HomeCopy } from './homeCopy';
import type {
  CategoryOption,
  ClinicLocation,
  Doctor,
  Faq,
  Product,
  Service,
  Testimonial,
  TimeSlotGroups
} from '../types/clinic';

export interface StatItem {
  id: string;
  value: string;
  labelEn: string;
  labelFr: string;
}

export interface SocialLink {
  id: string;
  label: string;
  href: string;
}

export interface ClinicIdentity {
  name: string;
  wordmark: string;
  wordmarkAccent: string;
  logoImage?: string;
  email: string;
  phone: string;
  heroImage: string;
  stats: StatItem[];
  social: SocialLink[];
}

export interface SiteContent {
  version: 1;
  clinic: ClinicIdentity;
  locations: ClinicLocation[];
  services: Service[];
  doctors: Doctor[];
  productCategories: CategoryOption[];
  products: Product[];
  featuredProductIds: string[];
  testimonials: Testimonial[];
  faqs: Faq[];
  homeCopy: Record<'en' | 'fr', HomeCopy>;
  timeSlots: TimeSlotGroups;
}

const CATEGORY_LABELS_FR: Record<string, string> = {
  devices: 'Appareils médicaux',
  supplements: 'Compléments',
  skincare: 'Soins de la peau',
  firstaid: 'Premiers secours',
  mobility: 'Aides à la mobilité',
  hygiene: 'Hygiène'
};

function baseContent(): SiteContent {
  return {
    version: 1,
    clinic: {
      name: clinicInfo.name,
      wordmark: 'lumen',
      wordmarkAccent: '.health',
      logoImage: '',
      email: clinicInfo.email,
      phone: '+33 4 78 00 12 00',
      heroImage: '/e8a9487b-9750-4275-bddf-70bc6147b6ce.jpg',
      stats: [
        {
          id: 'stat-years',
          value: String(clinicInfo.yearsExperience),
          labelEn: 'Years of experience',
          labelFr: 'Années d’expérience'
        },
        {
          id: 'stat-doctors',
          value: String(clinicInfo.practitioners),
          labelEn: 'Doctors & specialists',
          labelFr: 'Médecins et spécialistes'
        },
        {
          id: 'stat-locations',
          value: String(clinicInfo.locationsCount),
          labelEn: 'Locations in Manouba',
          labelFr: 'Cabinets à La Mannouba'
        }
      ],
      social: [
        { id: 'facebook', label: 'Facebook', href: 'https://facebook.com' },
        { id: 'instagram', label: 'Instagram', href: 'https://instagram.com' },
        { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com' }
      ]
    },
    locations,
    services,
    doctors,
    productCategories: productCategories.map((category) => ({
      ...category,
      labelFr: CATEGORY_LABELS_FR[category.id] ?? category.label
    })),
    products,
    featuredProductIds,
    testimonials,
    faqs,
    homeCopy,
    timeSlots
  };
}

export function createDefaultSiteContent(): SiteContent {
  // Deep clone so callers can never mutate the shared defaults.
  return JSON.parse(JSON.stringify(baseContent())) as SiteContent;
}

const STORAGE_KEY = 'lumen-site-content-v1';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Merge stored/imported data over the defaults so new fields keep working. */
export function mergeWithDefaults(raw: unknown): SiteContent {
  const defaults = createDefaultSiteContent();
  if (!isPlainObject(raw)) return defaults;

  const merge = <T>(base: T, override: unknown): T => {
    if (Array.isArray(base)) {
      return (Array.isArray(override) ? override : base) as T;
    }
    if (isPlainObject(base) && isPlainObject(override)) {
      const out: Record<string, unknown> = { ...base };
      Object.keys(override).forEach((key) => {
        if (key in base) out[key] = merge(base[key], override[key]);
      });
      return out as T;
    }
    return (override === undefined || override === null ? base : override) as T;
  };

  return merge(defaults, raw);
}

export function loadSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSiteContent();
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    return createDefaultSiteContent();
  }
}

let current: SiteContent = loadSiteContent();
const listeners = new Set<() => void>();

export function getSiteContent(): SiteContent {
  return current;
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function setSiteContent(next: SiteContent): void {
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (private mode / quota). The app keeps working in memory.
  }
  emit();
}

export function subscribeSiteContent(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function resetSiteContent(): void {
  setSiteContent(createDefaultSiteContent());
}

export function importSiteContent(raw: unknown): SiteContent {
  if (!isPlainObject(raw)) {
    throw new Error('The imported file does not contain a valid site content object.');
  }
  const merged = mergeWithDefaults(raw);
  setSiteContent(merged);
  return merged;
}

export function getCategoryLabel(
  categories: CategoryOption[],
  categoryId: string,
  lang: 'en' | 'fr'
): string {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return categoryId;
  return lang === 'fr' ? category.labelFr || category.label : category.label;
}

// Keep multiple tabs in sync when localStorage changes elsewhere.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    current = loadSiteContent();
    emit();
  });
}
