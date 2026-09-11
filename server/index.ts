// Core imports
import dotenv from 'dotenv';
// Load environment variables before any other imports
console.log('Loading environment variables...');
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { promisify } from 'util';
import { isPortTaken } from './port-check';
import cors from 'cors';
import { Socket } from 'net';
import { v4 as uuidv4 } from 'uuid';
import { User } from "../shared/types/auth";

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      id?: string;
      user?: User;
    }
  }
}

// Local imports
import { registerRoutes } from "./routes";
import { setupVite, serveStatic } from "./vite";
import { runMigrations } from './db-migrations';
import { errorHandler } from './middleware/error-handler';
import { setupSecurity } from './middleware/security';
import { log } from './utils/logger';
import { cache } from './utils/cache';
import { config } from './config';

// Initialize Express and create HTTP server
const app = express();
const server = createServer(app);

// Middleware setup
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Add request ID and logging
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestId = uuidv4();
  req.id = requestId;
  
  log.info(`Incoming ${req.method} ${req.path} (${requestId})`);

  // Clear context after request is done
  res.on('finish', () => {
    log.info(`${req.method} ${req.path} completed with status ${res.statusCode}`);
  });

  next();
});

// Setup security middleware
setupSecurity(app);

// Register all routes
const httpServer = registerRoutes(app);

// Error handling middleware - should be last
app.use(errorHandler);

// Development specific setup
if (config.isDevelopment) {
  setupVite(app, httpServer);
} else {
  serveStatic(app);
}

// Graceful shutdown handler
let isShuttingDown = false;
const connections = new Set<Socket>();

function handleGracefulShutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  log.info(`${signal} received. Starting graceful shutdown...`);

  // Clear cache
  cache.clear();

  // Close all HTTP connections 
  connections.forEach(conn => {
    conn.destroy();
    connections.delete(conn);
  });

  // Force exit after 10 seconds
  setTimeout(() => {
    log.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
}

// Track connections for graceful shutdown
server.on('connection', connection => {
  connections.add(connection);
  connection.on('close', () => connections.delete(connection));
});

// Register shutdown handlers
process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  log.error('Uncaught exception', error);
  handleGracefulShutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason) => {
  log.error('Unhandled rejection', reason as Error);
  handleGracefulShutdown('UNHANDLED_REJECTION');
});

// Start server
const PORT = config.server.port;
server.listen(PORT, "0.0.0.0", () => {
  log.info(`Server running on http://0.0.0.0:${PORT}`);
});

export { app, server };