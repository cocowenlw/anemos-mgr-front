/**
 * 航线与风险类型定义 — 严格对齐 flight/v1/flight.proto
 *
 * @see Anemos/proto/flight/v1/flight.proto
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
  RiskType as RiskTypeEnum,
  RiskLevel as RiskLevelEnum,
  OptimizationObjective as OptimizationObjectiveEnum,
  FlightReportType as FlightReportTypeEnum,
} from '@/gen/proto/flight/v1/flight_pb'

// ─── 枚举 ───────────────────────────────────────────────

/** 风险类型 — Proto: RiskType */
export type RiskType = 'crosswind' | 'turbulence' | 'windshear' | 'composite'

/** 风险等级 — Proto: RiskLevel */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

/** 航线状态 — Proto Route.status 字符串字段 */
export type RouteStatus = 'active' | 'archived'

/** 优化目标 — Proto: OptimizationObjective */
export type OptimizationObjective = 'safest' | 'shortest' | 'balanced'

/** 报告类型 — Proto: FlightReportType */
export type FlightReportType = 'route_assessment' | 'route_optimization' | 'regional_risk'

// ─── 航线 ─────────────────────────────────────────────

/**
 * 航点 — Proto: Waypoint
 *
 * 注意：Proto 定义为扁平结构 { seq, lon, lat, alt }
 * 非嵌套结构 { sequence, position: { longitude, latitude, altitude_m } }
 */
export interface Waypoint {
  seq: number
  lon: number
  lat: number
  alt: number
}

/**
 * 航线 — Proto: Route
 *
 * 字段完全对齐 Proto:
 *   aircraft_type 存在（非 description/tags/total_distance_m）
 *   status: active / archived
 */
export interface Route {
  route_id: string
  region_id: string
  name: string
  aircraft_type: string
  waypoints: Waypoint[]
  status: RouteStatus
  created_by: string
  created_at: string
  updated_at: string
}

/** 创建航线请求 — Proto: CreateRoutereq */
export interface CreateRouteRequest {
  region_id: string
  name: string
  aircraft_type: string
  waypoints: Waypoint[]
}

/** 更新航线请求 — Proto: UpdateRoutereq */
export interface UpdateRouteRequest {
  route_id: string
  name?: string
  waypoints?: Waypoint[]
  aircraft_type?: string
}

/** 航线列表请求 — Proto: ListRoutesreq */
export interface ListRoutesRequest {
  region_id?: string
  status?: RouteStatus
  aircraft_type?: string
  search?: string
  pagination?: Paginationreq
}

/** 航线列表响应 — Proto: ListRoutesrsp */
export interface ListRoutesResponse {
  routes: Route[]
  pagination: PaginationMeta
}

/** 归档航线请求 — Proto: ArchiveRoutereq */
export interface ArchiveRouteRequest {
  route_id: string
  reason?: string
}

// ─── 风险评估 ─────────────────────────────────────────

/** 评估参数 — Proto: AssessmentParams */
export interface AssessmentParams {
  metrics?: RiskType[]
  sample_interval_m?: number
  threshold_template_id?: string
}

/**
 * 航段风险 — Proto: SegmentRisk
 *
 * 字段完全对齐 Proto:
 *   crosswind_score / turbulence_score / windshear_score / composite_score
 *   from_waypoint / to_waypoint (Proto Waypoint 类型)
 */
export interface SegmentRisk {
  segment_index: number
  from_waypoint: Waypoint
  to_waypoint: Waypoint
  crosswind_score: number
  turbulence_score: number
  windshear_score: number
  composite_score: number
  risk_level: RiskLevel
  max_crosswind_ms: number
  max_tke: number
  distance_m: number
}

/** 评估摘要 — Proto: AssessmentSummary */
export interface AssessmentSummary {
  total_segments: number
  high_risk_segment_count: number
  advice: string[]
}

/** 评估航线请求 — Proto: AssessRoutereq */
export interface AssessRouteRequest {
  route_id: string
  wind_field_result_id: string
  params?: AssessmentParams
}

/** 评估航线响应 — Proto: AssessRoutersp */
export interface AssessRouteResponse {
  assessment_id: string
  route_id: string
  wind_field_result_id: string
  overall_score: number
  overall_level: RiskLevel
  segment_results: SegmentRisk[]
  summary?: AssessmentSummary
  generated_at: string
}

// ─── 批量评估 ─────────────────────────────────────────

/** 批量评估请求 — Proto: BatchAssessreq */
export interface BatchAssessRequest {
  route_ids: string[]
  wind_field_result_id: string
  params?: AssessmentParams
}

/** 批量评估响应 — Proto: BatchAssessrsp */
export interface BatchAssessResponse {
  results: AssessRouteResponse[]
}

// ─── 航路优化 ─────────────────────────────────────────

/** 优化约束 — Proto: OptimizationConstraints */
export interface OptimizationConstraints {
  avoid_no_fly_zones?: boolean
  max_detour_ratio?: number
  max_alt?: number
  min_alt?: number
}

/** 航路优化请求 — Proto: OptimizeRoutereq */
export interface OptimizeRouteRequest {
  route_id: string
  wind_field_result_id: string
  objective: OptimizationObjective
  constraints?: OptimizationConstraints
}

/** 逐航段风险差异 — Proto: SegmentRiskDiff */
export interface SegmentRiskDiff {
  segment_index: number
  original_risk: number
  optimized_risk: number
}

/** 风险对比 — Proto: RiskComparison */
export interface RiskComparison {
  original_risk_score: number
  optimized_risk_score: number
  original_eta_sec: number
  optimized_eta_sec: number
  original_energy_cost: number
  optimized_energy_cost: number
  segment_diffs: SegmentRiskDiff[]
}

