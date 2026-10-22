import { defineStore } from 'pinia'
import type { CourseRow, GradeRow, PdfImportResult } from '../api/types'
import { useAuthStore } from './auth'
import * as gradesService from '../services/grades'

export const useGradesStore = defineStore('grades', {
  state: () => ({
    myGrades: [] as GradeRow[],
    courses: [] as CourseRow[],
    allCourses: [] as CourseRow[],
    teacherGrades: [] as GradeRow[],
    loading: false,
  }),
  actions: {
    async load() {
      const auth = useAuthStore()
      const user = auth.user
      if (!user) return
      this.loading = true
      try {
        this.allCourses = await gradesService.getAllCourses()
        if (user.role === 'student') {
          this.myGrades = await gradesService.getStudentGrades(user.id)
        } else if (user.role === 'teacher') {
          this.courses = this.allCourses.filter(c => c.teacher_id === user.id)
          this.teacherGrades = await gradesService.getTeacherGrades(user.id)
        } else {
          this.myGrades = await gradesService.getAllGrades()
        }
      } finally {
        this.loading = false
      }
    },
    async importPdf(form: FormData): Promise<PdfImportResult> {
      return gradesService.importPdf(form)
    },
    async importCsv(form: FormData): Promise<PdfImportResult> {
      return gradesService.importCsv(form)
    },
    async getRoster(courseCode: string, semesterId: string) {
      return gradesService.getRoster(courseCode, semesterId)
    },
    async reloadTeacherGrades() {
      const auth = useAuthStore()
      const user = auth.user
      if (user?.role === 'teacher') {
        this.teacherGrades = await gradesService.getTeacherGrades(user.id)
      }
    },
  },
})
