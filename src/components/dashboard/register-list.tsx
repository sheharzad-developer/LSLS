import Link from "next/link"

type Register = {
  id: string
  name: string
  teachers: string[]
  students: number
  marked: number
  present: number
  late: number
  absent: number
}

/** One bar per class: in, late, absent, and an empty track for anyone not marked yet. */
export function RegisterList({
  registers,
  href,
  showTeachers,
}: {
  registers: Register[]
  href?: string
  showTeachers?: boolean
}) {
  return (
    <ul className="divide-y">
      {registers.map((item) => {
        const row = (
          <>
            <div className="flex items-baseline justify-between gap-4">
              <span className="min-w-0">
                <span className="font-display text-lg font-semibold">{item.name}</span>
                {showTeachers && (
                  <span className="ml-3 text-sm text-muted-foreground">
                    {item.teachers.join(", ") || "No teacher yet"}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-semibold">
                {item.students === 0
                  ? "No students"
                  : item.marked === 0
                    ? "Not taken yet"
                    : `${item.present + item.late} of ${item.students} in`}
              </span>
            </div>
            <div aria-hidden className="mt-2.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-secondary">
              <Part count={item.present} of={item.students} className="bg-present" />
              <Part count={item.late} of={item.students} className="bg-late" />
              <Part count={item.absent} of={item.students} className="bg-absent" />
            </div>
          </>
        )
        return (
          <li key={item.id}>
            {href ? (
              <Link href={href} className="-mx-3 block rounded-xl px-3 py-4 hover:bg-muted">
                {row}
              </Link>
            ) : (
              <div className="py-4">{row}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Part({ count, of, className }: { count: number; of: number; className: string }) {
  return count > 0 ? <span className={className} style={{ width: `${(count / of) * 100}%` }} /> : null
}
