import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { getServiceClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret || !signature) {
    return NextResponse.json({ error: 'Missing webhook secret or signature' }, { status: 400 })
  }

  let event
  try {
    const stripe = getStripe()
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `Webhook error: ${message}` }, { status: 400 })
  }

  const supabase = getServiceClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as { customer: string; customer_email: string; metadata?: { plan?: string } }
        const plan = session.metadata?.plan ?? 'starter'
        const email = session.customer_email

        if (email) {
          await supabase
            .from('profiles')
            .update({ plan, stripe_customer_id: session.customer })
            .eq('email', email)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as { customer: string }
        await supabase
          .from('profiles')
          .update({ plan: 'free' })
          .eq('stripe_customer_id', subscription.customer)
        break
      }

      case 'invoice.payment_failed': {
        // Optionally notify the agent or flag the account
        console.log('Payment failed for customer:', (event.data.object as { customer: string }).customer)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch {
    return NextResponse.json({ error: 'Webhook handler error' }, { status: 500 })
  }
}
