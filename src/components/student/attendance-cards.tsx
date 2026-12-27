"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { STATUS_ICON } from "@/components/status"
import { ATTENDANCE_STATUSES, STATUS_LABEL } from "@/lib/school"
import { cn } from "@/lib/utils"

interface AttendanceCardsProps {
  studentId: string
  todayAttendance?: { id: string; status: string } | null
}

export function AttendanceCards({ studentId, todayAttendance }: AttendanceCardsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleMarkAttendance = async (status: "PRESENT" | "LATE" | "ABSENT") => {
    setError("")
    setLoading(status)
    setSuccess(false)

    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentId,
          status,
          date: new Date().toISOString().split('T')[0],
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        let errorMessage = "Failed to mark attendance"
        if (data.error) {
          if (typeof data.error === "string") {
            errorMessage = data.error
          } else if (Array.isArray(data.error)) {
            errorMessage = data.error.map((e: any) => 
              typeof e === "string" ? e : e.message || JSON.stringify(e)
            ).join(", ")
          }
        }
        setError(errorMessage)
        setLoading(null)
        return
      }

      setSuccess(true)
      setLoading(null)
      
      setTimeout(() => {
        router.refresh()
        setSuccess(false)
      }, 1500)
    } catch (error) {
      setError("An error occurred. Please try again.")
      setLoading(null)
    }
  }

  return (
    <section aria-label="Today's attendance">
      <h2 className="mb-4 text-xl font-semibold">
        {todayAttendance ? "Update today's attendance" : "Mark today's attendance"}
      </h2>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-destructive/10 px-4 py-3 font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        {ATTENDANCE_STATUSES.map((status) => {
          const Icon = STATUS_ICON[status]
          const selected = todayAttendance?.status === status
          return (
            <button
              key={status}
              type="button"
              aria-pressed={selected}
              disabled={loading !== null}
              onClick={() => handleMarkAttendance(status)}
              className={cn(
                "flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition-colors disabled:cursor-wait sm:flex-col sm:py-7 sm:text-center",
                selected ? LOOK[status].on : LOOK[status].off,
                loading === status && "animate-pulse"
              )}
            >
              <span
                className={cn(
                  "flex size-14 shrink-0 items-center justify-center rounded-full",
                  LOOK[status].dot
                )}
              >
                <Icon aria-hidden className="size-7" strokeWidth={3} />
              </span>
              <span>
                <span className="block font-display text-xl font-semibold">{STATUS_LABEL[status]}</span>
                <span className="block text-sm text-muted-foreground">
                  {loading === status ? "Saving..." : selected ? "Marked for today" : "Tap to mark"}
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 font-medium">
        {success && "Attendance marked."}
      </p>
    </section>
  )
}

const LOOK = {
  PRESENT: { dot: "bg-present text-white dark:text-frame", on: "border-present bg-present/10", off: "border-border hover:border-present" },
  LATE: { dot: "bg-late text-[#10201f]", on: "border-late bg-late/10", off: "border-border hover:border-late" },
  ABSENT: { dot: "bg-absent text-white", on: "border-absent bg-absent/10", off: "border-border hover:border-absent" },
}
