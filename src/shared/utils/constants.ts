/**
 * 管理端全局常量
 */

// ─── API ────────────────────────────────────────────────

export const API_BASE_URL = '/api/v1'

// ─── 分页 ────────────────────────────────────────────────

export const DEFAULT_PAGE = 1
export const DEFAULT_PAGE_SIZE = 20
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

// ─── Token ──────────────────────────────────────────────

export const TOKEN_STORAGE_KEY = 'anemos-mgr-auth'
export const TOKEN_REFRESH_AHEAD_MS = 5 * 60 * 1000

// ─── 枚举展示映射 ───────────────────────────────────────

export const REGION_STATUS_LABELS: Record<string, string> = {
  REGION_STATUS_ACTIVE: '已激活',
  REGION_STATUS_INACTIVE: '已停用',
  REGION_STATUS_PREPARING: '准备中',
}

export const REGION_STATUS_COLORS: Record<string, string> = {
  REGION_STATUS_ACTIVE: 'green',
  REGION_STATUS_INACTIVE: 'default',
  REGION_STATUS_PREPARING: 'blue',
}

export const JOB_STATUS_LABELS: Record<string, string> = {
  queued: '排队中',
  running: '运行中',
  succeeded: '已完成',
  failed: '已失败',
  cancelled: '已取消',
}

export const JOB_STATUS_COLORS: Record<string, string> = {
  queued: 'default',
  running: 'processing',
  succeeded: 'success',
  failed: 'error',
  cancelled: 'warning',
}

export const RISK_LEVEL_LABELS: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  critical: '严重',
}

export const RISK_LEVEL_COLORS: Record<string, string> = {
  low: '#52C41A',
  medium: '#FAAD14',
  high: '#FF4D4F',
  critical: '#7C3AED',
}

export const RISK_TYPE_LABELS: Record<string, string> = {
  crosswind: '侧风',
  turbulence: '湍流',
  windshear: '风切变',
  composite: '综合',
}

export const ALERT_SEVERITY_LABELS: Record<string, string> = {
  info: '信息',
  warning: '警告',
  critical: '严重',
}

export const ALERT_SEVERITY_COLORS: Record<string, string> = {
  info: '#1677FF',
  warning: '#FAAD14',
  critical: '#FF4D4F',
}

export const ROLE_LABELS: Record<string, string> = {
  admin: '管理员',
  operator: '操作员',
  viewer: '查看者',
}

export const ROLE_COLORS: Record<string, string> = {
  admin: 'red',
  operator: 'blue',
  viewer: 'green',
}

export const ASSET_TYPE_LABELS: Record<string, string> = {
  dem: 'DEM 高程',
  building: '建筑数据',
  no_fly_zone: '禁飞区',
  cfd: 'CFD 仿真',
  meteo: '气象数据',
}

export const DEM_STATUS_LABELS: Record<string, string> = {
  processing: '处理中',
  inactive: '待激活',
  active: '已激活',
  archived: '已归档',
  failed: '失败',
}

export const DEM_STATUS_COLORS: Record<string, string> = {
  processing: 'processing',
  inactive: 'default',
  active: 'success',
  archived: 'warning',
  failed: 'error',
}
