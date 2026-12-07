"use client"

import { useState, type FormEvent } from "react"
import { useLocale } from "@/components/locale-provider"
import { authClient } from "@/lib/auth-client"
import { getMessages } from "@/lib/i18n"

interface AuthFormProps {
  redirectTo: string
  authConfigured: boolean
  socialProviders: {
    google: boolean
    github: boolean
  }
}

export function AuthForm({ redirectTo, authConfigured, socialProviders }: AuthFormProps) {
  const locale = useLocale()
  const t = getMessages(locale).auth
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSocial = async (provider: "google" | "github") => {
    setError(null)
    setLoading(true)
    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: redirectTo,
      })
      if (result.error) {
        setError(result.error.message || t.socialError)
        setLoading(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.socialErrorFallback)
      setLoading(false)
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (mode === "signup") {
        const res = await authClient.signUp.email({
          name: name.trim() || email.split("@")[0] || t.defaultReaderName,
          email: email.trim(),
          password,
          callbackURL: redirectTo,
        })
        if (res.error) {
          setError(res.error.message || t.signUpError)
          setLoading(false)
          return
        }
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: redirectTo,
        })
        if (res.error) {
          setError(res.error.message || t.signInError)
          setLoading(false)
          return
        }
      }

      window.location.href = redirectTo
    } catch (err) {
      setError(err instanceof Error ? err.message : t.genericError)
      setLoading(false)
    }
  }

  return (
    <div className="auth-card">
      <h1 className="article-title serif">{mode === "signin" ? t.signIn : t.createAccount}</h1>
      <p className="auth-sub">{t.subtitle}</p>

      {!authConfigured ? <p className="auth-notice">{t.unconfigured}</p> : null}

      {(socialProviders.google || socialProviders.github) && (
        <div className="auth-social-group">
          {socialProviders.google ? (
            <button
              type="button"
              className="site-btn site-btn-outline"
              disabled={loading || !authConfigured}
              onClick={() => handleSocial("google")}
            >
              {t.continueWithGoogle}
            </button>
          ) : null}
          {socialProviders.github ? (
            <button
              type="button"
              className="site-btn site-btn-outline"
              disabled={loading || !authConfigured}
              onClick={() => handleSocial("github")}
            >
              {t.continueWithGithub}
            </button>
          ) : null}
        </div>
      )}

      {(socialProviders.google || socialProviders.github) && (
        <div className="auth-divider">
          <span>{t.orWithEmail}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "signup" ? (
          <label className="auth-field">
            <span>{t.nameLabel}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              autoComplete="name"
            />
          </label>
        ) : null}

        <label className="auth-field">
          <span>{t.emailLabel}</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        <label className="auth-field">
          <span>{t.passwordLabel}</span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.passwordPlaceholder}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
          />
        </label>

        {error ? <p className="auth-error">{error}</p> : null}

        <button
          type="submit"
          className="site-btn site-btn-solid"
          disabled={loading || !authConfigured}
        >
          {loading ? t.submitting : mode === "signin" ? t.emailSignIn : t.emailSignUp}
        </button>
      </form>

      <div className="auth-switch">
        {mode === "signin" ? (
          <button type="button" className="text-link-btn" onClick={() => setMode("signup")}>
            {t.switchToSignUp}
          </button>
        ) : (
          <button type="button" className="text-link-btn" onClick={() => setMode("signin")}>
            {t.switchToSignIn}
          </button>
        )}
      </div>
    </div>
  )
}
