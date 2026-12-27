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
import { formatStored } from "@/lib/dates"
import { Page } from "@/components/page"
import { StatusPill } from "@/components/status"

export default async function ParentAttendancePage() {
  const session = await getServerSession(authOptions)
  
  if (!session) return null

  const parent = await prisma.parent.findUnique({
    where: { userId: session.user.id },
    include: {
      students: {
        include: {
          user: true,
          class: true,
          attendance: {
            include: {
              teacher: {
                include: {
                  user: true,
                },
              },
            },
            orderBy: { date: "desc" },
            take: 30,
          },
        },
      },
    },
  })

  if (!parent) {
    return <Page title="Attendance" description="Parent record not found" />
  }

  const allAttendance = parent.students.flatMap(student => 
    student.attendance.map(att => ({ ...att, studentName: student.user.name }))
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <Page title="Children's attendance" description="The last 30 records for each child">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Student</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Marked by</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allAttendance.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No attendance records found
              </TableCell>
            </TableRow>
          ) : (
            allAttendance.map((attendance) => (
              <TableRow key={attendance.id}>
                <TableCell className="font-semibold">{attendance.studentName}</TableCell>
                <TableCell>{formatStored(attendance.date)}</TableCell>
                <TableCell>
                  <StatusPill status={attendance.status} />
                </TableCell>
                <TableCell label="Marked by">{attendance.teacher.user.name}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Page>
  )
}
