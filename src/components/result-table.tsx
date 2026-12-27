import { GradeBadge, type Result } from "@/components/result-list"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { dayKey, formatDay } from "@/lib/dates"

export function ResultTable({ results }: { results: (Result & { createdAt: Date })[] }) {
  return (
    <Table className="sm:table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className="sm:w-1/3">Subject</TableHead>
          <TableHead>Exam</TableHead>
          <TableHead>Marks</TableHead>
          <TableHead>Grade</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {results.map((result) => (
          <TableRow key={result.id}>
            <TableCell className="font-semibold">{result.subject.name}</TableCell>
            <TableCell className="capitalize">{result.examType.toLowerCase()}</TableCell>
            <TableCell label="Marks">{result.marks}</TableCell>
            <TableCell>
              <GradeBadge grade={result.grade} />
            </TableCell>
            <TableCell>{formatDay(dayKey(result.createdAt))}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
