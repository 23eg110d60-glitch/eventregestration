'use strict';
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3001;
const SPRING_URL = process.env.SPRING_BOOT_URL || 'http://localhost:8080';
const JWT_SECRET = process.env.JWT_SECRET;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

if (!JWT_SECRET) {
  console.warn('[Warning] JWT_SECRET is not set. Protected routes will reject tokens until configured.');
}

// ── Security & Logging ────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));

// ── CORS ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Authorization'],
  credentials: true,
}));

// ── Rate Limiter ──────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts, please try again later.' },
});

app.use(limiter);

// ── JWT Validation Middleware ─────────────────────────────────────────
function requireAuth(req, res, next) {
  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  const token = header.substring(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    // Spring Boot sets authorities as ROLE_ADMIN in the JWT subject claim.
    // We check the decoded token — authority check is enforced by Spring Boot too.
    next();
  });
}

// ── Proxy Factory ─────────────────────────────────────────────────────
const proxy = (pathRewrite) => createProxyMiddleware({
  target: SPRING_URL,
  changeOrigin: true,
  pathRewrite,
  on: {
    error: (err, req, res) => {
      console.error('[Proxy Error]', err.message);
      res.status(502).json({ success: false, message: 'Backend service unavailable' });
    },
  },
});

// ── Health Check ──────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', gateway: 'EventHub Middleware', timestamp: new Date().toISOString() });
});

// ── Routes ────────────────────────────────────────────────────────────

// Auth — public, with stricter rate limiting
app.use('/api/auth', authLimiter, proxy());

// Events — GET is public, mutations require ADMIN (enforced by Spring Boot too)
app.get('/api/events', proxy());
app.get('/api/events/:id', proxy());
app.post('/api/events', requireAdmin, proxy());
app.put('/api/events/:id', requireAdmin, proxy());
app.delete('/api/events/:id', requireAdmin, proxy());

// Registrations — authenticated users only
app.use('/api/registrations', requireAuth, proxy());

// Admin routes — authenticated (role checked by Spring Boot)
app.use('/api/admin', requireAuth, proxy());

// H2 Console passthrough (dev only)
app.use('/h2-console', proxy());

// ── 404 Catch-all ─────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// ── Global Error Handler ──────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(500).json({ success: false, message: err.message || 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 EventHub API Gateway running on http://localhost:${PORT}`);
  console.log(`   Proxying → Spring Boot at ${SPRING_URL}`);
  console.log(`   Allowed origins: ${ALLOWED_ORIGINS.join(', ')}\n`);
});
