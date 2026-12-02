import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config, hasAdminAuth } from './config.js';

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function readToken(req) {
  const token = req.cookies?.[config.cookieName];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    return payload?.role === 'admin' ? payload : null;
  } catch {
    return null;
  }
}

export function authStatus() {
  return {
    configured: hasAdminAuth,
    authenticated: false
  };
}

export function isAuthenticated(req) {
  if (!hasAdminAuth) return false;
  return Boolean(readToken(req));
}

export function loginHandler(req, res) {
  if (!hasAdminAuth) {
    return res.status(503).json({
      error: 'Admin login is not configured. Set ADMIN_PASSWORD and JWT_SECRET on the server.'
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password || !safeEqual(password, config.adminPassword)) {
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }

  const token = jwt.sign({ role: 'admin' }, config.jwtSecret, { expiresIn: '7d' });
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    maxAge: config.cookieMaxAge,
    path: '/'
  });
  return res.json({ ok: true });
}

export function logoutHandler(_req, res) {
  res.clearCookie(config.cookieName, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    path: '/'
  });
  return res.json({ ok: true });
}

export function meHandler(req, res) {
  return res.json({
    configured: hasAdminAuth,
    authenticated: isAuthenticated(req)
  });
}

export function requireAuth(req, res, next) {
  if (!hasAdminAuth) {
    return res.status(503).json({
      error: 'Admin authentication is not configured on the server.'
    });
  }
  if (!isAuthenticated(req)) {
    return res.status(401).json({ error: 'Please log in to continue.' });
  }
  return next();
}
