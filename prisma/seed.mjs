// Fills an EMPTY database with an invented school, so the app can be explored or
// demonstrated without real children's records.
//
//   npm run db:seed
//
// It refuses to run if the database already has any accounts, or if it is not on
// this computer. To fill a hosted demo database on purpose:
//
//   SEED_ALLOW_REMOTE=1 SEED_PASSWORD=choose-one npm run db:seed
//
// Every person below is made up, and @lsls.test addresses can never receive mail.

import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

try {
  process.loadEnvFile()
} catch {
  // No .env file: DATABASE_URL has to come from the shell instead.
}

function stop(message) {
  console.error(`\n${message}\n`)
  process.exit(1)
}

if (!process.env.DATABASE_URL) {
  stop("DATABASE_URL is not set. Add it to your .env file first.")
}

const host = new URL(process.env.DATABASE_URL).hostname
const isLocal = ["localhost", "127.0.0.1", "[::1]", ""].includes(host)
if (!isLocal && process.env.SEED_ALLOW_REMOTE !== "1") {
  stop(`This database is on ${host}, not on this computer, so nothing was added.`)
}
if (!isLocal && !process.env.SEED_PASSWORD) {
  stop("Set SEED_PASSWORD when seeding a hosted database: the default is public.")
}

const PASSWORD = process.env.SEED_PASSWORD || "demo1234"
const prisma = new PrismaClient()

