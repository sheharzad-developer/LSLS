"use client"

import { Button } from "@/components/ui/button"

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="on-frame flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center text-frame-foreground">
      <h1 className="text-4xl font-semibold tracking-tight">This page didn&apos;t load</h1>
      <p className="text-lg text-frame-muted">Try again. If it keeps happening, tell the school office.</p>
      <Button variant="accent" className="mt-2" onClick={reset}>
        Try again
      </Button>
    </div>
  )
}
