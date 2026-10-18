import { supabase } from '@/lib/supabase';
import { AIUsageType } from '@/types';

export interface TrackAIUsageData {
  userEmail: string;
  bookId?: string;
  usageType: AIUsageType;
  tokensUsed: number;
  cost: number;
}

/**
 * Track AI usage for billing and analytics
 */
export async function trackAIUsage(data: TrackAIUsageData): Promise<void> {
  if (!supabase) {
    // Silently fail if Supabase is not configured
    return;
  }

  try {
    await supabase.from('ai_usage').insert({
      user_email: data.userEmail,
      book_id: data.bookId,
      usage_type: data.usageType,
      tokens_used: data.tokensUsed,
      cost: data.cost,
    });
  } catch (error) {
    // Log error but don't throw (tracking shouldn't break main flow)
    console.error('Failed to track AI usage:', error);
  }
}

/**
 * Get AI usage statistics for a user
 */
export async function getUserAIUsage(
  userEmail: string,
  startDate?: Date,
  endDate?: Date
): Promise<{
  totalTokens: number;
  totalCost: number;
  usageByType: Record<AIUsageType, { tokens: number; cost: number }>;
}> {
  if (!supabase) {
    return {
      totalTokens: 0,
      totalCost: 0,
      usageByType: {
        text_generation: { tokens: 0, cost: 0 },
        image_generation: { tokens: 0, cost: 0 },
        book_creation: { tokens: 0, cost: 0 },
      },
    };
  }

  let query = supabase
    .from('ai_usage')
    .select('*')
    .eq('user_email', userEmail);

  if (startDate) {
    query = query.gte('created_at', startDate.toISOString());
  }
  if (endDate) {
    query = query.lte('created_at', endDate.toISOString());
  }

  const { data, error } = await query;

  if (error || !data) {
    return {
      totalTokens: 0,
      totalCost: 0,
      usageByType: {
        text_generation: { tokens: 0, cost: 0 },
        image_generation: { tokens: 0, cost: 0 },
        book_creation: { tokens: 0, cost: 0 },
      },
    };
  }

  const totalTokens = data.reduce((sum, item) => sum + (item.tokens_used || 0), 0);
  const totalCost = data.reduce((sum, item) => sum + (item.cost || 0), 0);

  const usageByType: Record<AIUsageType, { tokens: number; cost: number }> = {
    text_generation: { tokens: 0, cost: 0 },
    image_generation: { tokens: 0, cost: 0 },
    book_creation: { tokens: 0, cost: 0 },
  };

  data.forEach((item) => {
    const type = item.usage_type as AIUsageType;
    if (usageByType[type]) {
      usageByType[type].tokens += item.tokens_used || 0;
      usageByType[type].cost += item.cost || 0;
    }
  });

  return {
    totalTokens,
    totalCost,
    usageByType,
  };
}






