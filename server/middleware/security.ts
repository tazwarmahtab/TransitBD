import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { Express } from 'express';
import cors from 'cors';
import { config } from '../config';
import { AppError, ErrorTypes } from './error-handler';

export function setupSecurity(app: Express) {
  // Basic security headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "https://api.stripe.com"],
          frameSrc: ["'self'", "https://js.stripe.com"],
          fontSrc: ["'self'", "data:", "https:"],
        },
      },
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: false,
      // Force HTTPS in production
      hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true
      }
    })
  );

  // Trust proxy if behind a reverse proxy
  app.set('trust proxy', config.security.trustProxy);

  // Configure CORS
  const allowedOrigins = config.security.corsAllowedOrigins.split(',');
  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      if (config.isDevelopment || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new AppError(403, 'Origin not allowed', 'CORS_ERROR'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    maxAge: 600 // 10 minutes
  }));

  // Global rate limiter for all routes
  const globalLimiter = rateLimit({
    windowMs: config.security.rateLimit.windowMs,
    max: config.security.rateLimit.maxRequests,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      throw ErrorTypes.RATE_LIMIT('Too many requests, please try again later');
    }
  });

  // Stricter rate limits for authentication routes
  const authLimiter = rateLimit({
    windowMs: config.security.auth.rateLimitWindowMs,
    max: config.security.auth.maxAttempts,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      throw ErrorTypes.RATE_LIMIT('Too many authentication attempts, please try again later');
    }
  });

  // Apply rate limiters
  app.use('/api/', globalLimiter);
  app.use(['/api/login', '/api/register', '/api/forgot-password', '/api/reset-password'], authLimiter);

  // Prevent clickjacking
  app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });

  // Prevent MIME type sniffing
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
}

// Helper to validate allowed origins
function isAllowedOrigin(origin: string): boolean {
  if (config.isDevelopment) {
    return true;
  }
  return config.security.corsAllowedOrigins.split(',').includes(origin);
}