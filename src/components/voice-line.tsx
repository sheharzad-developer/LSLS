"use client"

import { useId, useState } from "react"
import { formatDay } from "@/lib/dates"
import type { VoiceDay } from "@/lib/voice"
import { cn } from "@/lib/utils"

type Tone = "sheet" | "frame"

const TONES = {
  sheet: {
    present: "bg-present",
    late: "bg-late",
    absent: "bg-absent",
    line: "bg-border",
    quiet: "text-muted-foreground",
    tip: "bg-frame-deep text-frame-foreground",
  },
  frame: {
    present: "bg-present-frame",
    late: "bg-late-frame",
    absent: "bg-absent-frame",
    line: "bg-frame-line",
    quiet: "text-frame-muted",
    tip: "bg-background text-foreground",
  },
}

/**
 * Attendance drawn like a recording of a voice. Every bar is one school day:
 * days in school rise above the line, days away drop below it.
 */
export function VoiceLine({
  days,
  kind,
  tone = "sheet",
  label,
  className,
}: {
  days: VoiceDay[]
  /** One child (each day is in, late or away) or a group (each day is a head count). */
  kind: "child" | "group"
  tone?: Tone
  label: string
  className?: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const [asTable, setAsTable] = useState(false)
  const helpId = useId()
  const colors = TONES[tone]

  if (days.length === 0) return null

  // One scale for both directions, so a bar below the line can be compared with one above it.
  const highest = Math.max(1, ...days.map((day) => day.present + day.late))
  const lowest = Math.max(highest * 0.14, ...days.map((day) => day.absent))
  const scale = kind === "child" ? { up: 72, down: 28 } : splitHeight(highest, lowest)

  function bars(day: VoiceDay) {
    if (kind === "child") {
      return {
        present: day.present ? scale.up : 0,
        late: day.late ? scale.up * 0.55 : 0,
        absent: day.absent ? scale.down : 0,
      }
    }
    const unit = scale.up / highest
    return { present: day.present * unit, late: day.late * unit, absent: day.absent * unit }
  }

  function pointAt(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - box.left) / box.width) * days.length)
    setActive(Math.min(days.length - 1, Math.max(0, index)))
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const last = days.length - 1
    const from = active ?? days.length
    const next = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(Math.min(last, Math.max(0, next)))
  }

  const shown = active === null ? null : days[active]

  return (
    <figure className={cn("min-w-0", className)}>
      {asTable ? (
        <div className="max-h-64 overflow-auto" tabIndex={0} role="group" aria-label={label}>
          <table className="w-full text-left text-sm tabular-nums">
            <thead className={colors.quiet}>
              <tr>
                <th scope="col" className="py-1.5 pr-4 font-semibold">Day</th>
                {kind === "child" ? (
                  <th scope="col" className="py-1.5 font-semibold">Attendance</th>
                ) : (
                  ["Present", "Late", "Absent"].map((name) => (
                    <th key={name} scope="col" className="py-1.5 pr-4 text-right font-semibold">{name}</th>
                  ))
                )}
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((day) => (
                <tr key={day.day}>
                  <td className="py-1 pr-4">{formatDay(day.day, "short")}</td>
                  {kind === "child" ? (
                    <td className="py-1">{wordFor(day)}</td>
                  ) : (
                    [day.present, day.late, day.absent].map((count, i) => (
                      <td key={i} className="py-1 pr-4 text-right">{count}</td>
                    ))
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          tabIndex={0}
          role="group"
          aria-label={label}
          aria-describedby={helpId}
          onKeyDown={onKeyDown}
          onPointerMove={pointAt}
          onPointerDown={pointAt}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          className="relative h-full min-h-24 touch-pan-y rounded-lg"
        >
          <div className="absolute inset-0 flex">
            {days.map((day, index) => {
              const size = bars(day)
              const dim = active !== null && active !== index
              return (
                <div
                  key={day.day}
                  className={cn("relative h-full flex-1 transition-opacity", dim && "opacity-40")}
                >
                  <Bar className={colors.present} bottom={scale.down} height={size.present} order={index} />
                  <Bar
                    className={colors.late}
                    bottom={scale.down + size.present}
                    height={size.late}
                    order={index}
                  />
                  <Bar
                    className={colors.absent}
                    bottom={scale.down - size.absent}
                    height={size.absent}
                    order={index}
                    downwards
                  />
                </div>
              )
            })}
          </div>
          <div
            className={cn("absolute inset-x-0 h-px", colors.line)}
            style={{ bottom: `${scale.down}%` }}
          />
          {shown && active !== null && (
            <div
              className={cn(
                "pointer-events-none absolute bottom-[calc(100%+0.5rem)] z-20 w-max -translate-x-1/2 rounded-xl px-3.5 py-2 text-sm shadow-lg",
                colors.tip
              )}
              style={{ left: `clamp(5rem, ${((active + 0.5) / days.length) * 100}%, calc(100% - 5rem))` }}
            >
              <strong className="block text-base font-semibold">
                {kind === "child" ? wordFor(shown) : `${shown.present + shown.late} in, ${shown.absent} absent`}
              </strong>
              {formatDay(shown.day, "short")}
              {kind === "group" && shown.late > 0 && `, ${shown.late} late`}
            </div>
          )}
          <p id={helpId} className="sr-only">
            Use the left and right arrow keys to read each day.
          </p>
          <p aria-live="polite" className="sr-only">
            {shown &&
              `${formatDay(shown.day, "short")}: ${
                kind === "child"
                  ? wordFor(shown)
                  : `${shown.present} present, ${shown.late} late, ${shown.absent} absent`
              }`}
          </p>
        </div>
      )}
      <figcaption className={cn("mt-2 flex items-start justify-between gap-4 text-sm", colors.quiet)}>
        {asTable ? <span /> : <Months days={days} />}
        <button
          type="button"
          onClick={() => setAsTable(!asTable)}
          className="shrink-0 underline-offset-4 hover:underline"
        >
          {asTable ? "Show the chart" : "Show as a table"}
        </button>
      </figcaption>
    </figure>
  )
}

function Bar({
  className,
  bottom,
  height,
  order,
  downwards,
}: {
  className: string
  bottom: number
  height: number
  order: number
  downwards?: boolean
}) {
  if (height <= 0) return null
  return (
    <span
      className={cn(
        "absolute inset-x-[16%] mx-auto min-h-[5px] max-w-3 animate-rise rounded-full",
        downwards ? "origin-top" : "origin-bottom",
        className
      )}
      // The 2px taken off each bar is the gap that keeps neighbouring colours apart.
      style={{
        bottom: `calc(${bottom}% + 1px)`,
        height: `calc(${height}% - 2px)`,
        animationDelay: `${order * 9}ms`,
      }}
    />
  )
}

/** Names each month once, under the first day it appears, skipping any that would collide. */
function Months({ days }: { days: VoiceDay[] }) {
  const marks = days
    .map((day, index) => ({ month: formatDay(day.day, "month"), at: index / days.length }))
    .filter((mark, index, all) => index === 0 || mark.month !== all[index - 1].month)
    .filter((mark, index, all) => index === all.length - 1 || all[index + 1].at - mark.at > 0.1)
  return (
    <span className="relative block h-5 flex-1">
      {marks.map((mark) => (
        <span key={mark.at} className="absolute" style={{ left: `${mark.at * 100}%` }}>
          {mark.month}
        </span>
      ))}
    </span>
  )
}

function splitHeight(highest: number, lowest: number) {
  const up = (highest / (highest + lowest)) * 100
  return { up, down: 100 - up }
}

function wordFor(day: VoiceDay) {
  if (day.absent) return "Absent"
  return day.late ? "Late" : "Present"
}
