import { z } from 'zod'

export const userRoleSchema = z.enum(['admin', 'editor', 'viewer'])
export type UserRole = z.infer<typeof userRoleSchema>

export const userStatusSchema = z.enum(['active', 'inactive', 'pending'])
export type UserStatus = z.infer<typeof userStatusSchema>

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
  status: userStatusSchema,
  avatarUrl: z.string().url().nullable(),
  createdAt: z.string(),
  lastActiveAt: z.string().nullable(),
})
export type User = z.infer<typeof userSchema>

export const loginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().default(false),
})
export type LoginRequest = z.infer<typeof loginRequestSchema>

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})
export type AuthTokens = z.infer<typeof authTokensSchema>

export const sessionSchema = z.object({
  tokens: authTokensSchema,
  user: userSchema,
})
export type Session = z.infer<typeof sessionSchema>

export const transactionStatusSchema = z.enum(['completed', 'pending', 'failed'])

export const transactionSchema = z.object({
  id: z.string(),
  customerName: z.string(),
  amount: z.number(),
  currency: z.string(),
  status: transactionStatusSchema,
  createdAt: z.string(),
})
export type Transaction = z.infer<typeof transactionSchema>

export const activitySchema = z.object({
  id: z.string(),
  type: z.enum(['login', 'update', 'create', 'delete', 'comment']),
  description: z.string(),
  createdAt: z.string(),
})
export type Activity = z.infer<typeof activitySchema>

export const kpiMetricSchema = z.object({
  key: z.enum(['revenue', 'users', 'orders', 'conversion']),
  value: z.number(),
  deltaPct: z.number(),
})
export type KpiMetric = z.infer<typeof kpiMetricSchema>

export const timeSeriesPointSchema = z.object({
  date: z.string(),
  value: z.number(),
})
export type TimeSeriesPoint = z.infer<typeof timeSeriesPointSchema>

export const dashboardRangeSchema = z.enum(['today', 'week', 'month', 'year', 'custom'])
export type DashboardRange = z.infer<typeof dashboardRangeSchema>

/** `from` / `to` (YYYY-MM-DD) yalnızca `range: 'custom'` iken kullanılır. */
export interface DashboardParams {
  range: DashboardRange
  from?: string
  to?: string
}

export const granularitySchema = z.enum(['hour', 'day', 'month'])
export type Granularity = z.infer<typeof granularitySchema>

export const metricSeriesSchema = z.object({
  key: kpiMetricSchema.shape.key,
  /** Henüz yaşanmamış zaman dilimleri null gelir. */
  current: z.array(z.number().nullable()),
  previous: z.array(z.number().nullable()),
})
export type MetricSeries = z.infer<typeof metricSeriesSchema>

export const dashboardSummarySchema = z.object({
  granularity: granularitySchema,
  /** Serilerin x ekseni: seçili dönemdeki her dilimin yerel başlangıcı (YYYY-MM-DDTHH:mm). */
  buckets: z.array(z.string()),
  metrics: z.array(kpiMetricSchema),
  series: z.array(metricSeriesSchema),
  /** Tamamlanmış haftaların toplam geliri; `date` haftanın pazartesisi. */
  weeklyRevenue: z.array(timeSeriesPointSchema),
  transactionCounts: z.object({
    completed: z.number(),
    pending: z.number(),
    failed: z.number(),
  }),
  recentTransactions: z.array(transactionSchema),
})
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>

export function paginatedSchema<T extends z.ZodTypeAny>(item: T) {
  return z.object({
    data: z.array(item),
    total: z.number(),
    page: z.number(),
    pageSize: z.number(),
  })
}
export type Paginated<T> = { data: T[]; total: number; page: number; pageSize: number }

export interface UserListParams {
  page: number
  pageSize: number
  search?: string
  role?: UserRole
  status?: UserStatus
  /** Kayıt tarihi aralığı, `YYYY-MM-DD`; iki uç da dahil */
  createdFrom?: string
  createdTo?: string
  sortBy?: keyof User
  sortDir?: 'asc' | 'desc'
}
