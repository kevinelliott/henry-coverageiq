// Stripe is always initialized lazily inside request handlers — never at module level.

export function getStripe() {
  const Stripe = require('stripe')
  const key = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder'
  return new Stripe(key, { apiVersion: '2025-01-27.acacia' })
}

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    clients: 1,
    analyses: 1,
    priceId: null,
  },
  starter: {
    name: 'Starter',
    price: 49,
    clients: 25,
    analyses: Infinity,
    priceId: process.env.STRIPE_STARTER_PRICE_ID || 'price_starter_placeholder',
  },
  agency: {
    name: 'Agency',
    price: 199,
    clients: Infinity,
    analyses: Infinity,
    priceId: process.env.STRIPE_AGENCY_PRICE_ID || 'price_agency_placeholder',
  },
}
