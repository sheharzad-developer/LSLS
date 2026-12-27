"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { DemoLogins } from "@/components/demo-logins"
import { Button } from "@/components/ui/button"
import { FormError, PasswordField, TextField } from "@/components/ui/field"

/** Only ever continue to a page on this site, whatever the address bar says. */
function nextPage() {
  const wanted = new URLSearchParams(window.location.search).get("callbackUrl")
  if (!wanted) return "/"
  try {
    const url = new URL(wanted, window.location.origin)
    return url.origin === window.location.origin ? url.pathname + url.search : "/"
  } catch {
    return "/"
  }
}

export function SignInForm() {
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError("")
    setBusy(true)
    try {
      const result = await signIn("credentials", {
        email: String(form.get("email")).trim(),
        password: form.get("password"),
        redirect: false,
      })
      if (result?.ok && !result.error) {
        window.location.assign(nextPage())
        return
      }
      setError(
        result?.error === "CredentialsSignin"
          ? "That email and password don't match. Check both and try again."
          : "The school's database isn't answering right now. Please try again in a minute."
      )
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.")
    }
    setBusy(false)
  }

  return (
    <>
      <h2 className="text-3xl font-semibold tracking-tight">Sign in</h2>
      <p className="mt-2 text-lg text-muted-foreground">
        One sign-in for teachers, parents, students and the school office.
      </p>
      <form onSubmit={onSubmit} className="mt-7 space-y-5">
        <FormError>{error}</FormError>
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          hint="The address registered with the school."
        />
        <PasswordField
          name="password"
          autoComplete="current-password"
          hint="Forgotten it? The school office can set a new one for you."
        />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="mt-6">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-link underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
      <DemoLogins />
    </>
  )
}
