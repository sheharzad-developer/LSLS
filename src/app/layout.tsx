import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { SCHOOL } from "@/lib/school"
import { THEME_SCRIPT } from "@/lib/theme"
import "./globals.css"

// Both families were drawn for people who find reading hard, which suits this
// school. They are bundled, so builds never depend on reaching Google Fonts.
const display = localFont({
  src: "../fonts/lexend.woff2",
  weight: "100 900",
  variable: "--font-display",
})
const text = localFont({
  src: "../fonts/atkinson-hyperlegible-next.woff2",
  weight: "200 800",
  variable: "--font-text",
})
const urdu = localFont({
  src: "../fonts/nastaliq-greeting.woff2",
  weight: "500",
  variable: "--font-urdu",
  preload: false,
})

export const metadata: Metadata = {
  title: { default: SCHOOL.name, template: `%s · ${SCHOOL.shortName}` },
  description: `Attendance, results and records for the students, families and teachers of ${SCHOOL.name}.`,
}

export const viewport: Viewport = {
  themeColor: "#074f4b",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${text.variable} ${urdu.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
