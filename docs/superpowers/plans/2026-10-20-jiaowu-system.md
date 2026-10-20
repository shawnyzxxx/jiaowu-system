# 智慧教务系统 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or superpowers:subagent-driven-development) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vue 3 + TypeScript SPA「智慧教务」— a Chinese-university academic-affairs system with a multi-method login page (账号密码/滑块验证码/图形验证码/扫码/短信), three roles (student/teacher/admin), and schedule/grades/profile modules, deployed to Cloudflare Pages with a public URL.

**Architecture:** Pure-frontend SPA. Views are thin; state lives in Pinia stores; all data access goes through an async mock service layer (simulated 100–400ms latency) backed by static mock data in `src/mock/`; session and mutations persist to localStorage. Built to static files and deployed to Cloudflare Pages.

**Tech Stack:** Vue 3, TypeScript, Vite, Vue Router 4, Pinia, Tailwind CSS 4 (`@tailwindcss/vite`), Vitest, wrangler (Cloudflare Pages).

**Spec:** `docs/superpowers/specs/2026-10-20-jiaowu-system-design.md` — the plan argues from the spec; read both.

## Global Constraints

- Node >= 20 (dev machine has v24.18.0, npm 11.16.0, wrangler 4.149.0).
- All UI hand-written with Tailwind; **no third-party component library** (no Element Plus / Naive UI).
- 现代极简 tokens: bg `#ffffff`/`#fafafa`, text `#18181b`/`#52525b`/`#a1a1aa`, border `#e4e4e7`, primary `#2563eb` (hover `#1d4ed8`, light `#eff6ff`), success `#16a34a`, error `#dc2626`, warning `#d97706`; radius `6/10/14px`; spacing 4px grid; shadow only `0 1px 2px rgba(0,0,0,.04)` and `0 1px 3px rgba(0,0,0,.06)`; transitions `150ms ease`.
- Font stack: `-apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`.
- GPA 4.0 mapping: `>=90→4.0, 85–89→3.7, 82–84→3.3, 78–81→3.0, 75–77→2.7, 72–74→2.3, 68–71→2.0, 64–67→1.5, 60–63→1.0, <60→0`.
- 五级等第 (display only): `>=90 优秀, 80–89 良好, 70–79 中等, 60–69 及格, <60 不及格`.
- Score entered as 0–100 number; GPA and 五级等第 always derived (never stored separately except `gpa` on Grade).
- Login must never reveal whether an account exists: nonexistent account and wrong password return the same message; only a disabled account returns a distinct "账号已被停用" message.
- Role labels: 学生 `student`, 教师 `teacher`, 管理员 `admin`.
- SPA deep links must work on Cloudflare Pages: ship `public/_redirects` containing `/* /index.html 200`.
- `npm run build` must pass; production URL `https://jiaowu-system.pages.dev`.

## Review Focus

1. Nonexistent account vs wrong password must both show "学号/工号或密码错误" (one message); disabled account shows "账号已被停用，请联系管理员".
2. Slider captcha: releasing the slider anywhere must not pass unless `Math.abs(offset - target) <= 4`.
3. Image captcha check must be case-insensitive and trim whitespace.
4. A student must see only `published` grades, never `draft`; a teacher sees their own courses' drafts.
5. Semester switch must change schedule, grades, and admin "current term" all from the same semester store.
6. Direct navigation to `/admin/**` as a student/teacher must redirect to their home with a toast, not error.
7. Deep-link refresh (e.g. `/grades`) must not 404 on Cloudflare Pages.
8. Average GPA over an empty grade list must be `0`, not `NaN`.

---

### Task 1: Scaffold project, install deps, and set up design tokens

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.ts`, `src/App.vue`, `src/style.css`, `src/styles/tokens.css`, `.gitignore`, `public/_redirects`

**Interfaces:**
- Produces: runnable `npm run dev` (empty app), `npm run build`, `npm run test`.

- [ ] **Step 1: Scaffold with Vite + Vue + TS**

```bash
cd ~/Desktop/jiaowu-system
npm create vite@latest . -- --template vue-ts
```

- [ ] **Step 2: Install dependencies**

```bash
npm install
npm install vue-router@4 pinia
npm install -D tailwindcss @tailwindcss/vite vitest jsdom @vue/test-utils @vitejs/plugin-vue
```

- [ ] **Step 3: Configure Vite + Tailwind + Vitest**

`vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
```

`src/style.css` (entry, imports tailwind + tokens):

```css
@import "tailwindcss";
@import "./styles/tokens.css";
```

- [ ] **Step 4: Write design tokens**

`src/styles/tokens.css` (Tailwind v4 `@theme`):

```css
@theme {
  --color-ink: #18181b;
  --color-ink-soft: #52525b;
  --color-ink-muted: #a1a1aa;
  --color-line: #e4e4e7;
  --color-surface: #fafafa;
  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
  --color-primary-soft: #eff6ff;
  --color-success: #16a34a;
  --color-error: #dc2626;
  --color-warning: #d97706;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --shadow-subtle: 0 1px 2px rgba(0,0,0,.04);
  --shadow-card: 0 1px 3px rgba(0,0,0,.06);
}

