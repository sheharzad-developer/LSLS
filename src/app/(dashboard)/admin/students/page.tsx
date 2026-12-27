import { prisma } from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Link from "next/link"
import { Plus } from "lucide-react"
import { requireRole } from "@/lib/access"
import { Page } from "@/components/page"
import { Person } from "@/components/person"

export const dynamic = 'force-dynamic'

export default async function StudentsPage() {
  await requireRole("ADMIN")
  const students = await prisma.student.findMany({
    include: {
      user: true,
      class: true,
      parent: {
        include: {
          user: true,
        },
      },
    },
  })

  return (
    <Page
      title="Students"
      description={`${students.length} on the roll`}
      actions={
        <Button asChild variant="accent">
          <Link href="/admin/students/new">
            <Plus />
            Add student
          </Link>
        </Button>
      }
    >
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Parent</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No students found
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>
                    <Person name={student.user.name} phoneDetail={student.user.email} />
                  </TableCell>
                  <TableCell className="max-sm:hidden">{student.user.email}</TableCell>
                  <TableCell>{student.class?.name || "No class yet"}</TableCell>
                  <TableCell>
                    {student.parent?.user.name || "No parent linked"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/students/${student.id}`}>
                          View
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/students/${student.id}/edit`}>
                          Edit
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Page>
  )
}

