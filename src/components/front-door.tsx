import Image from "next/image"
import { VoicesArt } from "./voices-art"
import { SCHOOL } from "@/lib/school"

/** What people see before they sign in: the school on the left, a form on the right. */
export function FrontDoor({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,33rem)]">
      <header className="flex flex-col overflow-hidden px-5 pt-6 text-frame-foreground sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:pt-10">
        <div className="flex items-center gap-4">
          <SchoolLogo className="size-14 lg:size-16" />
          <p lang="ur" dir="rtl" className="pb-3 font-urdu text-3xl text-present-frame lg:text-4xl">
            خوش آمدید
          </p>
        </div>
        <h1 className="mt-4 max-w-[15ch] text-[clamp(2rem,1.1rem+3.6vw,4.25rem)] font-semibold leading-[1.04] tracking-tight lg:mt-7">
          {SCHOOL.name}
        </h1>
        <p className="mt-3 max-w-[38ch] text-lg text-frame-muted lg:mt-5 lg:text-xl">
          Attendance, results and records for our students, their families and their teachers.
        </p>
        <div className="mt-6 flex min-h-0 flex-1 items-end justify-center lg:mt-4">
          <VoicesArt className="max-h-full w-full max-w-[19rem] sm:max-w-md lg:-mx-10 lg:w-[calc(100%+5rem)] lg:max-w-none" />
        </div>
      </header>
      <main className="relative flex flex-1 flex-col rounded-t-sheet bg-background px-5 py-9 sm:px-10 lg:rounded-l-sheet lg:rounded-tr-none lg:px-14 lg:py-12">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">{children}</div>
        <footer className="mx-auto mt-10 w-full max-w-md text-sm text-muted-foreground">
          © {new Date().getFullYear()} {SCHOOL.name}
          <br />
          Management team: {SCHOOL.managementTeam.join(", ")}
        </footer>
      </main>
    </div>
  )
}

/** The logo file has a white background, so it always sits on a white tile. */
export function SchoolLogo({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 ${className ?? ""}`}
    >
      <Image
        src="/logo/logo.jpeg"
        alt="Lahore Speech and Language School logo"
        width={135}
        height={150}
        className="h-full w-auto object-contain"
        unoptimized
        priority
      />
    </span>
  )
}