// The same "random" school every time.
let state = 20240817
function random() {
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const between = (low, high) => low + random() * (high - low)
const pick = (list) => list[Math.floor(random() * list.length)]
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

const FIRST_NAMES = [
  "Ayesha", "Hamza", "Zainab", "Bilal", "Maryam", "Ali", "Hania", "Usman", "Zoya", "Hassan",
  "Anaya", "Ibrahim", "Eman", "Rayyan", "Noor", "Saad", "Iqra", "Zain", "Mahnoor", "Omar",
  "Hira", "Taha", "Aleena", "Abdullah", "Rida", "Haris", "Minahil", "Daniyal", "Laiba", "Faizan",
  "Amna", "Shayan", "Dua", "Musa", "Areeba", "Huzaifa", "Fatima", "Arham", "Sara", "Ahmed",
]
const FAMILY_NAMES = [
  "Khan", "Malik", "Qureshi", "Butt", "Sheikh", "Chaudhry", "Iqbal", "Tariq", "Raza", "Siddiqui",
  "Mirza", "Aslam", "Javed", "Nawaz", "Anwar", "Bhatti", "Akhtar", "Hashmi", "Farooq", "Yousaf",
]
const PARENT_NAMES = [
  "Asma", "Kashif", "Saima", "Imran", "Rabia", "Shahid", "Farah", "Adeel", "Uzma", "Tahir",
  "Samina", "Waqas", "Bushra", "Naveed", "Shazia", "Nadeem", "Lubna", "Faisal", "Rukhsana", "Arif",
]

const TEACHERS = [
  { name: "Sana Rafiq", classes: [0, 1] },
  { name: "Omer Latif", classes: [2] },
  { name: "Hina Saleem", classes: [0, 2, 4] },
  { name: "Junaid Akram", classes: [3] },
  { name: "Mehwish Zafar", classes: [1, 3, 5] },
  { name: "Rizwan Haider", classes: [4] },
  { name: "Kiran Shafiq", classes: [5] },
  { name: "Adnan Yaqoob", classes: [] },
]
const SUBJECTS = [
  { name: "Speech Practice", code: "SPC" },
  { name: "English", code: "ENG" },
  { name: "Urdu", code: "URD" },
  { name: "Mathematics", code: "MTH" },
]
const CLASS_SIZES = [9, 11, 10, 12, 10, 8]

function gradeFor(percent) {
  if (percent >= 80) return "A+"
  if (percent >= 70) return "A"
  if (percent >= 60) return "B"
  if (percent >= 50) return "C"
  if (percent >= 40) return "D"
  if (percent >= 33) return "E"
  return "F"
}

// School days are Monday to Friday, less Pakistan's fixed public holidays.
const HOLIDAYS = new Set(["02-05", "03-23", "05-01", "08-14", "11-09", "12-25"])
const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date())
function lastSchoolDays(count) {
  const days = []
  const cursor = new Date(`${todayKey}T00:00:00Z`)
  while (days.length < count) {
    const weekday = cursor.getUTCDay()
    const key = cursor.toISOString().slice(0, 10)
    if (weekday !== 0 && weekday !== 6 && !HOLIDAYS.has(key.slice(5))) days.unshift(new Date(cursor))
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return days
}

async function main() {
  const existing = await prisma.user.count()
  if (existing > 0) {
    stop(`This database already has ${existing} accounts, so nothing was added.`)
  }

  const password = await bcrypt.hash(PASSWORD, 10)
  const account = (id, name, email, role) => ({ id, name, email, password, role })
  const pad = (n) => String(n).padStart(2, "0")

  const users = [account("demo-user-admin", "Nadia Rehman", "admin@lsls.test", "ADMIN")]
  const teachers = []
  const teacherClasses = []
  const classes = CLASS_SIZES.map((_, i) => ({ id: `demo-class-${i + 1}`, name: `Class ${i + 1}` }))

  TEACHERS.forEach((teacher, i) => {
    const id = `demo-teacher-${pad(i + 1)}`
    const email = i === 0 ? "teacher@lsls.test" : `${teacher.name.toLowerCase().replace(" ", ".")}@lsls.test`
    users.push(account(`demo-user-t${pad(i + 1)}`, teacher.name, email, "TEACHER"))
    teachers.push({ id, userId: `demo-user-t${pad(i + 1)}` })
    teacher.classes.forEach((c) => teacherClasses.push({ teacherId: id, classId: classes[c].id }))
  })

  const subjects = classes.flatMap((klass, c) => {
    const staff = TEACHERS.flatMap((t, i) => (t.classes.includes(c) ? [`demo-teacher-${pad(i + 1)}`] : []))
    return SUBJECTS.map((subject, s) => ({
      id: `demo-subject-${c + 1}-${subject.code.toLowerCase()}`,
      name: subject.name,
      code: `${subject.code}-${c + 1}`,
      classId: klass.id,
      teacherId: staff[s % staff.length],
    }))
  })

  // Families first, so that brothers and sisters share a parent and a surname.
  const parents = []
  const students = []
  const seats = CLASS_SIZES.flatMap((size, c) => Array.from({ length: size }, () => c))
  let nameIndex = 0
  let family = 0
  while (seats.length > 0) {
    family += 1
    const surname = FAMILY_NAMES[(family * 7) % FAMILY_NAMES.length]
    const parentName = `${PARENT_NAMES[(family * 3) % PARENT_NAMES.length]} ${surname}`
    const parentId = `demo-parent-${pad(family)}`
    const parentUserId = `demo-user-p${pad(family)}`
    const parentEmail = family === 1 ? "parent@lsls.test" : `parent${pad(family)}@lsls.test`
    users.push(account(parentUserId, parentName, parentEmail, "PARENT"))
    parents.push({ id: parentId, userId: parentUserId })

    const children = family === 1 ? 2 : random() < 0.18 ? 2 : 1
    for (let i = 0; i < children && seats.length > 0; i++) {
      const c = i === 0 ? seats.shift() : seats.splice(Math.floor(random() * seats.length), 1)[0]
      const n = students.length + 1
      const name = `${FIRST_NAMES[nameIndex++ % FIRST_NAMES.length]} ${surname}`
      const email = n === 1 ? "student@lsls.test" : `student${pad(n)}@lsls.test`
      users.push(account(`demo-user-s${pad(n)}`, name, email, "STUDENT"))
      students.push({ id: `demo-student-${pad(n)}`, userId: `demo-user-s${pad(n)}`, classId: classes[c].id, parentId, c })
    }
  }

  // A few loose ends, as in any real school office.
  users.push(account("demo-user-new1", "Yahya Saeed", "yahya.saeed@lsls.test", "STUDENT"))
  students.push({ id: "demo-student-new1", userId: "demo-user-new1", classId: null, parentId: null, c: null })
  users.push(account("demo-user-new2", "Maham Saeed", "maham.saeed@lsls.test", "STUDENT"))
  students.push({ id: "demo-student-new2", userId: "demo-user-new2", classId: null, parentId: null, c: null })
  users.push(account("demo-user-new3", "Saeed Ahmad", "saeed.ahmad@lsls.test", "PARENT"))
  parents.push({ id: "demo-parent-new", userId: "demo-user-new3" })

  // Attendance: most children are nearly always in, a few are not, some are away right now.
  const days = lastSchoolDays(48)
  const dayFactor = days.map(() => (random() < 0.08 ? between(2.5, 4) : between(0.6, 1.3)))
  const lastDayIsToday = days.at(-1).toISOString().slice(0, 10) === todayKey
  const attendance = []
  students.forEach((student, index) => {
    if (student.c === null) return
    const often = index % 13 === 6
    const awayRate = often ? between(0.22, 0.32) : between(0.01, 0.06)
    const lateRate = index % 9 === 4 ? between(0.15, 0.25) : between(0.01, 0.06)
    const awayFrom = index % 17 === 11 ? days.length - Math.round(between(3, 5)) : Infinity
    const teacherId = teacherClasses.find((tc) => tc.classId === student.classId).teacherId
    days.forEach((date, d) => {
      const isLast = d === days.length - 1
      if (lastDayIsToday && isLast && student.c >= 4) return // two registers still to take today
      const roll = random()
      const away = d >= awayFrom || roll < awayRate * dayFactor[d]
      const status = away ? "ABSENT" : roll > 1 - lateRate ? "LATE" : "PRESENT"
      const marked = new Date(date.getTime() + (3 * 60 + Math.floor(between(5, 40))) * 60_000)
      attendance.push({ studentId: student.id, teacherId, date, status, createdAt: marked })
    })
  })

  // Marks: a quiz, a midterm, another quiz, then finals that two classes have not finished.
  const exams = [
    { examType: "QUIZ", daysAgo: 41, gain: 0 },
    { examType: "MIDTERM", daysAgo: 29, gain: 1 },
    { examType: "QUIZ", daysAgo: 14, gain: 4 },
    { examType: "FINAL", daysAgo: 4, gain: 6 },
  ]
  const results = []
  students.forEach((student) => {
    if (student.c === null) return
    const ability = clamp(between(48, 78) + between(0, 14), 38, 93)
    const strengths = SUBJECTS.map(() => between(-9, 9))
    const progress = between(-0.4, 1.8)
    exams.forEach((exam) => {
      if (exam.examType === "FINAL" && student.c >= 4) return
      const examDate = days[days.length - 1 - exam.daysAgo]
      SUBJECTS.forEach((subject, s) => {
        const percent = clamp(ability + strengths[s] + exam.gain * progress + between(-6, 6), 22, 99)
        const marks = Math.round(percent)
        results.push({
          studentId: student.id,
          subjectId: `demo-subject-${student.c + 1}-${subject.code.toLowerCase()}`,
          examType: exam.examType,
          createdAt: examDate,
          marks,
          grade: gradeFor(marks),
        })
      })
    })
  })

  await prisma.$transaction(
    async (tx) => {
      await tx.user.createMany({ data: users })
      await tx.class.createMany({ data: classes })
      await tx.teacher.createMany({ data: teachers })
      await tx.teacherClass.createMany({ data: teacherClasses })
      await tx.subject.createMany({ data: subjects })
      await tx.parent.createMany({ data: parents })
      await tx.student.createMany({ data: students.map(({ c, ...student }) => student) })
      for (let i = 0; i < attendance.length; i += 1000) {
        await tx.attendance.createMany({ data: attendance.slice(i, i + 1000) })
      }
      await tx.result.createMany({ data: results })
    },
    { timeout: 60_000 }
  )

  console.log(`
Added an invented school: ${students.length} students, ${teachers.length} teachers, ${parents.length} parents,
${classes.length} classes, ${attendance.length} attendance records and ${results.length} marks.

Sign in with the password "${PASSWORD}" as:
  admin@lsls.test      school office
  teacher@lsls.test    teacher of two classes
  parent@lsls.test     parent of two children
  student@lsls.test    student
`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
