import { SCHOOL } from "./school"

/**
 * A school day is a calendar date in Lahore, written "2026-12-24" and stored in
 * the database as midnight UTC of that date. Servers usually run in UTC, so never
 * use the server's own idea of "today": before 5 am in Lahore it is still yesterday.
 */
export type DayKey = string

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

/** Lahore is five hours ahead of UTC all year. */
const LAHORE_OFFSET = 5 * 60 * 60 * 1000

function lahoreParts(moment: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SCHOOL.timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
  }).formatToParts(moment)
  return Object.fromEntries(parts.map((part) => [part.type, part.value]))
}

export function todayKey(now = new Date()): DayKey {
  const { year, month, day } = lahoreParts(now)
  return `${year}-${month}-${day}`
}

/** The school day a stored date stands for, whether it was stored with a time or as plain midnight UTC. */
export function dayKey(stored: Date): DayKey {
  return new Date(stored.getTime() + LAHORE_OFFSET).toISOString().slice(0, 10)
}

export function dayStart(day: DayKey): Date {
  return new Date(`${day}T00:00:00.000Z`)
}

export function addDays(day: DayKey, count: number): DayKey {
  const date = dayStart(day)
  date.setUTCDate(date.getUTCDate() + count)
  return dayKey(date)
}

/** Prisma filter for everything stored on one school day, from midnight to midnight in Lahore. */
export function onDay(day: DayKey) {
  const start = dayStart(day).getTime() - LAHORE_OFFSET
  return { gte: new Date(start), lt: new Date(start + 24 * 60 * 60 * 1000) }
}

/** Spelled out by hand so the server and every browser print exactly the same text. */
export function formatDay(day: DayKey, style: "full" | "medium" | "short" | "month" = "medium") {
  const date = dayStart(day)
  const weekday = WEEKDAYS[date.getUTCDay()]
  const month = MONTHS[date.getUTCMonth()]
  const number = date.getUTCDate()
  if (style === "full") return `${weekday} ${number} ${month} ${date.getUTCFullYear()}`
  if (style === "short") return `${weekday.slice(0, 3)} ${number} ${month.slice(0, 3)}`
  if (style === "month") return month.slice(0, 3)
  return `${number} ${month.slice(0, 3)} ${date.getUTCFullYear()}`
}

/** "24 Dec 2026, 8:42 am", or only the date when no time was recorded. */
export function formatStored(stored: Date) {
  const day = formatDay(dayKey(stored))
  if (stored.getTime() % (24 * 60 * 60 * 1000) === 0) return day
  const local = new Date(stored.getTime() + LAHORE_OFFSET)
  const hour = local.getUTCHours()
  const minutes = String(local.getUTCMinutes()).padStart(2, "0")
  return `${day}, ${hour % 12 || 12}:${minutes} ${hour < 12 ? "am" : "pm"}`
}

export function greeting(now = new Date()) {
  const hour = Number(lahoreParts(now).hour)
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}
