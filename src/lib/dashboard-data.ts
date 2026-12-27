import type { Prisma } from "@prisma/client"
import { absentRun } from "./attendance"
import { addDays, dayStart, onDay, todayKey, type DayKey } from "./dates"
import { prisma } from "./prisma"
import { FOLLOW_UP } from "./school"
import { groupDays } from "./voice"

/** Head counts for the latest school days, oldest first. Leave students out for the whole school. */
export async function recentDays(student?: Prisma.StudentWhereInput, count = 36) {
  const today = todayKey()
  const rows = await prisma.attendance.groupBy({
    by: ["date", "status"],
    where: {
      student,
      date: { gte: dayStart(addDays(today, -count * 2)), lt: onDay(today).lt },
    },
    _count: { _all: true },
  })
  return groupDays(
    rows.map((row) => ({ date: row.date, status: row.status, count: row._count._all }))
  ).slice(-count)
}

/** Each class with its teachers and how its register looked on one day. */
export async function classRegisters(day: DayKey, where: Prisma.ClassWhereInput = {}) {
  const classes = await prisma.class.findMany({
    where,
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      teachers: { select: { teacher: { select: { user: { select: { name: true } } } } } },
      students: {
        select: { attendance: { where: { date: onDay(day) }, select: { status: true }, take: 1 } },
      },
    },
  })
  return classes.map((item) => {
    const marks = item.students.flatMap((student) => student.attendance)
    const count = (status: string) => marks.filter((mark) => mark.status === status).length
    return {
      id: item.id,
      name: item.name,
      teachers: item.teachers.map(({ teacher }) => teacher.user.name),
      students: item.students.length,
      marked: marks.length,
      present: count("PRESENT"),
      late: count("LATE"),
      absent: count("ABSENT"),
    }
  })
}

/** Children absent several days running, or for a fifth of the last six weeks. */
export async function childrenToFollowUp(where: Prisma.StudentWhereInput = {}, limit = 6) {
  const students = await prisma.student.findMany({
    where: { ...where, attendance: { some: { status: "ABSENT" } } },
    select: {
      id: true,
      user: { select: { name: true } },
      class: { select: { name: true } },
      attendance: {
        where: { date: { gte: dayStart(addDays(todayKey(), -42)) } },
        orderBy: { date: "desc" },
        select: { date: true, status: true },
      },
    },
  })
  return students
    .map((student) => ({
      id: student.id,
      name: student.user.name,
      className: student.class?.name ?? "No class",
      marks: student.attendance,
      run: absentRun(student.attendance),
      absent: student.attendance.filter((mark) => mark.status === "ABSENT").length,
    }))
    .filter(
      ({ run, absent, marks }) =>
        run >= FOLLOW_UP.absentDays ||
        (marks.length >= FOLLOW_UP.minimumDays && absent / marks.length >= FOLLOW_UP.absentShare)
    )
    .sort((a, b) => b.run - a.run || b.absent - a.absent)
    .slice(0, limit)
}
