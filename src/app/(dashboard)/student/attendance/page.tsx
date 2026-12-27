import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus } from "lucide-react"
import { AttendanceCards } from "@/components/student/attendance-cards"
import { dayKey, formatDay, formatStored, todayKey } from "@/lib/dates"
import { Page, SectionTitle } from "@/components/page"
import { StatusPill } from "@/components/status"

export default async function StudentAttendancePage() {
  const session = await getServerSession(authOptions)
  
  if (!session) return null

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
    include: {
      attendance: {
        include: {
          teacher: {
            include: {
              user: true,
            },
          },
        },
        orderBy: { date: "desc" },
        take: 50,
      },
    },
  })

  if (!student) {
    return <Page title="My Attendance" description="Student record not found" />
  }

  // Check if today's attendance is already marked
  const todayAttendance = student.attendance.find((mark) => dayKey(mark.date) === todayKey())

  const presentCount = student.attendance.filter(a => a.status === "PRESENT").length
  const absentCount = student.attendance.filter(a => a.status === "ABSENT").length
  const lateCount = student.attendance.filter(a => a.status === "LATE").length
  const totalCount = student.attendance.length
  const attendanceRate = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0

  const figures = [
    { label: "Days recorded", value: totalCount },
    { label: "Present", value: presentCount },
    { label: "Late", value: lateCount },
    { label: "Absent", value: absentCount },
    { label: "Attendance rate", value: `${attendanceRate}%` },
  ]

  return (
    <Page
      title="My attendance"
      description={formatDay(todayKey(), "full")}
      actions={
        <Button asChild variant="accent">
          <Link href="/student/attendance/mark">
            <Plus />
            {todayAttendance ? "Update today's attendance" : "Mark today's attendance"}
          </Link>
        </Button>
      }
    >
      <AttendanceCards
        studentId={student.id}
        todayAttendance={todayAttendance ? { id: todayAttendance.id, status: todayAttendance.status } : null}
      />

      <dl className="grid grid-cols-2 gap-x-4 gap-y-6 border-y py-7 sm:grid-cols-5">
        {figures.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-display text-4xl font-semibold tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <SectionTitle>Attendance history</SectionTitle>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Marked by</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {student.attendance.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground">
                No attendance records found
              </TableCell>
            </TableRow>
          ) : (
            student.attendance.map((attendance) => (
              <TableRow key={attendance.id}>
                <TableCell className="font-semibold">{formatStored(attendance.date)}</TableCell>
                <TableCell>
                  <StatusPill status={attendance.status} />
                </TableCell>
                <TableCell label="Marked by">{attendance.teacher.user.name}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      </section>
    </Page>
  )
}
