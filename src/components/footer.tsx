import { SCHOOL } from "@/lib/school"

export function Footer() {
  return (
    <footer className="mx-auto mt-14 flex w-full max-w-[76rem] flex-wrap justify-between gap-x-6 gap-y-1 border-t pt-5 text-sm text-muted-foreground">
      <span>
        © {new Date().getFullYear()} {SCHOOL.name}
      </span>
      <span>Management team: {SCHOOL.managementTeam.join(", ")}</span>
    </footer>
  )
}
