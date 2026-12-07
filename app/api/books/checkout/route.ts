import { getCurrentUser } from "@/lib/auth"
import { hasBookEntitlement } from "@/lib/book-entitlements"
import { isBookFree, readBook } from "@/lib/books"
import { isBooksEnabled } from "@/lib/features"
import { booksDir } from "@/lib/paths"
import { getStripe, isStripeConfigured, resolveSiteOrigin } from "@/lib/stripe"

export async function POST(req: Request) {
  if (!isBooksEnabled()) {
    return Response.json({ error: "Not found" }, { status: 404 })
  }
  const user = await getCurrentUser()
  if (!user) {
    return Response.json(
      { error: "请先登录后再购买解锁。", loginRequired: true },
      { status: 401 },
    )
  }

  let body: { bookSlug?: string; returnPath?: string }
  try {
    body = (await req.json()) as { bookSlug?: string; returnPath?: string }
  } catch {
    return Response.json({ error: "请求体格式无效。" }, { status: 400 })
  }

  const bookSlug = typeof body.bookSlug === "string" ? body.bookSlug.trim() : ""
  const book = readBook(booksDir, bookSlug)
  if (!book) {
    return Response.json({ error: "找不到这本书。" }, { status: 404 })
  }

  if (isBookFree(book)) {
    return Response.json({ alreadyOwned: true, redirectUrl: `/books/${book.slug}/` })
  }

  const owned = await hasBookEntitlement(user.id, book.slug)
  if (owned) {
    return Response.json({ alreadyOwned: true, redirectUrl: `/books/${book.slug}/` })
  }

  if (!isStripeConfigured()) {
    return Response.json(
      { error: "支付服务尚未配置（缺少 STRIPE_SECRET_KEY）。" },
      { status: 503 },
    )
  }

  const origin = resolveSiteOrigin(req)
  const safeReturnPath =
    typeof body.returnPath === "string" && body.returnPath.startsWith("/books/")
      ? body.returnPath
      : `/books/${book.slug}/`

  const stripe = getStripe()
  const lineItem = book.pricing.stripePriceId
    ? { price: book.pricing.stripePriceId, quantity: 1 }
    : {
        price_data: {
          currency: book.pricing.currency.toLowerCase(),
          unit_amount: book.pricing.amountCents,
          product_data: {
            name: book.title,
            description: book.subtitle || book.description,
          },
        },
        quantity: 1,
      }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: user.email,
    line_items: [lineItem],
    metadata: {
      userId: user.id,
      userEmail: user.email,
      bookSlug: book.slug,
    },
    success_url: `${origin}${safeReturnPath}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${safeReturnPath}?checkout=canceled`,
  })

  return Response.json({ url: session.url })
}
