import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { logApiError } from '@/lib/logger';
import { updateRegistration } from '@/utils/registrations';
import { createPayment, updatePayment } from '@/utils/payments';

export async function POST(request: NextRequest) {
  if (!stripe) {
    return NextResponse.json(
      { error: 'Stripe is not configured' },
      { status: 503 }
    );
  }

  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    logApiError('/api/stripe/webhook', err, { step: 'webhook_verification' });
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    );
  }

  try {
    // Manejar eventos de checkout
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      const registrationId = session.metadata?.registrationId;

      if (registrationId) {
        // Actualizar registro como pagado
        await updateRegistration(registrationId, {
          hasPaid: true,
          amountPaid: session.amount_total / 100,
          status: 'confirmed',
          stripeCheckoutSessionId: session.id,
        });

        // Crear registro de pago
        await createPayment({
          registrationId,
          stripeCheckoutSessionId: session.id,
          amount: session.amount_total / 100,
          currency: session.currency || 'nok',
          status: 'succeeded',
          metadata: {
            eventId: session.metadata?.eventId,
            ticketType: session.metadata?.ticketType,
          },
        });
      }
    }

    // Manejar eventos de suscripción
    if (event.type === 'customer.subscription.created' || 
        event.type === 'customer.subscription.updated') {
      const subscription = event.data.object as any;
      
      // Actualizar suscripción en DB (si existe utilidad)
      // await updateSubscription({
      //   stripeSubscriptionId: subscription.id,
      //   status: subscription.status,
      //   currentPeriodStart: new Date(subscription.current_period_start * 1000),
      //   currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      //   cancelAtPeriodEnd: subscription.cancel_at_period_end,
      // });
    }

    if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object as any;
      
      // Actualizar suscripción como cancelada
      // await updateSubscription({
      //   stripeSubscriptionId: subscription.id,
      //   status: 'canceled',
      // });
    }

    // Manejar eventos de pago
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as any;
      
      // Actualizar pago si existe
      if (paymentIntent.metadata?.paymentId) {
        await updatePayment(paymentIntent.metadata.paymentId, {
          status: 'succeeded',
          stripePaymentIntentId: paymentIntent.id,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    logApiError('/api/stripe/webhook', error, { eventType: event.type });
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}






