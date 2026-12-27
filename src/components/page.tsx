import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Footer } from "@/components/footer"

/** Every signed-in page: a title on the green frame, then the content on a white sheet. */
export function Page({
  title,
  description,
  back,
  actions,
  hero,
  children,
}: {
  title: string
  description?: React.ReactNode
  back?: { href: string; label: string }
  actions?: React.ReactNode
  /** Extra content on the green, for dashboards. */
  hero?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <>
      <header className="on-frame px-5 pb-7 pt-5 text-frame-foreground sm:px-8 lg:px-10 lg:pt-9">
        <div className="mx-auto max-w-[76rem]">
          {back && (
            <Link
              href={back.href}
              className="mb-3 inline-flex items-center gap-2 rounded-full font-semibold text-frame-muted hover:text-frame-foreground"
            >
              <ArrowLeft aria-hidden className="size-4" />
              {back.label}
            </Link>
          )}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="break-words text-3xl font-semibold tracking-tight lg:text-[2.5rem] lg:leading-tight">
                {title}
              </h1>
              {description && <p className="mt-1 text-lg text-frame-muted">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2 max-sm:[&>*]:px-4">{actions}</div>}
          </div>
          {hero}
        </div>
      </header>
      <main className="flex flex-1 flex-col rounded-t-sheet bg-background px-5 pb-28 pt-8 sm:px-8 lg:rounded-tr-none lg:px-10 lg:pb-8 lg:pt-10">
        <div className="mx-auto w-full max-w-[76rem] flex-1 space-y-8">{children}</div>
        <Footer />
      </main>
    </>
  )
}

export function SectionTitle({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-semibold">{children}</h2>
      {note && <p className="text-muted-foreground">{note}</p>}
    </div>
  )
}
