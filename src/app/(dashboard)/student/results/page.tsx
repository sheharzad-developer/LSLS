import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ResultTable } from "@/components/result-table"
import { Page } from "@/components/page"

export default async function StudentResultsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) return null

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
    include: {
      results: {
        include: {
          subject: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  })

  if (!student) {
    return <Page title="My Results" description="Student record not found" />
  }

  return (
    <Page title="My results" description="Newest first">
      {student.results.length === 0 ? (
        <p className="text-muted-foreground">No results yet.</p>
      ) : (
        <ResultTable results={student.results} />
      )}
    </Page>
  )
}
