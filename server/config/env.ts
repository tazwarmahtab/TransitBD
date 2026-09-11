import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables first
dotenv.config();

// Helper to make fields required in production
const requiredInProduction = (schema: z.ZodType) => 
  process.env.NODE_ENV === 'production' 
    ? schema 
    : schema.optional();

const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('5000'),
  
  // Database
  DATABASE_URL: z.string(),
  DATABASE_DIALECT: z.enum(['sqlite', 'postgresql', 'postgres']).default('sqlite'),
  
  // Authentication
  JWT_SECRET: requiredInProduction(z.string().min(32)),
  JWT_REFRESH_SECRET: requiredInProduction(z.string().min(32)),
  SESSION_SECRET: requiredInProduction(z.string().min(32)),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  PASSWORD_RESET_EXPIRES_IN: z.string().default('1h'),
  
  // Security
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:5000'),
  TRUST_PROXY: z.string().default('1'),
  RATE_LIMIT_WINDOW_MS: z.number().default(15 * 60 * 1000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.number().default(100),
  AUTH_RATE_LIMIT_WINDOW_MS: z.number().default(15 * 60 * 1000), // 15 minutes
  AUTH_RATE_LIMIT_MAX_ATTEMPTS: z.number().default(5),
  
  // External Services
  STRIPE_SECRET_KEY: requiredInProduction(z.string()),
  STRIPE_WEBHOOK_SECRET: requiredInProduction(z.string()),
  BKASH_USERNAME: requiredInProduction(z.string()),
  BKASH_PASSWORD: requiredInProduction(z.string()),
  BKASH_APP_KEY: requiredInProduction(z.string()),
  BKASH_APP_SECRET: requiredInProduction(z.string()),
  BKASH_SANDBOX_MODE: z.string().transform(val => val === 'true').default('true'), // Parse string 'true'/'false' to boolean
  
  // Map Services
  GOOGLE_MAPS_API_KEY: requiredInProduction(z.string()),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  try {
    const env = envSchema.parse(process.env);
    return env;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors
        .filter(err => err.code === 'invalid_type' && err.received === 'undefined')
        .map(err => err.path.join('.'));
        
      if (missingVars.length > 0) {
        console.error('Missing required environment variables:', missingVars);
      }
      
      console.error('Environment validation errors:', JSON.stringify(error.errors, null, 2));
    } else {
      console.error('Failed to validate environment:', error);
    }
    process.exit(1);
  }
}

export const env = validateEnv();