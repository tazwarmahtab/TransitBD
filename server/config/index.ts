import { env } from './env';

export const config = {
  isDevelopment: env.NODE_ENV === 'development',
  isProduction: env.NODE_ENV === 'production',
  isTest: env.NODE_ENV === 'test',
  
  server: {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
  },
  
  database: {
    url: env.DATABASE_URL,
    dialect: env.DATABASE_DIALECT,
  },
  
  auth: {
    jwtSecret: env.JWT_SECRET || 'transit-bd-jwt-secret-minimum-32-characters-long',
    jwtRefreshSecret: env.JWT_REFRESH_SECRET || 'transit-bd-refresh-token-minimum-32-characters',
    sessionSecret: env.SESSION_SECRET || 'transit-bd-session-secret-minimum-32-characters',
    jwtAccessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    jwtRefreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
    passwordResetExpiresIn: env.PASSWORD_RESET_EXPIRES_IN,
    rateLimitWindowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
    maxAttempts: env.AUTH_RATE_LIMIT_MAX_ATTEMPTS,
  },
  
  security: {
    corsAllowedOrigins: env.CORS_ALLOWED_ORIGINS,
    trustProxy: env.TRUST_PROXY,
    rateLimit: {
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
    },
    auth: {
      rateLimitWindowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
      maxAttempts: env.AUTH_RATE_LIMIT_MAX_ATTEMPTS,
    }
  },
  
  payments: {
    stripe: {
      secretKey: env.STRIPE_SECRET_KEY,
      webhookSecret: env.STRIPE_WEBHOOK_SECRET,
    },
    bkash: {
      username: env.BKASH_USERNAME,
      password: env.BKASH_PASSWORD,
      appKey: env.BKASH_APP_KEY,
      appSecret: env.BKASH_APP_SECRET,
      sandboxMode: env.BKASH_SANDBOX_MODE,
    },
  },
  
  maps: {
    apiKey: env.GOOGLE_MAPS_API_KEY,
  },
} as const;
