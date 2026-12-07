import type Stripe from "stripe"
import {
  recordPaidBookOrderAndGrant,
  revokeBookByPaymentIntent,
} from "@/lib/book-entitlements"
import { getStripe, isStripeConfigured } from "@/lib/stripe"

export async function POST(req: Request) {
  if (!isStripeConfigured() || !process.env.STRIPE_WEBHOOK_SECRET) {
    return Response.json({ error: "Stripe webhook 未配置" }, { status: 503 })
  }

  const signature = req.headers.get("stripe-signature")
  if (!signature) {
    return Response.json({ error: "缺少 Stripe-Signature" }, { status: 400 })
  }

  const rawBody = await req.text()
  const stripe = getStripe()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Webhook 签名验证失败" },
      { status: 400 },
    )
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session
    const userId = session.metadata?.userId
    const bookSlug = session.metadata?.bookSlug
    const email = session.customer_details?.email || session.metadata?.userEmail || ""

    if (session.payment_status === "paid" && userId && bookSlug) {
      await recordPaidBookOrderAndGrant({
        userId,
        email,
        bookSlug,
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null,
        amountCents: session.amount_total ?? 0,
        currency: (session.currency ?? "usd").toUpperCase(),
      })
    }
  } else if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge
    const paymentIntentId =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id
    if (paymentIntentId) {
      await revokeBookByPaymentIntent(paymentIntentId)
    }
  }

  return Response.json({ received: true })
}
