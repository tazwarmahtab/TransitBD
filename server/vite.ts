import express, { type Express } from "express";
import fs from "fs";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
import { createServer as createHttpServer, type Server } from "http";
import { nanoid } from 'nanoid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface CustomViteServer {
  middlewares: express.RequestHandler;
  transformIndexHtml(url: string, html: string): Promise<string>;
  ssrFixStacktrace(error: Error): void;
}

// Custom logger implementation
const viteLogger = {
  info: (msg: string) => console.log(`[vite] ${msg}`),
  warn: (msg: string) => console.warn(`[vite] ${msg}`),
  error: (msg: string) => console.error(`[vite] ${msg}`),
  clearScreen: () => {},
} as const;

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

export async function setupVite(app: Express, server: Server) {
  if (!app || !server) {
    throw new Error('Invalid app or server instance provided');
  }

  try {
    viteLogger.info('Setting up Vite development server...');
    const vite = await import('vite');
    
    const viteDevServer = await (vite as any).createServer({
      configFile: path.resolve(process.cwd(), 'vite.config.ts'),
      server: {
        middlewareMode: true,
        hmr: { server },
        allowedHosts: true,
      },
      appType: 'custom',
      customLogger: viteLogger
    }) as CustomViteServer;

    app.use(viteDevServer.middlewares);
    setupTemplateMiddleware(app, viteDevServer);
    return viteDevServer;

  } catch (error) {
    viteLogger.error(`Failed to setup Vite: ${(error as Error).message}`);
    throw error;
  }
}

// Separate template middleware setup
function setupTemplateMiddleware(app: Express, viteServer: CustomViteServer) {
  const templateCache = new Map<string, string>();

  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const template = await fs.promises.readFile(
        path.resolve(__dirname, "..", "client", "index.html"),
        "utf-8"
      );

      const html = await viteServer.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (error) {
      viteServer.ssrFixStacktrace(error as Error);
      next(error);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "..", "dist", "public");

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Build directory not found: ${distPath}. Please run 'npm run build' first.`
    );
  }

  // Add security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  // Serve static files with caching
  app.use(express.static(distPath, {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
    etag: true,
    lastModified: true
  }));

  // Fallback route
  app.use("*", (req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

export function setupErrorHandler(app: Express) {
  app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    viteLogger.error(err.message);
    
    res.status(500).json({
      error: process.env.NODE_ENV === 'production' 
        ? 'Internal Server Error' 
        : err.message
    });
  });
}
