import Stripe from "stripe"
import { recordPaidBookOrderAndGrant } from "@/lib/book-entitlements"

let cachedStripe: Stripe | null = null

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    throw new Error("缺少 STRIPE_SECRET_KEY 环境变量")
  }
  if (!cachedStripe) {
    cachedStripe = new Stripe(secretKey)
  }
  return cachedStripe
}

export function resolveSiteOrigin(req?: Request): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "")
  }
  if (process.env.BETTER_AUTH_URL) {
    return process.env.BETTER_AUTH_URL.replace(/\/+$/, "")
  }
  if (req) {
    const url = new URL(req.url)
    return `${url.protocol}//${url.host}`
  }
  return "http://localhost:3000"
}

export async function syncCheckoutSessionIfPaid(
  sessionId: string,
  expectedUserId: string,
  expectedBookSlug: string,
): Promise<boolean> {
  if (!isStripeConfigured() || !sessionId) return false
  try {
    const stripe = getStripe()
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (session.payment_status !== "paid") return false
    const userId = session.metadata?.userId
    const bookSlug = session.metadata?.bookSlug
    if (userId !== expectedUserId || bookSlug !== expectedBookSlug) return false

    await recordPaidBookOrderAndGrant({
      userId,
      email: session.customer_details?.email || session.metadata?.userEmail || "",
      bookSlug,
      stripeSessionId: session.id,
      stripePaymentIntentId:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id ?? null,
      amountCents: session.amount_total ?? 0,
      currency: (session.currency ?? "usd").toUpperCase(),
    })
    return true
  } catch {
    return false
  }
}
