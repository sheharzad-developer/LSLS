// Makes an admin account. The sign-up page can't, or anyone could make themselves one.
//
//   npm run admin:create
//
// It uses the database in DATABASE_URL. For the live site, run it with that
// site's DATABASE_URL.

import { createInterface } from "node:readline/promises"
import { Writable } from "node:stream"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

try {
  process.loadEnvFile()
} catch {
  // No .env file: DATABASE_URL has to come from the shell instead.
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to your .env file first.")
  process.exit(1)
}

let hidden = false
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk)
    done()
  },
})
const terminal = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY })
const lines = terminal[Symbol.asyncIterator]()

async function ask(question, { secret = false } = {}) {
  process.stdout.write(question)
  hidden = secret
  const { value = "" } = await lines.next()
  hidden = false
  if (secret) process.stdout.write("\n")
  return value
}

const prisma = new PrismaClient()

async function main() {
  console.log(`Creating an admin in the database on ${new URL(process.env.DATABASE_URL).hostname}.`)
  const name = (await ask("Full name: ")).trim()
  const email = (await ask("Email: ")).trim().toLowerCase()
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) throw new Error("A name and a valid email are needed.")
  if (await prisma.user.findUnique({ where: { email } })) {
    throw new Error(`${email} already has an account.`)
  }
  const password = await ask("Password, at least 10 characters (not shown): ", { secret: true })
  if (password.length < 10) throw new Error("That password is too short.")
  await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10), role: "ADMIN" },
  })
  console.log(`Done. ${email} can now sign in as an admin.`)
}

try {
  await main()
} catch (error) {
  console.error(`\nNothing was created. ${error.message}`)
  process.exitCode = 1
} finally {
  terminal.close()
  await prisma.$disconnect()
}