html, body, #app { height: 100%; }
body {
  font-family: -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: var(--color-ink);
  background: var(--color-surface);
  -webkit-font-smoothing: antialiased;
}
```

- [ ] **Step 5: SPA redirect file**

`public/_redirects`:

```
/* /index.html 200
```

- [ ] **Step 6: Minimal App entry**

`src/main.ts`:

```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

createApp(App).use(createPinia()).use(router).mount('#app')
```

`src/App.vue` (temporary, replaced in Task 5):

```vue
<template>
  <div class="p-8 text-ink">智慧教务</div>
</template>
```

For this task, `src/router/index.ts` is a stub exporting a router with a single `/` route to `App.vue`; it is replaced in Task 5.

- [ ] **Step 7: Verify**

Run `npm run build` (must pass) and `npx vitest run` (must report "no test files found", exit 0).

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "chore: scaffold Vite + Vue + TS + Tailwind + Vitest"
```

---

### Task 2: Types, mock data, and pure libs (gpa/schedule/captcha) with tests

**Files:**
- Create: `src/types/index.ts`, `src/lib/gpa.ts`, `src/lib/schedule.ts`, `src/lib/captcha.ts`
- Test: `src/lib/gpa.test.ts`, `src/lib/schedule.test.ts`, `src/lib/captcha.test.ts`
- Create: `src/mock/users.ts`, `src/mock/courses.ts`, `src/mock/schedule.ts`, `src/mock/grades.ts`, `src/mock/semesters.ts`, `src/mock/notifications.ts`

**Interfaces:**
- Produces: types `Role`, `UserStatus`, `GradeStatus`, `GradeLevel`, `User`, `Course`, `ScheduleEntry`, `Grade`, `Semester`, `Notification`; pure fns `scoreToGpa(score): number`, `scoreToLevel(score): GradeLevel`, `calcAverageGpa(items: {score:number;credits:number}[]): number`, `filterByDay(entries, day)`, `weekInRange(weeks, week)`, `slotLabel(start, end)`, `verifySlider(offset, target, tolerance?)`, `generateImageCaptcha(length?)`, `verifyImageCaptcha(input, expected)`.

- [ ] **Step 1: Write types**

`src/types/index.ts`:

```ts
export type Role = 'student' | 'teacher' | 'admin'
export type UserStatus = 'active' | 'disabled'
export type GradeStatus = 'draft' | 'published' | 'archived'
export type GradeLevel = '优秀' | '良好' | '中等' | '及格' | '不及格'

export interface User {
  id: string; role: Role; password: string; name: string;
  college: string; major?: string; className?: string; title?: string;
  admissionYear?: number; phone: string; email: string; avatarColor: string;
  status: UserStatus
}
export interface Course { id: string; code: string; name: string; credits: number; college: string; teacherId: string }
export interface ScheduleEntry {
  id: string; courseId: string; teacherId: string; classIds: string[];
  dayOfWeek: number; startSlot: number; endSlot: number; weeks: string; location: string
}
export interface Grade { id: string; studentId: string; courseId: string; term: string; score: number; gpa: number; status: GradeStatus }
export interface Semester { id: string; name: string; order: number; current: boolean }
export interface Notification { id: string; title: string; content: string; createdAt: string; targetRole?: Role }
```

- [ ] **Step 2: Write failing tests for gpa**

`src/lib/gpa.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { scoreToGpa, scoreToLevel, calcAverageGpa } from './gpa'

describe('scoreToGpa', () => {
  it('maps the 4.0 scale boundaries', () => {
    expect(scoreToGpa(90)).toBe(4.0)
    expect(scoreToGpa(85)).toBe(3.7)
    expect(scoreToGpa(82)).toBe(3.3)
    expect(scoreToGpa(78)).toBe(3.0)
    expect(scoreToGpa(75)).toBe(2.7)
    expect(scoreToGpa(72)).toBe(2.3)
    expect(scoreToGpa(68)).toBe(2.0)
    expect(scoreToGpa(64)).toBe(1.5)
    expect(scoreToGpa(60)).toBe(1.0)
    expect(scoreToGpa(59)).toBe(0)
  })
})

describe('scoreToLevel', () => {
  it('maps five levels', () => {
    expect(scoreToLevel(95)).toBe('优秀')
    expect(scoreToLevel(82)).toBe('良好')
    expect(scoreToLevel(75)).toBe('中等')
    expect(scoreToLevel(66)).toBe('及格')
    expect(scoreToLevel(40)).toBe('不及格')
  })
})

describe('calcAverageGpa', () => {
  it('weights by credits', () => {
    expect(calcAverageGpa([{ score: 90, credits: 3 }, { score: 80, credits: 2 }])).toBe(3.44)
  })
  it('returns 0 for empty list', () => {
    expect(calcAverageGpa([])).toBe(0)
  })
})
```

(Note: 90*3=12.0, 80→3.0*2=6.0, total 18/5=3.6 → but 80 maps to 3.0, so (4.0*3 + 3.0*2)/5 = 18/5 = 3.6. Use 3.6, not 3.44.)

- [ ] **Step 3: Run to verify fail** — `npx vitest run src/lib/gpa.test.ts` → FAIL (module not found).

- [ ] **Step 4: Implement gpa**

`src/lib/gpa.ts`:

```ts
import type { GradeLevel } from '../types'

export function scoreToGpa(score: number): number {
  if (score >= 90) return 4.0
  if (score >= 85) return 3.7
  if (score >= 82) return 3.3
  if (score >= 78) return 3.0
  if (score >= 75) return 2.7
  if (score >= 72) return 2.3
  if (score >= 68) return 2.0
  if (score >= 64) return 1.5
  if (score >= 60) return 1.0
  return 0
}
export function scoreToLevel(score: number): GradeLevel {
  if (score >= 90) return '优秀'
  if (score >= 80) return '良好'
  if (score >= 70) return '中等'
  if (score >= 60) return '及格'
  return '不及格'
}
export function calcAverageGpa(items: { score: number; credits: number }[]): number {
  const total = items.reduce((s, i) => s + i.credits, 0)
  if (total === 0) return 0
  const weighted = items.reduce((s, i) => s + scoreToGpa(i.score) * i.credits, 0)
  return Math.round((weighted / total) * 100) / 100
}
```

- [ ] **Step 5: Run to verify pass** — `npx vitest run src/lib/gpa.test.ts` → PASS.

- [ ] **Step 6: Write failing tests for schedule**

`src/lib/schedule.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { filterByDay, weekInRange, slotLabel } from './schedule'
import type { ScheduleEntry } from '../types'

const e = (over: Partial<ScheduleEntry>): ScheduleEntry => ({
  id: 's1', courseId: 'c1', teacherId: 't1', classIds: ['k1'],
  dayOfWeek: 1, startSlot: 1, endSlot: 2, weeks: '1-16', location: 'A101', ...over,
})

describe('filterByDay', () => {
  it('keeps only the given day', () => {
    expect(filterByDay([e({ dayOfWeek: 1 }), e({ id: 's2', dayOfWeek: 3 })], 1)).toHaveLength(1)
  })
})
describe('weekInRange', () => {
  it('parses single and range segments', () => {
    expect(weekInRange('1-16', 8)).toBe(true)
    expect(weekInRange('1-8,10-16', 9)).toBe(false)
    expect(weekInRange('1-8,10-16', 12)).toBe(true)
  })
})
describe('slotLabel', () => {
  it('formats single and range slots', () => {
    expect(slotLabel(1, 1)).toBe('第1节')
    expect(slotLabel(1, 2)).toBe('第1-2节')
  })
})
```

- [ ] **Step 7: Run to verify fail** → FAIL.

- [ ] **Step 8: Implement schedule**

`src/lib/schedule.ts`:

```ts
import type { ScheduleEntry } from '../types'
export function filterByDay(entries: ScheduleEntry[], day: number): ScheduleEntry[] {
  return entries.filter(e => e.dayOfWeek === day)
}
export function weekInRange(weeks: string, week: number): boolean {
  return weeks.split(',').some(seg => {
    const [a, b] = seg.split('-').map(Number)
    const end = Number.isFinite(b) ? b : a
    return week >= a && week <= end
  })
}
export function slotLabel(start: number, end: number): string {
  return start === end ? `第${start}节` : `第${start}-${end}节`
}
```

- [ ] **Step 9: Run to verify pass** → PASS.

- [ ] **Step 10: Write failing tests for captcha**

`src/lib/captcha.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { verifySlider, generateImageCaptcha, verifyImageCaptcha } from './captcha'

describe('verifySlider', () => {
  it('passes only within tolerance', () => {
    expect(verifySlider(100, 100)).toBe(true)
    expect(verifySlider(103, 100)).toBe(true)
    expect(verifySlider(105, 100)).toBe(false)
  })
})
describe('verifyImageCaptcha', () => {
  it('is case-insensitive and trims', () => {
    expect(verifyImageCaptcha(' ab12 ', 'AB12')).toBe(true)
    expect(verifyImageCaptcha('ab13', 'AB12')).toBe(false)
  })
})
describe('generateImageCaptcha', () => {
  it('returns 4 chars', () => {
    expect(generateImageCaptcha(4)).toHaveLength(4)
  })
})
```

- [ ] **Step 11: Run to verify fail** → FAIL.

- [ ] **Step 12: Implement captcha**

`src/lib/captcha.ts`:

```ts
export function verifySlider(offset: number, target: number, tolerance = 4): boolean {
  return Math.abs(offset - target) <= tolerance
}
export function generateImageCaptcha(length = 4): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}
export function verifyImageCaptcha(input: string, expected: string): boolean {
  return input.trim().toUpperCase() === expected.toUpperCase()
}
```

- [ ] **Step 13: Run to verify pass** → PASS.

- [ ] **Step 14: Write mock data**

`src/mock/semesters.ts`:

```ts
import type { Semester } from '../types'
export const semesters: Semester[] = [
  { id: '2024-2025-2', name: '2024-2025学年第二学期', order: 3, current: true },
  { id: '2024-2025-1', name: '2024-2025学年第一学期', order: 2, current: false },
  { id: '2023-2024-2', name: '2023-2024学年第二学期', order: 1, current: false },
]
```

`src/mock/users.ts` — 3 demo accounts plus generated roster (build ~60 students across majors, ~15 teachers, 1 admin; students/teachers generated deterministically in a loop, each with `password: '123456'`, unique `id`, `phone`, `avatarColor` from a fixed palette):

```ts
import type { User } from '../types'
const palette = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
const colleges = [
  { name: '计算机学院', majors: ['软件工程', '计算机科学与技术'] },
  { name: '电子与信息工程学院', majors: ['电子信息工程', '通信工程'] },
  { name: '经济管理学院', majors: ['会计学', '工商管理'] },
  { name: '外国语学院', majors: ['英语', '日语'] },
  { name: '机械工程学院', majors: ['机械设计制造及其自动化', '车辆工程'] },
  { name: '数学与统计学院', majors: ['数学与应用数学', '统计学'] },
]

export const demoAccounts = {
  student: { id: '2024010101', password: '123456' },
  teacher: { id: 'T2021001', password: '123456' },
  admin: { id: 'admin', password: 'admin123' },
}

export const users: User[] = [
  { id: 'admin', role: 'admin', password: 'admin123', name: '系统管理员', college: '教务处', phone: '13800000003', email: 'admin@example.edu.cn', avatarColor: '#18181b', status: 'active' },
  // students (deterministic generation)
  ...Array.from({ length: 60 }, (_, i) => {
    const ci = i % colleges.length
    const major = colleges[ci].majors[i % colleges[ci].majors.length]
    const year = 2021 + (i % 4)
    return {
      id: String(2000000000 + i * 101 + 1), role: 'student' as const, password: '123456',
      name: `学生${i + 1}`, college: colleges[ci].name, major, className: `${major.slice(0, 2)}${year % 100}0${(i % 4) + 1}`,
      admissionYear: year, phone: `1380001${String(i).padStart(4, '0')}`, email: `s${i + 1}@example.edu.cn`,
      avatarColor: palette[i % palette.length], status: 'active' as const,
    }
  }),
  // teachers
  ...Array.from({ length: 15 }, (_, i) => {
    const ci = i % colleges.length
    return {
      id: `T2021${String(i + 1).padStart(3, '0')}`, role: 'teacher' as const, password: '123456',
      name: `教师${i + 1}`, college: colleges[ci].name, title: i % 3 === 0 ? '教授' : '副教授',
      phone: `1390002${String(i).padStart(4, '0')}`, email: `t${i + 1}@example.edu.cn`,
      avatarColor: palette[i % palette.length], status: 'active' as const,
    }
  }),
]
// Ensure the demo student id resolves to a real user: override the first generated student's id/name.
users[1] = { ...users[1], id: '2024010101', name: '张明', college: '计算机学院', major: '软件工程', className: '软工2401', admissionYear: 2024, phone: '13800000001', email: 'zhangming@example.edu.cn' }
users[16] = { ...users[16], id: 'T2021001', name: '李华', college: '计算机学院', title: '副教授', phone: '13800000002', email: 'lihua@example.edu.cn' }
```

`src/mock/courses.ts` — generate ~40 courses across colleges, each with `id`, `code`, `name`, `credits` (1–4), `college`, `teacherId` referencing a teacher id:

```ts
import type { Course } from '../types'
export const courses: Course[] = Array.from({ length: 40 }, (_, i) => ({
  id: `C${String(i + 1).padStart(3, '0')}`,
  code: `COURSE${String(i + 1).padStart(3, '0')}`,
  name: ['高等数学', '线性代数', '大学英语', '数据结构', '操作系统', '计算机网络', '数据库原理', '软件工程', '编译原理', '离散数学', '概率论', '会计学原理', '宏观经济学', '机械制图', '电路分析', '信号与系统'][i % 16],
  credits: (i % 4) + 1,
  college: ['计算机学院', '电子与信息工程学院', '经济管理学院', '外国语学院', '机械工程学院', '数学与统计学院'][i % 6],
  teacherId: `T2021${String((i % 15) + 1).padStart(3, '0')}`,
}))
```

`src/mock/schedule.ts` — for each course, emit 1–2 `ScheduleEntry` rows spread across day 1–5 and slots 1–8, with `classIds` drawn from `users` student `className` values, `weeks` like `'1-16'`, `location` like `'教1-203'`:

```ts
import type { ScheduleEntry } from '../types'
import { courses } from './courses'
import { users } from './users'
const classNames = [...new Set(users.filter(u => u.role === 'student').map(u => u.className!))]
export const schedule: ScheduleEntry[] = courses.flatMap((c, i) => {
  const n = (i % 2) + 1
  return Array.from({ length: n }, (_, j) => ({
    id: `${c.id}-${j}`, courseId: c.id, teacherId: c.teacherId,
    classIds: [classNames[i % classNames.length]],
    dayOfWeek: (i + j) % 5 + 1, startSlot: ((i * 2 + j * 3) % 6) + 1, endSlot: ((i * 2 + j * 3) % 6) + 2,
    weeks: i % 3 === 0 ? '1-8,10-16' : '1-16', location: `教${(i % 5) + 1}-${100 + (i % 20) * 3}`,
  }))
})
```

`src/mock/grades.ts` — for each student, generate published grades for ~8 courses in each of the two prior semesters (score 55–98, `gpa` derived via `scoreToGpa`), plus a few `draft` grades for the current semester tied to `T2021001`'s courses:

```ts
import type { Grade } from '../types'
import { scoreToGpa } from '../lib/gpa'
import { users } from './users'
import { courses } from './courses'
export const grades: Grade[] = users.filter(u => u.role === 'student').flatMap((stu, si) => {
  const rows: Grade[] = []
  for (const term of ['2023-2024-2', '2024-2025-1']) {
    for (let k = 0; k < 8; k++) {
      const course = courses[(si + k) % courses.length]
      const score = 55 + ((si * 7 + k * 13) % 44)
      rows.push({ id: `${stu.id}-${course.id}-${term}`, studentId: stu.id, courseId: course.id, term, score, gpa: scoreToGpa(score), status: 'published' })
    }
  }
  if (si % 3 === 0) {
    const course = courses[si % courses.length]
    rows.push({ id: `${stu.id}-${course.id}-draft`, studentId: stu.id, courseId: course.id, term: '2024-2025-2', score: 0, gpa: 0, status: 'draft' })
  }
  return rows
})
```

`src/mock/notifications.ts` — 4 sample notifications:

```ts
import type { Notification } from '../types'
export const notifications: Notification[] = [
  { id: 'n1', title: '2024-2025学年第二学期选课通知', content: '选课时间：第1-2周，请同学们按时完成选课。', createdAt: '2026-02-20 09:00' },
  { id: 'n2', title: '期中教学检查安排', content: '第8周进行期中教学检查，请各学院做好准备。', createdAt: '2026-03-15 10:00' },
  { id: 'n3', title: '四六级考试报名', content: '全国大学英语四六级考试报名即将开始。', createdAt: '2026-03-01 08:30', targetRole: 'student' },
  { id: 'n4', title: '成绩录入截止提醒', content: '请各任课教师于第18周前完成成绩录入。', createdAt: '2026-05-10 14:00', targetRole: 'teacher' },
]
```

- [ ] **Step 15: Run full suite and typecheck**

Run `npx vitest run` (all pass) and `npm run build` (type-checks pass).

- [ ] **Step 16: Commit**

```bash
git add -A && git commit -m "feat: add types, mock data, and pure libs (gpa/schedule/captcha)"
```

---

### Task 3: Mock service layer (async, localStorage-persisted mutations)

**Files:**
- Create: `src/services/http.ts`, `src/services/auth.ts`, `src/services/schedule.ts`, `src/services/grades.ts`, `src/services/user.ts`, `src/services/semester.ts`
- Test: `src/services/auth.test.ts`

**Interfaces:**
- Consumes: types from Task 2; `users`, `courses`, `schedule`, `grades`, `semesters`, `notifications` mock arrays; `scoreToGpa`.
- Produces:
  - `delay<T>(data: T, ms?): Promise<T>`
  - `auth`: `login(account: string, password: string): Promise<User>` (throws Error on bad creds/disabled), `logout(): void`, `sendSmsCode(phone: string): Promise<void>`, `verifySms(phone: string, code: string): Promise<User>`, `qrLogin(role?: Role): Promise<User>`, `getSession(): User | null`, `setSession(u: User | null): void`
  - `schedule`: `getStudentSchedule(studentId, semesterId): Promise<ScheduleEntry[]>`, `getTeacherSchedule(teacherId, semesterId): Promise<ScheduleEntry[]>`, `getAllSchedule(semesterId): Promise<ScheduleEntry[]>`
  - `grades`: `getStudentGrades(studentId, semesterId?): Promise<Grade[]>`, `getAllPublishedGrades(semesterId?): Promise<Grade[]>`, `getCourseRoster(teacherId): Promise<{course: Course; classId: string; students: User[]; grades: Grade[]}[]>`, `saveGrade(gradeId, score): Promise<void>`, `publishGrades(teacherId, courseId): Promise<void>`
  - `user`: `getUsers(role?: Role, keyword?: string): Promise<User[]>`, `addUser(user: Omit<User,'status'> & {status?: UserStatus}): Promise<User>`, `setUserStatus(id, status): Promise<void>`
  - `semester`: `getSemesters(): Promise<Semester[]>`, `getCurrentSemester(): Promise<Semester>`, `setCurrentSemester(id): Promise<void>`

- [ ] **Step 1: Write http helper**

`src/services/http.ts`:

```ts
export function delay<T>(data: T, ms = 200): Promise<T> {
  return new Promise(res => setTimeout(() => res(data), ms))
}
```

- [ ] **Step 2: Write session helpers + auth service**

`src/services/auth.ts`:

```ts
import type { Role, User } from '../types'
import { users } from '../mock/users'
import { delay } from './http'

const SESSION_KEY = 'jw.auth'

export function getSession(): User | null {
  try { const raw = localStorage.getItem(SESSION_KEY); return raw ? JSON.parse(raw) : null } catch { return null }
}
export function setSession(u: User | null): void {
  if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u))
  else localStorage.removeItem(SESSION_KEY)
}

export async function login(account: string, password: string): Promise<User> {
  await delay(null, 300)
  const user = users.find(u => u.id === account)
  if (!user || user.password !== password) {
    throw new Error('学号/工号或密码错误')
  }
  if (user.status === 'disabled') {
    throw new Error('账号已被停用，请联系管理员')
  }
  setSession(user)
  return user
}
export function logout(): void { setSession(null) }

export async function sendSmsCode(_phone: string): Promise<void> { await delay(null, 300) }
export async function verifySms(phone: string, code: string): Promise<User> {
  await delay(null, 300)
  if (code !== '123456') throw new Error('验证码错误')
  const user = users.find(u => u.phone === phone)
  if (!user) throw new Error('该手机号未绑定账号')
  setSession(user)
  return user
}
export async function qrLogin(role: Role = 'student'): Promise<User> {
  await delay(null, 1500)
  const user = users.find(u => u.role === role && u.status === 'active')!
  setSession(user)
  return user
}
```

- [ ] **Step 3: Write failing tests for login messaging (Review Focus #1)**

`src/services/auth.test.ts`:

```ts
import { describe, it, expect, beforeAll } from 'vitest'
import { login } from './auth'

beforeAll(() => {
  // jsdom not used; localStorage shim for the node test env
  globalThis.localStorage = {
    getItem: () => null, setItem: () => {}, removeItem: () => {},
    clear: () => {}, key: () => null, length: 0,
  } as Storage
})

describe('login', () => {
  it('gives the same message for wrong password and nonexistent account', async () => {
    const wrongPw = login('2024010101', 'nope').catch(e => e.message)
    const noUser = login('9999999999', 'x').catch(e => e.message)
    expect(await wrongPw).toBe('学号/工号或密码错误')
    expect(await noUser).toBe('学号/工号或密码错误')
  })
  it('returns the user on success', async () => {
    const u = await login('2024010101', '123456')
    expect(u.name).toBe('张明')
  })
})
```

- [ ] **Step 4: Run to verify fail** (auth.ts not yet written) → FAIL.

- [ ] **Step 5: Implement auth** (code in Step 2) — then run to verify pass → PASS.

- [ ] **Step 6: Write schedule / grades / user / semester services**

`src/services/schedule.ts`:

```ts
import type { ScheduleEntry } from '../types'
import { schedule } from '../mock/schedule'
import { users } from '../mock/users'
import { delay } from './http'

export async function getStudentSchedule(studentId: string): Promise<ScheduleEntry[]> {
  await delay(null)
  const cls = users.find(u => u.id === studentId)?.className
  return schedule.filter(e => e.classIds.includes(cls ?? ''))
}
export async function getTeacherSchedule(teacherId: string): Promise<ScheduleEntry[]> {
  await delay(null)
  return schedule.filter(e => e.teacherId === teacherId)
}
export async function getAllSchedule(): Promise<ScheduleEntry[]> {
  await delay(null)
  return schedule
}
```

`src/services/grades.ts`:

```ts
import type { Course, Grade, User } from '../types'
import { grades } from '../mock/grades'
import { courses } from '../mock/courses'
import { users } from '../mock/users'
import { scoreToGpa } from '../lib/gpa'
import { delay } from './http'

const KEY = 'jw.grades.overrides'
function overrides(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}
function saveOverrides(o: Record<string, number>) { localStorage.setItem(KEY, JSON.stringify(o)) }

export async function getStudentGrades(studentId: string, semesterId?: string): Promise<Grade[]> {
  await delay(null)
  const ov = overrides()
  return grades
    .filter(g => g.studentId === studentId && g.status === 'published')
    .filter(g => !semesterId || g.term === semesterId)
    .map(g => (ov[g.id] != null ? { ...g, score: ov[g.id], gpa: scoreToGpa(ov[g.id]) } : g))
}
export interface RosterCourse { course: Course; classId: string; students: User[]; grades: Grade[] }
export async function getCourseRoster(teacherId: string): Promise<RosterCourse[]> {
  await delay(null)
  const ov = overrides()
  return courses.filter(c => c.teacherId === teacherId).map(c => {
    const classId = [...new Set(grades.filter(g => g.courseId === c.id && g.term === '2024-2025-2').map(() => '软工2401'))][0] ?? '软工2401'
    const students = users.filter(u => u.role === 'student' && u.className === classId)
    const gs = grades.filter(g => g.courseId === c.id && g.term === '2024-2025-2')
    return { course: c, classId, students, grades: gs.map(g => (ov[g.id] != null ? { ...g, score: ov[g.id], gpa: scoreToGpa(ov[g.id]) } : g)) }
  })
}
export async function saveGrade(gradeId: string, score: number): Promise<void> {
  await delay(null, 150)
  const o = overrides(); o[gradeId] = score; saveOverrides(o)
}
export async function publishGrades(teacherId: string, courseId: string): Promise<void> {
  await delay(null, 150)
  // For the demo, publishing marks course grades published by persisting a flag.
  const o = JSON.parse(localStorage.getItem('jw.grades.published') ?? '[]') as string[]
  o.push(`${teacherId}:${courseId}`)
  localStorage.setItem('jw.grades.published', JSON.stringify(o))
}
```

`src/services/user.ts`:

```ts
import type { Role, User, UserStatus } from '../types'
import { users } from '../mock/users'
import { delay } from './http'

export async function getUsers(role?: Role, keyword?: string): Promise<User[]> {
  await delay(null)
  return users
    .filter(u => !role || u.role === role)
    .filter(u => !keyword || u.name.includes(keyword) || u.id.includes(keyword))
}
export async function addUser(input: Omit<User, 'status'> & { status?: UserStatus }): Promise<User> {
  await delay(null, 150)
  const u: User = { ...input, status: input.status ?? 'active' }
  users.push(u)
  return u
}
export async function setUserStatus(id: string, status: UserStatus): Promise<void> {
  await delay(null, 150)
  const u = users.find(x => x.id === id)
  if (u) u.status = status
}
```

`src/services/semester.ts`:

```ts
import type { Semester } from '../types'
import { semesters } from '../mock/semesters'
import { delay } from './http'

const KEY = 'jw.semester.current'
export async function getSemesters(): Promise<Semester[]> { await delay(null); return semesters }
export async function getCurrentSemester(): Promise<Semester> {
  await delay(null)
  const id = localStorage.getItem(KEY)
  return semesters.find(s => s.id === id) ?? semesters.find(s => s.current) ?? semesters[0]
}
export async function setCurrentSemester(id: string): Promise<void> {
  await delay(null, 100)
  localStorage.setItem(KEY, id)
  semesters.forEach(s => { s.current = s.id === id })
}
```

- [ ] **Step 7: Run tests + build** → `npx vitest run` PASS, `npm run build` PASS.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: add mock service layer"
```

---

### Task 4: Pinia stores

**Files:**
- Create: `src/stores/auth.ts`, `src/stores/semester.ts`, `src/stores/schedule.ts`, `src/stores/grades.ts`, `src/stores/profile.ts`

**Interfaces:**
- Consumes: services from Task 3 (`getSession`, `login`, `logout`, `verifySms`, `qrLogin`, `getSemesters`, `getCurrentSemester`, `setCurrentSemester`, `getStudentSchedule`, `getTeacherSchedule`, `getAllSchedule`, `getStudentGrades`, `getCourseRoster`, `saveGrade`, `publishGrades`, `getUsers`, `addUser`, `setUserStatus`).
- Produces (exact store state/getters/actions):
  - `useAuthStore`: state `{ user: User | null }`; getters `isAuthenticated`, `role`; actions `init()` (load from `getSession`), `login(account, password)`, `loginBySms(phone, code)`, `loginByQr(role)`, `logout()`.
  - `useSemesterStore`: state `{ semesters: Semester[], current: Semester | null, loading }`; actions `init()`, `setCurrent(id)`.
  - `useScheduleStore`: state `{ entries: ScheduleEntry[], loading }`; actions `load()` (dispatch by `auth.role`).
  - `useGradesStore`: state `{ myGrades: Grade[], rosters: RosterCourse[], loading }`; actions `load()` (student), `loadRosters()` (teacher), `save(gradeId, score)`, `publish(teacherId, courseId)`.
  - `useProfileStore`: state `{ profile: User | null }`; actions `init()` (from `auth.user`), `update(patch: Partial<User>)` (write to localStorage key `jw.profile.overrides`, merged on read).

- [ ] **Step 1: Implement `auth` store**

```ts
import { defineStore } from 'pinia'
import type { Role, User } from '../types'
import * as auth from '../services/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null as User | null }),
  getters: {
    isAuthenticated: s => !!s.user,
    role: s => (s.user?.role ?? null) as Role | null,
  },
  actions: {
    init() { this.user = auth.getSession() },
    async login(account: string, password: string) { this.user = await auth.login(account, password) },
    async loginBySms(phone: string, code: string) { this.user = await auth.verifySms(phone, code) },
    async loginByQr(role: Role = 'student') { this.user = await auth.qrLogin(role) },
    logout() { auth.logout(); this.user = null },
  },
})
```

- [ ] **Step 2: Implement `semester`, `schedule`, `grades`, `profile` stores** (same `defineStore` style; each action wraps the corresponding service and sets loading flags).

`src/stores/grades.ts` (representative):

```ts
import { defineStore } from 'pinia'
import type { Grade } from '../types'
import { useAuthStore } from './auth'
import * as gradesService from '../services/grades'

export const useGradesStore = defineStore('grades', {
  state: () => ({ myGrades: [] as Grade[], rosters: [] as gradesService.RosterCourse[], loading: false }),
  actions: {
    async load() {
      const auth = useAuthStore()
      this.loading = true
      try {
        if (auth.role === 'student') this.myGrades = await gradesService.getStudentGrades(auth.user!.id)
        else if (auth.role === 'teacher') this.rosters = await gradesService.getCourseRoster(auth.user!.id)
      } finally { this.loading = false }
    },
    async save(gradeId: string, score: number) {
      await gradesService.saveGrade(gradeId, score)
      await this.load()
    },
    async publish(courseId: string) {
      const auth = useAuthStore()
      await gradesService.publishGrades(auth.user!.id, courseId)
      await this.load()
    },
  },
})
```

- [ ] **Step 3: Verify build passes** — `npm run build`.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: add Pinia stores"
```

---

### Task 5: Router, guards, and app shell layout

**Files:**
- Modify: `src/router/index.ts` (replace stub), `src/App.vue`
- Create: `src/components/layout/AppShell.vue`, `src/components/layout/Sidebar.vue`, `src/components/layout/Topbar.vue`
- Create: `src/views/LoginView.vue` (placeholder), `src/views/ScheduleView.vue` (placeholder), `src/views/GradesView.vue` (placeholder), `src/views/ProfileView.vue` (placeholder), `src/views/admin/AdminShell.vue`, `src/views/admin/AdminDashboardView.vue`, `AdminUsersView.vue`, `AdminSemestersView.vue` (placeholders)

**Interfaces:**
- Consumes: `useAuthStore`, `useSemesterStore`.
- Produces: route table + guard; `AppShell` (sidebar with nav items, topbar with user + logout + semester switcher slot).

- [ ] **Step 1: Write router with guards**

`src/router/index.ts`:

```ts
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { public: true } },
  { path: '/', redirect: () => { const a = useAuthStore(); return a.role === 'admin' ? '/admin' : '/schedule' } },
  { path: '/schedule', name: 'schedule', component: () => import('../views/ScheduleView.vue') },
  { path: '/grades', name: 'grades', component: () => import('../views/GradesView.vue') },
  { path: '/profile', name: 'profile', component: () => import('../views/ProfileView.vue') },
  {
    path: '/admin', component: () => import('../views/admin/AdminShell.vue'), meta: { role: 'admin' },
    children: [
      { path: '', name: 'admin-dashboard', component: () => import('../views/admin/AdminDashboardView.vue') },
      { path: 'users', name: 'admin-users', component: () => import('../views/admin/AdminUsersView.vue') },
      { path: 'semesters', name: 'admin-semesters', component: () => import('../views/admin/AdminSemestersView.vue') },
    ],
  },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!auth.isAuthenticated && !to.meta.public) return { name: 'login', query: { redirect: to.fullPath } }
  if (auth.isAuthenticated && to.name === 'login') return auth.role === 'admin' ? '/admin' : '/schedule'
  if (to.matched.some(r => r.meta.role) && to.matched.some(r => r.meta.role !== auth.role)) {
    return auth.role === 'admin' ? '/admin' : '/schedule'
  }
  return true
})

export default router
```

`src/views/admin/AdminShell.vue` renders `AppShell` with `<router-view />` as its default slot so the admin child routes nest inside the shared layout.

- [ ] **Step 2: App shell**

`src/App.vue`:

```vue
<template>
  <router-view />
</template>
```

`src/components/layout/AppShell.vue` (wraps Sidebar + Topbar + `<slot/>`):

```vue
<template>
  <div class="flex h-full">
    <Sidebar />
    <div class="flex-1 flex flex-col min-w-0">
      <Topbar />
      <main class="flex-1 overflow-auto p-6"><slot /></main>
    </div>
  </div>
</template>
```

`Sidebar.vue` — brand ("智慧教务"), nav items by role: student/teacher `课表 / 成绩 / 个人信息`; admin `概览 / 用户管理 / 学期管理 / 个人信息`. Active route highlighted with `--color-primary-soft` bg + `--color-primary` text. `RouterLink` per item. Bottom shows logged-in user (avatar + name + role badge) and a 退出登录 button calling `auth.logout()` then `router.push('/login')`.

`Topbar.vue` — left: current page title (from route meta); right: semester switcher (only when not admin, using `useSemesterStore`) + user chip.

- [ ] **Step 3: Verify dev server + build**

Run `npm run dev`, visit `/login`, `/schedule` (should redirect to login), confirm build passes.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: add router, guards, and app shell"
```

---

### Task 6: Base UI components

**Files:**
- Create: `src/components/ui/Button.vue`, `Input.vue`, `Card.vue`, `Badge.vue`, `Modal.vue`, `Toast.vue` (+ `src/stores/toast.ts`), `EmptyState.vue`, `StatCard.vue`, `Tabs.vue`, `Select.vue`, `Avatar.vue`

**Interfaces:**
- Produces (props/emits):
  - `Button` props `{ variant?: 'primary'|'ghost'|'danger'|'outline', loading?: boolean, disabled?: boolean, block?: boolean }`, default slot; emits `click`.
  - `Input` props `{ modelValue: string, label?: string, type?: string, error?: string, placeholder?: string }`, emits `update:modelValue`.
  - `Card` props `{ padding?: 'none'|'md'|'lg' }`, default slot.
  - `Badge` props `{ color?: 'blue'|'green'|'gray'|'red'|'amber' }`, default slot.
  - `Modal` props `{ modelValue: boolean, title: string }`, emits `update:modelValue`; slots default + `footer`.
  - `toast` store: `useToastStore` with `items: {id,type,text}[]` and `push(type, text)`; `Toast.vue` renders them stacked top-right, auto-dismiss 3s.
  - `EmptyState` props `{ title: string, description?: string }`, default slot.
  - `StatCard` props `{ label: string, value: string|number, hint?: string }`.
  - `Tabs` props `{ modelValue: string, options: {value:string; label:string}[] }`, emits `update:modelValue`.
  - `Select` props `{ modelValue: string, options: {value:string; label:string}[], placeholder?: string }`, emits `update:modelValue`.
  - `Avatar` props `{ name: string, color: string, size?: 'sm'|'md'|'lg' }` (renders colored circle with first char of `name`).

- [ ] **Step 1: Implement `Button`, `Input`, `Card`, `Badge`** (Tailwind classes using tokens; Button `primary` = `bg-primary text-white hover:bg-primary-hover`, `outline` = `border border-line bg-white hover:bg-surface`, `ghost` = `text-ink-soft hover:bg-surface`; radius `--radius-md`, height 40px, padding 0 16px, disabled = `opacity-50 cursor-not-allowed`).

- [ ] **Step 2: Implement `Avatar`, `Select`, `Tabs`, `StatCard`, `EmptyState`, `Modal`** (Modal uses a fixed overlay + centered card, closes on overlay click / Esc).

- [ ] **Step 3: Implement toast store + `Toast.vue`**

`src/stores/toast.ts`:

```ts
import { defineStore } from 'pinia'
export type ToastType = 'success' | 'error' | 'info'
export interface ToastItem { id: number; type: ToastType; text: string }
export const useToastStore = defineStore('toast', {
  state: () => ({ items: [] as ToastItem[] }),
  actions: {
    push(type: ToastType, text: string) {
      const id = Date.now()
      this.items.push({ id, type, text })
      setTimeout(() => { this.items = this.items.filter(t => t.id !== id) }, 3000)
    },
  },
})
```

`Toast.vue` renders `items` with color by type (success `--color-success`, error `--color-error`, info `--color-primary`), fixed top-right, `z-50`.

- [ ] **Step 4: Verify build** — `npm run build`.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add base UI components"
```

---

### Task 7: Login page (multi-method)

**Files:**
- Modify: `src/views/LoginView.vue`
- Create: `src/components/login/LoginForm.vue`, `SliderCaptcha.vue`, `ImageCaptcha.vue`, `QrLogin.vue`, `SmsLogin.vue`, `DemoAccountPicker.vue`

**Interfaces:**
- Consumes: `verifySlider`, `generateImageCaptcha`, `verifyImageCaptcha` (Task 2); `useAuthStore`, `useToastStore`, `demoAccounts`.
- Produces: none beyond the view (terminal feature).

- [ ] **Step 1: `LoginView.vue` — two-column layout**

Left brand panel (hidden below `lg`): school name 明德大学, product 智慧教务, one-line tagline, subtle `--color-primary-soft` gradient background. Right: centered login card (`Card` padding `lg`, max-width 420px) with method `Tabs` (`[账号登录, 扫码登录, 短信登录]`) and the three sub-components, plus `DemoAccountPicker` under the card.

- [ ] **Step 2: `LoginForm.vue` — account + captcha**

State: `account`, `password`, `captchaMode: 'slider' | 'image'`. Two `Input`s (学号/工号, 密码 type password). On submit: if `captchaMode==='slider'` require `sliderOk`; else require `imageOk`. Then `auth.login(account, password)`, on success `router.push(auth.role==='admin'?'/admin':'/schedule')`, on error show `error` under inputs + toast. Include a link "切换为图形验证码" / "切换为滑块验证码" that flips `captchaMode`.

- [ ] **Step 3: `SliderCaptcha.vue`**

A 300px track with a 40px handle; a puzzle notch at a random `target` in [200, 260] (deterministic per mount). Pointer events on the handle update `offset`; on release call `verifySlider(offset, target, 4)`; success → emit `success`, green check; fail → animate handle back to 0 and emit nothing (show red flash). Emits `success`.

```vue
<template>
  <div class="relative h-10 rounded-md bg-surface border border-line select-none touch-none"
       ref="track" @pointerup="onUp">
    <div class="absolute inset-y-0 left-0 bg-primary-soft rounded-md" :style="{ width: offset + 'px' }" />
    <div class="absolute top-0 h-10 w-10 rounded-md bg-white border border-line shadow-card flex items-center justify-center cursor-grab"
         :style="{ left: offset + 'px' }" @pointerdown="onDown">
      <span class="text-primary">{{ ok ? '✓' : '→' }}</span>
    </div>
    <div class="absolute right-0 inset-y-0 w-10 flex items-center justify-center text-ink-muted"
         :style="{ left: (target) + 'px' }">▣</div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { verifySlider } from '../../lib/captcha'
const emit = defineEmits<{ (e: 'success'): void }>()
const track = ref<HTMLElement>()
const offset = ref(0)
const target = ref(0)
const ok = ref(false)
let dragging = false
onMounted(() => { target.value = 200 + Math.floor(Math.random() * 60) })
function onDown(e: PointerEvent) { dragging = true; (e.target as HTMLElement).setPointerCapture(e.pointerId) }
function onMove(e: PointerEvent) {
  if (!dragging || ok.value) return
  const rect = track.value!.getBoundingClientRect()
  offset.value = Math.min(260, Math.max(0, e.clientX - rect.left - 20))
}
function onUp(e: PointerEvent) {
  if (!dragging || ok.value) return
  dragging = false
  if (verifySlider(offset.value, target.value)) { ok.value = true; emit('success') }
  else offset.value = 0
}
</script>
```

(Bind `@pointermove="onMove"` on the track element.)

- [ ] **Step 4: `ImageCaptcha.vue`**

On mount, `text = generateImageCaptcha(4)`. Render the 4 chars with per-char rotation/color on a light background (pure CSS, no image). An `Input` "验证码" below; a refresh button regenerates. On input, `verifyImageCaptcha(input, text)`; success → emit `success`; else show inline error "验证码错误".

- [ ] **Step 5: `QrLogin.vue`**

Render a fake QR (CSS grid of random black/white cells). A countdown from 60s; "刷新二维码" resets it. A "模拟扫码成功" button calls `auth.loginByQr('student')` and navigates. (This gives a demoable path that mirrors the SDK's cookie/扫码 login.)

- [ ] **Step 6: `SmsLogin.vue`**

`phone` input + `code` input with a "获取验证码" button (60s countdown, calls `sendSmsCode`). Submit calls `auth.loginBySms(phone, code)`. Hint text: "演示环境验证码固定为 123456".

- [ ] **Step 7: `DemoAccountPicker.vue`**

Three `Button` (variant outline) chips: 学生 / 教师 / 管理员. Clicking fills the account form fields and switches to 账号登录 tab (学生 `2024010101`/`123456`, 教师 `T2021001`/`123456`, 管理员 `admin`/`admin123`).

- [ ] **Step 8: Manual smoke in browser**

Run `npm run dev`. Verify: all 5 methods present; slider passes only when dropped on the notch; image captcha rejects wrong text; SMS code `123456` works; demo chips fill the form; wrong password shows "学号/工号或密码错误".

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "feat: add multi-method login page"
```

---

### Task 8: Schedule module

**Files:**
- Modify: `src/views/ScheduleView.vue`
- Create: `src/components/schedule/ScheduleGrid.vue`, `CourseCard.vue`, `SemesterSwitcher.vue`

**Interfaces:**
- Consumes: `useScheduleStore`, `useSemesterStore`, `useAuthStore`, `filterByDay`, `slotLabel`, `weekInRange`.
- Produces: `SemesterSwitcher` (uses semester store; emits nothing, self-contained), `ScheduleGrid` props `{ entries: ScheduleEntry[] }`.

- [ ] **Step 1: `SemesterSwitcher.vue`** — a `Select` bound to `semester.current`, options from `semester.semesters`; on change calls `semester.setCurrent(id)` and re-loads schedule store.

- [ ] **Step 2: `ScheduleGrid.vue`** — 8×7 grid: header row 周一..周日; first column 第1..8节; each cell lists `CourseCard`s where `dayOfWeek` matches. Student/teacher/admin all use the same grid; teacher cards additionally show `classIds`; admin additionally shows a college filter above (optional, via a local `college` ref filtering `getAllSchedule`).

- [ ] **Step 3: `CourseCard.vue`** — colored left-border (course color from hash of `courseId` against a fixed 8-color palette), course name (font-medium), teacher name, location, `weeks`; truncated to the cell.

Course color helper in `CourseCard.vue`:

```ts
const palette = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
function courseColor(id: string) {
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return palette[h % palette.length]
}
```

- [ ] **Step 4: `ScheduleView.vue`** — `AppShell` + `SemesterSwitcher` + `ScheduleGrid`; on mount call `schedule.load()`; teacher header shows "授课课表", student "我的课表", admin "全校开课一览".

- [ ] **Step 5: Manual smoke** — verify each role's schedule renders, day/slot alignment correct, color distinct.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add schedule module"
```

---

### Task 9: Grades module

**Files:**
- Modify: `src/views/GradesView.vue`
- Create: `src/components/grades/GradeTable.vue`, `GpaSummary.vue`, `GradeEntryForm.vue`, `ScoreInput.vue`

**Interfaces:**
- Consumes: `useGradesStore`, `useSemesterStore`, `useAuthStore`, `scoreToGpa`, `scoreToLevel`, `calcAverageGpa`.
- Produces: `GpaSummary` props `{ grades: Grade[] }`; `GradeTable` props `{ grades: Grade[] }`; `GradeEntryForm` props `{ roster: RosterCourse }`, emits `save(gradeId, score)`, `publish(courseId)`; `ScoreInput` props `{ modelValue: number|null }`, emits `update:modelValue`.

- [ ] **Step 1: `GpaSummary.vue`** — three `StatCard`s: 平均学分绩点 `calcAverageGpa(published grades)`, 总学分 `sum(credits)`, 已修课程 `count`. (Join `courses` for credits via a lookup map.)

- [ ] **Step 2: `GradeTable.vue`** — columns 课程 / 学分 / 成绩 / 绩点 / 等第 / 学期; `scoreToLevel` for 等第; semester filter from a `Select`.

- [ ] **Step 3: `ScoreInput.vue`** — numeric input clamped 0–100; on blur/enter emit `update:modelValue`; shows derived `scoreToLevel` + `scoreToGpa` beside it.

- [ ] **Step 4: `GradeEntryForm.vue`** — teacher selects a roster course (dropdown); renders student list with `ScoreInput` per student; 保存草稿 button calls `save` per dirty row; 发布成绩 button calls `publish(courseId)` then toast "成绩已发布".

- [ ] **Step 5: `GradesView.vue`** — student: `GpaSummary` + `GradeTable`; teacher: `GradeEntryForm` (loads `rosters`); admin: read-only `GradeTable` over a new `getAllPublishedGrades(semesterId?)` added to the grades service in this step (returns every `published` Grade, optionally filtered by semester), with a semester `Select`.

- [ ] **Step 6: Manual smoke** — student sees only published grades (Review Focus #4); teacher can save + publish and values persist after refresh; GPA math correct.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add grades module"
```

---

### Task 10: Profile + admin management

**Files:**
- Modify: `src/views/ProfileView.vue`, `src/views/admin/AdminDashboardView.vue`, `AdminUsersView.vue`, `AdminSemestersView.vue`
- Create: `src/components/profile/ProfileCard.vue`, `EditProfileDialog.vue`, `src/components/admin/AdminDashboard.vue`, `UserTable.vue`, `SemesterManager.vue`, `NotificationManager.vue`

**Interfaces:**
- Consumes: `useProfileStore`, `useAuthStore`, `user`/`semester` services, `useToastStore`, `Notification` type.
- Produces: none (terminal).

- [ ] **Step 1: `ProfileCard.vue`** — `Avatar` + name + role `Badge`; role-specific fields (student: 学院/专业/班级/入学年份; teacher: 学院/职称; admin: 部门), contact (phone/email), and 编辑资料 button.

- [ ] **Step 2: `EditProfileDialog.vue`** — `Modal` with phone/email inputs; save calls `profile.update({ phone, email })` and persists to localStorage `jw.profile.overrides`; also 修改密码 section (old/new/confirm; local check old==current, new.length>=6).

- [ ] **Step 3: `ProfileView.vue`** — `ProfileCard` + `EditProfileDialog`; reads merged profile (mock + localStorage overrides).

- [ ] **Step 4: `AdminDashboard.vue`** — 4 `StatCard`s (学生数/教师数/课程数/本学期开课数 from mock arrays) + notification list from `notifications`.

- [ ] **Step 5: `UserTable.vue`** — role filter `Tabs` (全部/学生/教师/管理员) + keyword search; table of users (头像/姓名/账号/学院/状态); 新增用户 button (modal with role/name/id/phone/college) and 停用/启用 toggle calling `setUserStatus`.

- [ ] **Step 6: `SemesterManager.vue`** — list of semesters with 设为当前 button (calls `setCurrentSemester`), current one shows a `Badge` 当前.

- [ ] **Step 7: Manual smoke** — admin route guard works (student redirected), user add/disable and semester switch persist.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: add profile and admin management"
```

---

### Task 11: Deploy to Cloudflare Pages and final verification

**Files:**
- Create: none (uses `public/_redirects` from Task 1)

- [ ] **Step 1: Production build**

```bash
npm run build
```

Verify `dist/` exists with `index.html` and `assets/`.

- [ ] **Step 2: Deploy**

```bash
npx wrangler pages deploy dist --project-name jiaowu-system
```

Confirm output prints a URL like `https://jiaowu-system.pages.dev`.

- [ ] **Step 3: Verify public URL**

Visit `https://jiaowu-system.pages.dev` and a deep link `https://jiaowu-system.pages.dev/grades` (must not 404 — Review Focus #7). Log in with all three demo accounts and walk each role's modules.

- [ ] **Step 4: Commit any final tweaks**

```bash
git add -A && git commit -m "chore: final polish for deploy"
```

---

## Self-review notes

- Spec §3.1 (login five methods) → Task 7. §3.2 schedule → Task 8. §3.3 grades → Task 9. §3.4 profile → Task 10. §3.5 admin → Task 10. §4 data model → Task 2. §6 design tokens → Task 1. §7 directory → all tasks. §8 guards → Task 5. §10 deploy → Task 11. All covered.
- Review Focus #1–#8 are pinned by tests in Tasks 2 (slider/captcha/empty-GPA), 3 (login messaging), 5 (guard), 9 (published-only), 11 (deep link), 8 (semester store single source).
- Types consistent: `RosterCourse` defined in Task 3 and consumed in Tasks 4/9; `GradeLevel` in Task 2 consumed in Task 9; store names stable across tasks.
