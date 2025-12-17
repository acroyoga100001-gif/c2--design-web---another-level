// ============================================
// AI Cache Interface (Preparado para Redis)
// ============================================

export interface AICacheInterface {
  get(prefix: string, ...args: any[]): Promise<any | null>;
  set(data: any, ttl: number, prefix: string, ...args: any[]): Promise<void>;
  clear(): Promise<void>;
  clearExpired(): Promise<void>;
  getStats(): Promise<{ size: number; maxSize: number }>;
}

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

// Implementación in-memory (actual)
class InMemoryAICache implements AICacheInterface {
  private cache: Map<string, CacheEntry> = new Map();
  private maxSize = 1000;

  private generateKey(prefix: string, ...args: any[]): string {
    return `${prefix}:${JSON.stringify(args)}`;
  }

  async get(prefix: string, ...args: any[]): Promise<any | null> {
    const key = this.generateKey(prefix, ...args);
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  async set(data: any, ttl: number, prefix: string, ...args: any[]): Promise<void> {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    const key = this.generateKey(prefix, ...args);
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }

  async clearExpired(): Promise<void> {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  async getStats() {
    await this.clearExpired();
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
    };
  }
}

// Implementación Redis (preparada pero no activa)
class RedisAICache implements AICacheInterface {
  // Esta implementación se activará cuando se configure Redis
  
  async get(prefix: string, ...args: any[]): Promise<any | null> {
    // TODO: Implementar con Redis cuando esté configurado
    // const redis = getRedisClient();
    // const key = this.generateKey(prefix, ...args);
    // const data = await redis.get(key);
    // return data ? JSON.parse(data) : null;
    throw new Error('Redis cache not implemented yet');
  }

  async set(data: any, ttl: number, prefix: string, ...args: any[]): Promise<void> {
    // TODO: Implementar con Redis
    // const redis = getRedisClient();
    // const key = this.generateKey(prefix, ...args);
    // await redis.setex(key, Math.floor(ttl / 1000), JSON.stringify(data));
    throw new Error('Redis cache not implemented yet');
  }

  async clear(): Promise<void> {
    // TODO: Implementar con Redis
    throw new Error('Redis cache not implemented yet');
  }

  async clearExpired(): Promise<void> {
    // Redis maneja expiración automáticamente
  }

  async getStats() {
    // TODO: Implementar con Redis
    return { size: 0, maxSize: 0 };
  }
}

// Factory: usa Redis si está configurado, sino usa in-memory
import { config } from '@/lib/env';

export const aiCache: AICacheInterface = config.redis.enabled
  ? new RedisAICache()
  : new InMemoryAICache();

// Cache TTL constants (in milliseconds)
export const CACHE_TTL = {
  TEXT: 60 * 60 * 1000, // 1 hour for text generation
  IMAGE: 24 * 60 * 60 * 1000, // 24 hours for images
  CHAT: 30 * 60 * 1000, // 30 minutes for chat responses
  SUGGESTIONS: 60 * 60 * 1000, // 1 hour for suggestions
};

// Clean up expired entries every 5 minutes (solo para in-memory)
if (typeof setInterval !== 'undefined' && !config.redis.enabled) {
  setInterval(() => {
    aiCache.clearExpired();
  }, 5 * 60 * 1000);
}
