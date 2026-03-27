/**
 * 公共类型定义 — 严格对齐 common/v1/common.proto
 *
 * ⚠️ 本文件由 Proto 定义驱动，字段名与 BFF Gateway（Go encoding/json）返回的 JSON 一致。
 *    自动生成的 protobuf-es 类型见 @/gen/proto/common/v1/common_pb.ts（camelCase）。
 *    本文件提供 snake_case 接口，直接用于 axios 响应类型。
 *
 * @see Anemos/proto/common/v1/common.proto
 */

// 重导出生成的枚举（数值型，用于与后端 gRPC 直连场景）
export {
  RegionStatus as RegionStatusEnum,
  ErrorCode,
  JobStatus as JobStatusEnum,
  SortOrder as SortOrderEnum,
} from '@/gen/proto/common/v1/common_pb'

// ─── 枚举（字符串类型，对应 BFF REST JSON 序列化）───────────

/**
 * 区域状态 — Proto: RegionStatus
 *
 * 后端通过 Gin c.JSON 序列化 Proto enum 时可能返回:
 *   - 数字: 0, 1, 2, 3 (encoding/json)
 *   - 字符串: "REGION_STATUS_ACTIVE" 等 (protojson)
 * 前端统一使用字符串常量进行比较。
 */
export type RegionStatus =
  | 'REGION_STATUS_UNSPECIFIED'
  | 'REGION_STATUS_ACTIVE'
  | 'REGION_STATUS_INACTIVE'
  | 'REGION_STATUS_PREPARING'
  // 兼容 BFF 可能返回的简化字符串
  | 'active'
  | 'inactive'
  | 'preparing'

/** 任务总状态 — Proto: JobStatus（BFF 返回字符串形式） */
export type JobStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'

/** 排序方向 — Proto: SortOrder */
export type SortOrder = 'asc' | 'desc'

// ─── 分页 ───────────────────────────────────────────

/** 偏移量分页请求 — Proto: Paginationreq */
export interface Paginationreq {
  page: number
  page_size: number
}

/** 偏移量分页响应 — Proto: Paginationrsp */
export interface Paginationrsp {
  total: number
  page: number
  page_size: number
}

/** 游标分页请求 — Proto: CursorPaginationreq */
export interface CursorPaginationreq {
  page_size: number
  page_token: string
}

/** 游标分页响应 — Proto: CursorPaginationrsp */
export interface CursorPaginationrsp {
  next_page_token: string
  total_count: number
}

/**
 * BFF 返回的分页元数据（response.go 中的 PaginationResponse）
 * BFF handler 中使用 page/page_size/total_count/total_pages
 */
export interface PaginationMeta {
  page: number
  page_size: number
  total_count: number
  total_pages: number
}

// ─── 空间类型 ───────────────────────────────────────

/** 二维坐标点 — Proto: Coordinate */
export interface Coordinate {
  lon: number
  lat: number
}

/** 三维坐标点 — Proto: Coordinate3D */
export interface Coordinate3D {
  lon: number
  lat: number
  alt: number
}

/** 包围盒区域 — Proto: BoundingBox */
export interface BoundingBox {
  min_lon: number
  min_lat: number
  max_lon: number
  max_lat: number
}

/** 多边形 — Proto: Polygon */
export interface Polygon {
  vertices: Coordinate[]
}

/**
 * 区域定义 — Proto: AreaOfInterest
 * 注意：Proto 中 geometry 是 oneof，Go encoding/json 序列化时
 * 只会出现 bbox 或 polygon 之一。
 */
export interface AreaOfInterest {
  crs?: string
  bbox?: BoundingBox
  polygon?: Polygon
}

/** 时间范围 — Proto: TimeRange（Timestamp 被 Go 序列化为 ISO 8601 字符串） */
export interface TimeRange {
  start: string  // ISO 8601 UTC
  end: string    // ISO 8601 UTC
}

// ─── 受管区域 ───────────────────────────────────────

/**
 * 受管区域 — Proto: Region
 *
 * 字段名完全对齐 Proto:
 *   min_altitude (非 altitude_min_m)
 *   max_altitude (非 altitude_max_m)
 *   status: RegionStatus 枚举字符串
 *
 * 前端扩展字段（Proto 中不存在，由前端计算或后续扩展）:
 *   default_camera_lon/lat/alt_m
 *   tileset_url / terrain_url
 */
export interface Region {
  region_id: string
  name: string
  description: string
  boundary: AreaOfInterest
  min_altitude: number
  max_altitude: number
  status: RegionStatus
  created_at: string  // ISO 8601
  updated_at: string  // ISO 8601
  // ── 前端本地扩展（BFF 暂不返回，由适配层计算）──
  default_camera_lon?: number
  default_camera_lat?: number
  default_camera_alt_m?: number
  tileset_url?: string
  terrain_url?: string
}

/** 创建区域请求 — Proto: CreateRegionreq */
export interface CreateRegionRequest {
  name: string
  description?: string
  boundary: AreaOfInterest
  min_altitude: number
  max_altitude: number
}

/** 更新区域请求 — Proto: UpdateRegionreq */
export interface UpdateRegionRequest {
  region_id: string
  name?: string
  description?: string
  boundary?: AreaOfInterest
  min_altitude?: number
  max_altitude?: number
  status?: RegionStatus
}

/** 区域列表请求 — Proto: ListRegionsreq */
export interface ListRegionsRequest {
  search?: string
  status_filter?: RegionStatus
  pagination?: Paginationreq
}

/** 区域列表响应 — BFF ListRegionsResponse */
export interface ListRegionsResponse {
  regions: Region[]
  pagination: PaginationMeta
}

// ─── 业务错误 ───────────────────────────────────────

/** 业务错误 — Proto: BusinessError */
export interface BusinessError {
  code: number
  message: string
  user_message: string
}

// ─── 作业阶段状态 ───────────────────────────────────

/** 作业阶段状态 — Proto: JobStageStatus */
export interface JobStageStatus {
  stage_name: string
  status: string
  started_at?: string
  finished_at?: string
}
