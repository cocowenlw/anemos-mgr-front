/**
 * API 通用类型定义
 */

import { ErrorCode } from '@/gen/proto/common/v1/common_pb'
import type { PaginationMeta } from './common'

// 重导出 ErrorCode 供外部使用
export { ErrorCode }

// ─── 统一响应 ─────────────────────────────────────────

/** API 统一响应包装 */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
  trace_id?: string
}

/** API 列表响应 */
export interface ListResponse<T = unknown> {
  items: T[]
  pagination: PaginationMeta
}

// ─── 错误 ─────────────────────────────────────────────

/** API 错误结构 */
export interface ApiError {
  code: ErrorCode | number
  message: string
  user_message: string
  trace_id?: string
  details?: Record<string, unknown>
}

/** API 异常类（可抛出） */
export class ApiException extends Error {
  code: ErrorCode | number
  userMessage: string
  traceId?: string
  details?: Record<string, unknown>

  constructor(error: ApiError) {
    super(error.message)
    this.name = 'ApiException'
    this.code = error.code
    this.userMessage = error.user_message
    this.traceId = error.trace_id
    this.details = error.details
  }
}

// ─── 请求 ─────────────────────────────────────────────

/** 分页请求参数 */
export interface PaginatedRequest {
  page?: number
  page_size?: number
  sort_by?: string
  sort_order?: 'asc' | 'desc'
}

/** 带区域的请求 */
export interface RegionScopedRequest {
  region_id: string
}

// ─── Token ─────────────────────────────────────────────

/** 存储的 Token 信息 */
export interface StoredTokens {
  access_token: string
  refresh_token: string
  expires_at: number // Unix timestamp ms
}
