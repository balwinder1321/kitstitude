import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { config } from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';

// Route imports
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import attendanceRoutes from './routes/attendance.js';
import assessmentRoutes from './routes/assessment.js';
import performanceRoutes from './routes/performance.js';
import supportRoutes from './routes/support.js';
import adminRoutes from './routes/admin.js';
import codingRoutes from './routes/coding.js';
import healthRoutes from './routes/health.js';

const app = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Security headers
app.use(helmet({
  contentSecurityPolicy: config.isProduction ? undefined : false,
  crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
}));

// Global rate limiting
app.use(rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
}));

// ============================================
// BODY PARSING
// ============================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ============================================
// REQUEST LOGGING
// ============================================
app.use(requestLogger);

// ============================================
// STATIC FILES (uploads - dev only, use S3/CDN in prod)
// ============================================
if (!config.isProduction) {
  app.use('/uploads', express.static(path.resolve(config.uploadDir)));
}

// ============================================
// API ROUTES
// ============================================
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/assessments', assessmentRoutes);
app.use('/api/v1/performance', performanceRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/coding', codingRoutes);
app.use('/health', healthRoutes);

// ============================================
// 404 HANDLER
// ============================================
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================
app.use(errorHandler);

// ============================================
// START SERVER
// ============================================
app.listen(config.port, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║         KITStitude Backend Server        ║
  ║  Kamala Institute of Technology & Science ║
  ╠══════════════════════════════════════════╣
  ║  Port:     ${String(config.port).padEnd(29)}║
  ║  Env:      ${config.nodeEnv.padEnd(29)}║
  ║  Frontend: ${config.frontendUrl.padEnd(29)}║
  ╚══════════════════════════════════════════╝
  `);
});

export default app;
