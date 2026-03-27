/**
 * 告警 API
 */

import { get, post } from './client'
import type {
  ListAlertsRequest,
  ListAlertsResponse,
  AckAlertRequest,
  AckAlertResponse,
  ListAlertRulesRequest,
  ListAlertRulesResponse,
  UpsertAlertRuleRequest,
} from '@/shared/types/platform'

export function listAlerts(params: ListAlertsRequest): Promise<ListAlertsResponse> {
  return get<ListAlertsResponse>('/alerts', { params })
}

export function ackAlert(data: AckAlertRequest): Promise<AckAlertResponse> {
  const { alert_id, ...body } = data
  return post<AckAlertResponse>(`/alerts/${alert_id}/ack`, body)
}

export function listAlertRules(params: ListAlertRulesRequest): Promise<ListAlertRulesResponse> {
  return get<ListAlertRulesResponse>('/admin/alert-rules', { params })
}

export function upsertAlertRule(
  data: UpsertAlertRuleRequest,
): Promise<{ rule_id: string; success: boolean }> {
  return post<{ rule_id: string; success: boolean }>('/admin/alert-rules', data)
}
