/**
 * 数据资产类型定义 — 严格对齐 data_asset/v1/data_asset.proto
 *
 * @see Anemos/proto/data_asset/v1/data_asset.proto
 */

import type {
  BoundingBox,
  Coordinate,
  Coordinate3D,
  Polygon,
  Paginationreq,
  PaginationMeta,
  Paginationrsp,
  TimeRange,
} from './common'

// 重导出生成的枚举
export { ObservationSourceType as ObservationSourceTypeEnum } from '@/gen/proto/data_asset/v1/data_asset_pb'

// ─── 枚举 ───────────────────────────────────────────────

/** 禁飞区类型 — Proto: NoFlyZone.zone_type */
export type NoFlyZoneType = 'permanent' | 'temporary' | 'restricted'

/** 观测源类型 — Proto: ObservationSourceType */
export type ObservationSourceType = 'radar' | 'lidar' | 'anemometer' | 'uav'

// ─── DEM 资产 ─────────────────────────────────────────

/** DEM 资产 — Proto: DEMAsset */
export interface DEMAsset {
  asset_id: string
  region_id: string
  coverage?: BoundingBox
  resolution_m: number
  crs: string
  format: string
  storage_path: string
  version_tag: string
  status: string
  created_at: string
  updated_at: string
}

/** 获取 DEM 请求 — Proto: GetDEMreq */
export interface GetDEMRequest {
  region_id: string
}

/** DEM 列表请求 — Proto: ListDEMAssetsreq */
export interface ListDEMAssetsRequest {
  region_id?: string
  version_filter?: string
  pagination?: Paginationreq
}

/** DEM 列表响应 — Proto: ListDEMAssetsrsp */
export interface ListDEMAssetsResponse {
  assets: DEMAsset[]
  pagination: PaginationMeta
}

/** 导入 DEM 请求 — Proto: ImportDEMreq */
export interface ImportDEMRequest {
  region_id: string
  file_reference: string
  coverage?: BoundingBox
  version_tag?: string
  description?: string
}

/** 导入 DEM 响应 — Proto: ImportDEMrsp */
export interface ImportDEMResponse {
  import_job_id: string
  asset_id: string
  status: string
}

/** 更新 DEM 元数据请求 */
export interface UpdateDEMAssetRequest {
  version_tag?: string
  description?: string
}

// ─── 建筑数据 ─────────────────────────────────────────

/** 建筑 — Proto: Building */
export interface Building {
  building_id: string
  version_id: string
  footprint?: Polygon
  height: number
  ground_elevation: number
  attributes: Record<string, string>
}

/** 建筑版本 — Proto: BuildingVersion */
export interface BuildingVersion {
  version_id: string
  region_id: string
  version_tag: string
  status: string
  building_count: number
  coverage?: BoundingBox
  created_at: string
  activated_at?: string
}

/** 导入建筑请求 — Proto: ImportBuildingsreq */
export interface ImportBuildingsRequest {
  region_id: string
  file_reference: string
  version_tag?: string
  format?: string
  description?: string
}

/** 导入建筑响应 — Proto: ImportBuildingsrsp */
export interface ImportBuildingsResponse {
  import_job_id: string
  version_id: string
  status: string
}

/** 建筑列表请求 — Proto: ListBuildingsreq */
export interface ListBuildingsRequest {
  region_id: string
  version_id?: string
  pagination?: Paginationreq
}

/** 建筑列表响应 — Proto: ListBuildingsrsp */
export interface ListBuildingsResponse {
  buildings: Building[]
  pagination: PaginationMeta
}

/** 建筑版本列表请求 — Proto: ListBuildingVersionsreq */
export interface ListBuildingVersionsRequest {
  region_id?: string
  status_filter?: string
  pagination?: Paginationreq
}

/** 建筑版本列表响应 — Proto: ListBuildingVersionsrsp */
export interface ListBuildingVersionsResponse {
  versions: BuildingVersion[]
  pagination: PaginationMeta
}

/** 激活建筑版本请求 — Proto: ActivateBuildingVersionreq */
export interface ActivateBuildingVersionRequest {
  version_id: string
}

// ─── 禁飞区 ─────────────────────────────────────────

/** 禁飞区 — Proto: NoFlyZone */
export interface NoFlyZone {
  zone_id: string
  name: string
  zone_type: NoFlyZoneType
  boundary?: Polygon
  min_alt: number
  max_alt: number
  effective_from?: string
  effective_to?: string
  description?: string
}

/** 禁飞区集合 — Proto: NoFlyZoneSet */
export interface NoFlyZoneSet {
  set_id: string
  region_id: string
  version_tag: string
  zones: NoFlyZone[]
  status: string
  created_at: string
}

/** 导入禁飞区集合请求 — Proto: ImportNoFlyZoneSetreq */
export interface ImportNoFlyZoneSetRequest {
  region_id: string
  file_reference: string
  version_tag?: string
  effective_from?: string
  effective_to?: string
}

/** 获取禁飞区集合请求 — Proto: GetNoFlyZoneSetreq */
export interface GetNoFlyZoneSetRequest {
  region_id: string
  query_time?: string
  version_id?: string
}

/** 禁飞区集合列表请求 — Proto: ListNoFlyZoneSetsreq */
export interface ListNoFlyZoneSetsRequest {
  region_id?: string
  status_filter?: string
  pagination?: Paginationreq
}

