import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { config, hasAdminAuth, hasCloudinary, hasMongo } from './config.js';
import { connectDatabase, closeDatabase, getDatabase } from './db.js';
import { loginHandler, logoutHandler, meHandler, requireAuth } from './auth.js';
import { isValidSiteContent, readContent, writeContent } from './content.js';
import { assertUpload, uploadImage } from './cloudinary.js';
import { createOrder, deleteOrder, listOrders, updateOrder } from './orders.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const localDevOrigin =
        !config.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (
        localDevOrigin ||
        config.clientOrigins.includes(origin) ||
        config.clientOrigins.includes('*')
      ) {
        return callback(null, true);
      }
      return callback(new Error('This origin is not allowed by the server CORS policy.'));
    },
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Wait a few minutes and try again.' }
});

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many orders were placed from this connection. Please try again later.' }
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mongodb: Boolean(getDatabase()),
    cloudinary: hasCloudinary,
    adminAuth: hasAdminAuth,
    configured: {
      mongodb: hasMongo,
      cloudinary: hasCloudinary,
      adminAuth: hasAdminAuth
    }
  });
});

app.post('/api/auth/login', loginLimiter, loginHandler);
app.post('/api/auth/logout', logoutHandler);
app.get('/api/auth/me', meHandler);

app.get('/api/content', async (_req, res, next) => {
  try {
    res.json(await readContent());
  } catch (error) {
    next(error);
  }
});

app.put('/api/content', requireAuth, async (req, res, next) => {
  try {
    const content = req.body?.content;
    if (!isValidSiteContent(content)) {
      return res.status(400).json({
        error: 'The content object is invalid or incomplete. Export it from the admin panel and try again.'
      });
    }
    const updatedAt = await writeContent(content);
    return res.json({ ok: true, updatedAt });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/orders', orderLimiter, async (req, res, next) => {
  try {
    const order = await createOrder(req.body);
    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
});

app.get('/api/orders', requireAuth, async (req, res, next) => {
  try {
    res.json(await listOrders(req.query));
  } catch (error) {
    next(error);
  }
});

app.patch('/api/orders/:id', requireAuth, async (req, res, next) => {
  try {
    const order = await updateOrder(req.params.id, req.body);
    res.json({ order });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/orders/:id', requireAuth, async (req, res, next) => {
  try {
    res.json(await deleteOrder(req.params.id));
  } catch (error) {
    next(error);
  }
});

app.post(
  '/api/uploads/image',
  requireAuth,
  (req, res, next) => {
    upload.single('image')(req, res, (error) => {
      if (error) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({ error: 'Images must be smaller than 10 MB.' });
        }
        return next(error);
      }
      return next();
    });
  },
  async (req, res, next) => {
    try {
      assertUpload(req.file);
      const image = await uploadImage(req.file);
      res.status(201).json(image);
    } catch (error) {
      next(error);
    }
  }
);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

const dist = path.join(root, 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    return res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use((error, _req, res, _next) => {
  const status = Number(error?.status) || (error?.message?.includes('CORS') ? 403 : 500);
  if (status >= 500) {
    console.error(`[api] ${status}: ${error?.message || 'Unexpected server error.'}`);
  }
  res.status(status).json({ error: error?.message || 'Something went wrong on the server.' });
});

let server = null;

async function start() {
  try {
    await connectDatabase();
  } catch (error) {
    console.error('[db] Could not connect to MongoDB:', error.message);
  }

  server = app.listen(config.port, () => {
    console.log(`[api] Listening on http://localhost:${config.port}`);
    console.log(
      `[api] MongoDB ${hasMongo ? 'configured' : 'not configured'} · Cloudinary ${
        hasCloudinary ? 'configured' : 'not configured'
      } · Admin auth ${hasAdminAuth ? 'configured' : 'not configured'}`
    );
  });
}

void start();

async function shutdown(signal) {
  console.log(`[api] ${signal} received, shutting down.`);
  if (!server) {
    await closeDatabase();
    process.exit(0);
    return;
  }
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
