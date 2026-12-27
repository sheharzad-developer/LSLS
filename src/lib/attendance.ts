export type AttendanceCounts = { present: number; late: number; absent: number }

export function countMarks(marks: { status: string }[]): AttendanceCounts {
  const count = (status: string) => marks.filter((mark) => mark.status === status).length
  return { present: count("PRESENT"), late: count("LATE"), absent: count("ABSENT") }
}

/** Days absent in a row, counting back from the latest record. Expects newest first. */
export function absentRun(newestFirst: { status: string }[]) {
  const end = newestFirst.findIndex((mark) => mark.status !== "ABSENT")
  return end === -1 ? newestFirst.length : end
}
