import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Link from "next/link"
import { Edit, Mail, User, GraduationCap, Users } from "lucide-react"
import { notFound } from "next/navigation"
import { dayKey, formatDay, formatStored } from "@/lib/dates"
import { requireRole } from "@/lib/access"
import { Page } from "@/components/page"
import { StatusPill } from "@/components/status"
import { GradeBadge } from "@/components/result-list"
import { VoiceLine } from "@/components/voice-line"
import { childDays } from "@/lib/voice"

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("ADMIN")
  const { id } = await params
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      user: true,
      class: true,
      parent: {
        include: {
          user: true,
        },
      },
      attendance: {
        include: {
          teacher: {
            include: {
              user: true,
            },
          },
        },
        orderBy: { date: "desc" },
        take: 20,
      },
      results: {
        include: {
          subject: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  })

  if (!student) {
    notFound()
  }

  const presentCount = student.attendance.filter((a) => a.status === "PRESENT").length
  const totalAttendance = student.attendance.length
  const attendanceRate =
    totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0

  return (
    <Page
      title={student.user.name}
      description={student.class?.name ?? "No class yet"}
      back={{ href: "/admin/students", label: "Students" }}
      actions={
        <Button asChild variant="accent">
          <Link href={`/admin/students/${student.id}/edit`}>
            <Edit />
            Edit student
          </Link>
        </Button>
      }
      hero={
        student.attendance.length > 0 && (
          <VoiceLine
            days={childDays(student.attendance)}
            kind="child"
            tone="frame"
            label={`${student.user.name}'s last ${student.attendance.length} school days`}
            className="mt-7 [&>div]:h-32"
          />
        )
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        {/* Student information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Full name</p>
              <p className="font-medium">{student.user.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Email</p>
              <p className="font-medium flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {student.user.email}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Class</p>
              <p className="font-medium flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                {student.class?.name || "Not Assigned"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Parent</p>
              <p className="font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                {student.parent?.user.name || "Not Assigned"}
              </p>
              {student.parent && (
                <p className="break-words text-sm text-muted-foreground">{student.parent.user.email}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Attendance rate</p>
              <p className="text-2xl font-bold text-present">{attendanceRate}%</p>
              <p className="text-xs text-muted-foreground">
                {presentCount} present out of {totalAttendance} records
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total results</p>
              <p className="text-2xl font-bold">{student.results.length}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total attendance records</p>
              <p className="text-2xl font-bold">{totalAttendance}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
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
                  student.attendance.map((attendance) => {
                    return (
                      <TableRow key={attendance.id}>
                        <TableCell>
                          {formatStored(attendance.date)}
                        </TableCell>
                        <TableCell>
                          <StatusPill status={attendance.status} />
                        </TableCell>
                        <TableCell label="Marked by">{attendance.teacher.user.name}</TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardTitle>Exam Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Exam type</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {student.results.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No results found
                    </TableCell>
                  </TableRow>
                ) : (
                  student.results.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell className="font-medium">
                        {result.subject.name}
                      </TableCell>
                      <TableCell className="capitalize">{result.examType.toLowerCase()}</TableCell>
                      <TableCell label="Marks">{result.marks}</TableCell>
                      <TableCell>
                        <GradeBadge grade={result.grade} />
                      </TableCell>
                      <TableCell>
                        {formatDay(dayKey(result.createdAt))}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </Page>
  )
}

