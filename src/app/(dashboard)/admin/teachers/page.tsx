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

export default async function TeachersPage() {
  await requireRole("ADMIN")
  const teachers = await prisma.teacher.findMany({
    include: {
      user: true,
      classes: {
        include: {
          class: true,
        },
      },
      subjects: true,
    },
  })

  return (
    <Page
      title="Teachers"
      description={`${teachers.length} on the staff`}
      actions={
        <Button asChild variant="accent">
          <Link href="/admin/teachers/new">
            <Plus />
            Add teacher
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
              <TableHead>Classes</TableHead>
              <TableHead>Subjects</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teachers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No teachers found
                </TableCell>
              </TableRow>
            ) : (
              teachers.map((teacher) => (
                <TableRow key={teacher.id}>
                  <TableCell>
                    <Person name={teacher.user.name} phoneDetail={teacher.user.email} />
                  </TableCell>
                  <TableCell className="max-sm:hidden">{teacher.user.email}</TableCell>
                  <TableCell label="Classes">{teacher.classes.length}</TableCell>
                  <TableCell label="Subjects">{teacher.subjects.length}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/teachers/${teacher.id}`}>
                          View
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/teachers/${teacher.id}/edit`}>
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

