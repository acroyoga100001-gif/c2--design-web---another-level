import { supabase } from '@/lib/supabase';
import { EventRegistration } from '@/types';

export interface CreateRegistrationData {
  eventId: string;
  eventName: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  ticketType: string;
  amountPaid: number;
  status: 'confirmed' | 'pending' | 'cancelled';
  stripeCheckoutSessionId?: string;
}

/**
 * Crear registro de evento
 */
export async function createRegistration(data: CreateRegistrationData): Promise<EventRegistration> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { data: registration, error } = await supabase
    .from('registrations')
    .insert({
      event_id: data.eventId,
      event_name: data.eventName,
      name: data.name,
      email: data.email,
      phone: data.phone,
      gender: data.gender,
      ticket_type: data.ticketType,
      has_paid: data.amountPaid > 0,
      amount_paid: data.amountPaid,
      status: data.status,
      stripe_checkout_session_id: data.stripeCheckoutSessionId,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create registration: ${error.message}`);
  }

  return {
    id: registration.id,
    eventId: registration.event_id,
    eventName: registration.event_name,
    name: registration.name,
    email: registration.email,
    phone: registration.phone,
    gender: registration.gender,
    hasPaid: registration.has_paid,
    amountPaid: registration.amount_paid,
    registrationDate: registration.registration_date,
    ticketType: registration.ticket_type,
    status: registration.status,
    stripeCheckoutSessionId: registration.stripe_checkout_session_id,
  };
}

/**
 * Actualizar registro
 */
export async function updateRegistration(
  id: string,
  updates: Partial<Pick<EventRegistration, 'hasPaid' | 'amountPaid' | 'status' | 'stripeCheckoutSessionId'>>
): Promise<EventRegistration | null> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const updateData: any = {};
  if (updates.hasPaid !== undefined) updateData.has_paid = updates.hasPaid;
  if (updates.amountPaid !== undefined) updateData.amount_paid = updates.amountPaid;
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.stripeCheckoutSessionId !== undefined) updateData.stripe_checkout_session_id = updates.stripeCheckoutSessionId;

  const { data, error } = await supabase
    .from('registrations')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update registration: ${error.message}`);
  }

  if (!data) return null;

  return {
    id: data.id,
    eventId: data.event_id,
    eventName: data.event_name,
    name: data.name,
    email: data.email,
    phone: data.phone,
    gender: data.gender,
    hasPaid: data.has_paid,
    amountPaid: data.amount_paid,
    registrationDate: data.registration_date,
    ticketType: data.ticket_type,
    status: data.status,
    stripeCheckoutSessionId: data.stripe_checkout_session_id,
  };
}






