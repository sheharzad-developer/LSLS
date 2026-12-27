export type Result = {
  id: string
  marks: number
  grade: string
  examType: string
  subject: { name: string }
}

export function ResultList({ results }: { results: Result[] }) {
  if (results.length === 0) return <p className="text-muted-foreground">No results yet.</p>
  return (
    <ul className="divide-y">
      {results.map((result) => (
        <li key={result.id} className="flex items-center gap-4 py-3">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{result.subject.name}</span>
            <span className="block text-sm capitalize text-muted-foreground">
              {result.examType.toLowerCase()}
            </span>
          </span>
          <span className="font-display text-lg font-semibold">{result.marks}</span>
          <GradeBadge grade={result.grade} />
        </li>
      ))}
    </ul>
  )
}

export function GradeBadge({ grade }: { grade: string }) {
  return (
    <span className="inline-flex h-8 min-w-11 items-center justify-center rounded-full bg-secondary px-3 font-display text-sm font-semibold text-secondary-foreground">
      {grade}
    </span>
  )
}
