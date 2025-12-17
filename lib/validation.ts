import { z } from 'zod';

// ============================================
// Schemas de validación para API routes
// ============================================

// Chat API
export const chatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    text: z.string().min(1).max(5000),
  })).min(1).max(20),
  context: z.string().max(2000).optional(),
});

// Text Analysis API
export const textAnalyzeSchema = z.object({
  text: z.string().min(1).max(10000),
});

// Text Rewrite API
export const textRewriteSchema = z.object({
  currentText: z.string().min(1).max(10000),
  instruction: z.string().max(500).optional(),
  contextMode: z.boolean().optional(),
});

// Text Suggestions API
export const textSuggestionsSchema = z.object({
  currentText: z.string().min(1).max(10000),
  context: z.string().max(2000).optional(),
});

// Image Generation API
export const imageGenerateSchema = z.object({
  type: z.enum(['HERO', 'CARD', 'THUMBNAIL']),
  description: z.string().min(1).max(2000),
  referenceImage: z.string().optional(),
});

// Event Registration API
export const registrationSchema = z.object({
  eventId: z.string().uuid(),
  eventName: z.string().min(1).max(200),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().max(255),
  phone: z.string().min(1).max(20),
  gender: z.enum(['Male', 'Female', 'Non-binary']),
  ticketType: z.string().min(1).max(100),
  quantity: z.number().int().min(1).max(10),
  amount: z.number().positive(),
  comments: z.string().max(1000).optional(),
  // Companion data (opcional)
  companionFirstName: z.string().max(100).optional(),
  companionLastName: z.string().max(100).optional(),
  companionEmail: z.string().email().max(255).optional(),
  companionPhone: z.string().max(20).optional(),
  companionGender: z.enum(['Male', 'Female', 'Non-binary']).optional(),
});

// Stripe Checkout Session
export const stripeCheckoutSchema = z.object({
  eventId: z.string().uuid(),
  ticketType: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
  amount: z.number().positive(),
  customerData: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
    gender: z.string(),
    eventName: z.string(),
  }),
});

// Book Creation API
export const bookCreateSchema = z.object({
  userEmail: z.string().email(),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  genre: z.string().max(100).optional(),
  style: z.string().max(100).optional(),
});

// Subscription Creation API
export const subscriptionCreateSchema = z.object({
  userEmail: z.string().email(),
  planType: z.enum(['monthly', 'yearly']),
});

// Image Optimization API
export const imageOptimizeSchema = z.object({
  imageBase64: z.string().min(1),
  quality: z.number().int().min(1).max(100).optional(),
  useType: z.enum(['hero', 'card', 'thumbnail', 'book-cover']).optional(),
});

// ============================================
// Helper function para validar requests
// ============================================

export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  try {
    const validated = schema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessage = error.errors
        .map((e) => `${e.path.join('.')}: ${e.message}`)
        .join(', ');
      return { success: false, error: `Validation error: ${errorMessage}` };
    }
    return { success: false, error: 'Invalid request data' };
  }
}

