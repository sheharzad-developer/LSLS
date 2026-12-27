import { z } from "zod"
import { prisma } from "./prisma"

/** For every form that saves an email. Sign-in compares lowercase, so that is how they are stored. */
export const emailField = z.string().trim().toLowerCase().email("Enter a valid email address")

/** The account with this email, whatever capitals it was typed or saved with. */
export async function findUserByEmail(typed: string) {
  const email = typed.trim().toLowerCase()
  const user = await prisma.user.findUnique({ where: { email } })
  if (user) return user

  // Accounts made before emails were saved in lowercase. Not Prisma's "insensitive"
  // mode: it reads _ and % in an email as wildcards, which could match someone else.
  const older = await prisma.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "User" WHERE lower("email") = ${email} LIMIT 2`
  return older.length === 1 ? prisma.user.findUnique({ where: { id: older[0].id } }) : null
}
