import { getServerSession } from "next-auth"
import Link from "next/link"
import { Calendar, Plus } from "lucide-react"
import { AttendanceHero } from "@/components/dashboard/attendance-hero"
import { FollowUpList } from "@/components/dashboard/follow-up-list"
import { RegisterList } from "@/components/dashboard/register-list"
import { Page, SectionTitle } from "@/components/page"
import { Button } from "@/components/ui/button"
import { authOptions } from "@/lib/auth"
import { childrenToFollowUp, classRegisters, recentDays } from "@/lib/dashboard-data"
import { formatDay, greeting, todayKey } from "@/lib/dates"

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions)

  if (!session) return null

  const myClasses = { teachers: { some: { teacher: { userId: session.user.id } } } }
  const [days, registers, followUp] = await Promise.all([
    recentDays({ class: myClasses }),
    classRegisters(todayKey(), myClasses),
    childrenToFollowUp({ class: myClasses }),
  ])

  return (
    <Page
      title={`${greeting()}, ${session.user.name.split(" ")[0]}`}
      description={formatDay(todayKey(), "full")}
      actions={
        <>
          <Button asChild variant="frame">
            <Link href="/teacher/teachers/new">
              <Plus />
              Add teacher
            </Link>
          </Button>
          <Button asChild variant="accent">
            <Link href="/teacher/attendance">
              <Calendar />
              Take attendance
            </Link>
          </Button>
        </>
      }
      hero={<AttendanceHero days={days} />}
    >
      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
        <section>
          <SectionTitle>Today&apos;s registers</SectionTitle>
          {registers.length > 0 ? (
            <RegisterList registers={registers} href="/teacher/attendance" />
          ) : (
            <p className="text-muted-foreground">
              You don&apos;t have any classes yet. The school office can assign them to you.
            </p>
          )}
        </section>
        <section>
          <SectionTitle note="Absent for several days running, or often in the last six weeks">
            Worth asking about
          </SectionTitle>
          <FollowUpList items={followUp} />
        </section>
      </div>
    </Page>
  )
}
