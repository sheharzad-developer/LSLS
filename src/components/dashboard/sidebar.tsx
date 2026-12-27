"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  BookOpen,
  Calendar,
  FileText,
  GraduationCap,
  HeartHandshake,
  Info,
  Key,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { SchoolLogo } from "@/components/front-door"
import { Avatar } from "@/components/person"
import { ThemeSwitch } from "@/components/theme-switch"
import { SCHOOL } from "@/lib/school"
import { cn } from "@/lib/utils"
import type { Role } from "@/types/role"

type NavLink = { href: string; label: string; icon: LucideIcon }

const about: NavLink = { href: "/about", label: "About", icon: Info }

// Phones show the first four as tabs and the rest under "More".
const LINKS: Record<Role, NavLink[]> = {
  ADMIN: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/students", label: "Students", icon: Users },
    { href: "/admin/teachers", label: "Teachers", icon: GraduationCap },
    { href: "/admin/classes", label: "Classes", icon: BookOpen },
    { href: "/admin/parents", label: "Parents", icon: HeartHandshake },
    { href: "/admin/credentials", label: "Credentials", icon: Key },
    about,
  ],
  TEACHER: [
    { href: "/teacher", label: "Dashboard", icon: LayoutDashboard },
    { href: "/teacher/attendance", label: "Attendance", icon: Calendar },
    { href: "/teacher/classes", label: "My classes", icon: BookOpen },
    { href: "/teacher/students", label: "Students", icon: Users },
    { href: "/teacher/results", label: "Results", icon: FileText },
    about,
  ],
  STUDENT: [
    { href: "/student", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/attendance", label: "Attendance", icon: Calendar },
    { href: "/student/results", label: "Results", icon: FileText },
    { href: "/student/profile", label: "Profile", icon: UserCircle },
    about,
  ],
  PARENT: [
    { href: "/parent", label: "Dashboard", icon: LayoutDashboard },
    { href: "/parent/children", label: "Children", icon: Users },
    { href: "/parent/attendance", label: "Attendance", icon: Calendar },
    { href: "/parent/results", label: "Results", icon: FileText },
    about,
  ],
}

export function Sidebar({ role, userName }: { role: Role; userName: string }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const links = LINKS[role] ?? []

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", close)
    return () => document.removeEventListener("keydown", close)
  }, [open])

  // Dashboards sit at the top of every other address, so they only match exactly.
  const isActive = ({ href }: NavLink) =>
    pathname === href || (href.split("/").length > 2 && pathname.startsWith(`${href}/`))

  const account = (
    <div className="space-y-4">
      <ThemeSwitch />
      <div className="flex items-center gap-3">
        <Avatar name={userName} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-semibold">{userName}</p>
          <p className="text-sm capitalize text-frame-muted">{role.toLowerCase()}</p>
        </div>
        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          onClick={async () => {
            await signOut({ redirect: false })
            window.location.assign("/login")
          }}
          className="flex size-11 items-center justify-center rounded-full text-frame-muted hover:bg-frame-foreground/10 hover:text-frame-foreground"
        >
          <LogOut aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="on-frame sticky top-0 hidden h-dvh flex-col overflow-y-auto px-4 pb-5 pt-7 text-frame-foreground lg:flex">
        <Brand />
        <nav aria-label="Main" className="mt-8 flex-1 space-y-1">
          {links.map((link) => (
            <SideLink key={link.href} link={link} active={isActive(link)} />
          ))}
        </nav>
        {account}
      </aside>

      <nav
        aria-label="School"
        className="on-frame flex h-[4.5rem] items-center px-5 text-frame-foreground sm:px-8 lg:hidden"
      >
        <Brand />
      </nav>

      {open && (
        <div className="fixed inset-0 z-30 bg-frame-deep/70 lg:hidden" onClick={() => setOpen(false)} />
      )}
      <div className="on-frame fixed inset-x-0 bottom-0 z-40 rounded-t-3xl bg-frame pb-[env(safe-area-inset-bottom)] text-frame-foreground shadow-[0_-8px_30px_rgb(0_0_0/0.18)] lg:hidden">
        {open && (
          <div id="more-menu" className="border-b border-frame-line px-5 pb-5 pt-5">
            <nav aria-label="More" className="mb-5 space-y-1">
              {links.slice(4).map((link) => (
                <SideLink key={link.href} link={link} active={isActive(link)} />
              ))}
            </nav>
            {account}
          </div>
        )}
        <nav aria-label="Main" className="flex px-1">
          {links.slice(0, 4).map((link) => {
            const active = isActive(link)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(TAB, active ? "text-frame-foreground" : "text-frame-muted")}
              >
                {active ? <Speaking /> : <link.icon aria-hidden className="size-6" />}
                {link.label}
              </Link>
            )
          })}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="more-menu"
            onClick={() => setOpen(!open)}
            className={cn(TAB, "text-frame-muted")}
          >
            {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
            {open ? "Close" : "More"}
          </button>
        </nav>
      </div>
    </>
  )
}

const TAB =
  "flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[0.8125rem] font-semibold"

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-2xl">
      <SchoolLogo className="size-12" />
      <span className="max-w-[11rem] font-display text-[0.9375rem] font-semibold leading-tight">
        {SCHOOL.name}
      </span>
    </Link>
  )
}

function SideLink({ link, active }: { link: NavLink; active: boolean }) {
  return (
    <Link
      href={link.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 items-center gap-3 rounded-full px-4 font-semibold transition-colors",
        active
          ? "bg-frame-foreground/[0.13] text-frame-foreground"
          : "text-frame-muted hover:bg-frame-foreground/[0.07] hover:text-frame-foreground"
      )}
    >
      <link.icon aria-hidden className="size-5" />
      <span className="flex-1">{link.label}</span>
      {active && <Speaking className="h-4" />}
    </Link>
  )
}

/** Three little sound bars: the page that is "speaking" now. */
function Speaking({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-6 items-center gap-[3px]", className)}>
      <span className="h-1/2 w-1 rounded-full bg-present-frame" />
      <span className="h-full w-1 rounded-full bg-sun" />
      <span className="h-2/3 w-1 rounded-full bg-frame-foreground" />
    </span>
  )
}
