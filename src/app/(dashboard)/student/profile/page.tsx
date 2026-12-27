import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Page } from "@/components/page"

export default async function StudentProfilePage() {
  const session = await getServerSession(authOptions)
  
  if (!session) return null

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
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

  if (!student) {
    return <Page title="Profile" description="Student record not found" />
  }

  return (
    <Page
      title="My profile"
      description="View your profile information"
    >
      <Card>
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Name</p>
            <p className="text-lg font-medium">{student.user.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="text-lg font-medium">{student.user.email}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Class</p>
            <p className="text-lg font-medium">{student.class?.name || "Not Assigned"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Parent</p>
            <p className="text-lg font-medium">{student.parent?.user.name || "Not Assigned"}</p>
          </div>
        </CardContent>
      </Card>
    </Page>
  )
}

