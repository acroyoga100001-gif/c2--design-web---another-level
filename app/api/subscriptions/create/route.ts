import { NextRequest, NextResponse } from 'next/server';
import { createSubscription as createStripeSubscription } from '@/lib/stripe';
import { createSubscription } from '@/utils/subscriptions';
import { validateRequest, subscriptionCreateSchema } from '@/lib/validation';
import { logApiError, logApiRequest } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/subscriptions/create', 'POST');
    
    const body = await request.json();
    
    // Validate input
    const validation = validateRequest(subscriptionCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const { userEmail, planType } = validation.data;

    // Crear suscripción en Stripe
    const { subscription, customer, clientSecret } = await createStripeSubscription({
      customerEmail: userEmail,
      planType,
    });

    // Guardar en DB
    await createSubscription({
      userEmail,
      stripeSubscriptionId: subscription.id,
      stripeCustomerId: customer.id,
      status: subscription.status as any,
      planType,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      clientSecret,
      customerId: customer.id,
    });
  } catch (error: any) {
    logApiError('/api/subscriptions/create', error);
    
    // Si Stripe no está configurado, devolver error claro
    if (error.message?.includes('not configured')) {
      return NextResponse.json(
        { error: 'Payment system is not configured. Please contact support.' },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}






