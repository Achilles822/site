import type { Metadata } from "next"
import { Noto_Sans_SC, Noto_Serif_SC, Source_Sans_3, Source_Serif_4 } from "next/font/google"
import Script from "next/script"
import { LocaleProvider } from "@/components/locale-provider"
import { PageBackdrop } from "@/components/page-backdrop"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { getServerLocale } from "@/lib/i18n-server"
import { siteName } from "@/lib/site"
import {
  getSearchEngineVerification,
  getSiteUrl,
  siteDescription,
  siteKeywords,
} from "@/lib/seo"
import { themeInitScript } from "@/lib/theme"
import "./globals.css"

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-source-serif",
})

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-source-sans",
})

const notoSerif = Noto_Serif_SC({
  subsets: ["latin"],
  weight: "300",
  display: "swap",
  variable: "--font-noto-serif",
  preload: false,
})

const notoSans = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["300", "400"],
  display: "swap",
  variable: "--font-noto-sans",
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: siteName,
  title: { default: siteName, template: `%s · ${siteName}` },
  description: siteDescription,
  keywords: siteKeywords,
  authors: [{ name: siteName, url: getSiteUrl() }],
  creator: siteName,
  publisher: siteName,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icons/emptyset.svg",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName,
    title: siteName,
    description: siteDescription,
    locale: "zh_CN",
    alternateLocale: ["en_US"],
    images: [
      {
        url: "/covers/vibepick-cover.png",
        width: 1200,
        height: 750,
        alt: `${siteName} — VibePick & PodsPal`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: ["/covers/vibepick-cover.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  verification: getSearchEngineVerification(),
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const fontVariables = [sourceSerif.variable, sourceSans.variable, notoSerif.variable, notoSans.variable].join(" ")
  const initialLocale = await getServerLocale()
  return (
    <html
      lang={initialLocale === "en" ? "en" : "zh-CN"}
      data-locale={initialLocale}
      className={fontVariables}
      suppressHydrationWarning
    >
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <LocaleProvider initialLocale={initialLocale}>
          <PageBackdrop />
          <SiteHeader />
          {children}
          <SiteFooter />
        </LocaleProvider>
      </body>
    </html>
  )
}
