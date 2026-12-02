import { config } from './config.js';
import { getDatabase } from './db.js';

const REQUIRED_ARRAYS = [
  'locations',
  'services',
  'doctors',
  'productCategories',
  'products',
  'featuredProductIds',
  'testimonials',
  'faqs'
];

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isValidSiteContent(value) {
  if (!isPlainObject(value)) return false;
  if (value.version !== 1) return false;
  if (!isPlainObject(value.clinic) || typeof value.clinic.name !== 'string') return false;
  if (!isPlainObject(value.homeCopy) || !isPlainObject(value.homeCopy.en) || !isPlainObject(value.homeCopy.fr)) {
    return false;
  }
  if (!isPlainObject(value.timeSlots)) return false;
  return REQUIRED_ARRAYS.every((key) => Array.isArray(value[key]));
}

export async function readContent() {
  const db = getDatabase();
  if (!db) return { content: null, updatedAt: null, configured: false };

  const document = await db.collection(config.contentCollection).findOne({ _id: 'main' });
  return {
    content: document?.content ?? null,
    updatedAt: document?.updatedAt ?? null,
    configured: true
  };
}

export async function writeContent(content) {
  const db = getDatabase();
  if (!db) {
    const error = new Error('MongoDB is not configured on the server.');
    error.status = 503;
    throw error;
  }

  const updatedAt = new Date().toISOString();
  await db.collection(config.contentCollection).updateOne(
    { _id: 'main' },
    { $set: { content, updatedAt } },
    { upsert: true }
  );
  return updatedAt;
}
