import Link from "next/link"
import { Avatar } from "@/components/person"
import { VoiceStrip } from "@/components/voice-strip"
import type { childrenToFollowUp } from "@/lib/dashboard-data"
import { FOLLOW_UP } from "@/lib/school"

type Child = Awaited<ReturnType<typeof childrenToFollowUp>>[number]

export function FollowUpList({ items, linkTo }: { items: Child[]; linkTo?: string }) {
  if (items.length === 0) {
    return <p className="text-muted-foreground">Nobody has been absent often enough to follow up.</p>
  }
  return (
    <ul className="divide-y">
      {items.map((child) => {
        const row = (
          <>
            <Avatar name={child.name} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{child.name}</span>
              <span className="block text-sm text-muted-foreground">
                {child.className} ·{" "}
                {child.run >= FOLLOW_UP.absentDays
                  ? `absent ${child.run} days in a row`
                  : `absent ${child.absent} of the last ${child.marks.length} days`}
              </span>
            </span>
            <VoiceStrip marks={child.marks} className="shrink-0" />
          </>
        )
        const layout = "flex items-center gap-3 py-3.5"
        return (
          <li key={child.id}>
            {linkTo ? (
              <Link href={`${linkTo}/${child.id}`} className={`-mx-3 rounded-xl px-3 hover:bg-muted ${layout}`}>
                {row}
              </Link>
            ) : (
              <div className={layout}>{row}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
