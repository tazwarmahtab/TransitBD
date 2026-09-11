import winston from 'winston';
import { config } from '../config';

// Custom log format
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ level, message, timestamp, stack }) => {
    const baseLog = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    return stack ? `${baseLog}\n${stack}` : baseLog;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: config.isDevelopment ? 'debug' : 'info',
  format: logFormat,
  transports: [
    // Write to console in development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        logFormat
      ),
    }),
    
    // Write all logs to combined.log
    new winston.transports.File({ 
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    
    // Write all errors to error.log
    new winston.transports.File({ 
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

// Add request context to logs
export interface LogContext {
  requestId?: string;
  userId?: number;
  path?: string;
  method?: string;
}

class Logger {
  private context: LogContext = {};

  setContext(context: Partial<LogContext>) {
    this.context = { ...this.context, ...context };
  }

  clearContext() {
    this.context = {};
  }

  private formatMessage(message: string): string {
    const contextStr = Object.entries(this.context)
      .map(([key, value]) => `[${key}=${value}]`)
      .join(' ');
    return contextStr ? `${contextStr} ${message}` : message;
  }

  debug(message: string, meta?: any) {
    logger.debug(this.formatMessage(message), meta);
  }

  info(message: string, meta?: any) {
    logger.info(this.formatMessage(message), meta);
  }

  warn(message: string, meta?: any) {
    logger.warn(this.formatMessage(message), meta);
  }

  error(message: string, error?: Error | unknown) {
    if (error instanceof Error) {
      logger.error(this.formatMessage(message), {
        error: error.message,
        stack: error.stack,
      });
    } else {
      logger.error(this.formatMessage(message), { error });
    }
  }

  // Performance monitoring
  async time<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = process.hrtime();
    try {
      return await fn();
    } finally {
      const [seconds, nanoseconds] = process.hrtime(start);
      const duration = seconds * 1000 + nanoseconds / 1000000;
      this.info(`${name} completed in ${duration.toFixed(2)}ms`);
    }
  }
}

export const log = new Logger();