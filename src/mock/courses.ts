import type { Course } from '../types'

const colleges = ['计算机学院', '电子与信息工程学院', '经济管理学院', '外国语学院', '机械工程学院', '数学与统计学院']
const names = [
  '高等数学', '线性代数', '大学英语', '数据结构', '操作系统', '计算机网络', '数据库原理', '软件工程',
  '编译原理', '离散数学', '概率论与数理统计', '会计学原理', '宏观经济学', '机械制图', '电路分析', '信号与系统',
]

export const courses: Course[] = Array.from({ length: 40 }, (_, i) => ({
  id: `C${String(i + 1).padStart(3, '0')}`,
  code: `COURSE${String(i + 1).padStart(3, '0')}`,
  name: names[i % names.length],
  credits: (i % 4) + 1,
  college: colleges[i % colleges.length],
  teacherId: `T2021${String((i % 15) + 1).padStart(3, '0')}`,
}))
