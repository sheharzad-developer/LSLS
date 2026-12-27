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
import { Page, SectionTitle } from "@/components/page"
import { Person } from "@/components/person"
import { StatusPill } from "@/components/status"
import { formatDay, onDay, todayKey } from "@/lib/dates"

export default async function AttendancePage() {
  const session = await getServerSession(authOptions)
  
  if (!session) return null

  const teacher = await prisma.teacher.findUnique({
    where: { userId: session.user.id },
    include: {
      classes: {
        include: {
          class: {
            include: {
              students: {
                include: {
                  user: true,
                  attendance: {
                    where: {
                      date: onDay(todayKey())
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  })

  const allClasses = teacher?.classes.map(tc => tc.class) || []

  return (
    <Page title="Take attendance" description={formatDay(todayKey(), "full")}>
      {allClasses.length === 0 && (
        <p className="text-lg text-muted-foreground">You are not assigned to any classes yet.</p>
      )}
      {allClasses.map((classItem) => {
        const marked = classItem.students.filter((student) => student.attendance.length > 0).length
        return (
          <section key={classItem.id}>
            <SectionTitle note={`${marked} of ${classItem.students.length} marked today`}>
              {classItem.name}
            </SectionTitle>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sm:w-1/2">Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classItem.students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      No students in this class
                    </TableCell>
                  </TableRow>
                ) : (
                  classItem.students.map((student) => {
                    const todayAttendance = student.attendance[0]
                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <Person name={student.user.name} />
                        </TableCell>
                        <TableCell>
                          {todayAttendance ? (
                            <StatusPill status={todayAttendance.status} />
                          ) : (
                            <span className="text-muted-foreground">Not marked</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild variant={todayAttendance ? "outline" : "default"} size="sm">
                            <Link
                              href={`/teacher/attendance/${student.id}/mark`}
                              aria-label={`${todayAttendance ? "Update" : "Mark"} ${student.user.name}`}
                            >
                              {todayAttendance ? "Update" : "Mark"}
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </section>
        )
      })}
    </Page>
  )
}
