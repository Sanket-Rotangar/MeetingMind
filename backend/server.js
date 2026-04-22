/**
 * server.js
 * ─────────────────────────────────────────────────
 * Main entry point for Meeting Mind backend.
 *
 * Boot sequence:
 * 1. Load and validate environment variables
 * 2. Initialize Express with security/logging middleware
 * 3. Mount API routes
 * 4. Ensure Supabase storage bucket exists
 * 5. Start listening
 *
 * Design decisions:
 * - Helmet for security headers
 * - CORS configured for frontend origin
 * - Rate limiting to prevent abuse (100 req/min)
 * - Morgan for request logging in dev mode
 * - 50MB JSON body limit (transcripts can be large)
 * - Graceful shutdown on SIGTERM/SIGINT
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Load env first — will exit if required vars are missing
const { PORT, NODE_ENV, FRONTEND_URL } = require('./config/env');
const { errorHandler } = require('./middleware/errorHandler');
const meetingRoutes = require('./routes/meetingRoutes');
const { ensureBucketExists } = require('./services/storageService');

const app = express();

// ── Security middleware ────────────────────────
app.use(helmet());

// ── CORS ───────────────────────────────────────
app.use(cors({
  origin: [
    FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:5173', // Vite default
  ],
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ── Request logging ────────────────────────────
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ── Rate limiting ──────────────────────────────
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100,                 // 100 requests per minute
  message: {
    success: false,
    error: 'Too many requests. Please try again in a minute.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// ── Body parsing ───────────────────────────────
app.use(express.json({ limit: '50mb' }));     // Large transcripts
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ── Health check ───────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      service: 'Meeting Mind API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      environment: NODE_ENV,
    },
  });
});

// ── API routes ─────────────────────────────────
app.use('/api/meetings', meetingRoutes);

// ── 404 handler ────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ── Global error handler (must be last) ────────
app.use(errorHandler);

// ── Start server ───────────────────────────────
const startServer = async () => {
  try {
    // Ensure Supabase storage bucket exists
    await ensureBucketExists();
    console.log('✅  Supabase storage bucket verified');
  } catch (err) {
    console.warn(`⚠️  Storage bucket check failed: ${err.message}`);
    console.warn('   Audio uploads may not work until the bucket is created.');
    // Don't exit — text-paste flow still works without storage
  }

  const server = app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════╗
║                                                  ║
║   🧠  Meeting Mind API                           ║
║                                                  ║
║   Port:        ${String(PORT).padEnd(34)}║
║   Environment: ${NODE_ENV.padEnd(34)}║
║   Health:      http://localhost:${PORT}/api/health   ║
║                                                  ║
╚══════════════════════════════════════════════════╝
    `);
  });

  // ── Graceful shutdown ────────────────────────
  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(() => {
      console.log('Server closed.');
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();
