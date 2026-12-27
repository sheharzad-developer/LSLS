import { Check, Clock, X } from "lucide-react"
import { STATUS_LABEL, type AttendanceStatus } from "@/lib/school"
import type { AttendanceCounts } from "@/lib/attendance"
import { cn } from "@/lib/utils"

export const STATUS_ICON = { PRESENT: Check, LATE: Clock, ABSENT: X }

const PILL = {
  PRESENT: "bg-present/15 [&_svg]:text-present",
  LATE: "bg-late/20 [&_svg]:text-late",
  ABSENT: "bg-absent/15 [&_svg]:text-absent",
}

export function StatusPill({ status }: { status: string }) {
  const key = status as AttendanceStatus
  const Icon = STATUS_ICON[key] ?? Check
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2 pr-3 text-sm font-semibold",
        PILL[key]
      )}
    >
      <Icon aria-hidden className="size-4" strokeWidth={3} />
      {STATUS_LABEL[key] ?? status}
    </span>
  )
}

/** "49 present · 4 late · 7 absent", which is also the key to a voice line's colours. */
export function StatusCounts({
  counts,
  tone = "sheet",
  period,
  className,
}: {
  counts: AttendanceCounts
  /** What the counts cover, such as "in the last 45 school days". */
  period?: string
  tone?: "sheet" | "frame"
  className?: string
}) {
  const frame = tone === "frame"
  const items = [
    { count: counts.present, word: "present", swatch: frame ? "bg-present-frame" : "bg-present" },
    { count: counts.late, word: "late", swatch: frame ? "bg-late-frame" : "bg-late" },
    { count: counts.absent, word: "absent", swatch: frame ? "bg-absent-frame" : "bg-absent" },
  ]
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-1", className)}>
      {items.map(({ count, word, swatch }) => (
        <li key={word} className="flex items-center gap-2">
          <span aria-hidden className={cn("h-4 w-1.5 rounded-full", swatch)} />
          <span>
            <strong className="font-semibold">{count}</strong> {word}
          </span>
        </li>
      ))}
      {period && <li className={frame ? "text-frame-muted" : "text-muted-foreground"}>{period}</li>}
    </ul>
  )
}
