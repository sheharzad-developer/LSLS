import { StatusCounts } from "@/components/status"
import { VoiceLine } from "@/components/voice-line"
import { formatDay, todayKey } from "@/lib/dates"
import type { VoiceDay } from "@/lib/voice"

/** The big number on a dashboard: who was in on the latest day with a register. */
export function AttendanceHero({ days }: { days: VoiceDay[] }) {
  const latest = days.at(-1)
  if (!latest) {
    return (
      <p className="mt-6 max-w-prose text-lg text-frame-muted">
        Attendance will appear here as soon as the first register is taken.
      </p>
    )
  }
  const inSchool = latest.present + latest.late
  const marked = inSchool + latest.absent
  return (
    <div className="mt-7 grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-end">
      <div>
        <p className="font-display text-7xl font-semibold leading-none tracking-tight lg:text-8xl">
          {inSchool}
          <span className="ml-3 text-2xl font-medium tracking-normal text-frame-muted">of {marked}</span>
        </p>
        <p className="mt-3 text-lg">
          students in school {latest.day === todayKey() ? "today" : `on ${formatDay(latest.day, "short")}`}
        </p>
        <StatusCounts counts={latest} tone="frame" className="mt-3 text-frame-muted" />
      </div>
      <VoiceLine
        days={days}
        kind="group"
        tone="frame"
        label={`Students in school and absent over the last ${days.length} school days`}
        className="[&>div]:h-44"
      />
    </div>
  )
}
