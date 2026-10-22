/**
 * Vowify 全站路由定義常數
 */
export const ROUTES = {
  // ── 首頁與展示 ──
  HOME: '/',
  INVITE_DEMO: '/invite',
  INVITATION: (slug: string) => `/i/${encodeURIComponent(slug)}`,

  // ── 帳號認證 ──
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  AUTH_CALLBACK: '/auth/callback',

  // ── 專案與控制台 ──
  DASHBOARD: '/dashboard',
  DASHBOARD_DETAIL: (id: string) => `/dashboard/${encodeURIComponent(id)}`,

  // ── 個人中心 ──
  USER: '/user',

  buildRegisterUrl: (redirectPath?: string) =>
    redirectPath ? `/auth/register?redirect=${encodeURIComponent(redirectPath)}` : '/auth/register',
} as const;

export type AppRoutes = typeof ROUTES;