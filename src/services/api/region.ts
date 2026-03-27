/**
 * 区域 API
 */

import { get, post, put, del } from './client'
import type {
  Region,
  CreateRegionRequest,
  UpdateRegionRequest,
  ListRegionsRequest,
  ListRegionsResponse,
} from '@/shared/types/common'

export async function listRegions(params?: ListRegionsRequest): Promise<ListRegionsResponse> {
  const raw = await get<ListRegionsResponse>('/regions', { params })
  return {
    regions: raw.regions ?? [],
    pagination: raw.pagination ?? { page: 1, page_size: 20, total_count: 0, total_pages: 0 },
  }
}

export async function getRegion(regionId: string): Promise<Region> {
  const raw = await get<{ region: Region } | Region>(`/regions/${regionId}`)
  return ('region' in raw ? raw.region : raw) as Region
}

export async function createRegion(data: CreateRegionRequest): Promise<Region> {
  const raw = await post<{ region: Region } | Region>('/regions', data)
  return ('region' in raw ? raw.region : raw) as Region
}

export async function updateRegion(data: UpdateRegionRequest): Promise<Region> {
  const { region_id, ...body } = data
  const raw = await put<{ region: Region } | Region>(`/regions/${region_id}`, body)
  return ('region' in raw ? raw.region : raw) as Region
}

export function deleteRegion(regionId: string): Promise<void> {
  return del<void>(`/regions/${regionId}`)
}
