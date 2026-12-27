"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"

// These accounts are created by `npm run db:seed`.
const PASSWORD = "demo1234"
const ACCOUNTS = [
  { role: "Admin", email: "admin@lsls.test" },
  { role: "Teacher", email: "teacher@lsls.test" },
  { role: "Parent", email: "parent@lsls.test" },
  { role: "Student", email: "student@lsls.test" },
]

/**
 * Demo sign-in details. Only shown when NEXT_PUBLIC_DEMO_LOGINS=1, because it
 * publishes an admin password. Never turn it on for a site with real records.
 */
export function DemoLogins() {
  const [busy, setBusy] = useState("")
  const [error, setError] = useState("")

  if (process.env.NEXT_PUBLIC_DEMO_LOGINS !== "1") return null

  async function open(email: string) {
    setError("")
    setBusy(email)
    try {
      const result = await signIn("credentials", { email, password: PASSWORD, redirect: false })
      if (result?.ok && !result.error) {
        window.location.assign("/")
        return
      }
      setError("This demo account couldn't sign in. The demo data may not be set up yet.")
    } catch {
      setError("Couldn't reach the server. Please try again.")
    }
    setBusy("")
  }

  return (
    <section
      aria-label="Demo accounts"
      className="mt-7 rounded-2xl bg-secondary p-5 text-secondary-foreground"
    >
      <h3 className="text-lg font-semibold">Try the demo</h3>
      <p className="mt-1">
        Password for every account: <code className="font-semibold">{PASSWORD}</code>
      </p>
      <ul className="mt-4 space-y-3">
        {ACCOUNTS.map(({ role, email }) => (
          <li key={email} className="flex items-center justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-semibold leading-tight">{role}</span>
              <span className="block break-all text-sm text-muted-foreground">{email}</span>
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="shrink-0"
              disabled={busy !== ""}
              aria-label={`Sign in as ${role}`}
              onClick={() => open(email)}
            >
              {busy === email ? "Signing in..." : "Sign in"}
            </Button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-3 font-medium text-destructive">{error}</p>}
    </section>
  )
}
