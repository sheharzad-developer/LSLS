import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ResultTable } from "@/components/result-table"
import { Page, SectionTitle } from "@/components/page"

export default async function ParentResultsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) return null

  const parent = await prisma.parent.findUnique({
    where: { userId: session.user.id },
    include: {
      students: {
        include: {
          user: true,
          results: {
            include: {
              subject: true,
            },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  })

  if (!parent) {
    return <Page title="Results" description="Parent record not found" />
  }

  return (
    <Page title="Children's results" description="Newest first">
      {parent.students.map((student) => (
        <section key={student.id}>
          <SectionTitle>{student.user.name}</SectionTitle>
          {student.results.length === 0 ? (
            <p className="text-muted-foreground">No results yet.</p>
          ) : (
            <ResultTable results={student.results} />
          )}
        </section>
      ))}
    </Page>
  )
}
