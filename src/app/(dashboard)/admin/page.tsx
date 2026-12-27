import Link from "next/link"
import { Plus } from "lucide-react"
import { AttendanceHero } from "@/components/dashboard/attendance-hero"
import { FollowUpList } from "@/components/dashboard/follow-up-list"
import { RegisterList } from "@/components/dashboard/register-list"
import { Page, SectionTitle } from "@/components/page"
import { Button } from "@/components/ui/button"
import { requireRole } from "@/lib/access"
import { childrenToFollowUp, classRegisters, recentDays } from "@/lib/dashboard-data"
import { formatDay, greeting, todayKey } from "@/lib/dates"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function AdminDashboard() {
  const user = await requireRole("ADMIN")
  const [days, followUp, students, teachers, parents, classes, accounts] = await Promise.all([
    recentDays(),
    childrenToFollowUp(),
    prisma.student.count(),
    prisma.teacher.count(),
    prisma.parent.count(),
    prisma.class.count(),
    prisma.user.count(),
  ])
  const day = days.at(-1)?.day ?? todayKey()
  const registers = await classRegisters(day)

  const totals = [
    { label: "Students", count: students, href: "/admin/students" },
    { label: "Teachers", count: teachers, href: "/admin/teachers" },
    { label: "Parents", count: parents, href: "/admin/parents" },
    { label: "Classes", count: classes, href: "/admin/classes" },
    { label: "Accounts", count: accounts, href: "/admin/credentials" },
  ]

  return (
    <Page
      title={`${greeting()}, ${user.name.split(" ")[0]}`}
      description={formatDay(todayKey(), "full")}
      actions={
        <Button asChild variant="accent">
          <Link href="/admin/students/new">
            <Plus />
            Add student
          </Link>
        </Button>
      }
      hero={<AttendanceHero days={days} />}
    >
      <ul className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
        {totals.map(({ label, count, href }) => (
          <li key={label}>
            <Link href={href} className="group block rounded-xl">
              <span className="block font-display text-4xl font-semibold tracking-tight">{count}</span>
              <span className="font-semibold text-link underline-offset-4 group-hover:underline">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="grid gap-x-14 gap-y-10 border-t pt-8 lg:grid-cols-2">
        <section>
          <SectionTitle note={formatDay(day, "full")}>Class registers</SectionTitle>
          {registers.length > 0 ? (
            <RegisterList registers={registers} showTeachers />
          ) : (
            <p className="text-muted-foreground">No classes yet.</p>
          )}
        </section>
        <section>
          <SectionTitle note="Absent for several days running, or often in the last six weeks">
            Worth a call home
          </SectionTitle>
          <FollowUpList items={followUp} linkTo="/admin/students" />
        </section>
      </div>
    </Page>
  )
}
