"use client"

import { useId, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input, type InputProps } from "./input"
import { Label } from "./label"

/** A label, one control and an optional hint, wired together for screen readers. */
export function Field({
  label,
  hint,
  optional,
  className,
  children,
}: {
  label: string
  hint?: React.ReactNode
  optional?: boolean
  className?: string
  children: (props: { id: string; "aria-describedby"?: string }) => React.ReactNode
}) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </Label>
      {children({ id, "aria-describedby": hintId })}
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

export function TextField({
  label,
  hint,
  optional,
  className,
  ...input
}: { label: string; hint?: React.ReactNode; optional?: boolean } & InputProps) {
  return (
    <Field label={label} hint={hint} optional={optional} className={className}>
      {(control) => <Input {...control} required={!optional} {...input} />}
    </Field>
  )
}

export function PasswordField({
  label = "Password",
  hint,
  optional,
  className,
  ...input
}: {
  label?: string
  hint?: React.ReactNode
  optional?: boolean
} & InputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <Field label={label} hint={hint} optional={optional} className={className}>
      {(control) => (
        <div className="relative">
            <Input
              {...control}
              type={visible ? "text" : "password"}
              required={!optional}
              className="pr-12"
              {...input}
            />
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
            >
              <Icon className="size-5" />
            </button>
        </div>
      )}
    </Field>
  )
}

export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 font-medium text-destructive">
      {children}
    </p>
  )
}
