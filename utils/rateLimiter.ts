// ============================================
// Rate Limiter Interface (Preparado para Redis)
// ============================================

export interface RateLimiter {
  checkLimit(ip: string): Promise<{ allowed: boolean; remaining: number; resetAt: number }>;
  recordUsage(ip: string): Promise<void>;
  getUsage(ip: string): Promise<{
    minute: { count: number; resetAt: number };
    hour: { count: number; resetAt: number };
    day: { count: number; resetAt: number };
    limits: { PER_MINUTE: number; PER_HOUR: number; PER_DAY: number };
  }>;
}

// Implementación in-memory (actual)
class InMemoryRateLimiter implements RateLimiter {
  private usage: Map<string, { count: number; resetAt: number }> = new Map();
  private readonly LIMITS = {
    PER_MINUTE: 10,
    PER_HOUR: 100,
    PER_DAY: 1000,
  };

  async checkLimit(ip: string): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
    const now = Date.now();
    const minuteKey = `minute:${ip}`;
    const hourKey = `hour:${ip}`;
    const dayKey = `day:${ip}`;

    // Check minute limit
    const minuteEntry = this.usage.get(minuteKey);
    if (minuteEntry && now < minuteEntry.resetAt) {
      if (minuteEntry.count >= this.LIMITS.PER_MINUTE) {
        return {
          allowed: false,
          remaining: 0,
          resetAt: minuteEntry.resetAt,
        };
      }
    }

    // Check hour limit
    const hourEntry = this.usage.get(hourKey);
    if (hourEntry && now < hourEntry.resetAt) {
      if (hourEntry.count >= this.LIMITS.PER_HOUR) {
        return {
          allowed: false,
          remaining: 0,
          resetAt: hourEntry.resetAt,
        };
      }
    }

    // Check day limit
    const dayEntry = this.usage.get(dayKey);
    if (dayEntry && now < dayEntry.resetAt) {
      if (dayEntry.count >= this.LIMITS.PER_DAY) {
        return {
          allowed: false,
          remaining: 0,
          resetAt: dayEntry.resetAt,
        };
      }
    }

    // Calculate remaining
    const minuteRemaining = minuteEntry && now < minuteEntry.resetAt
      ? this.LIMITS.PER_MINUTE - minuteEntry.count
      : this.LIMITS.PER_MINUTE;
    
    const hourRemaining = hourEntry && now < hourEntry.resetAt
      ? this.LIMITS.PER_HOUR - hourEntry.count
      : this.LIMITS.PER_HOUR;
    
    const dayRemaining = dayEntry && now < dayEntry.resetAt
      ? this.LIMITS.PER_DAY - dayEntry.count
      : this.LIMITS.PER_DAY;

    const remaining = Math.min(minuteRemaining, hourRemaining, dayRemaining);
    const resetAt = Math.min(
      minuteEntry?.resetAt || now + 60000,
      hourEntry?.resetAt || now + 3600000,
      dayEntry?.resetAt || now + 86400000
    );

    return {
      allowed: true,
      remaining,
      resetAt,
    };
  }

  async recordUsage(ip: string): Promise<void> {
    const now = Date.now();
    
    // Minute tracking
    const minuteKey = `minute:${ip}`;
    const minuteEntry = this.usage.get(minuteKey);
    if (minuteEntry && now < minuteEntry.resetAt) {
      minuteEntry.count++;
    } else {
      this.usage.set(minuteKey, {
        count: 1,
        resetAt: now + 60000,
      });
    }

    // Hour tracking
    const hourKey = `hour:${ip}`;
    const hourEntry = this.usage.get(hourKey);
    if (hourEntry && now < hourEntry.resetAt) {
      hourEntry.count++;
    } else {
      this.usage.set(hourKey, {
        count: 1,
        resetAt: now + 3600000,
      });
    }

    // Day tracking
    const dayKey = `day:${ip}`;
    const dayEntry = this.usage.get(dayKey);
    if (dayEntry && now < dayEntry.resetAt) {
      dayEntry.count++;
    } else {
      this.usage.set(dayKey, {
        count: 1,
        resetAt: now + 86400000,
      });
    }

    // Cleanup
    if (this.usage.size > 10000) {
      this.cleanup();
    }
  }

  async getUsage(ip: string) {
    const now = Date.now();
    const minuteKey = `minute:${ip}`;
    const hourKey = `hour:${ip}`;
    const dayKey = `day:${ip}`;

    return {
      minute: this.usage.get(minuteKey) || { count: 0, resetAt: now },
      hour: this.usage.get(hourKey) || { count: 0, resetAt: now },
      day: this.usage.get(dayKey) || { count: 0, resetAt: now },
      limits: this.LIMITS,
    };
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.usage.entries()) {
      if (now >= entry.resetAt) {
        this.usage.delete(key);
      }
    }
  }
}

// Implementación Redis (preparada pero no activa)
class RedisRateLimiter implements RateLimiter {
  // Esta implementación se activará cuando se configure Redis
  // Por ahora, usa la implementación in-memory como fallback
  
  async checkLimit(ip: string) {
    // TODO: Implementar con Redis cuando esté configurado
    // const redis = getRedisClient();
    // ... lógica con Redis
    throw new Error('Redis rate limiter not implemented yet');
  }

  async recordUsage(ip: string) {
    // TODO: Implementar con Redis
    throw new Error('Redis rate limiter not implemented yet');
  }

  async getUsage(ip: string) {
    // TODO: Implementar con Redis
    throw new Error('Redis rate limiter not implemented yet');
  }
}

// Factory: usa Redis si está configurado, sino usa in-memory
import { config } from '@/lib/env';

export const rateLimiter: RateLimiter = config.redis.enabled
  ? new RedisRateLimiter() // Solo se activa si hay Redis
  : new InMemoryRateLimiter(); // Por defecto usa memoria

// Helper para obtener IP del request
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP;
  }

  return '127.0.0.1';
}






