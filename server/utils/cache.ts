import NodeCache from 'node-cache';
import { config } from '../config';

interface CacheConfig {
  ttl: number;  // Time to live in seconds
  checkPeriod: number;  // How often to check for expired items
  useClones: boolean;  // Whether to clone objects when storing/retrieving
}

interface CacheOptions {
  ttl?: number;  // Override default TTL for specific items
  tags?: string[];  // Tags for cache invalidation
}

class Cache {
  private cache: NodeCache;
  private tagMap: Map<string, Set<string>> = new Map();

  constructor(config: CacheConfig) {
    this.cache = new NodeCache({
      stdTTL: config.ttl,
      checkperiod: config.checkPeriod,
      useClones: config.useClones,
    });

    // Clear expired items
    this.cache.on('expired', (key: string) => {
      this.removeFromTagMap(key);
    });
  }

  async get<T>(key: string): Promise<T | undefined> {
    return this.cache.get<T>(key);
  }

  async set<T>(key: string, value: T, options?: CacheOptions): Promise<boolean> {
    const success = this.cache.set(key, value, options?.ttl);
    
    if (success && options?.tags) {
      this.addToTagMap(key, options.tags);
    }
    
    return success;
  }

  async delete(key: string): Promise<boolean> {
    const deleted = this.cache.del(key);
    this.removeFromTagMap(key);
    return deleted > 0;
  }

  async invalidateByTag(tag: string): Promise<void> {
    const keys = this.getKeysByTag(tag);
    if (keys.size > 0) {
      this.cache.del([...keys]);
      keys.forEach(key => this.removeFromTagMap(key));
    }
  }

  async clear(): Promise<void> {
    this.cache.flushAll();
    this.tagMap.clear();
  }

  // Wrapper for async functions with caching
  async wrap<T>(
    key: string,
    fn: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== undefined) {
      return cached;
    }

    const value = await fn();
    await this.set(key, value, options);
    return value;
  }

  private addToTagMap(key: string, tags: string[]): void {
    tags.forEach(tag => {
      if (!this.tagMap.has(tag)) {
        this.tagMap.set(tag, new Set());
      }
      this.tagMap.get(tag)!.add(key);
    });
  }

  private removeFromTagMap(key: string): void {
    this.tagMap.forEach((keys, tag) => {
      keys.delete(key);
      if (keys.size === 0) {
        this.tagMap.delete(tag);
      }
    });
  }

  private getKeysByTag(tag: string): Set<string> {
    return this.tagMap.get(tag) || new Set();
  }
}

// Create cache instance with default configuration
export const cache = new Cache({
  ttl: config.isDevelopment ? 60 : 300, // 1 minute in dev, 5 minutes in prod
  checkPeriod: 60, // Check for expired items every minute
  useClones: true,
});

// Cache key generators
export const cacheKeys = {
  user: (id: number) => `user:${id}`,
  route: (id: number) => `route:${id}`,
  transitCard: (id: number) => `transit-card:${id}`,
  routeList: () => 'routes:list',
  userTransactions: (userId: number) => `user:${userId}:transactions`,
} as const;

// Cache tags for group invalidation
export const cacheTags = {
  users: 'users',
  routes: 'routes',
  transitCards: 'transit-cards',
  transactions: 'transactions',
} as const;