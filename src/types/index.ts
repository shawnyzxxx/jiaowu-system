export type Role = 'student' | 'teacher' | 'admin'
export type UserStatus = 'active' | 'disabled'
export type GradeStatus = 'draft' | 'published' | 'archived'
export type GradeLevel = '优秀' | '良好' | '中等' | '及格' | '不及格'

export interface User {
  id: string
  role: Role
  password?: string
  name: string
  college: string
  major?: string
  className?: string
  title?: string
  admissionYear?: number
  phone: string
  email: string
  avatarColor: string
  status: UserStatus
}

export interface Course {
  id: string
  code: string
  name: string
  credits: number
  college: string
  teacherId: string
}

export interface ScheduleEntry {
  id: string
  courseId: string
  teacherId: string
  classIds: string[]
  dayOfWeek: number
  startSlot: number
  endSlot: number
  weeks: string
  location: string
}

export interface Grade {
  id: string
  studentId: string
  courseId: string
  term: string
  score: number
  gpa: number
  status: GradeStatus
}

export interface Semester {
  id: string
  name: string
  order: number
  current: boolean
}

export interface Notification {
  id: string
  title: string
  content: string
  createdAt: string
  targetRole?: Role
}
