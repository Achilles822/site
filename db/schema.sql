-- Book orders & entitlements tables (Better Auth creates its own user/session/account/verification tables via `pnpm auth:migrate`)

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
);

CREATE INDEX IF NOT EXISTS idx_book_orders_user_book ON book_orders (user_id, book_slug);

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
);

CREATE INDEX IF NOT EXISTS idx_book_entitlements_lookup
  ON book_entitlements (user_id, book_slug, status);
