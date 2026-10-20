import type { Notification } from '../types'

export const notifications: Notification[] = [
  {
    id: 'n1',
    title: '2024-2025学年第二学期选课通知',
    content: '选课时间：第1-2周，请同学们按时完成选课。',
    createdAt: '2026-02-20 09:00',
  },
  {
    id: 'n2',
    title: '期中教学检查安排',
    content: '第8周进行期中教学检查，请各学院做好准备。',
    createdAt: '2026-03-15 10:00',
  },
  {
    id: 'n3',
    title: '四六级考试报名',
    content: '全国大学英语四六级考试报名即将开始。',
    createdAt: '2026-03-01 08:30',
    targetRole: 'student',
  },
  {
    id: 'n4',
    title: '成绩录入截止提醒',
    content: '请各任课教师于第18周前完成成绩录入。',
    createdAt: '2026-05-10 14:00',
    targetRole: 'teacher',
  },
]
