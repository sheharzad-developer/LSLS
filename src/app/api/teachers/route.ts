import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { PUBLIC_USER } from "@/lib/access"
import { emailField, findUserByEmail } from "@/lib/accounts"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"

const createTeacherSchema = z.object({
  name: z.string().min(1),
  email: emailField,
  password: z.string().min(6),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const teachers = await prisma.teacher.findMany({
      include: {
        user: { select: PUBLIC_USER },
        classes: {
          include: {
            class: true,
          },
        },
        subjects: true,
      },
    })

    return NextResponse.json(teachers)
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch teachers" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "TEACHER")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = createTeacherSchema.parse(body)

    if (await findUserByEmail(data.email)) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(data.password, 10)

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: "TEACHER",
        teacher: {
          create: {},
        },
      },
      include: {
        teacher: {
          include: {
            classes: {
              include: {
                class: true,
              },
            },
            subjects: true,
          },
        },
      },
    })

    return NextResponse.json(user.teacher, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json(
      { error: "Failed to create teacher" },
      { status: 500 }
    )
  }
}

