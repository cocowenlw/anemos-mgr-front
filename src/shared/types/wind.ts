/**
 * 风场类型定义 — 严格对齐 wind/v1/wind.proto
 *
 * @see Anemos/proto/wind/v1/wind.proto
 */

import type {
  BoundingBox,
  Coordinate,
  Coordinate3D,
  JobStageStatus,
  JobStatus,
  Paginationreq,
  PaginationMeta,
  Paginationrsp,
  TimeRange,
} from './common'

// 重导出生成的枚举
export { SliceOrientation as SliceOrientationEnum } from '@/gen/proto/wind/v1/wind_pb'

// ─── 枚举 ───────────────────────────────────────────────

/** 切片方向 — Proto: SliceOrientation */
export type SliceOrientation = 'horizontal' | 'vertical'

// ─── 风场结果 ─────────────────────────────────────────

/**
 * 风场结果元数据 — Proto: WindFieldResult
 *
 * 字段完全对齐 Proto:
 *   height_levels (非 altitude_levels_m)
 *   object_path   (非 data_url)
 *   status        字符串: ready / generating / failed
 */
export interface WindFieldResult {
  result_id: string
  region_id: string
  status: string
  coverage?: BoundingBox
  height_levels: number[]
  resolution_m: number
  valid_time: string
  generated_at: string
  source: string
  is_assimilated: boolean
  model_version: string
  object_path: string
  job_id: string
}

/** 风场时间线条目 — Proto: WindFieldTimelineEntry */
export interface WindFieldTimelineEntry {
  result_id: string
  query_time: string
  generated_at: string
}

/**
 * 风场网格元数据 — Proto: WindFieldGrid
 *
 * data_url 指向 Zarr/NetCDF 根路径
 */
export interface WindFieldGrid {
  nx: number
  ny: number
  nz: number
  dx: number
  dy: number
  z_levels: number[]
  data_url: string
  format: string
}

/** 生成链路摘要 — Proto: GenerationSummary */
export interface GenerationSummary {
  job_id: string
  model_version: string
  inference_time_sec: number
  meteo_source: string
  meteo_time: string
}

// ─── 风场查询 ─────────────────────────────────────────

/** 获取最新风场请求 — Proto: GetLatestWindFieldreq */
export interface GetLatestWindFieldRequest {
  region_id: string
  height_levels?: number[]
  query_time?: string
}

/** 获取最新风场响应 — Proto: GetLatestWindFieldrsp */
export interface GetLatestWindFieldResponse {
  result: WindFieldResult
  timeline: WindFieldTimelineEntry[]
}

/** 风场结果列表请求 — Proto: ListWindFieldsreq */
export interface ListWindFieldsRequest {
  region_id: string
  time_range?: TimeRange
  pagination?: Paginationreq
}

/** 风场结果列表响应 — Proto: ListWindFieldsrsp */
export interface ListWindFieldsResponse {
  results: WindFieldResult[]
  pagination: PaginationMeta
}

/** 获取风场详情响应 — Proto: GetWindFieldrsp */
export interface GetWindFieldResponse {
  result: WindFieldResult
  grid?: WindFieldGrid
  generation_summary?: GenerationSummary
  timeline: WindFieldTimelineEntry[]
}

// ─── 切片 ─────────────────────────────────────────

/** 风速矢量 — Proto: WindVector */
export interface WindVector {
  u: number
  v: number
  w: number
  speed: number
  direction: number
  turbulent_kinetic_energy: number
  turbulence_intensity: number
}

/** 切片请求 — Proto: Slicereq */
export interface SliceRequest {
  result_id: string
  orientation: SliceOrientation
  height: number
  start?: Coordinate
  end?: Coordinate
  resolution?: number
}

/** 切片元数据 — Proto: SliceMetadata */
export interface SliceMetadata {
  width: number
  height_count: number
  extent?: BoundingBox
}

/** 切片响应 — Proto: Slicersp */
export interface SliceResponse {
  result_id: string
  orientation: SliceOrientation
  height: number
  data: WindVector[]
  metadata?: SliceMetadata
}

// ─── 统一采样 ─────────────────────────────────────────

/** 点采样 — Proto: PointSample */
export interface PointSample {
  points: Coordinate3D[]
}

/** 航线采样 — Proto: RouteSample */
export interface RouteSample {
  waypoints: Coordinate3D[]
  sample_interval_m: number
}

/** 垂直剖面采样 — Proto: ProfileSample */
export interface ProfileSample {
  start: Coordinate
  end: Coordinate
  horizontal_count: number
  height_levels: number[]
}

/**
 * 采样风场请求 — Proto: SampleWindFieldreq
 * body 中使用 oneof: point / route / profile
 */
export interface SampleWindFieldRequest {
  result_id: string
  point?: PointSample
  route?: RouteSample
  profile?: ProfileSample
}

/** 采样点结果 — Proto: SamplePoint */
export interface SamplePoint {
  location: Coordinate3D
  wind: WindVector
  distance_along_m: number
}

/** 采样风场响应 — Proto: SampleWindFieldrsp */
export interface SampleWindFieldResponse {
  samples: SamplePoint[]
}

// ─── 风场任务 ─────────────────────────────────────────

/**
 * 风场作业 — Proto: WindJob
 *
 * 字段完全对齐 Proto:
 *   status: queued / running / succeeded / failed / cancelled
 *   progress: 0-100
 */
export interface WindJob {
  job_id: string
  job_type: string
  status: string
  region_id: string
  time_window?: TimeRange
  priority: string
  reason: string
  model_version: string
  submitted_by: string
  submitted_at: string
  updated_at: string
  failure_reason: string
  result_id: string
  result_url: string
  progress: number
  stages: JobStageStatus[]
}

/** 创建风场生成任务请求 — Proto: CreateGenerationJobreq */
export interface CreateGenerationJobRequest {
  region_id: string
  job_type: string
  time_window?: TimeRange
  priority?: string
  reason?: string
  model_version?: string
}

/** 创建风场生成任务响应 — Proto: CreateGenerationJobrsp */
export interface CreateGenerationJobResponse {
  job_id: string
  status: string
}

/** 风场任务列表请求 — Proto: ListWindJobsreq */
export interface ListWindJobsRequest {
  region_id?: string
  job_type?: string
  status?: string
  time_range?: TimeRange
  pagination?: Paginationreq
}

/** 风场任务列表响应 — Proto: ListWindJobsrsp */
export interface ListWindJobsResponse {
  jobs: WindJob[]
  pagination: PaginationMeta
}

/** 取消任务请求 — Proto: CancelWindJobreq */
export interface CancelWindJobRequest {
  job_id: string
  reason?: string
}

/** 重试任务请求 — Proto: RetryWindJobreq */
export interface RetryWindJobRequest {
  job_id: string
  reason?: string
}

/** 重试任务响应 — Proto: RetryWindJobrsp */
export interface RetryWindJobResponse {
  new_job_id: string
  success: boolean
  message: string
}

// ─── 模型版本 ─────────────────────────────────────────

/** 模型版本 — Proto: ModelVersionInfo */
export interface ModelVersionInfo {
  version_id: string
  model_type: string
  version_tag: string
  status: string
  artifact_uri: string
  description: string
  registered_at: string
  activated_at: string
}

/** 模型版本列表请求 — Proto: ListModelVersionsreq */
export interface ListModelVersionsRequest {
  model_type?: string
  status?: string
  page?: number
  page_size?: number
}

/** 模型版本列表响应 — Proto: ListModelVersionsrsp */
export interface ListModelVersionsResponse {
  versions: ModelVersionInfo[]
  total: number
}
