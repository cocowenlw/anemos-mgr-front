/**
 * 报告导出 API
 */

import { get, post } from './client'
import type {
  ExportReportRequest,
  ExportReportResponse,
  GetExportJobResponse,
} from '@/shared/types/platform'

export function exportReport(data: ExportReportRequest): Promise<ExportReportResponse> {
  return post<ExportReportResponse>('/reports/exports', data)
}

export function getExportJob(exportJobId: string): Promise<GetExportJobResponse> {
  return get<GetExportJobResponse>(`/reports/exports/${exportJobId}`)
}
