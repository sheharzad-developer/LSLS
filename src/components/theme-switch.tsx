"use client"

import { useEffect, useState } from "react"
import { Monitor, Moon, Sun } from "lucide-react"
import { applyTheme, readTheme, type Theme } from "@/lib/theme"
import { cn } from "@/lib/utils"

const CHOICES = [
  { theme: "light", label: "Light", icon: Sun },
  { theme: "dark", label: "Dark", icon: Moon },
  { theme: "system", label: "Auto", icon: Monitor },
] as const

export function ThemeSwitch() {
  // Unknown until the browser has loaded, because the choice is stored there.
  const [current, setCurrent] = useState<Theme | null>(null)

  useEffect(() => {
    setCurrent(readTheme())
    const system = matchMedia("(prefers-color-scheme: dark)")
    const follow = () => readTheme() === "system" && applyTheme("system")
    system.addEventListener("change", follow)
    return () => system.removeEventListener("change", follow)
  }, [])

  return (
    <div role="group" aria-label="Theme" className="flex rounded-full bg-frame-deep p-1">
      {CHOICES.map(({ theme, label, icon: Icon }) => (
        <button
          key={theme}
          type="button"
          aria-pressed={current === theme}
          onClick={() => {
            applyTheme(theme)
            setCurrent(theme)
          }}
          className={cn(
            "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold transition-colors",
            current === theme ? "bg-sun text-sun-foreground" : "text-frame-muted hover:text-frame-foreground"
          )}
        >
          <Icon aria-hidden className="size-4" />
          {label}
        </button>
      ))}
    </div>
  )
}
