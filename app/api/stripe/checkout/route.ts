import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { priceId, userId, email } = await request.json();

    return NextResponse.json({
      sessionId: 'mock_session_id',
      url: 'https://checkout.stripe.com/mock',
      message: 'Stripe integration ready - add STRIPE_SECRET_KEY to enable'
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
