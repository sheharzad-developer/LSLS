"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * The scene from the school's logo, grown to poster size: three children with
 * raised, joined hands in front of the blue disc. Their voices rise around it.
 */

const CENTER = { x: 500, y: 726 }
const DISC = 352
const VOICES = ["fill-present-frame", "fill-sun", "fill-frame-foreground"]

type Ray = { angle: number; length: number; voice: number; loud: boolean; delay: number }

const RAYS: Ray[] = Array.from({ length: 77 }, (_, i) => {
  const along = i / 76
  const voice = along < 0.36 ? 0 : along < 0.64 ? 1 : 2
  const distance = Math.abs(along - [0.2, 0.5, 0.8][voice])
  const envelope = Math.exp(-((distance / 0.085) ** 2))
  const ripple = 0.42 + 0.58 * Math.abs(Math.sin(i * 1.93) * Math.cos(i * 0.71))
  const length = 13 + envelope * ripple * [128, 158, 128][voice]
  return {
    angle: -90 + along * 180,
    length: Math.round(length),
    voice,
    loud: envelope > 0.12,
    delay: Math.round(voice * 160 + distance * 2200),
  }
})

const CHILDREN = [
  { x: 332, scale: 0.9, tunic: "#f6a56c", shade: "#e58a4b", trousers: "#fff5ea", skin: "#b97a55", hair: "bob" },
  { x: 500, scale: 0.98, tunic: "#fdfaf3", shade: "#dfe6df", trousers: "#2b5f7c", skin: "#8d5a3c", hair: "short" },
  { x: 668, scale: 0.9, tunic: "#8edccb", shade: "#66bfad", trousers: "#fff5ea", skin: "#c98f68", hair: "scarf" },
] as const

const INK = "#0b2b2a"
const HAND = { x: 84, y: -292 }

export function VoicesArt({ className }: { className?: string }) {
  const root = useRef<SVGSVGElement>(null)

  // While someone types in the form, the children take turns to answer.
  useEffect(() => {
    let turn = 0
    function answer() {
      const svg = root.current
      if (!svg || matchMedia("(prefers-reduced-motion: reduce)").matches) return
      const voice = turn++ % 3
      svg.querySelectorAll(`[data-voice="${voice}"]`).forEach((bar, i) => {
        const swell = 1.08 + ((i * 7) % 5) * 0.07
        bar.animate(
          [{ transform: "scaleY(1)" }, { transform: `scaleY(${swell})` }, { transform: "scaleY(1)" }],
          { duration: 420, easing: "ease-out" }
        )
      })
      svg.querySelectorAll(`[data-mouth="${voice}"]`).forEach((mouth) =>
        mouth.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.25, 1.5)" }, { transform: "scale(1)" }],
          { duration: 420 }
        )
      )
    }
    document.addEventListener("input", answer)
    return () => document.removeEventListener("input", answer)
  }, [])

  return (
    <svg
      ref={root}
      viewBox="0 190 1000 530"
      role="img"
      aria-label="Three children singing with raised, joined hands in front of a blue disc, with their voices rising around it like sound waves"
      className={cn("block", className)}
    >
      {RAYS.map(({ angle, length, voice, loud, delay }) => (
        <g key={angle} transform={`rotate(${angle} ${CENTER.x} ${CENTER.y})`}>
          <rect
            data-voice={loud ? voice : undefined}
            x={CENTER.x - 4.5}
            y={CENTER.y - DISC - 18 - length}
            width={9}
            height={length}
            rx={4.5}
            className={cn("animate-rise", loud ? VOICES[voice] : "fill-frame-line")}
            style={{ transformBox: "fill-box", transformOrigin: "bottom", animationDelay: `${delay}ms` }}
          />
        </g>
      ))}

      <circle cx={CENTER.x} cy={CENTER.y} r={DISC} className="fill-sky" />
      <circle
        cx={CENTER.x}
        cy={CENTER.y}
        r={DISC - 16}
        fill="none"
        stroke="#fff"
        strokeOpacity={0.22}
        strokeWidth={2.5}
      />

      <Globe />
      {CHILDREN.map((child, index) => (
        <Child key={child.x} {...child} index={index} />
      ))}
    </svg>
  )
}

