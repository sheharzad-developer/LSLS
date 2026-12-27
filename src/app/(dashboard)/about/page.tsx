import { Page, SectionTitle } from "@/components/page"
import { Person } from "@/components/person"
import { SCHOOL } from "@/lib/school"

const PEOPLE = [
  { who: "The school office", can: "Keeps the records of students, teachers, parents and classes, and resets passwords." },
  { who: "Teachers", can: "Take attendance and see the classes and students they teach." },
  { who: "Parents", can: "Follow their own children's attendance and results." },
  { who: "Students", can: "Mark their attendance for the day and see their own results." },
]

export default function AboutPage() {
  return (
    <Page title="About" description={SCHOOL.name}>
      <section>
        <SectionTitle>What this site is for</SectionTitle>
        <dl className="divide-y border-y">
          {PEOPLE.map(({ who, can }) => (
            <div key={who} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
              <dt className="font-display text-lg font-semibold">{who}</dt>
              <dd className="max-w-prose">{can}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <SectionTitle>Management team</SectionTitle>
        <ul className="flex flex-wrap gap-x-12 gap-y-4">
          {SCHOOL.managementTeam.map((name) => (
            <li key={name}>
              <Person name={name} detail="Management team" />
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
