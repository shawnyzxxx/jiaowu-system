import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { public: true, title: '登录' },
  },
  {
    path: '/confirm',
    name: 'confirm',
    component: () => import('../views/ConfirmView.vue'),
    meta: { public: true, title: '扫码确认' },
  },
  {
    path: '/',
    redirect: () => (useAuthStore().role === 'admin' ? '/admin' : '/schedule'),
  },
  { path: '/schedule', name: 'schedule', component: () => import('../views/ScheduleView.vue'), meta: { title: '课表' } },
  { path: '/grades', name: 'grades', component: () => import('../views/GradesView.vue'), meta: { title: '成绩' } },
  { path: '/profile', name: 'profile', component: () => import('../views/ProfileView.vue'), meta: { title: '个人信息' } },
  {
    path: '/admin',
    component: () => import('../views/admin/AdminShell.vue'),
    meta: { role: 'admin' },
    children: [
      { path: '', name: 'admin-dashboard', component: () => import('../views/admin/AdminDashboardView.vue'), meta: { title: '概览' } },
      { path: 'users', name: 'admin-users', component: () => import('../views/admin/AdminUsersView.vue'), meta: { title: '用户管理' } },
      { path: 'semesters', name: 'admin-semesters', component: () => import('../views/admin/AdminSemestersView.vue'), meta: { title: '学期管理' } },
    ],
  },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(to => {
  const auth = useAuthStore()
  if (!auth.isAuthenticated && !to.meta.public) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (auth.isAuthenticated && to.name === 'login') {
    return auth.role === 'admin' ? '/admin' : '/schedule'
  }
  const roleRequired = to.matched.map(r => r.meta.role).find(Boolean)
  if (roleRequired && roleRequired !== auth.role) {
    return auth.role === 'admin' ? '/admin' : '/schedule'
  }
  return true
})

export default router
