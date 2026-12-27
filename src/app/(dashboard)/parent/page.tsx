import { getServerSession } from "next-auth"
import { Page } from "@/components/page"
import { Avatar } from "@/components/person"
import { ResultList } from "@/components/result-list"
import { StatusCounts, StatusPill } from "@/components/status"
import { VoiceLine } from "@/components/voice-line"
import { countMarks } from "@/lib/attendance"
import { authOptions } from "@/lib/auth"
import { dayKey, formatDay, greeting, todayKey } from "@/lib/dates"
import { prisma } from "@/lib/prisma"
import { childDays } from "@/lib/voice"

export default async function ParentDashboard() {
  const session = await getServerSession(authOptions)

  if (!session) return null

  const parent = await prisma.parent.findUnique({
    where: { userId: session.user.id },
    include: {
      students: {
        include: {
          user: { select: { name: true } },
          class: true,
          attendance: { take: 45, orderBy: { date: "desc" } },
          results: { take: 3, orderBy: { createdAt: "desc" }, include: { subject: true } },
        },
      },
    },
  })
  const children = parent?.students ?? []

  return (
    <Page
      title={`${greeting()}, ${session.user.name.split(" ")[0]}`}
      description={formatDay(todayKey(), "full")}
    >
      {children.length === 0 && (
        <p className="max-w-prose text-lg text-muted-foreground">
          No children are linked to your account yet. The school office can link them for you.
        </p>
      )}
      {children.map((child) => {
        const latest = child.attendance[0]
        return (
          <article
            key={child.id}
            className="grid gap-x-14 gap-y-8 border-b pb-10 last:border-0 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
          >
            <div>
              <div className="flex flex-wrap items-center gap-4">
                <Avatar name={child.user.name} className="size-14 text-lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-semibold tracking-tight">{child.user.name}</h2>
                  <p className="text-muted-foreground">{child.class?.name ?? "No class yet"}</p>
                </div>
                {latest && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground max-sm:-mt-2 max-sm:w-full max-sm:pl-[4.5rem]">
                    {dayKey(latest.date) === todayKey() ? "Today" : formatDay(dayKey(latest.date), "short")}
                    <StatusPill status={latest.status} />
                  </p>
                )}
              </div>
              {child.attendance.length > 0 ? (
                <>
                  <VoiceLine
                    days={childDays(child.attendance)}
                    kind="child"
                    label={`${child.user.name}'s last ${child.attendance.length} school days`}
                    className="mt-7 [&>div]:h-32"
                  />
                  <StatusCounts
                    counts={countMarks(child.attendance)}
                    period={`in the last ${child.attendance.length} school days`}
                    className="mt-3"
                  />
                </>
              ) : (
                <p className="mt-6 text-muted-foreground">No attendance recorded yet.</p>
              )}
            </div>
            <div>
              <h3 className="mb-2 text-lg font-semibold">Latest results</h3>
              <ResultList results={child.results} />
            </div>
          </article>
        )
      })}
    </Page>
  )
}
