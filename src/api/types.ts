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

export interface StudentRow {
  id: number
  student_id: string
  name: string
  class_name: string | null
  major: string | null
  college: string | null
  enrollment_year: number | null
  status: string | null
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
