/**
 * 风险阈值模板 API
 */

import { get, post } from './client'
import type {
  ListRiskTemplatesRequest,
  ListRiskTemplatesResponse,
  RiskThresholdTemplate,
} from '@/shared/types/flight'

export function listRiskTemplates(
  params: ListRiskTemplatesRequest,
): Promise<ListRiskTemplatesResponse> {
  return get<ListRiskTemplatesResponse>('/risk-templates', { params })
}

export function upsertRiskTemplate(
  data: Partial<RiskThresholdTemplate>,
): Promise<{ template_id: string; success: boolean }> {
  return post<{ template_id: string; success: boolean }>('/risk-templates', data)
}
