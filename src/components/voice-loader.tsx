const BARS = ["bg-present", "bg-sun", "bg-sky", "bg-sun", "bg-present"]

export function VoiceLoader() {
  return (
    <div role="status" className="flex h-14 items-center gap-1.5">
      <span className="sr-only">Loading</span>
      {BARS.map((color, i) => (
        <span
          key={i}
          aria-hidden
          className={`h-full w-2 animate-speak rounded-full ${color}`}
          style={{ animationDelay: `${i * 130}ms` }}
        />
      ))}
    </div>
  )
}
