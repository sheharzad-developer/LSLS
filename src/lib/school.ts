export const SCHOOL = {
  name: "Lahore Speech and Language School",
  shortName: "LSLS",
  timeZone: "Asia/Karachi",
  managementTeam: ["Zara Hussain"],
}

export const ATTENDANCE_STATUSES = ["PRESENT", "LATE", "ABSENT"] as const
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]
export const STATUS_LABEL: Record<AttendanceStatus, string> = {
  PRESENT: "Present",
  LATE: "Late",
  ABSENT: "Absent",
}

/** When a child's absences are worth a call home. */
export const FOLLOW_UP = { absentDays: 3, absentShare: 0.2, minimumDays: 10 }
