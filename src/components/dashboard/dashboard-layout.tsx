import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { Sidebar } from "./sidebar"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <Sidebar role={session.user.role} userName={session.user.name} />
      <div className="flex min-h-dvh min-w-0 flex-col max-lg:min-h-[calc(100dvh-4.5rem)]">{children}</div>
    </div>
  )
}
