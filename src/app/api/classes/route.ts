import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { PUBLIC_USER } from "@/lib/access"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createClassSchema = z.object({
  name: z.string().min(1),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Everyone else only needs the names, to fill a drop-down list.
    if (session.user.role !== "ADMIN") {
      const classNames = await prisma.class.findMany({ select: { id: true, name: true } })
      return NextResponse.json(classNames)
    }

    const classes = await prisma.class.findMany({
      include: {
        students: {
          include: {
            user: { select: PUBLIC_USER },
          },
        },
        teachers: {
          include: {
            teacher: {
              include: {
                user: { select: PUBLIC_USER },
              },
            },
          },
        },
        subjects: true,
      },
    })

    return NextResponse.json(classes)
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch classes" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = createClassSchema.parse(body)

    const newClass = await prisma.class.create({
      data: {
        name: data.name,
      },
      include: {
        students: true,
        teachers: true,
      },
    })

    return NextResponse.json(newClass, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { error: "Failed to create class" },
      { status: 500 }
    )
  }
}

