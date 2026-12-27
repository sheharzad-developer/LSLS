import { VoiceLoader } from "@/components/voice-loader"

export default function Loading() {
  return (
    <>
      <div className="h-28 lg:h-36" />
      <div className="flex flex-1 items-center justify-center rounded-t-sheet bg-background lg:rounded-tr-none">
        <VoiceLoader />
      </div>
    </>
  )
}