/** 禁飞区集合列表响应 — Proto: ListNoFlyZoneSetsrsp */
export interface ListNoFlyZoneSetsResponse {
  zone_sets: NoFlyZoneSet[]
  pagination: PaginationMeta
}

// ─── 数据导入任务 ─────────────────────────────────────

/** 导入任务 — Proto: ImportJob */
export interface ImportJob {
  job_id: string
  region_id: string
  asset_type: string
  status: string
  file_reference: string
  related_asset_id: string
  failure_reason?: string
  created_at: string
  finished_at?: string
}

/** 导入任务列表请求 — Proto: ListImportJobsreq */
export interface ListImportJobsRequest {
  region_id?: string
  asset_type?: string
  status?: string
  time_range?: TimeRange
  pagination?: Paginationreq
}

/** 导入任务列表响应 — Proto: ListImportJobsrsp */
export interface ListImportJobsResponse {
  jobs: ImportJob[]
  pagination: PaginationMeta
}

// ─── 高程查询 ─────────────────────────────────────────

/** 高程点 — Proto: ElevationPoint */
export interface ElevationPoint {
  coordinate: Coordinate
  elevation: number
}

/** 高程查询请求 — Proto: QueryElevationreq */
export interface QueryElevationRequest {
  points: Coordinate[]
}

/** 高程查询响应 — Proto: QueryElevationrsp */
export interface QueryElevationResponse {
  results: ElevationPoint[]
}

// ─── 背景气象 ─────────────────────────────────────────

/** 气象字段 — Proto: MeteoFields */
export interface MeteoFields {
  wind_u: number
  wind_v: number
  wind_w: number
  temperature: number
  pressure: number
  humidity: number
  precipitation: number
}

/** 气象快照 — Proto: MeteoSnapshot */
export interface MeteoSnapshot {
  snapshot_id: string
  coverage?: BoundingBox
  forecast_time: string
  issued_at: string
  source: string
  resolution_deg: number
  fields?: MeteoFields
}

/** 获取气象快照请求 — Proto: GetMeteoSnapshotreq */
export interface GetMeteoSnapshotRequest {
  region_id: string
  query_time?: string
}

/** 气象时序数据点 — Proto: MeteoTimeseriesPoint */
export interface MeteoTimeseriesPoint {
  time: string
  fields?: MeteoFields
}

/** 查询气象时序请求 — Proto: QueryMeteoTimeseriesreq */
export interface QueryMeteoTimeseriesRequest {
  region_id: string
  time_range?: TimeRange
  elements?: string[]
}

/** 查询气象时序响应 — Proto: QueryMeteoTimeseriesrsp */
export interface QueryMeteoTimeseriesResponse {
  data_points: MeteoTimeseriesPoint[]
  source: string
}

// ─── CFD 仿真库 ─────────────────────────────────────────

/** CFD 工况 — Proto: CFDCase */
export interface CFDCase {
  case_id: string
  region_id: string
  scene_id: string
  inflow_speed: number
  inflow_direction: number
  stability_class: string
  simulation_method: string
  grid_resolution_h: number
  grid_resolution_v: number
  result_path: string
  tags: string[]
  status: string
  created_at: string
}

/** CFD 工况列表请求 — Proto: ListCFDCasesreq */
export interface ListCFDCasesRequest {
  region_id?: string
  scene_id?: string
  min_speed?: number
  max_speed?: number
  direction_from?: number
  direction_to?: number
  stability_class?: string
  pagination?: Paginationreq
}

/** CFD 工况列表响应 — Proto: ListCFDCasesrsp */
export interface ListCFDCasesResponse {
  cases: CFDCase[]
  pagination: PaginationMeta
}

/** 注册 CFD 工况请求 — Proto: RegisterCFDCasereq */
export interface RegisterCFDCaseRequest {
  case_data: CFDCase
}

// ─── 观测数据 ─────────────────────────────────────────

/** 观测测量值 — Proto: ObservationMeasurements */
export interface ObservationMeasurements {
  wind_speed: number
  wind_dir: number
  temperature: number
  pressure: number
}

/** 观测数据 — Proto: Observation */
export interface Observation {
  observation_id: string
  station_id: string
  observed_at: string
  location?: Coordinate3D
  measurements?: ObservationMeasurements
  source_type: ObservationSourceType
  quality_flag: string
}

/** 接收观测数据请求 — Proto: IngestObservationreq */
export interface IngestObservationRequest {
  region_id: string
  station_id: string
  observed_at: string
  location: Coordinate3D
  measurements: ObservationMeasurements
  source_type: ObservationSourceType
  quality_flag?: string
}

/** 同化触发信息 — Proto: AssimilationTrigger */
export interface AssimilationTrigger {
  triggered: boolean
  job_id: string
  status: string
}

/** 接收观测数据响应 — Proto: IngestObservationrsp */
export interface IngestObservationResponse {
  ingest_id: string
  station_id: string
  accepted: boolean
  observation_id: string
  assimilation?: AssimilationTrigger
  received_at: string
}

/** 查询观测数据请求 — Proto: QueryObservationsreq */
export interface QueryObservationsRequest {
  region_id?: string
  station_id?: string
  time_range?: TimeRange
  source_type?: ObservationSourceType
  pagination?: Paginationreq
}

/** 查询观测数据响应 — Proto: QueryObservationsrsp */
export interface QueryObservationsResponse {
  observations: Observation[]
  pagination: PaginationMeta
}
