import { countMarks } from "@/lib/attendance"
import { childDays } from "@/lib/voice"
import { cn } from "@/lib/utils"

/** A tiny voice line for lists: the child's latest school days, oldest first.
    Expects marks newest first. */
export function VoiceStrip({
  marks,
  days = 10,
  className,
}: {
  marks: { date: Date; status: string }[]
  days?: number
  className?: string
}) {
  const recent = childDays(marks).slice(-days)
  if (recent.length === 0) return <span className="text-sm text-muted-foreground">No records yet</span>
  const { present, late, absent } = countMarks(marks.slice(0, days))
  return (
    <span className={cn("inline-flex h-7 items-stretch gap-[3px]", className)}>
      <span className="sr-only">
        Last {recent.length} days: {present} present, {late} late, {absent} absent
      </span>
      {recent.map((day) => (
        <span key={day.day} aria-hidden className="relative w-[5px]">
          <span
            className={cn(
              "absolute inset-x-0 rounded-full",
              day.present && "bottom-[30%] top-0 bg-present",
              day.late && "bottom-[30%] top-[36%] bg-late",
              day.absent && "bottom-0 top-[74%] bg-absent"
            )}
          />
        </span>
      ))}
    </span>
  )
}
