import { NextRequest, NextResponse } from 'next/server';
import { createCheckoutSession } from '@/lib/stripe';
import { validateRequest, stripeCheckoutSchema } from '@/lib/validation';
import { logApiError, logApiRequest } from '@/lib/logger';
import { createRegistration } from '@/utils/registrations';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/stripe/create-checkout', 'POST');
    
    const body = await request.json();
    
    // Validate input
    const validation = validateRequest(stripeCheckoutSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const { eventId, ticketType, quantity, amount, customerData } = validation.data;

    // Crear registro pendiente en DB
    let registration;
    try {
      registration = await createRegistration({
        eventId,
        eventName: customerData.eventName,
        name: `${customerData.firstName} ${customerData.lastName}`,
        email: customerData.email,
        phone: customerData.phone,
        gender: customerData.gender,
        ticketType,
        amountPaid: 0,
        status: 'pending',
      });
    } catch (regError: any) {
      logApiError('/api/stripe/create-checkout', regError, { step: 'create_registration' });
      // Continuar aunque falle la creación del registro (puede ser que no esté configurado Supabase)
    }

    // Obtener el evento para acceder a stripePriceIds
    let priceId: string | undefined;
    try {
      const { getEventById } = await import('@/utils/events');
      const event = await getEventById(eventId);
      if (event?.stripePriceIds?.[ticketType]) {
        priceId = event.stripePriceIds[ticketType];
      }
    } catch (error: any) {
      console.warn('Could not fetch event from database, priceId may need to be passed directly:', error.message);
    }

    // Si no se encontró el priceId, intentar obtenerlo del body (fallback)
    if (!priceId && (validation.data as any).priceId) {
      priceId = (validation.data as any).priceId;
    }

    // Crear Checkout Session
    const session = await createCheckoutSession({
      eventId,
      ticketType,
      quantity,
      amount,
      customerEmail: customerData.email,
      customerName: `${customerData.firstName} ${customerData.lastName}`,
      metadata: {
        registrationId: registration?.id || '',
        eventName: customerData.eventName,
      },
      priceId: priceId,
    });

    return NextResponse.json({ 
      sessionId: session.id,
      url: session.url 
    });
  } catch (error: any) {
    logApiError('/api/stripe/create-checkout', error);
    
    // Si Stripe no está configurado, devolver error claro
    if (error.message?.includes('not configured')) {
      return NextResponse.json(
        { error: 'Payment system is not configured. Please contact support.' },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

