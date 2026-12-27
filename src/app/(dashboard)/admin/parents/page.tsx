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
import { requireRole } from "@/lib/access"
import { Page } from "@/components/page"
import { Person } from "@/components/person"

export const dynamic = 'force-dynamic'

export default async function ParentsPage() {
  await requireRole("ADMIN")
  const parents = await prisma.parent.findMany({
    include: {
      user: true,
      students: {
        include: {
          user: true,
          class: true,
        },
      },
    },
  })

  return (
    <Page title="Parents" description={`${parents.length} on record`}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Children</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {parents.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No parents found
              </TableCell>
            </TableRow>
          ) : (
            parents.map((parent) => (
              <TableRow key={parent.id}>
                <TableCell>
                  <Person name={parent.user.name} phoneDetail={parent.user.email} />
                </TableCell>
                <TableCell className="max-sm:hidden">{parent.user.email}</TableCell>
                <TableCell label="Children">{parent.students.length}</TableCell>
                <TableCell>
                  <Button variant="outline" size="sm">
                    View details
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Page>
  )
}
