import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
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
import { Button } from "@/components/ui/button"
import { Page } from "@/components/page"

export default async function ParentChildrenPage() {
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
            take: 5,
            orderBy: { date: "desc" },
          },
          results: {
            take: 5,
            orderBy: { createdAt: "desc" },
            include: {
              subject: true,
            },
          },
        },
      },
    },
  })

  if (!parent) {
    return <Page title="My children" description="Parent record not found" />
  }

  return (
    <Page
      title="My children"
      description={`${parent.students.length} at the school`}
    >
      {parent.students.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No children assigned to your account.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {parent.students.map((student) => {
            const presentCount = student.attendance.filter(a => a.status === "PRESENT").length
            const totalAttendance = student.attendance.length
            const attendanceRate = totalAttendance > 0 
              ? Math.round((presentCount / totalAttendance) * 100) 
              : 0

            return (
              <Card key={student.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <CardTitle>{student.user.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {student.class?.name || "No Class"} • {student.user.email}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href="/parent/attendance">
                          View attendance
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href="/parent/results">
                          View results
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Present, last {totalAttendance} records</p>
                      <p className="text-2xl font-bold">{attendanceRate}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Recent results</p>
                      <p className="text-2xl font-bold">{student.results.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </Page>
  )
}

