import { getServerSession } from "next-auth"
import Link from "next/link"
import { Page, SectionTitle } from "@/components/page"
import { ResultList } from "@/components/result-list"
import { StatusCounts } from "@/components/status"
import { AttendanceCards } from "@/components/student/attendance-cards"
import { VoiceLine } from "@/components/voice-line"
import { countMarks } from "@/lib/attendance"
import { authOptions } from "@/lib/auth"
import { dayKey, greeting, todayKey } from "@/lib/dates"
import { prisma } from "@/lib/prisma"
import { childDays } from "@/lib/voice"

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions)

  if (!session) return null

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
    include: {
      class: true,
      attendance: { take: 45, orderBy: { date: "desc" } },
      results: { take: 5, orderBy: { createdAt: "desc" }, include: { subject: true } },
    },
  })
  const marks = student?.attendance ?? []
  const today = marks.find((mark) => dayKey(mark.date) === todayKey())

  return (
    <Page
      title={`${greeting()}, ${session.user.name.split(" ")[0]}`}
      description={student?.class?.name ?? "You haven't been given a class yet"}
      hero={
        marks.length > 0 && (
          <div className="mt-7">
            <VoiceLine
              days={childDays(marks)}
              kind="child"
              tone="frame"
              label={`Your last ${marks.length} school days`}
              className="[&>div]:h-32"
            />
            <StatusCounts
              counts={countMarks(marks)}
              tone="frame"
              period={`in the last ${marks.length} school days`}
              className="mt-3 text-lg"
            />
          </div>
        )
      }
    >
      {student && (
        <AttendanceCards
          studentId={student.id}
          todayAttendance={today ? { id: today.id, status: today.status } : null}
        />
      )}
      <section>
        <SectionTitle>My latest results</SectionTitle>
        <ResultList results={student?.results ?? []} />
        <Link
          href="/student/results"
          className="mt-4 inline-block font-semibold text-link underline-offset-4 hover:underline"
        >
          See all my results
        </Link>
      </section>
    </Page>
  )
}
