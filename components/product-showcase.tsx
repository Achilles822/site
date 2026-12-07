"use client"

import { useLocale } from "@/components/locale-provider"
import { getMessages } from "@/lib/i18n"
import { type ProductItem } from "@/lib/products"
import { withBase } from "@/lib/site"

function resolveHref(href: string): string {
  if (href.startsWith("#") || href.startsWith("http://") || href.startsWith("https://")) {
    return href
  }
  return withBase(href)
}

export function ProductShowcase({ products }: { products: ProductItem[] }) {
  const locale = useLocale()
  const t = getMessages(locale)
  const isEn = locale === "en"

  return (
    <section id="products" className="showcase-section" aria-labelledby="products-heading">
      <div className="section-head">
        <h2 id="products-heading" className="section-title serif">
          <span className="section-title-mark">{t.home.productsHeading}</span>
        </h2>
      </div>

      <div className="product-list">
        {products.map((item, idx) => {
          const isReverse = idx % 2 === 1
          const href = resolveHref(item.href)
          const isExternal = href.startsWith("http://") || href.startsWith("https://")
          const installHref = item.installHref ? resolveHref(item.installHref) : undefined
          const isInstallExternal = installHref
            ? installHref.startsWith("http://") || installHref.startsWith("https://")
            : false
          const coverSrc = withBase(item.cover)
          const iconSrc = withBase(item.icon)
          const description = isEn ? item.descriptionEn : item.description
          const ctaLabel = isEn ? item.ctaLabelEn : item.ctaLabel
          const installLabel = isEn ? item.installLabelEn ?? item.installLabel : item.installLabel
          const coverAlt = isEn ? item.coverAltEn : item.coverAlt
          return (
            <article
              key={item.id}
              id={`product-${item.id}`}
              className={isReverse ? "product-card product-card-reverse" : "product-card"}
            >
              <div className="product-visual">
                <a
                  className="product-cover-link"
                  href={href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noreferrer" : undefined}
                  aria-label={item.name}
                >
                  <img
                    className="product-cover-img"
                    src={coverSrc}
                    alt={coverAlt}
                    width={1200}
                    height={750}
                  />
                </a>
              </div>

              <div className="product-copy">
                <div className="product-title-row">
                  <img
                    className="product-badge-icon"
                    src={iconSrc}
                    alt=""
                    width={36}
                    height={36}
                    aria-hidden="true"
                  />
                  <h3 className="product-title serif">{item.name}</h3>
                </div>
                <p className="product-desc">{description}</p>
                <div className="product-actions">
                  {installHref && installLabel ? (
                    <a
                      className="product-cta"
                      href={installHref}
                      target={isInstallExternal ? "_blank" : undefined}
                      rel={isInstallExternal ? "noopener noreferrer" : undefined}
                    >
                      <span>{installLabel}</span>
                      <span className="product-cta-arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  ) : null}
                  <a
                    className="product-cta"
                    href={href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                  >
                    <span>{ctaLabel}</span>
                    <span className="product-cta-arrow" aria-hidden="true">
                      →
                    </span>
                  </a>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
