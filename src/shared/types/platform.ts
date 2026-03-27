/**
 * 平台服务类型定义 — 严格对齐 platform/v1/platform.proto
 *
 * @see Anemos/proto/platform/v1/platform.proto
 */

import type {
  Coordinate,
  Paginationreq,
  PaginationMeta,
  Paginationrsp,
  TimeRange,
} from './common'

// 重导出生成的枚举
export {
  Role as RoleEnum,
  AlertSeverity as AlertSeverityEnum,
  AckStatus as AckStatusEnum,
  ExportFormat as ExportFormatEnum,
} from '@/gen/proto/platform/v1/platform_pb'

// ─── 枚举 ───────────────────────────────────────────────

/** 用户角色 — Proto: Role（BFF 返回字符串或数字） */
export type Role = 'viewer' | 'operator' | 'admin'

/** 告警严重等级 — Proto: AlertSeverity */
export type AlertSeverity = 'info' | 'warning' | 'critical'

/** 告警确认状态 — Proto: AckStatus */
export type AckStatus = 'unacked' | 'acked'

/** 导出格式 — Proto: ExportFormat */
export type ExportFormat = 'pdf' | 'docx' | 'png'

// ─── 认证 ─────────────────────────────────────────────

/** 登录请求 — Proto: Authenticatereq */
export interface LoginRequest {
  username: string
  password: string
}

/** 登录响应 — Proto: Authenticatersp */
export interface LoginResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  user: UserInfo
}

/** Token 刷新请求 — Proto: RefreshTokenreq */
export interface RefreshTokenRequest {
  refresh_token: string
}

/** Token 刷新响应 — Proto: RefreshTokenrsp */
export interface RefreshTokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
}

/** Token 内省请求 — Proto: IntrospectTokenreq */
export interface IntrospectRequest {
  token: string
  target_resource?: string
  operation_type?: string
}

/** Token 内省响应 — Proto: IntrospectTokenrsp */
export interface IntrospectResponse {
  active: boolean
  permitted: boolean
  user: UserInfo
  revoked: boolean
}

// ─── 用户信息 ─────────────────────────────────────────

/**
 * 用户-区域绑定关系 — Proto: UserRegionBinding
 */
export interface UserRegionBinding {
  binding_id: string
  user_id: string
  region_id: string
  role: Role
  created_at: string
}

/**
 * 用户信息 — Proto: UserInfo
 *
 * 字段完全对齐 Proto:
 *   roles: Role[] (非单个 role)
 *   region_bindings: UserRegionBinding[] (非 bound_region_ids)
 *   无 email / avatar_url 字段
 */
export interface UserInfo {
  user_id: string
  username: string
  display_name: string
  roles: Role[]
  created_at: string
  last_login_at?: string
  region_bindings: UserRegionBinding[]
}

/** 用户列表请求 — Proto: ListUsersreq */
export interface ListUsersRequest {
  search?: string
  role_filter?: Role
  pagination?: Paginationreq
}

/** 用户列表响应 — Proto: ListUsersrsp */
export interface ListUsersResponse {
  users: UserInfo[]
  pagination: PaginationMeta
}

/** 更新用户角色请求 — Proto: UpsertUserRolereq */
export interface UpsertUserRoleRequest {
  user_id: string
  roles: Role[]
  reason?: string
}

// ─── 告警 ─────────────────────────────────────────────

/**
 * 告警 — Proto: Alert
 *
 * 字段完全对齐 Proto:
 *   acked_by (非 acknowledged_by)
 *   acked_at (非 acknowledged_at)
 *   ack_status: AckStatus 枚举
 *   source_subject: NATS Subject
 *   location: Coordinate (optional)
 */
export interface Alert {
  alert_id: string
  rule_id: string
  severity: AlertSeverity
  title: string
  message: string
  source_subject: string
  ack_status: AckStatus
  acked_by: string
  ack_note: string
  triggered_at: string
  acked_at?: string
  location?: Coordinate
  region_id?: string
}

/** 告警列表请求 — Proto: ListAlertsreq (游标分页) */
export interface ListAlertsRequest {
  severity?: AlertSeverity
  time_from?: string
  time_to?: string
  ack_status?: AckStatus
  page_size?: number
  page_token?: string
}

/** 告警列表响应 — Proto: ListAlertsrsp */
export interface ListAlertsResponse {
  alerts: Alert[]
  next_page_token: string
  total_count: number
}

/** 确认告警请求 — Proto: AckAlertreq */
export interface AckAlertRequest {
  alert_id: string
  ack_note?: string
}

/** 确认告警结果 — Proto: AlertAckResult */
export interface AlertAckResult {
  alert_id: string
  ack_status: AckStatus
  acked_by: string
  acked_at: string
}

