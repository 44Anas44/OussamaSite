import 'dotenv/config';

function list(value, fallback = '') {
  return (value || fallback)
    .split(',')
    .map((item) => item.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

function bool(value, fallback = false) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

const sameSite = ['lax', 'strict', 'none'].includes(String(process.env.COOKIE_SAME_SITE || '').toLowerCase())
  ? String(process.env.COOKIE_SAME_SITE).toLowerCase()
  : 'lax';

export const config = {
  port: Number(process.env.PORT || 4000),
  isProduction: process.env.NODE_ENV === 'production',
  clientOrigins: list(process.env.CLIENT_URL, 'http://localhost:5173'),
  mongoUri: process.env.MONGODB_URI || '',
  mongoDb: process.env.MONGODB_DB || 'lumen_health',
  contentCollection: process.env.MONGODB_COLLECTION || 'site_content',
  ordersCollection: process.env.MONGODB_ORDERS_COLLECTION || 'orders',
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudKey: process.env.CLOUDINARY_API_KEY || '',
  cloudSecret: process.env.CLOUDINARY_API_SECRET || '',
  cloudFolder: process.env.CLOUDINARY_FOLDER || 'lumen-health',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  jwtSecret: process.env.JWT_SECRET || '',
  cookieName: 'lumen_admin',
  cookieSecure: sameSite === 'none' ? true : bool(process.env.COOKIE_SECURE),
  cookieSameSite: sameSite,
  cookieMaxAge: 7 * 24 * 60 * 60 * 1000
};

export const hasMongo = Boolean(config.mongoUri);
export const hasCloudinary = Boolean(config.cloudName && config.cloudKey && config.cloudSecret);
export const hasAdminAuth = Boolean(config.adminPassword && config.jwtSecret);
