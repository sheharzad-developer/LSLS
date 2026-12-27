import { dayKey, type DayKey } from "./dates"

/** One school day on a voice line. For a single child exactly one of the counts is 1. */
export type VoiceDay = { day: DayKey; present: number; late: number; absent: number }

type Mark = { date: Date; status: string }

/** Turns one child's records into days, oldest first, keeping one record per day. */
export function childDays(marks: Mark[]): VoiceDay[] {
  const byDay = new Map<DayKey, string>()
  for (const mark of [...marks].sort((a, b) => a.date.getTime() - b.date.getTime())) {
    byDay.set(dayKey(mark.date), mark.status)
  }
  return [...byDay].map(([day, status]) => ({
    day,
    present: status === "PRESENT" ? 1 : 0,
    late: status === "LATE" ? 1 : 0,
    absent: status === "ABSENT" ? 1 : 0,
  }))
}

/** Adds up a whole group's records by day, oldest first. */
export function groupDays(counts: { date: Date; status: string; count: number }[]): VoiceDay[] {
  const byDay = new Map<DayKey, VoiceDay>()
  for (const { date, status, count } of counts) {
    const day = dayKey(date)
    const entry = byDay.get(day) ?? { day, present: 0, late: 0, absent: 0 }
    if (status === "PRESENT") entry.present += count
    if (status === "LATE") entry.late += count
    if (status === "ABSENT") entry.absent += count
    byDay.set(day, entry)
  }
  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day))
}
