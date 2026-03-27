/**
 * 数据资产 API
 */

import { get, post } from './client'
import type {
  DEMAsset,
  GetDEMRequest,
  ListDEMAssetsRequest,
  ListDEMAssetsResponse,
  ImportDEMRequest,
  ImportDEMResponse,
  ListBuildingsRequest,
  ListBuildingsResponse,
  ImportBuildingsRequest,
  ImportBuildingsResponse,
  ListBuildingVersionsRequest,
  ListBuildingVersionsResponse,
  ActivateBuildingVersionRequest,
  NoFlyZoneSet,
  ImportNoFlyZoneSetRequest,
  GetNoFlyZoneSetRequest,
  ListNoFlyZoneSetsRequest,
  ListNoFlyZoneSetsResponse,
  ImportJob,
  ListImportJobsRequest,
  ListImportJobsResponse,
  ListCFDCasesRequest,
  ListCFDCasesResponse,
  RegisterCFDCaseRequest,
} from '@/shared/types/data-asset'

// ─── DEM ─────────────────────────────────────────

export function getDEM(params: GetDEMRequest): Promise<{ asset: DEMAsset }> {
  return get<{ asset: DEMAsset }>('/dem', { params })
}

export function listDEMAssets(params: ListDEMAssetsRequest): Promise<ListDEMAssetsResponse> {
  return get<ListDEMAssetsResponse>('/dem', { params })
}

export function importDEM(data: ImportDEMRequest): Promise<ImportDEMResponse> {
  return post<ImportDEMResponse>('/dem/import', data)
}

// ─── 建筑 ─────────────────────────────────────────

export function importBuildings(data: ImportBuildingsRequest): Promise<ImportBuildingsResponse> {
  return post<ImportBuildingsResponse>('/buildings/import', data)
}

export function listBuildings(params: ListBuildingsRequest): Promise<ListBuildingsResponse> {
  return get<ListBuildingsResponse>('/buildings', { params })
}

export function listBuildingVersions(
  params: ListBuildingVersionsRequest,
): Promise<ListBuildingVersionsResponse> {
  return get<ListBuildingVersionsResponse>('/buildings/versions', { params })
}

export function activateBuildingVersion(
  data: ActivateBuildingVersionRequest,
): Promise<{ success: boolean; message: string }> {
  return post<{ success: boolean; message: string }>(
    `/buildings/versions/${data.version_id}/activate`,
  )
}

// ─── 禁飞区 ─────────────────────────────────────────

export function importNoFlyZoneSet(
  data: ImportNoFlyZoneSetRequest,
): Promise<{ import_job_id: string; set_id: string; status: string }> {
  return post('/no-fly-zones/import', data)
}

export function getNoFlyZoneSet(
  params: GetNoFlyZoneSetRequest,
): Promise<{ zone_set: NoFlyZoneSet }> {
  return get<{ zone_set: NoFlyZoneSet }>('/no-fly-zones', { params })
}

export function listNoFlyZoneSets(
  params: ListNoFlyZoneSetsRequest,
): Promise<ListNoFlyZoneSetsResponse> {
  return get<ListNoFlyZoneSetsResponse>('/no-fly-zones', { params })
}

// ─── 导入任务 ─────────────────────────────────────────

export function listImportJobs(params: ListImportJobsRequest): Promise<ListImportJobsResponse> {
  return get<ListImportJobsResponse>('/admin/import-jobs', { params })
}

export function getImportJob(jobId: string): Promise<{ job: ImportJob }> {
  return get<{ job: ImportJob }>(`/admin/import-jobs/${jobId}`)
}

// ─── CFD ─────────────────────────────────────────

export function listCFDCases(params: ListCFDCasesRequest): Promise<ListCFDCasesResponse> {
  return get<ListCFDCasesResponse>('/cfd', { params })
}

export function registerCFDCase(
  data: RegisterCFDCaseRequest,
): Promise<{ case_id: string; success: boolean }> {
  return post<{ case_id: string; success: boolean }>('/cfd', data)
}
