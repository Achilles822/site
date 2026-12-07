import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { headers } from "next/headers"
import { Pool } from "pg"

export interface AuthUser {
  id: string
  email: string
  name: string
  image?: string | null
}

let cachedPool: Pool | null = null

function createAuthInstance() {
  if (!process.env.DATABASE_URL) {
    throw new Error("缺少 DATABASE_URL 环境变量")
  }
  const social = getEnabledSocialProviders()
  return betterAuth({
    database: getPgPool(),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL || undefined,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    socialProviders: {
      ...(social.google
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID!,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            },
          }
        : {}),
      ...(social.github
        ? {
            github: {
              clientId: process.env.GITHUB_CLIENT_ID!,
              clientSecret: process.env.GITHUB_CLIENT_SECRET!,
            },
          }
        : {}),
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    plugins: [nextCookies()],
  })
}

let cachedAuth: ReturnType<typeof createAuthInstance> | null = null

export function isAuthConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET)
}

export function getEnabledSocialProviders(): { google: boolean; github: boolean } {
  return {
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
  }
}

export function getPgPool(): Pool {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("缺少 DATABASE_URL 环境变量")
  }
  if (!cachedPool) {
    cachedPool = new Pool({ connectionString })
  }
  return cachedPool
}

export function getAuth() {
  if (!cachedAuth) {
    cachedAuth = createAuthInstance()
  }
  return cachedAuth
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!isAuthConfigured()) return null
  try {
    const auth = getAuth()
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session?.user) return null
    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      image: session.user.image,
    }
  } catch {
    return null
  }
}
