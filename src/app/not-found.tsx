import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="on-frame flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center text-frame-foreground">
      <h1 className="text-4xl font-semibold tracking-tight">We couldn&apos;t find that page</h1>
      <p className="text-lg text-frame-muted">It may have moved, or it isn&apos;t ready yet.</p>
      <Button asChild variant="accent" className="mt-2">
        <Link href="/">Go to the home page</Link>
      </Button>
    </div>
  )
}
