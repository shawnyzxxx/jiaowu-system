export interface CourseRow {
  id: number
  course_code: string
  course_name: string
  credit: number
  hours: number | null
  course_type: string | null
  teacher_id: string
  semester: string | null
}

export interface GradeRow {
  id: number
  student_id: string
  course_code: string
  course_name: string | null
  score: number
  grade_point: number
  grade_level: string | null
  semester: string | null
  teacher_id: string | null
}

export interface ScheduleRow {
  id: number
  course_code: string
  teacher_id: string
  class_name: string
  day_of_week: number
  start_slot: number
  end_slot: number
  weeks: string
  location: string
  course_name: string | null
  teacher_name: string | null
}

export interface NotificationRow {
  id: number
  title: string
  content: string
  target_role: string | null
  created_at: string | null
}

export interface RosterRow {
  student_id: string
  name: string
}

export interface StudentRow {
  id: number
  student_id: string
  name: string
  gender?: string | null
  class_name: string | null
  major: string | null
  college: string | null
  enrollment_year: number | null
  phone?: string | null
  email?: string | null
  status: string | null
}

export interface TeacherRow {
  id: number
  teacher_id: string
  name: string
  gender?: string | null
  title: string | null
  department: string | null
  phone?: string | null
  email?: string | null
}

export interface ParsedRow {
  student_id: string
  name: string
  score: number
}

export interface PdfImportResult {
  rows: ParsedRow[]
  count: number
  dryRun: boolean
  file: string
}

export interface AiImportRow {
  student_id: string
  name: string
  class_name: string
  course: string
  score: number
  semester: string
}

export interface AiImportResult {
  rows: AiImportRow[]
  count: number
  dryRun: boolean
}