/** 确认告警响应 — Proto: AckAlertrsp */
export interface AckAlertResponse {
  success: boolean
  ack_result: AlertAckResult
}

// ─── 告警规则 ─────────────────────────────────────────

/** 通知配置 — Proto: NotificationConfig */
export interface NotificationConfig {
  push_sse: boolean
  send_email: boolean
  email_recipients: string[]
}

/**
 * 告警规则 — Proto: AlertRule
 *
 * 字段完全对齐 Proto:
 *   event_pattern (非 condition_type)
 *   condition_expr (非 condition_value)
 *   notification: NotificationConfig
 */
export interface AlertRule {
  rule_id: string
  name: string
  description: string
  event_pattern: string
  severity: AlertSeverity
  condition_expr: string
  enabled: boolean
  notification?: NotificationConfig
  created_at: string
  updated_at: string
}

/** 告警规则列表请求 — Proto: ListAlertRulesreq */
export interface ListAlertRulesRequest {
  type_filter?: string
  enabled_only?: boolean
  pagination?: Paginationreq
}

/** 告警规则列表响应 — Proto: ListAlertRulesrsp */
export interface ListAlertRulesResponse {
  rules: AlertRule[]
  pagination: PaginationMeta
}

/** 创建/更新告警规则请求 — Proto: UpsertAlertRulereq */
export interface UpsertAlertRuleRequest {
  rule: AlertRule
}

// ─── 区域权限管理 ─────────────────────────────────────

/**
 * 绑定用户区域请求 — Proto: BindUserRegionreq
 * 注意 Proto 是单个 region_id + role，非批量 region_ids
 */
export interface BindUserRegionRequest {
  user_id: string
  region_id: string
  role: Role
}

/** 绑定用户区域响应 — Proto: BindUserRegionrsp */
export interface BindUserRegionResponse {
  binding: UserRegionBinding
}

/** 解绑用户区域请求 — Proto: UnbindUserRegionreq */
export interface UnbindUserRegionRequest {
  binding_id?: string
  user_id?: string
  region_id?: string
}

/** 用户区域绑定列表请求 — Proto: ListUserRegionBindingsreq */
export interface ListUserRegionBindingsRequest {
  user_id?: string
  region_id?: string
  pagination?: Paginationreq
}

/** 用户区域绑定列表响应 — Proto: ListUserRegionBindingsrsp */
export interface ListUserRegionBindingsResponse {
  bindings: UserRegionBinding[]
  pagination: PaginationMeta
}

// ─── 报告导出 ─────────────────────────────────────────

/** 报告内容来源 — Proto: ContentSource */
export interface ContentSource {
  service: string
  report_id: string
}

/** 导出产物 — Proto: ExportArtifact */
export interface ExportArtifact {
  file_name: string
  download_url: string
  content_type: string
  file_size_bytes: number
}

/**
 * 导出任务 — Proto: ExportJob
 *
 * 字段完全对齐 Proto:
 *   export_job_id (非 export_id)
 *   report_type: route_assessment / route_optimization / regional_risk
 *   status: queued / running / succeeded / failed / cancelled
 *   content_source: ContentSource
 *   artifact: ExportArtifact
 */
export interface ExportJob {
  export_job_id: string
  report_type: string
  status: string
  content_source?: ContentSource
  artifact?: ExportArtifact
  generated_at?: string
}

/** 导出报告请求 — Proto: ExportReportreq */
export interface ExportReportRequest {
  report_type: string
  related_entity_id: string
  time_range?: TimeRange
  format: ExportFormat
}

/** 导出报告响应 — Proto: ExportReportrsp */
export interface ExportReportResponse {
  export_job_id: string
  status: string
  content_source?: ContentSource
  artifact?: ExportArtifact
  generated_at?: string
  report_type: string
}

/** 获取导出任务响应 — Proto: GetExportJobrsp */
export interface GetExportJobResponse {
  job: ExportJob
}

// ─── SSE 事件（前端特有，Proto 不包含）─────────────────

/** SSE 事件类型 */
export type EventType =
  | 'wind.job.status.changed'
  | 'wind.result.updated'
  | 'flight.route-risk.updated'
  | 'flight.heatmap.updated'
  | 'platform.alert.triggered'
  | 'platform.export.completed'
  | 'data-asset.meteo.ingested'
  | 'data-asset.building.updated'

/** SSE 事件 */
export interface SSEEvent {
  event_id: string
  event_type: EventType | string
  occurred_at: string
  trace_id: string
  payload: Record<string, unknown>
  region_id?: string
  roles?: Role[]
}
