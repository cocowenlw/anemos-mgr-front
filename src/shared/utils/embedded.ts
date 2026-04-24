/**
 * embedded / 父子通信工具
 *
 * anemos-mgr-front 被 anemos-front 的 SystemIframePage 以 iframe 嵌入时，
 * 这里统一处理：
 *   1. parseEmbeddedQuery() — 从 URL query 抽取 ?token=<jwt>&embedded=1
 *      供 main.tsx 在 React 挂载前调用。token 写入 auth store，
 *      embedded 标志持久化到 sessionStorage（SPA 路由变化不会丢失）。
 *   2. isEmbedded() — 组件里判断当前是否处于嵌入模式（AdminLayout 据此
 *      隐藏侧栏顶栏）。
 *   3. isInsideIframe() — 判断是否在 iframe 里（client.ts 的 401 拦截
 *      据此走 postMessage 而不是 window.location.href）。
 *   4. postToParent(type, payload) — 向父页发消息，父页在
 *      anemos-front/SystemIframePage 有监听器。
 */

import { useAuthStore } from '@/stores/auth'

const EMBEDDED_FLAG_KEY = 'anemos-mgr-embedded'

export interface ParentMessage<T = unknown> {
  type: 'mgr:401' | 'mgr:ready' | 'mgr:token-request'
  payload?: T
}

/** 启动时调用：解析 URL query 完成 token 注入 + embedded 标志持久化。 */
export function parseEmbeddedQuery(): void {
  try {
    const url = new URL(window.location.href)
    const token = url.searchParams.get('token')
    const embedded = url.searchParams.get('embedded')

    if (embedded === '1') {
      sessionStorage.setItem(EMBEDDED_FLAG_KEY, '1')
    }

    if (token) {
      // 父页下发的 token 写入 auth store；不覆盖已有 refresh_token（若曾登录过）。
      // expires_at 留给后续 /auth/me 接口填充；此处给一个保守值。
      const authStore = useAuthStore.getState()
      const existingTokens = authStore.tokens
      authStore.updateTokens({
        access_token: token,
        refresh_token: existingTokens?.refresh_token ?? '',
        expires_at: Date.now() + 30 * 60 * 1000, // 30 分钟保守值，真实过期由父页推送新 token 覆盖
      })
    }
  } catch (err) {
    console.warn('[mgr-embedded] parse query failed', err)
  }
}

/** 当前是否处于嵌入模式。 */
export function isEmbedded(): boolean {
  try {
    if (sessionStorage.getItem(EMBEDDED_FLAG_KEY) === '1') return true
  } catch {
    // sessionStorage 访问失败（如隐私模式）退化到 iframe 检测
  }
  return isInsideIframe()
}

/** 当前是否在一个 iframe 里（包括跨域），用于 401 拦截决策。 */
export function isInsideIframe(): boolean {
  try {
    return window !== window.top
  } catch {
    // 跨域访问 window.top 会抛异常，这本身就说明在 iframe 里
    return true
  }
}

/** 向父窗口发消息；非 iframe 环境静默忽略。 */
export function postToParent<T>(type: ParentMessage<T>['type'], payload?: T): void {
  if (!isInsideIframe()) return
  try {
    window.parent.postMessage({ source: 'anemos-mgr', type, payload }, '*')
  } catch (err) {
    console.warn('[mgr-embedded] postToParent failed', err)
  }
}

/** 监听父窗口推送的 token 刷新消息；main.tsx 启动后调用一次。 */
export function subscribeParentTokenPush(): () => void {
  const handler = (event: MessageEvent) => {
    const data = event.data as
      | { source?: string; type?: string; payload?: { access_token?: string } }
      | undefined
    if (!data || data.source !== 'anemos-front') return
    if (data.type !== 'token-push') return
    const token = data.payload?.access_token
    if (!token) return
    const authStore = useAuthStore.getState()
    authStore.updateTokens({
      access_token: token,
      refresh_token: authStore.tokens?.refresh_token ?? '',
      expires_at: Date.now() + 30 * 60 * 1000,
    })
  }
  window.addEventListener('message', handler)
  return () => window.removeEventListener('message', handler)
}
