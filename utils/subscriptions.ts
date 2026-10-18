import { supabase } from '@/lib/supabase';
import { Subscription } from '@/types';

export interface CreateSubscriptionData {
  userEmail: string;
  stripeSubscriptionId: string;
  stripeCustomerId: string;
  status: string;
  planType: 'monthly' | 'yearly';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
}

/**
 * Crear suscripción
 */
export async function createSubscription(data: CreateSubscriptionData): Promise<Subscription> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { data: subscription, error } = await supabase
    .from('subscriptions')
    .insert({
      user_email: data.userEmail,
      stripe_subscription_id: data.stripeSubscriptionId,
      stripe_customer_id: data.stripeCustomerId,
      status: data.status,
      plan_type: data.planType,
      current_period_start: data.currentPeriodStart.toISOString(),
      current_period_end: data.currentPeriodEnd.toISOString(),
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create subscription: ${error.message}`);
  }

  return {
    id: subscription.id,
    userEmail: subscription.user_email,
    stripeSubscriptionId: subscription.stripe_subscription_id,
    stripeCustomerId: subscription.stripe_customer_id,
    status: subscription.status as Subscription['status'],
    planType: subscription.plan_type,
    currentPeriodStart: subscription.current_period_start,
    currentPeriodEnd: subscription.current_period_end,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    createdAt: subscription.created_at,
    updatedAt: subscription.updated_at,
  };
}

/**
 * Actualizar suscripción
 */
export async function updateSubscription(
  stripeSubscriptionId: string,
  updates: Partial<Pick<Subscription, 'status' | 'currentPeriodStart' | 'currentPeriodEnd' | 'cancelAtPeriodEnd'>>
): Promise<Subscription | null> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const updateData: any = {};
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.currentPeriodStart !== undefined) updateData.current_period_start = updates.currentPeriodStart;
  if (updates.currentPeriodEnd !== undefined) updateData.current_period_end = updates.currentPeriodEnd;
  if (updates.cancelAtPeriodEnd !== undefined) updateData.cancel_at_period_end = updates.cancelAtPeriodEnd;

  const { data, error } = await supabase
    .from('subscriptions')
    .update(updateData)
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update subscription: ${error.message}`);
  }

  if (!data) return null;

  return {
    id: data.id,
    userEmail: data.user_email,
    stripeSubscriptionId: data.stripe_subscription_id,
    stripeCustomerId: data.stripe_customer_id,
    status: data.status as Subscription['status'],
    planType: data.plan_type,
    currentPeriodStart: data.current_period_start,
    currentPeriodEnd: data.current_period_end,
    cancelAtPeriodEnd: data.cancel_at_period_end,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

/**
 * Obtener suscripción por email
 */
export async function getSubscriptionByEmail(userEmail: string): Promise<Subscription | null> {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_email', userEmail)
    .eq('status', 'active')
    .single();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    userEmail: data.user_email,
    stripeSubscriptionId: data.stripe_subscription_id,
    stripeCustomerId: data.stripe_customer_id,
    status: data.status as Subscription['status'],
    planType: data.plan_type,
    currentPeriodStart: data.current_period_start,
    currentPeriodEnd: data.current_period_end,
    cancelAtPeriodEnd: data.cancel_at_period_end,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}






