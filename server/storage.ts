import { 
  paymentMethods, autoRechargeSettings, splitPaymentGroups, users, waitlist, 
  transitCards, transactions, routes, rewards, achievements, userAchievements,
  type User, type InsertUser, type InsertWaitlist, type TransitCard, 
  type Transaction, type Route, type InsertTransaction, type PaymentMethod, 
  type InsertPaymentMethod, type AutoRechargeSettings, type InsertAutoRechargeSettings, 
  type SplitPaymentGroup, type InsertSplitPaymentGroup, type Waitlist,
  type Reward, type Achievement, type UserAchievement, type UploadedFile
} from "@shared/schema";
import { eq, sql, desc } from "drizzle-orm";
import { db } from "./db";
import session from "express-session";
import connectPg from "connect-pg-simple";
import pg from 'pg';
const { Pool } = pg;
type PoolConfig = pg.PoolConfig;
import { pool } from "./db";
import { customAlphabet } from 'nanoid';
import { pgTable, text, boolean, timestamp, serial, integer } from 'drizzle-orm/pg-core';

const PostgresSessionStore = connectPg(session);

const poolConfig: PoolConfig = {
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD
};

const sessionPool = new Pool(poolConfig);

const generateCardNumber = customAlphabet('1234567890', 16);

const refreshTokens = pgTable('refresh_tokens', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  token: text('token').notNull(),
  isValid: boolean('is_valid').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  expiresAt: timestamp('expires_at').notNull()
});

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserResetToken(userId: number, token: string, expiry: Date): Promise<void>;
  updateUserPassword(userId: number, newPassword: string): Promise<void>;
  updateUserLastLogin(userId: number): Promise<void>;
  
  // Waitlist methods
  addToWaitlist(data: InsertWaitlist): Promise<void>;
  getWaitlist(): Promise<Waitlist[]>;
  checkWaitlistEmail(email: string): Promise<boolean>;
  
  // Transit card methods
  getTransitCard(userId: number): Promise<TransitCard | undefined>;
  createTransitCard(userId: number): Promise<TransitCard>;
  getTransactions(transitCardId: number): Promise<Transaction[]>;
  createTransaction(data: InsertTransaction): Promise<Transaction>;
  
  // Routes
  getRoutes(): Promise<Route[]>;
  
  // Session
  sessionStore: session.Store;
  
  // Payment methods
  getPaymentMethods(userId: number): Promise<PaymentMethod[]>;
  createPaymentMethod(data: InsertPaymentMethod): Promise<PaymentMethod>;
  setDefaultPaymentMethod(userId: number, paymentMethodId: number): Promise<void>;
  deletePaymentMethod(userId: number, paymentMethodId: number): Promise<void>;
  
  // Auto-recharge settings
  getAutoRechargeSettings(userId: number): Promise<AutoRechargeSettings | undefined>;
  updateAutoRechargeSettings(data: InsertAutoRechargeSettings): Promise<AutoRechargeSettings>;
  disableAutoRecharge(userId: number): Promise<void>;
  
  // Split payment groups
  getSplitPaymentGroups(userId: number): Promise<SplitPaymentGroup[]>;
  createSplitPaymentGroup(data: InsertSplitPaymentGroup): Promise<SplitPaymentGroup>;
  updateSplitPaymentGroup(groupId: number, data: Partial<InsertSplitPaymentGroup>): Promise<SplitPaymentGroup>;
  deleteSplitPaymentGroup(groupId: number): Promise<void>;

  // Refresh token methods
  storeRefreshToken(userId: number, token: string, expiresAt: Date): Promise<void>;
  isRefreshTokenValid(token: string): Promise<boolean>;
  invalidateRefreshToken(token: string): Promise<void>;
  cleanupExpiredTokens(): Promise<void>;
  invalidateAllUserRefreshTokens(userId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool: sessionPool,
      tableName: 'user_sessions',
      createTableIfMissing: true,
      schemaName: 'public',
      pruneSessionInterval: 60 * 15,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  
  async getUserByResetToken(token: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.resetToken, token));
    return user;
  }
  
  async updateUserResetToken(userId: number, token: string, expiry: Date): Promise<void> {
    await db.update(users)
      .set({
        resetToken: token,
        resetTokenExpiry: expiry,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }
  
  async updateUserPassword(userId: number, newPassword: string): Promise<void> {
    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          password: newPassword,
          resetToken: null,
          resetTokenExpiry: null,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));
      
      await this.invalidateAllUserRefreshTokens(userId);
    });
  }
  
  async updateUserLastLogin(userId: number): Promise<void> {
    await db.update(users)
      .set({
        lastLogin: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async addToWaitlist(data: InsertWaitlist): Promise<void> {
    await db.insert(waitlist).values(data);
  }
  
  async getWaitlist(): Promise<Waitlist[]> {
    return await db.select().from(waitlist).orderBy(desc(waitlist.createdAt));
  }
  
  async checkWaitlistEmail(email: string): Promise<boolean> {
    const [existingEntry] = await db
      .select()
      .from(waitlist)
      .where(eq(waitlist.email, email));
    
    return !!existingEntry; // Return true if email exists, false otherwise
  }

  async getTransitCard(userId: number): Promise<TransitCard | undefined> {
    const [card] = await db
      .select()
      .from(transitCards)
      .where(eq(transitCards.userId, userId));
    return card;
  }

  async createTransitCard(userId: number): Promise<TransitCard> {
    const [card] = await db
      .insert(transitCards)
      .values({
        userId,
        cardNumber: generateCardNumber(),
      })
      .returning();
    return card;
  }

  async getTransactions(transitCardId: number): Promise<Transaction[]> {
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.transitCardId, transitCardId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db
      .insert(transactions)
      .values(insertTransaction)
      .returning();

    if (transaction.type === "TOPUP" && transaction.status === "COMPLETED") {
      await db
        .update(transitCards)
        .set({
          balance: sql`balance + ${transaction.amount}`,
        })
        .where(eq(transitCards.id, transaction.transitCardId));
    }

    return transaction;
  }

  async getRoutes(): Promise<Route[]> {
    return db.select().from(routes).where(eq(routes.isActive, true));
  }

  async getUserReward(userId: number): Promise<Reward | undefined> {
    const [reward] = await db
      .select()
      .from(rewards)
      .where(eq(rewards.userId, userId));
    return reward;
  }

  async getAchievements(): Promise<Achievement[]> {
    return db.select().from(achievements);
  }

  async getUserAchievements(userId: number): Promise<UserAchievement[]> {
    return db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId));
  }
  async getPaymentMethods(userId: number): Promise<PaymentMethod[]> {
    return db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.userId, userId));
  }

  async createPaymentMethod(data: InsertPaymentMethod): Promise<PaymentMethod> {
    const [paymentMethod] = await db
      .insert(paymentMethods)
      .values(data)
      .returning();
    return paymentMethod;
  }

  async setDefaultPaymentMethod(userId: number, paymentMethodId: number): Promise<void> {
    await db.transaction(async (tx) => {
      // First, set all payment methods for this user to non-default
      await tx
        .update(paymentMethods)
        .set({ isDefault: false })
        .where(eq(paymentMethods.userId, userId));

      // Then set the specified payment method as default
      await tx
        .update(paymentMethods)
        .set({ isDefault: true })
        .where(eq(paymentMethods.id, paymentMethodId));
    });
  }

  async deletePaymentMethod(userId: number, paymentMethodId: number): Promise<void> {
    await db
      .delete(paymentMethods)
      .where(sql`${paymentMethods.id} = ${paymentMethodId} AND ${paymentMethods.userId} = ${userId}`);
  }

  async getAutoRechargeSettings(userId: number): Promise<AutoRechargeSettings | undefined> {
    const [settings] = await db
      .select()
      .from(autoRechargeSettings)
      .where(eq(autoRechargeSettings.userId, userId));
    return settings;
  }

  async updateAutoRechargeSettings(data: InsertAutoRechargeSettings): Promise<AutoRechargeSettings> {
    // Check if a record already exists
    const existingSettings = await db
      .select()
      .from(autoRechargeSettings)
      .where(sql`${autoRechargeSettings.userId} = ${data.userId} AND ${autoRechargeSettings.transitCardId} = ${data.transitCardId}`);
      
    let settings;
    
    if (existingSettings.length > 0) {
      // Update existing record
      const [updatedSettings] = await db
        .update(autoRechargeSettings)
        .set({
          thresholdAmount: data.thresholdAmount,
          rechargeAmount: data.rechargeAmount,
          paymentMethodId: data.paymentMethodId,
          isEnabled: data.isEnabled,
          updatedAt: new Date()
        })
        .where(sql`${autoRechargeSettings.userId} = ${data.userId} AND ${autoRechargeSettings.transitCardId} = ${data.transitCardId}`)
        .returning();
      
      settings = updatedSettings;
    } else {
      // Insert new record
      const [newSettings] = await db
        .insert(autoRechargeSettings)
        .values(data)
        .returning();
        
      settings = newSettings;
    }
    
    return settings;
  }

  async disableAutoRecharge(userId: number): Promise<void> {
    await db
      .update(autoRechargeSettings)
      .set({ isEnabled: false })
      .where(eq(autoRechargeSettings.userId, userId));
  }

  async getSplitPaymentGroups(userId: number): Promise<SplitPaymentGroup[]> {
    const groups = await db
      .select()
      .from(splitPaymentGroups)
      .where(sql`${splitPaymentGroups.creatorId} = ${userId} OR ${splitPaymentGroups.members}::jsonb @> jsonb_build_array(jsonb_build_object('userId', ${userId}))`);
    return groups;
  }

  async createSplitPaymentGroup(data: InsertSplitPaymentGroup): Promise<SplitPaymentGroup> {
    const [group] = await db
      .insert(splitPaymentGroups)
      .values(data)
      .returning();
    return group;
  }

  async updateSplitPaymentGroup(groupId: number, data: Partial<InsertSplitPaymentGroup>): Promise<SplitPaymentGroup> {
    const [group] = await db
      .update(splitPaymentGroups)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(splitPaymentGroups.id, groupId))
      .returning();
    return group;
  }

  async deleteSplitPaymentGroup(groupId: number): Promise<void> {
    await db
      .update(splitPaymentGroups)
      .set({ isActive: false })
      .where(eq(splitPaymentGroups.id, groupId));
  }

  async storeRefreshToken(userId: number, token: string, expiresAt: Date): Promise<void> {
    await db
      .insert(refreshTokens)
      .values({
        userId,
        token,
        isValid: true,
        expiresAt,
        createdAt: new Date()
      });
  }

  async isRefreshTokenValid(token: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(refreshTokens)
      .where(sql`${refreshTokens.token} = ${token} 
        AND ${refreshTokens.isValid} = true 
        AND ${refreshTokens.expiresAt} > NOW()`);
    return !!result;
  }

  async invalidateRefreshToken(token: string): Promise<void> {
    await db
      .update(refreshTokens)
      .set({ isValid: false })
      .where(eq(refreshTokens.token, token));
  }

  async cleanupExpiredTokens(): Promise<void> {
    await db
      .delete(refreshTokens)
      .where(sql`${refreshTokens.expiresAt} <= NOW() OR ${refreshTokens.isValid} = false`);
  }

  async invalidateAllUserRefreshTokens(userId: number): Promise<void> {
    await db
      .update(refreshTokens)
      .set({ isValid: false })
      .where(eq(refreshTokens.userId, userId));
  }
}

// Export the DatabaseStorage implementation as the main storage interface
export const storage = new DatabaseStorage();