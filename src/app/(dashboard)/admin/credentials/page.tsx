import { prisma } from "@/lib/prisma"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ResetPasswordDialog } from "./reset-password-dialog"
import { dayKey, formatDay } from "@/lib/dates"
import { requireRole } from "@/lib/access"
import { Page } from "@/components/page"
import { Person } from "@/components/person"

export const dynamic = 'force-dynamic'

export default async function CredentialsPage() {
  await requireRole("ADMIN")
  const users = await prisma.user.findMany({
    include: {
      student: true,
      teacher: true,
      parent: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  return (
    <Page
      title="User credentials"
      description="Manage user accounts and reset passwords"
    >
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Account type</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                let accountType = "User"
                if (user.student) accountType = "Student"
                else if (user.teacher) accountType = "Teacher"
                else if (user.parent) accountType = "Parent"
                else if (user.role === "ADMIN") accountType = "Admin"

                return (
                  <TableRow key={user.id}>
                    <TableCell>
                    <Person name={user.name} phoneDetail={user.email} />
                  </TableCell>
                    <TableCell className="max-sm:hidden">{user.email}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary capitalize">
                        {user.role.toLowerCase()}
                      </span>
                    </TableCell>
                    <TableCell className="max-sm:hidden">{accountType}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDay(dayKey(user.createdAt))}
                    </TableCell>
                    <TableCell>
                      <ResetPasswordDialog userId={user.id} userEmail={user.email} userName={user.name} />
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </Page>
  )
}

