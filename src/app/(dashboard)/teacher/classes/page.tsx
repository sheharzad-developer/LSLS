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
import { Page, SectionTitle } from "@/components/page"
import { Person } from "@/components/person"

export default async function TeacherClassesPage() {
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
              subjects: true,
            },
          },
        },
      },
    },
  })

  const allClasses = teacher?.classes.map(tc => tc.class) || []

  return (
    <Page title="My classes" description={allClasses.map((item) => item.name).join(", ")}>
      {allClasses.length === 0 && (
        <p className="text-lg text-muted-foreground">You are not assigned to any classes yet.</p>
      )}
      {allClasses.map((classItem) => (
        <section key={classItem.id}>
          <SectionTitle
            note={`${classItem.students.length} students, ${classItem.subjects.length} subjects`}
          >
            {classItem.name}
          </SectionTitle>
          {classItem.students.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sm:w-1/2">Name</TableHead>
                  <TableHead>Email</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classItem.students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <Person name={student.user.name} phoneDetail={student.user.email} />
                    </TableCell>
                    <TableCell className="max-sm:hidden">{student.user.email}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
      ))}
    </Page>
  )
}
