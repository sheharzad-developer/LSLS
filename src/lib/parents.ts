import { randomBytes } from "node:crypto"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { findUserByEmail } from "./accounts"
import { prisma } from "./prisma"

/** The parent part of the add and edit student forms. */
export const parentFields = {
  parentEmail: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (email) => email === "" || z.string().email().safeParse(email).success,
      "Enter a valid email address for the parent"
    )
    .nullish(),
  parentName: z.string().trim().nullish(),
}

/** Its message is written for the person filling in the form. */
export class ParentLinkError extends Error {}

/**
 * Finds or creates the parent a student belongs to, by email only. Names are not
 * unique, so matching on them can show a child's records to the wrong family.
 *
 * An email alone means an existing account. An email with a name means a new one,
 * and it is refused if the account turns out to exist, so nobody is linked to an
 * account they have not seen.
 *
 * Returns undefined when no parent was mentioned and null when it was left empty.
 */
export async function parentLink(email?: string | null, name?: string | null) {
  if (!email) {
    if (name) throw new ParentLinkError("Enter the parent's email as well as their name.")
    return email === undefined ? undefined : null
  }

  const account = await findUserByEmail(email)
  const parent = account && (await prisma.parent.findUnique({ where: { userId: account.id } }))

  if (account && !parent) {
    throw new ParentLinkError(
      `${email} belongs to ${account.name}'s ${account.role.toLowerCase()} account. Use another email for the parent.`
    )
  }
  if (account && name) {
    throw new ParentLinkError(
      `${email} already belongs to ${account.name}. Reload the page and check the account before linking it.`
    )
  }
  if (parent) return { connect: { id: parent.id } }
  if (!name) {
    throw new ParentLinkError(`No parent account uses ${email}. Enter their name to create one.`)
  }

  // Nobody knows this password. The office sets one under Credentials.
  const password = await bcrypt.hash(randomBytes(24).toString("base64url"), 10)
  return { create: { user: { create: { name, email, password, role: "PARENT" } } } }
}
