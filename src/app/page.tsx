import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { FrontDoor } from "@/components/front-door"
import { SignInForm } from "@/components/sign-in-form"
import { authOptions } from "@/lib/auth"

export default async function Home() {
  const session = await getServerSession(authOptions).catch(() => null)
  if (session?.user?.role) redirect(`/${session.user.role.toLowerCase()}`)
  return (
    <FrontDoor>
      <SignInForm />
    </FrontDoor>
  )
}
