import { randomUUID } from "node:crypto"
import { getSql } from "@/lib/db"

let schemaReadyPromise: Promise<void> | null = null

export async function ensureBookTables(): Promise<void> {
  if (!process.env.DATABASE_URL) return
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql()
      await sql`
        CREATE TABLE IF NOT EXISTS book_orders (
          id                       TEXT PRIMARY KEY,
          user_id                  TEXT NOT NULL,
          email                    TEXT NOT NULL,
          book_slug                TEXT NOT NULL,
          stripe_session_id        TEXT UNIQUE NOT NULL,
          stripe_payment_intent_id TEXT,
          amount_cents             INTEGER NOT NULL,
          currency                 TEXT NOT NULL,
          status                   TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'refunded')),
          created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS book_entitlements (
          id          TEXT PRIMARY KEY,
          user_id     TEXT NOT NULL,
          email       TEXT NOT NULL,
          book_slug   TEXT NOT NULL,
          order_id    TEXT REFERENCES book_orders(id) ON DELETE SET NULL,
          status      TEXT NOT NULL CHECK (status IN ('active', 'revoked')),
          granted_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
          revoked_at  TIMESTAMPTZ,
          UNIQUE (user_id, book_slug)
        )
      `
    })().catch((err) => {
      schemaReadyPromise = null
      throw err
    })
  }
  await schemaReadyPromise
}

export async function hasBookEntitlement(userId: string, bookSlug: string): Promise<boolean> {
  if (!process.env.DATABASE_URL || !userId || !bookSlug) return false
  try {
    await ensureBookTables()
    const sql = getSql()
    const rows = await sql`
      SELECT 1
      FROM book_entitlements
      WHERE user_id = ${userId}
        AND book_slug = ${bookSlug}
        AND status = 'active'
      LIMIT 1
    `
    return rows.length > 0
  } catch {
    return false
  }
}

export async function listUserBookSlugs(userId: string): Promise<Set<string>> {
  if (!process.env.DATABASE_URL || !userId) return new Set()
  try {
    await ensureBookTables()
    const sql = getSql()
    const rows = await sql`
      SELECT book_slug
      FROM book_entitlements
      WHERE user_id = ${userId}
        AND status = 'active'
    `
    return new Set(rows.map((row) => String(row.book_slug)))
  } catch {
    return new Set()
  }
}

export interface GrantBookInput {
  userId: string
  email: string
  bookSlug: string
  stripeSessionId: string
  stripePaymentIntentId?: string | null
  amountCents: number
  currency: string
}

export async function recordPaidBookOrderAndGrant(input: GrantBookInput): Promise<void> {
  await ensureBookTables()
  const sql = getSql()
  const orderId = randomUUID()
  const entitlementId = randomUUID()

  const orderRows = await sql`
    INSERT INTO book_orders (
      id,
      user_id,
      email,
      book_slug,
      stripe_session_id,
      stripe_payment_intent_id,
      amount_cents,
      currency,
      status
    )
    VALUES (
      ${orderId},
      ${input.userId},
      ${input.email},
      ${input.bookSlug},
      ${input.stripeSessionId},
      ${input.stripePaymentIntentId ?? null},
      ${input.amountCents},
      ${input.currency.toUpperCase()},
      'paid'
    )
    ON CONFLICT (stripe_session_id)
    DO UPDATE SET
      status = 'paid',
      stripe_payment_intent_id = COALESCE(EXCLUDED.stripe_payment_intent_id, book_orders.stripe_payment_intent_id),
      updated_at = now()
    RETURNING id
  `

  const resolvedOrderId = String(orderRows[0]?.id ?? orderId)

  await sql`
    INSERT INTO book_entitlements (
      id,
      user_id,
      email,
      book_slug,
      order_id,
      status
    )
    VALUES (
      ${entitlementId},
      ${input.userId},
      ${input.email},
      ${input.bookSlug},
      ${resolvedOrderId},
      'active'
    )
    ON CONFLICT (user_id, book_slug)
    DO UPDATE SET
      status = 'active',
      order_id = EXCLUDED.order_id,
      revoked_at = NULL,
      granted_at = now()
  `
}

export async function revokeBookByPaymentIntent(paymentIntentId: string): Promise<void> {
  if (!process.env.DATABASE_URL || !paymentIntentId) return
  await ensureBookTables()
  const sql = getSql()

  const updatedOrders = await sql`
    UPDATE book_orders
    SET status = 'refunded', updated_at = now()
    WHERE stripe_payment_intent_id = ${paymentIntentId}
    RETURNING id, user_id, book_slug
  `

  for (const row of updatedOrders) {
    await sql`
      UPDATE book_entitlements
      SET status = 'revoked', revoked_at = now()
      WHERE user_id = ${String(row.user_id)}
        AND book_slug = ${String(row.book_slug)}
    `
  }
}
