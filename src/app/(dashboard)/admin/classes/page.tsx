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

export const dynamic = 'force-dynamic'

export default async function ClassesPage() {
  await requireRole("ADMIN")
  const classes = await prisma.class.findMany({
    include: {
      students: true,
      teachers: true,
      subjects: true,
    },
  })

  return (
    <Page
      title="Classes"
      description={`${classes.length} classes`}
      actions={
        <Button asChild variant="accent">
          <Link href="/admin/classes/new">
            <Plus />
            Create class
          </Link>
        </Button>
      }
    >
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Students</TableHead>
              <TableHead>Teachers</TableHead>
              <TableHead>Subjects</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No classes found
                </TableCell>
              </TableRow>
            ) : (
              classes.map((classItem) => (
                <TableRow key={classItem.id}>
                  <TableCell className="font-display text-lg font-semibold">{classItem.name}</TableCell>
                  <TableCell label="Students">{classItem.students.length}</TableCell>
                  <TableCell label="Teachers">{classItem.teachers.length}</TableCell>
                  <TableCell label="Subjects">{classItem.subjects.length}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/classes/${classItem.id}`}>
                          View
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/classes/${classItem.id}/edit`}>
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

