/**
 * 风场任务与模型版本 API
 */

import { get, post } from './client'
import type {
  ListWindJobsRequest,
  ListWindJobsResponse,
  WindJob,
  CreateGenerationJobRequest,
  CreateGenerationJobResponse,
  CancelWindJobRequest,
  RetryWindJobRequest,
  RetryWindJobResponse,
  ListModelVersionsRequest,
  ListModelVersionsResponse,
  ModelVersionInfo,
} from '@/shared/types/wind'

// ─── 风场任务 ─────────────────────────────────────────

export function listWindJobs(params: ListWindJobsRequest): Promise<ListWindJobsResponse> {
  return get<ListWindJobsResponse>('/admin/wind-jobs', { params })
}

export function getWindJob(jobId: string): Promise<WindJob> {
  return get<WindJob>(`/admin/wind-jobs/${jobId}`)
}

export function createGenerationJob(
  data: CreateGenerationJobRequest,
): Promise<CreateGenerationJobResponse> {
  return post<CreateGenerationJobResponse>('/admin/wind-jobs', data)
}

export function cancelWindJob(
  data: CancelWindJobRequest,
): Promise<{ success: boolean; message: string }> {
  return post<{ success: boolean; message: string }>(
    `/admin/wind-jobs/${data.job_id}/cancel`,
    { reason: data.reason },
  )
}

export function retryWindJob(data: RetryWindJobRequest): Promise<RetryWindJobResponse> {
  return post<RetryWindJobResponse>(`/admin/wind-jobs/${data.job_id}/retry`, {
    reason: data.reason,
  })
}

// ─── 模型版本 ─────────────────────────────────────────

export function listModelVersions(
  params: ListModelVersionsRequest,
): Promise<ListModelVersionsResponse> {
  return get<ListModelVersionsResponse>('/model-versions', { params })
}

export function getActiveModelVersion(): Promise<ModelVersionInfo> {
  return get<ModelVersionInfo>('/model-versions/active')
}

export function activateModelVersion(
  versionId: string,
): Promise<{ success: boolean; message: string }> {
  return post<{ success: boolean; message: string }>(
    `/model-versions/${versionId}/activate`,
  )
}
