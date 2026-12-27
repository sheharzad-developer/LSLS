import type { Prisma } from "@prisma/client"
import { getServerSession, type Session } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "./auth"
import type { Role } from "@/types/role"

type SessionUser = Session["user"]

/** The parts of an account that may leave the server. Never the password, not even hashed. */
export const PUBLIC_USER = {
  id: true,
  name: true,
  email: true,
  role: true,
} satisfies Prisma.UserSelect

/** For pages: sends anyone without this role away, even if the middleware was bypassed. */
export async function requireRole(role: Role): Promise<SessionUser> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.role) redirect("/login")
  if (session.user.role !== role) redirect(`/${session.user.role.toLowerCase()}`)
  return session.user
}

/**
 * Which children someone may see. Every API route that touches a child's record
 * uses this, so the rule lives in one place: the office sees everyone, teachers see
 * the classes they teach, parents see their own children, students see themselves.
 */
export function studentsVisibleTo(user: SessionUser): Prisma.StudentWhereInput {
  switch (user.role) {
    case "ADMIN":
      return {}
    case "TEACHER":
      return { class: { teachers: { some: { teacher: { userId: user.id } } } } }
    case "PARENT":
      return { parent: { userId: user.id } }
    default:
      return { userId: user.id }
  }
}

/** Class lists name every child in the class, so only the office and its own teachers get them. */
export function classesVisibleTo(user: SessionUser): Prisma.ClassWhereInput {
  return user.role === "ADMIN" ? {} : { teachers: { some: { teacher: { userId: user.id } } } }
}
