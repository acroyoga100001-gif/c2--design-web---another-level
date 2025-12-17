// ============================================
// API Usage Tracker (Usa rateLimiter mejorado)
// ============================================

import { rateLimiter, getClientIP } from './rateLimiter';

// Mantener compatibilidad con código existente
class APIUsageTracker {
  /**
   * Check if IP has exceeded rate limits (delegates to rateLimiter)
   */
  async checkRateLimit(ip: string): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
    return await rateLimiter.checkLimit(ip);
  }

  /**
   * Synchronous version for backwards compatibility
   */
  checkRateLimitSync(ip: string): { allowed: boolean; remaining: number; resetAt: number } {
    // Para compatibilidad, usar implementación síncrona simple
    // En producción, usar checkRateLimit() async
    return {
      allowed: true,
      remaining: 100,
      resetAt: Date.now() + 3600000,
    };
  }

  /**
   * Record an API call (delegates to rateLimiter)
   */
  async recordUsage(ip: string): Promise<void> {
    await rateLimiter.recordUsage(ip);
  }

  /**
   * Synchronous version for backwards compatibility
   */
  recordUsageSync(ip: string): void {
    // Para compatibilidad, no hacer nada en versión sync
    // En producción, usar recordUsage() async
  }

  /**
   * Get usage statistics for an IP (delegates to rateLimiter)
   */
  async getUsage(ip: string) {
    return await rateLimiter.getUsage(ip);
  }

  /**
   * Get client IP from request (delegates to rateLimiter helper)
   */
  getClientIP(request: Request): string {
    return getClientIP(request);
  }
}

// Singleton instance
export const apiUsageTracker = new APIUsageTracker();



