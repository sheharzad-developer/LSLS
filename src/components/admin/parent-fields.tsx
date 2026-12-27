"use client"

import { useEffect, useId, useState } from "react"
import { TriangleAlert } from "lucide-react"
import { TextField } from "@/components/ui/field"

type ParentAccount = {
  id: string
  user: { name: string; email: string }
  students: { id: string; user: { name: string } }[]
}
type Value = { parentEmail: string; parentName: string }

const and = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`

/** Picks a student's parent by email, and says whose account it is before anything is saved. */
export function ParentFields({ value, onChange }: { value: Value; onChange: (value: Value) => void }) {
  const listId = useId()
  const [accounts, setAccounts] = useState<ParentAccount[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch("/api/parents")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then(setAccounts)
      .catch(() => setFailed(true))
  }, [])

  const find = (email: string) =>
    accounts?.find((account) => account.user.email.toLowerCase() === email.trim().toLowerCase())
  const account = find(value.parentEmail)
  const complete = /^\S+@\S+\.\S+$/.test(value.parentEmail.trim())
  const isNew = accounts !== null && complete && !account

  let message: React.ReactNode = "Type their email, or their name to search."
  if (failed) message = "The list of parents didn't load. Reload the page to see whose account an email is."
  else if (account && account.students.length > 0)
    message = `${account.user.name}, parent of ${and(account.students.map(({ user }) => user.name))}.`
  else if (account)
    message = (
      <span className="flex gap-2 text-foreground">
        <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-late" />
        <span>
          {account.user.name}. This account has no children yet, and anyone can sign up as a parent. Check
          with the family that it is theirs before you save.
        </span>
      </span>
    )
  else if (isNew) message = "No parent uses this email yet. Enter their name to create an account."

  return (
    <div className="space-y-4">
      <div>
        <TextField
          label="Parent's email"
          optional
          type="email"
          autoComplete="off"
          list={listId}
          placeholder="parent@example.com"
          aria-describedby={`${listId}-message`}
          value={value.parentEmail}
          onChange={(event) => {
            const parentEmail = event.target.value
            onChange({ parentEmail, parentName: find(parentEmail) ? "" : value.parentName })
          }}
        />
        <datalist id={listId}>
          {accounts?.map(({ id, user }) => (
            <option key={id} value={user.email} label={user.name} />
          ))}
        </datalist>
        <p id={`${listId}-message`} aria-live="polite" className="mt-1.5 text-sm text-muted-foreground">
          {message}
        </p>
      </div>
      {isNew && (
        <TextField
          label="Parent's full name"
          autoComplete="off"
          hint="Afterwards, set this parent's password under Credentials so they can sign in."
          value={value.parentName}
          onChange={(event) => onChange({ ...value, parentName: event.target.value })}
        />
      )}
    </div>
  )
}
