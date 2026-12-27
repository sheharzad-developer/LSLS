import { FrontDoor } from "@/components/front-door"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <FrontDoor>{children}</FrontDoor>
}
