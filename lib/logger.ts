// ============================================
// Logger estructurado con soporte para servicios externos
// ============================================

interface Logger {
  error(message: string, error?: any, context?: Record<string, any>): void;
  warn(message: string, context?: Record<string, any>): void;
  info(message: string, context?: Record<string, any>): void;
  debug(message: string, context?: Record<string, any>): void;
}

// Implementación simple con console (por defecto)
class ConsoleLogger implements Logger {
  private formatMessage(
    level: string,
    message: string,
    context?: Record<string, any>
  ): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` ${JSON.stringify(context)}` : '';
    return `[${timestamp}] [${level}] ${message}${contextStr}`;
  }

  error(message: string, error?: any, context?: Record<string, any>): void {
    const formatted = this.formatMessage('ERROR', message, context);
    console.error(formatted, error || '');
  }

  warn(message: string, context?: Record<string, any>): void {
    const formatted = this.formatMessage('WARN', message, context);
    console.warn(formatted);
  }

  info(message: string, context?: Record<string, any>): void {
    const formatted = this.formatMessage('INFO', message, context);
    console.info(formatted);
  }

  debug(message: string, context?: Record<string, any>): void {
    if (process.env.NODE_ENV === 'development') {
      const formatted = this.formatMessage('DEBUG', message, context);
      console.debug(formatted);
    }
  }
}

// Implementación con servicio externo (preparada pero no activa)
class ServiceLogger implements Logger {
  // Esta implementación se activará cuando se configure un servicio de logging
  // Por ejemplo: Sentry, LogRocket, Datadog, etc.

  error(message: string, error?: any, context?: Record<string, any>): void {
    // TODO: Integrar con servicio de logging cuando esté configurado
    console.error(`[SERVICE] ${message}`, error, context);
  }

  warn(message: string, context?: Record<string, any>): void {
    console.warn(`[SERVICE] ${message}`, context);
  }

  info(message: string, context?: Record<string, any>): void {
    console.info(`[SERVICE] ${message}`, context);
  }

  debug(message: string, context?: Record<string, any>): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[SERVICE] ${message}`, context);
    }
  }
}

// Factory: usa servicio externo si está configurado, sino usa console
export const logger: Logger =
  process.env.LOG_SERVICE_ENABLED === 'true'
    ? new ServiceLogger()
    : new ConsoleLogger();

// Helper para logging de errores en API routes
export function logApiError(
  endpoint: string,
  error: any,
  requestData?: Record<string, any>
): void {
  logger.error(`API Error in ${endpoint}`, error, {
    endpoint,
    ...requestData,
    errorMessage: error?.message,
    errorStack: error?.stack,
  });
}

// Helper para logging de requests
export function logApiRequest(
  endpoint: string,
  method: string,
  data?: Record<string, any>
): void {
  logger.info(`API Request: ${method} ${endpoint}`, {
    endpoint,
    method,
    ...data,
  });
}






