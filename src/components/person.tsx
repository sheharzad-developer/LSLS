import { cn } from "@/lib/utils"

const TINTS = [
  "bg-[#cdeae4] text-[#0b4a43]",
  "bg-[#ffd9bf] text-[#6b2f0c]",
  "bg-[#cfe3f1] text-[#12435f]",
  "bg-[#dfe5c4] text-[#3f4a12]",
  "bg-[#f3d3da] text-[#6d1c2c]",
]

/** Initials in a circle. The colour comes from the name, so it is the same on every page. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const words = name.trim().split(/\s+/)
  const initials = (words[0]?.[0] ?? "") + (words.length > 1 ? words[words.length - 1][0] : "")
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0)
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 shrink-0 select-none items-center justify-center rounded-full font-display text-sm font-semibold uppercase",
        TINTS[sum % TINTS.length],
        className
      )}
    >
      {initials}
    </span>
  )
}

export function Person({
  name,
  detail,
  phoneDetail,
  className,
}: {
  name: string
  detail?: React.ReactNode
  /** A second line on phones only, for what has its own column on wider screens. */
  phoneDetail?: React.ReactNode
  className?: string
}) {
  return (
    <span data-person className={cn("flex min-w-0 items-center gap-3", className)}>
      <Avatar name={name} />
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        {detail && <span className="block truncate text-sm text-muted-foreground">{detail}</span>}
        {phoneDetail && (
          <span className="block truncate text-sm text-muted-foreground sm:hidden">{phoneDetail}</span>
        )}
      </span>
    </span>
  )
}
