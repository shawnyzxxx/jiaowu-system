import type { User } from '../types'

const palette = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
const colleges = ['计算机学院', '电子与信息工程学院', '经济管理学院', '外国语学院', '机械工程学院', '数学与统计学院']

const classDefs = [
  { className: '软工2401', major: '软件工程', college: '计算机学院' },
  { className: '软工2402', major: '软件工程', college: '计算机学院' },
  { className: '计科2401', major: '计算机科学与技术', college: '计算机学院' },
  { className: '计科2402', major: '计算机科学与技术', college: '计算机学院' },
  { className: '通信2401', major: '通信工程', college: '电子与信息工程学院' },
  { className: '通信2402', major: '通信工程', college: '电子与信息工程学院' },
  { className: '电信2401', major: '电子信息工程', college: '电子与信息工程学院' },
  { className: '会计2401', major: '会计学', college: '经济管理学院' },
  { className: '会计2402', major: '会计学', college: '经济管理学院' },
  { className: '工商2401', major: '工商管理', college: '经济管理学院' },
  { className: '英语2401', major: '英语', college: '外国语学院' },
  { className: '日语2401', major: '日语', college: '外国语学院' },
  { className: '机械2401', major: '机械设计制造及其自动化', college: '机械工程学院' },
  { className: '车辆2401', major: '车辆工程', college: '机械工程学院' },
  { className: '数学2401', major: '数学与应用数学', college: '数学与统计学院' },
  { className: '统计2401', major: '统计学', college: '数学与统计学院' },
]

export const allClasses = classDefs.map(c => c.className)

export const demoAccounts = {
  student: { id: '2024010101', password: '123456' },
  teacher: { id: 'T2021001', password: '123456' },
  admin: { id: 'admin', password: 'admin123' },
}

function makeStudent(i: number): User {
  const d = classDefs[i % classDefs.length]
  return {
    id: `2024${String(1000 + i)}`,
    role: 'student',
    password: '123456',
    name: `学生${i + 1}`,
    college: d.college,
    major: d.major,
    className: d.className,
    admissionYear: 2021 + (i % 4),
    phone: `138${String(10000000 + i)}`,
    email: `s${i + 1}@example.edu.cn`,
    avatarColor: palette[i % palette.length],
    status: 'active',
  }
}

function makeTeacher(i: number): User {
  return {
    id: `T2021${String(i + 1).padStart(3, '0')}`,
    role: 'teacher',
    password: '123456',
    name: `教师${i + 1}`,
    college: colleges[i % colleges.length],
    title: i % 3 === 0 ? '教授' : '副教授',
    phone: `139${String(20000000 + i)}`,
    email: `t${i + 1}@example.edu.cn`,
    avatarColor: palette[i % palette.length],
    status: 'active',
  }
}

const admin: User = {
  id: 'admin',
  role: 'admin',
  password: 'admin123',
  name: '系统管理员',
  college: '教务处',
  phone: '13800000003',
  email: 'admin@example.edu.cn',
  avatarColor: '#18181b',
  status: 'active',
}

const students = Array.from({ length: 60 }, (_, i) => makeStudent(i))
const teachers = Array.from({ length: 15 }, (_, i) => makeTeacher(i))

students[0] = {
  ...students[0],
  id: '2024010101',
  name: '张明',
  college: '计算机学院',
  major: '软件工程',
  className: '软工2401',
  admissionYear: 2024,
  phone: '13800000001',
  email: 'zhangming@example.edu.cn',
}
teachers[0] = {
  ...teachers[0],
  id: 'T2021001',
  name: '李华',
  college: '计算机学院',
  title: '副教授',
  phone: '13800000002',
  email: 'lihua@example.edu.cn',
}

export const users: User[] = [admin, ...students, ...teachers]
