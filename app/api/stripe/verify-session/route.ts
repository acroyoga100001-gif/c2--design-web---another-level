import { NextRequest, NextResponse } from 'next/server';
import { verifyCheckoutSession } from '@/lib/stripe';
import { logApiError } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'session_id is required' },
        { status: 400 }
      );
    }

    const session = await verifyCheckoutSession(sessionId);

    return NextResponse.json({
      sessionId: session.id,
      status: session.payment_status,
      paid: session.payment_status === 'paid',
      amountTotal: session.amount_total ? session.amount_total / 100 : 0,
      customerEmail: session.customer_email,
    });
  } catch (error: any) {
    logApiError('/api/stripe/verify-session', error);
    return NextResponse.json(
      { error: 'Failed to verify session' },
      { status: 500 }
    );
  }
}






