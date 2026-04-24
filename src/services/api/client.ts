/**
 * HTTP 客户端 — 管理端
 */

import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { ApiException, type ApiError } from '@/shared/types/api'
import { API_BASE_URL } from '@/shared/utils/constants'
import { useAuthStore } from '@/stores/auth'
import { isInsideIframe, postToParent } from '@/shared/utils/embedded'

/**
 * 把 "token 过期" 这个事实告知调用方。
 * 独立运行（顶层窗口） → 清本地 auth + 跳 /login。
 * iframe 内运行             → 发 postMessage 给父页（anemos-front），
 *                            由父页的 SystemIframePage 决定重登，
 *                            **不能** 直接 window.location.href='/login'，
 *                            否则只会把 anemos-front 的主 SPA 页顶掉。
 */
function handleUnrecoverable401(): void {
  useAuthStore.getState().logout()
  if (isInsideIframe()) {
    postToParent('mgr:401')
    return
  }
  window.location.href = '/login'
}

let isRefreshing = false
let refreshSubscribers: Array<(token: string) => void> = []

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb)
}

function onTokenRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token))
  refreshSubscribers = []
}

function onRefreshFailed() {
  refreshSubscribers = []
}

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

function generateTraceId(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().getAccessToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    if (config.headers) {
      config.headers['X-Trace-ID'] = generateTraceId()
    }
    return config
  },
  (error) => {
    console.error('[HTTP] Request interceptor error:', error)
    return Promise.reject(error)
  },
)

apiClient.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code !== 0) {
        const apiError: ApiError = {
          code: body.code,
          message: body.message || 'Unknown error',
          user_message: body.user_message || body.message || '请求失败',
          trace_id: body.trace_id,
        }
        return Promise.reject(new ApiException(apiError))
      }
      return body.data !== undefined ? body.data : body
    }
    return body
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((newToken: string) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`
            }
            resolve(apiClient(originalRequest))
          })
        })
      }

      isRefreshing = true
      const authStore = useAuthStore.getState()
      const refreshToken = authStore.tokens?.refresh_token

      if (!refreshToken) {
        isRefreshing = false
        handleUnrecoverable401()
        return Promise.reject(error)
      }

      const refreshClient = axios.create({ baseURL: API_BASE_URL, timeout: 10000 })

      try {
        const response = await refreshClient.post('/auth/refresh', {
          refresh_token: refreshToken,
        })
        const data = response.data?.data || response.data
        const newAccessToken = data.access_token
        const newRefreshToken = data.refresh_token || refreshToken
        const expiresIn = data.expires_in || 3600

        authStore.updateTokens({
          access_token: newAccessToken,
          refresh_token: newRefreshToken,
          expires_at: Date.now() + expiresIn * 1000,
        })

        isRefreshing = false
        onTokenRefreshed(newAccessToken)

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        }
        return apiClient(originalRequest)
      } catch (refreshError) {
        isRefreshing = false
        onRefreshFailed()
        handleUnrecoverable401()
        return Promise.reject(refreshError)
      }
    }

    const responseData = error.response?.data as Record<string, unknown> | undefined
    if (responseData && typeof responseData === 'object' && 'code' in responseData) {
      const apiError: ApiError = {
        code: (responseData.code as number) || error.response?.status || 500,
        message: (responseData.message as string) || error.message,
        user_message:
          (responseData.user_message as string) ||
          (responseData.message as string) ||
          '服务异常，请稍后重试',
        trace_id: responseData.trace_id as string | undefined,
      }
      return Promise.reject(new ApiException(apiError))
    }

    const fallbackError: ApiError = {
      code: error.response?.status || 0,
      message: error.message,
      user_message: error.message.includes('Network Error')
        ? '网络连接失败，请检查网络'
        : error.message.includes('timeout')
          ? '请求超时，请稍后重试'
          : '服务异常，请稍后重试',
    }
    return Promise.reject(new ApiException(fallbackError))
  },
)

import type { PaginationMeta } from '@/shared/types/common'

export interface BFFListResponse<T> {
  [key: string]: T[] | PaginationMeta | unknown
  pagination: PaginationMeta
}

export function adaptBFFListResponse<T>(
  response: BFFListResponse<T>,
  itemsKey: string,
): { [K: string]: T[] | PaginationMeta } & { pagination: PaginationMeta } {
  const items = (response[itemsKey] as T[]) || []
  const pagination: PaginationMeta = response.pagination || {
    page: 1,
    page_size: 20,
    total_count: 0,
    total_pages: 0,
  }
  return { [itemsKey]: items, pagination }
}

export function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return apiClient.get(url, config)
}

export function post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
  return apiClient.post(url, data, config)
}

export function put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
  return apiClient.put(url, data, config)
}

export function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return apiClient.delete(url, config)
}

export function patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
  return apiClient.patch(url, data, config)
}

export default apiClient
