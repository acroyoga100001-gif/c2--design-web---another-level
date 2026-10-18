import { supabase } from '@/lib/supabase';
import { Payment } from '@/types';

export interface CreatePaymentData {
  registrationId?: string;
  stripePaymentIntentId?: string;
  stripeCheckoutSessionId?: string;
  amount: number;
  currency: string;
  status: Payment['status'];
  paymentMethod?: string;
  metadata?: Record<string, any>;
}

/**
 * Crear registro de pago
 */
export async function createPayment(data: CreatePaymentData): Promise<Payment> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { data: payment, error } = await supabase
    .from('payments')
    .insert({
      registration_id: data.registrationId,
      stripe_payment_intent_id: data.stripePaymentIntentId,
      stripe_checkout_session_id: data.stripeCheckoutSessionId,
      amount: data.amount,
      currency: data.currency,
      status: data.status,
      payment_method: data.paymentMethod,
      metadata: data.metadata || {},
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create payment: ${error.message}`);
  }

  return {
    id: payment.id,
    registrationId: payment.registration_id,
    stripePaymentIntentId: payment.stripe_payment_intent_id,
    stripeCheckoutSessionId: payment.stripe_checkout_session_id,
    amount: payment.amount,
    currency: payment.currency,
    status: payment.status,
    paymentMethod: payment.payment_method,
    metadata: payment.metadata,
    createdAt: payment.created_at,
    updatedAt: payment.updated_at,
  };
}

/**
 * Actualizar pago
 */
export async function updatePayment(
  id: string,
  updates: Partial<Pick<Payment, 'status' | 'stripePaymentIntentId' | 'metadata'>>
): Promise<Payment | null> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const updateData: any = {};
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.stripePaymentIntentId !== undefined) updateData.stripe_payment_intent_id = updates.stripePaymentIntentId;
  if (updates.metadata !== undefined) updateData.metadata = updates.metadata;

  const { data, error } = await supabase
    .from('payments')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update payment: ${error.message}`);
  }

  if (!data) return null;

  return {
    id: data.id,
    registrationId: data.registration_id,
    stripePaymentIntentId: data.stripe_payment_intent_id,
    stripeCheckoutSessionId: data.stripe_checkout_session_id,
    amount: data.amount,
    currency: data.currency,
    status: data.status,
    paymentMethod: data.payment_method,
    metadata: data.metadata,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}






