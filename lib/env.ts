// ============================================
// Validación de variables de entorno al inicio
// ============================================

interface EnvConfig {
  // AI
  geminiApiKey: string;
  
  // Supabase
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey?: string;
  
  // Stripe (opcionales hasta que se configure)
  stripeSecretKey?: string;
  stripePublishableKey?: string;
  stripeWebhookSecret?: string;
  stripeMonthlyPriceId?: string;
  stripeYearlyPriceId?: string;
  
  // Site
  siteUrl: string;
  nodeEnv: string;
  
  // Admin
  adminPassword?: string;
  
  // Redis (opcional)
  redisUrl?: string;
  redisToken?: string;
}

const requiredEnvVars = [
  'GEMINI_API_KEY',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_SITE_URL',
] as const;

const optionalEnvVars = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'STRIPE_SECRET_KEY',
  'STRIPE_PUBLISHABLE_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'STRIPE_MONTHLY_PRICE_ID',
  'STRIPE_YEARLY_PRICE_ID',
  'ADMIN_PASSWORD',
  'REDIS_URL',
  'REDIS_TOKEN',
  'NODE_ENV',
] as const;

/**
 * Valida que todas las variables de entorno requeridas estén presentes
 */
export function validateEnv(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];

  for (const varName of requiredEnvVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
  };
}

/**
 * Obtiene configuración de variables de entorno con validación
 */
export function getEnvConfig(): EnvConfig {
  const validation = validateEnv();
  
  if (!validation.valid) {
    throw new Error(
      `Missing required environment variables: ${validation.missing.join(', ')}`
    );
  }

  return {
    geminiApiKey: process.env.GEMINI_API_KEY!,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    stripeMonthlyPriceId: process.env.STRIPE_MONTHLY_PRICE_ID,
    stripeYearlyPriceId: process.env.STRIPE_YEARLY_PRICE_ID,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL!,
    nodeEnv: process.env.NODE_ENV || 'development',
    adminPassword: process.env.ADMIN_PASSWORD,
    redisUrl: process.env.REDIS_URL,
    redisToken: process.env.REDIS_TOKEN,
  };
}

/**
 * Feature flags basados en configuración
 */
export const config = {
  stripe: {
    enabled: !!process.env.STRIPE_SECRET_KEY,
  },
  redis: {
    enabled: !!process.env.REDIS_URL,
  },
  logging: {
    service: process.env.LOG_SERVICE_ENABLED === 'true',
  },
  admin: {
    enabled: !!process.env.ADMIN_PASSWORD,
  },
};

// Validar al cargar el módulo (solo en servidor)
if (typeof window === 'undefined') {
  try {
    validateEnv();
  } catch (error) {
    console.warn('Environment validation warning:', error);
  }
}






