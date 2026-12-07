import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthForm } from "@/components/auth-form"
import { getCurrentUser, getEnabledSocialProviders, isAuthConfigured } from "@/lib/auth"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "登录",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>
}) {
  const params = await searchParams
  const rawRedirect = typeof params.redirect === "string" ? params.redirect : "/books/"
  const safeRedirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "/books/"

  const user = await getCurrentUser()
  if (user) {
    redirect(safeRedirect)
  }

  return (
    <main className="page auth-page">
      <AuthForm
        redirectTo={safeRedirect}
        authConfigured={isAuthConfigured()}
        socialProviders={getEnabledSocialProviders()}
      />
    </main>
  )
}
