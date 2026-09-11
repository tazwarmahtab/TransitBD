import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import jwt from "jsonwebtoken";
import { rateLimit } from 'express-rate-limit';
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import { config } from "./config";
import { ErrorTypes } from "./middleware/error-handler";

const scryptAsync = promisify(scrypt);

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

// Password hashing
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Token generation and verification
function generateToken(user: SelectUser): string {
  return jwt.sign(
    { id: user.id, username: user.username, type: 'access' },
    config.auth.jwtSecret,
    { expiresIn: Number(config.auth.jwtAccessExpiresIn) }
  );
}

function generateRefreshToken(user: SelectUser): string {
  return jwt.sign(
    { id: user.id, type: 'refresh' },
    config.auth.jwtRefreshSecret,
    { expiresIn: Number(config.auth.jwtRefreshExpiresIn) }
  );
}

function verifyRefreshToken(token: string): { id: number } | null {
  try {
    const decoded = jwt.verify(token, config.auth.jwtRefreshSecret) as { id: number, type: string };
    if (decoded.type !== 'refresh') return null;
    return { id: decoded.id };
  } catch {
    return null;
  }
}

// Refresh token rotation
async function rotateRefreshToken(user: SelectUser, oldToken: string): Promise<string> {
  try {
    // Invalidate old refresh token
    await storage.invalidateRefreshToken(oldToken);
    
    // Generate and store new refresh token
    const newToken = generateRefreshToken(user);
    await storage.storeRefreshToken(user.id, newToken, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)); // 30 days
    
    // Clean up expired tokens periodically
    await storage.cleanupExpiredTokens();
    
    return newToken;
  } catch (error) {
    console.error('Token rotation failed:', error);
    throw ErrorTypes.INTERNAL('Token rotation failed');
  }
}

// Auth middleware
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw ErrorTypes.AUTHENTICATION('Authentication required');
  }
  
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.auth.jwtSecret) as { id: number, username: string, type: string };
    if (decoded.type !== 'access') {
      throw ErrorTypes.AUTHENTICATION('Invalid token type');
    }
    
    storage.getUser(decoded.id)
      .then(user => {
        if (!user) {
          throw ErrorTypes.AUTHENTICATION('User not found');
        }
        req.user = user;
        next();
      })
      .catch(err => {
        console.error("JWT verification error:", err);
        throw ErrorTypes.AUTHENTICATION('Authentication failed');
      });
  } catch (err: unknown) {
    if (err instanceof jwt.TokenExpiredError) {
      throw ErrorTypes.AUTHENTICATION('Token has expired');
    }
    throw ErrorTypes.AUTHENTICATION('Invalid token');
  }
}

export function setupAuth(app: Express): void {
  // Session configuration
  const sessionSettings: session.SessionOptions = {
    secret: config.auth.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: config.isProduction, // Only send cookies over HTTPS in production
      httpOnly: true, // Prevent XSS
      sameSite: 'lax', // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
    name: 'sid', // Don't reveal we're using Express
  };

  if (config.isProduction) {
    app.set('trust proxy', 1);
  }

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // Passport configuration
  passport.use(new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user || !(await comparePasswords(password, user.password))) {
        return done(null, false);
      }
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }));

  passport.use(new JwtStrategy({
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: config.auth.jwtSecret,
  }, async (jwtPayload, done) => {
    try {
      if (jwtPayload.type !== 'access') {
        return done(null, false);
      }
      const user = await storage.getUser(jwtPayload.id);
      if (!user) {
        return done(null, false);
      }
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }));

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Auth routes
  app.post("/api/register", async (req, res, next) => {
    try {
      const existingUser = await storage.getUserByUsername(req.body.username);
      if (existingUser) {
        throw ErrorTypes.CONFLICT('Username already exists');
      }

      const hashedPassword = await hashPassword(req.body.password);
      const user = await storage.createUser({
        ...req.body,
        password: hashedPassword,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        
        const accessToken = generateToken(user);
        const refreshToken = generateRefreshToken(user);
        
        return res.status(201).json({
          user,
          accessToken,
          refreshToken,
          message: "Registration successful"
        });
      });
    } catch (error) {
      next(error);
    }
  });

  // Rest of the auth routes remain similar but use ErrorTypes
  // ...existing implementation with ErrorTypes for consistent error handling...
}