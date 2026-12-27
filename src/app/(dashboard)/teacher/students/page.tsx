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
import { Page } from "@/components/page"
import { Person } from "@/components/person"

export default async function TeacherStudentsPage() {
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
                },
              },
            },
          },
        },
      },
    },
  })

  const allStudents = teacher?.classes.flatMap(tc => tc.class.students.map(s => ({ ...s, className: tc.class.name }))) || []
  const uniqueStudents = Array.from(
    new Map(allStudents.map(s => [s.id, s])).values()
  )

  return (
    <Page title="My students" description={`${uniqueStudents.length} in your classes`}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Class</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {uniqueStudents.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground">
                No students found
              </TableCell>
            </TableRow>
          ) : (
            uniqueStudents.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <Person name={student.user.name} phoneDetail={student.user.email} />
                </TableCell>
                <TableCell className="max-sm:hidden">{student.user.email}</TableCell>
                <TableCell>{student.className}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Page>
  )
}
