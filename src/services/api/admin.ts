/**
 * 管理端 API
 */

import { get, post } from './client'
import type {
  ListUsersRequest,
  ListUsersResponse,
  UpsertUserRoleRequest,
  UserInfo,
  BindUserRegionRequest,
  BindUserRegionResponse,
  UnbindUserRegionRequest,
  ListUserRegionBindingsRequest,
  ListUserRegionBindingsResponse,
} from '@/shared/types/platform'

// ─── 用户管理 ─────────────────────────────────────────

export function listUsers(params?: ListUsersRequest): Promise<ListUsersResponse> {
  return get<ListUsersResponse>('/admin/users', { params })
}

export function upsertUserRole(
  data: UpsertUserRoleRequest,
): Promise<{ success: boolean; user: UserInfo }> {
  const { user_id, ...body } = data
  return post<{ success: boolean; user: UserInfo }>(`/admin/users/${user_id}/roles`, body)
}

// ─── 区域权限 ─────────────────────────────────────────

export function bindUserRegion(data: BindUserRegionRequest): Promise<BindUserRegionResponse> {
  return post<BindUserRegionResponse>('/admin/region-bindings/bind', data)
}

export function unbindUserRegion(data: UnbindUserRegionRequest): Promise<{ success: boolean }> {
  return post<{ success: boolean }>('/admin/region-bindings/unbind', data)
}

export function listUserRegionBindings(
  params?: ListUserRegionBindingsRequest,
): Promise<ListUserRegionBindingsResponse> {
  return get<ListUserRegionBindingsResponse>('/admin/region-bindings', { params })
}
