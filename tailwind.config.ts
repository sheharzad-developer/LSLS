import type { Config } from "tailwindcss"

const token = (name: string) => `hsl(var(--${name}))`

const config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-text)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-text)", "ui-sans-serif", "sans-serif"],
        urdu: ["var(--font-urdu)", "Noto Nastaliq Urdu", "serif"],
      },
      colors: {
        border: token("border"),
        input: token("input"),
        ring: token("ring"),
        background: token("background"),
        foreground: token("foreground"),
        primary: { DEFAULT: token("primary"), foreground: token("primary-foreground") },
        secondary: { DEFAULT: token("secondary"), foreground: token("secondary-foreground") },
        destructive: { DEFAULT: token("destructive"), foreground: token("destructive-foreground") },
        muted: { DEFAULT: token("muted"), foreground: token("muted-foreground") },
        accent: { DEFAULT: token("accent"), foreground: token("accent-foreground") },
        popover: { DEFAULT: token("popover"), foreground: token("popover-foreground") },
        card: { DEFAULT: token("card"), foreground: token("card-foreground") },
        link: token("link"),
        // The pine-green frame around every page, with its own text and lines.
        frame: {
          DEFAULT: token("frame"),
          deep: token("frame-deep"),
          line: token("frame-line"),
          muted: token("frame-muted"),
          foreground: token("frame-foreground"),
        },
        sky: token("sky"),
        sun: { DEFAULT: token("sun"), foreground: token("sun-foreground") },
        // Attendance. The -frame versions are for use on the pine green.
        present: { DEFAULT: token("present"), frame: token("present-frame") },
        late: { DEFAULT: token("late"), frame: token("late-frame") },
        absent: { DEFAULT: token("absent"), frame: token("absent-frame") },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        sheet: "2rem",
      },
      keyframes: {
        speak: {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" },
        },
        rise: { from: { transform: "scaleY(0)" }, to: { transform: "scaleY(1)" } },
      },
      animation: {
        speak: "speak 1.1s ease-in-out infinite",
        rise: "rise 0.7s cubic-bezier(0.2, 0.9, 0.3, 1.15) both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
