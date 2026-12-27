import { Card, CardContent } from "@/components/ui/card"
import { Page } from "@/components/page"

export default async function TeacherResultsPage() {
  return (
    <Page
      title="Results"
      description="Manage exam results"
    >
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Results management page - Coming soon
          </p>
        </CardContent>
      </Card>
    </Page>
  )
}