/** 航路优化响应 — Proto: OptimizeRoutersp */
export interface OptimizeRouteResponse {
  optimization_id: string
  route_id: string
  recommended_route: Route
  comparison?: RiskComparison
  generated_at: string
}

// ─── 评估历史 ─────────────────────────────────────────

/** 评估记录 — Proto: AssessmentRecord */
export interface AssessmentRecord {
  assessment_id: string
  route_id: string
  wind_field_result_id: string
  overall_risk_score: number
  status: string
  assessed_at: string
}

/** 评估历史列表请求 — Proto: ListAssessmentsreq (游标分页) */
export interface ListAssessmentsRequest {
  region_id?: string
  route_id?: string
  start_time?: string
  end_time?: string
  page_size?: number
  page_token?: string
}

/** 评估历史列表响应 — Proto: ListAssessmentsrsp */
export interface ListAssessmentsResponse {
  records: AssessmentRecord[]
  next_page_token: string
  total_count: number
}

// ─── 风险热力图 ─────────────────────────────────────────

/** 热力图单元格 — Proto: RiskHeatmapCell */
export interface RiskHeatmapCell {
  center: Coordinate
  risk_score: number
  risk_level: RiskLevel
  main_factor: RiskType
}

/** 热力图图例 — Proto: RiskHeatmapLegend */
export interface RiskHeatmapLegend {
  level: RiskLevel
  label: string
  color: string
  min_score: number
  max_score: number
}

/** 热力图请求 — Proto: RiskHeatmapreq */
export interface RiskHeatmapRequest {
  region_id: string
  wind_field_result_id: string
  height: number
  risk_type: RiskType
  grid_resolution?: number
  threshold_template_id?: string
}

/** 热力图响应 — Proto: RiskHeatmaprsp */
export interface RiskHeatmapResponse {
  heatmap_id: string
  wind_field_result_id: string
  risk_type: RiskType
  height: number
  legend: RiskHeatmapLegend[]
  cells: RiskHeatmapCell[]
  generated_at: string
}

// ─── 飞行报告 ─────────────────────────────────────────

/** 报告章节 — Proto: ReportSection */
export interface ReportSection {
  title: string
  content: string
  order: number
}

/** 报告结论 — Proto: ReportConclusion */
export interface ReportConclusion {
  summary: string
  key_findings: string[]
  recommendations: string[]
}

/** 生成飞行报告请求 — Proto: GenerateFlightReportreq */
export interface GenerateFlightReportRequest {
  report_type: FlightReportType
  route_id?: string
  assessment_id?: string
  optimization_id?: string
  time_range?: TimeRange
}

/** 生成飞行报告响应 — Proto: GenerateFlightReportrsp */
export interface GenerateFlightReportResponse {
  report_id: string
  report_type: FlightReportType
  sections: ReportSection[]
  conclusion?: ReportConclusion
}

// ─── 报告导出任务 ─────────────────────────────────────

/** 导出格式 */
export type ExportFormat = 'PDF' | 'DOCX' | 'PNG'

/** 导出任务状态 */
export type ExportJobStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'

/** 导出报告请求 — POST /reports/exports */
export interface ExportReportRequest {
  report_type: FlightReportType
  related_entity_id?: string
  format?: ExportFormat
  time_range?: { start?: string; end?: string }
}

/** 导出报告响应 */
export interface ExportReportResponse {
  export_job_id: string
  status: ExportJobStatus
  report_type: FlightReportType
}

/** 导出任务详情 */
export interface ExportJob {
  export_job_id: string
  report_type: string
  status: ExportJobStatus
  format: string
  related_entity_id: string
  requested_by: string
  artifact?: Record<string, unknown>
  created_at: string
  updated_at: string
}

/** 查询导出任务响应 */
export interface GetExportJobResponse {
  job: ExportJob
}

// ─── 风险阈值模板 ─────────────────────────────────────

/** 单项风险阈值配置 — Proto: RiskThresholdConfig */
export interface RiskThresholdConfig {
  risk_type: RiskType
  low_max: number
  medium_max: number
  high_max: number
}

/** V3 机型物理阈值 — Proto: AircraftPhysicalLimits */
export interface AircraftPhysicalLimits {
  u_safe?: number
  u_limit?: number
  ti_limit?: number
  gamma_limit?: number
  beta_gust?: number
  lambda_u?: number
  alpha_gamma?: number
  u_safe_takeoff_landing?: number
  u_limit_takeoff_landing?: number
}

/** V3 全局聚合系数 — Proto: GlobalAggregation */
export interface GlobalAggregation {
  alpha_max?: number
  alpha_avg?: number
  alpha_high?: number
  high_risk_threshold?: number
}

/** 风险阈值模板 — Proto: RiskThresholdTemplate */
export interface RiskThresholdTemplate {
  template_id: string
  name: string
  aircraft_type: string
  description: string
  thresholds: RiskThresholdConfig[]
  created_at: string
  updated_at: string
  // V3 字段
  physical?: AircraftPhysicalLimits
  aggregation?: GlobalAggregation
}

/** 风险阈值模板列表请求 — Proto: ListRiskTemplatesreq */
export interface ListRiskTemplatesRequest {
  aircraft_type?: string
  pagination?: Paginationreq
}

/** 风险阈值模板列表响应 — Proto: ListRiskTemplatesrsp */
export interface ListRiskTemplatesResponse {
  templates: RiskThresholdTemplate[]
  pagination: PaginationMeta
}