function Globe() {
  return (
    <g>
      <circle cx={500} cy={411} r={31} className="fill-sun" />
      <g fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={2.4}>
        <ellipse cx={500} cy={411} rx={13} ry={31} />
        <path d="M469 411h62M474 396q26 9 52 0M474 426q26-9 52 0" />
      </g>
    </g>
  )
}

function Child({
  x,
  scale,
  tunic,
  shade,
  trousers,
  skin,
  hair,
  index,
}: (typeof CHILDREN)[number] & { index: number }) {
  // Hands meet halfway between neighbours, whatever each child's own height.
  const reach = (side: -1 | 1) => ({ x: (side * HAND.x) / scale, y: HAND.y / scale })
  return (
    <g transform={`translate(${x} 720) scale(${scale})`}>
      <ellipse cx={0} cy={-3} rx={58} ry={8} fill={INK} opacity={0.28} />
      <g strokeLinecap="round" strokeWidth={27} stroke={trousers}>
        <path d="M-16-92L-18-18M16-92L18-18" />
      </g>
      <path d="M-34-8a14 9 0 0 1 28 0zM6-8a14 9 0 0 1 28 0z" fill={INK} />

      {([-1, 1] as const).map((side) => {
        const hand = reach(side)
        const shoulder = { x: side * 31, y: -186 }
        const elbow = { x: shoulder.x + (hand.x - shoulder.x) * 0.52, y: shoulder.y + (hand.y - shoulder.y) * 0.52 }
        return (
          <g key={side} strokeLinecap="round" fill="none">
            <path d={`M${elbow.x} ${elbow.y}L${hand.x} ${hand.y}`} stroke={skin} strokeWidth={16} />
            <path
              d={`M${shoulder.x} ${shoulder.y}L${elbow.x} ${elbow.y}`}
              stroke={side === 1 ? shade : tunic}
              strokeWidth={23}
            />
            <circle cx={hand.x} cy={hand.y} r={11} fill={skin} />
          </g>
        )
      })}

      <path d="M-38-190Q0-212 38-190L54-88Q0-70-54-88Z" fill={tunic} />
      <path d="M12-203Q28-200 38-190L54-88Q34-79 14-78Q22-140 12-203Z" fill={shade} />

      {hair === "bob" && <ellipse cx={0} cy={-242} rx={45} ry={46} fill={INK} />}
      {hair === "scarf" && (
        <path d="M-46-240a46 50 0 0 1 92 0q0 34-12 52q-34 18-68 0q-12-18-12-52z" fill="#fdfaf3" />
      )}
      {hair !== "scarf" && <rect x={-10} y={-216} width={20} height={20} rx={8} fill={skin} />}
      <circle cx={0} cy={-246} r={hair === "scarf" ? 33 : 37} fill={skin} />
      {hair === "short" && (
        <>
          <circle cx={-37} cy={-243} r={7} fill={skin} />
          <circle cx={37} cy={-243} r={7} fill={skin} />
          <path d="M-38-246a38 39 0 0 1 76 0q-6-17-22-19q-30 6-46-1q-6 7-8 20z" fill={INK} />
        </>
      )}
      {hair === "bob" && <path d="M-38-244a38 38 0 0 1 76 0q-12-20-36-23q-22 4-40 23z" fill={INK} />}

      <g fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round">
        <path d="M-20-246q6-7 12 0M8-246q6-7 12 0" />
      </g>
      <g fill="#e2613f" opacity={0.3}>
        <circle cx={-20} cy={-234} r={6} />
        <circle cx={20} cy={-234} r={6} />
      </g>
      <g data-mouth={index} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
        <ellipse cx={0} cy={-228} rx={8} ry={9} fill="#4a1512" />
        <ellipse cx={0} cy={-223.5} rx={5} ry={3.6} fill="#e07a6a" />
      </g>
    </g>
  )
}
