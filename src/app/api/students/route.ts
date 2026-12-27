import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { PUBLIC_USER } from "@/lib/access"
import { emailField, findUserByEmail } from "@/lib/accounts"
import { authOptions } from "@/lib/auth"
import { ParentLinkError, parentFields, parentLink } from "@/lib/parents"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"

const createStudentSchema = z.object({
  name: z.string().min(1),
  email: emailField,
  password: z.string().min(6),
  classNumber: z.union([z.string(), z.null()]).optional(),
  ...parentFields,
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const students = await prisma.student.findMany({
      include: {
        user: { select: PUBLIC_USER },
        class: true,
        parent: {
          include: {
            user: { select: PUBLIC_USER },
          },
        },
      },
    })

    return NextResponse.json(students)
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch students" },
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
    const data = createStudentSchema.parse(body)

    // Checked before anything is saved, so a mistake in the form changes nothing.
    const parent = await parentLink(data.parentEmail, data.parentName)

    if (await findUserByEmail(data.email)) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(data.password, 10)

    // Find or create class based on class number
    let classId = null
    if (data.classNumber) {
      const className = `Class ${data.classNumber}`
      let classRecord = await prisma.class.findFirst({
        where: { name: className },
      })
      if (!classRecord) {
        classRecord = await prisma.class.create({
          data: { name: className },
        })
      }
      classId = classRecord.id
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: "STUDENT",
        student: {
          create: {
            class: classId ? { connect: { id: classId } } : undefined,
            parent: parent ?? undefined,
          },
        },
      },
      include: {
        student: {
          include: {
            class: true,
            parent: {
              include: {
                user: { select: PUBLIC_USER },
              },
            },
          },
        },
      },
    })

    return NextResponse.json(user.student, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessage = error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ")
      return NextResponse.json({ error: errorMessage }, { status: 400 })
    }
    if (error instanceof ParentLinkError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: "Failed to create student" },
      { status: 500 }
    )
  }
}

