export type Theme = "light" | "dark" | "system"

/** Runs before the first paint so a dark page never flashes white. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem("theme")
    return saved === "light" || saved === "dark" ? saved : "system"
  } catch {
    return "system"
  }
}

export function applyTheme(theme: Theme) {
  try {
    if (theme === "system") localStorage.removeItem("theme")
    else localStorage.setItem("theme", theme)
  } catch {
    // Storage can be blocked. The choice still applies until the page closes.
  }
  const dark =
    theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.classList.toggle("dark", dark)
}
