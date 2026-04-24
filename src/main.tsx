import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import {
  parseEmbeddedQuery,
  subscribeParentTokenPush,
  postToParent,
} from '@/shared/utils/embedded'

// 启动时：
//   1. 解析 URL query ?token=<jwt>&embedded=1，写 auth store + 持久化 embedded 标志。
//   2. 监听父页（anemos-front）推送的 token 刷新消息。
//   3. 发 mgr:ready 告知父页已就绪（用于父页跟踪 iframe 生命周期）。
parseEmbeddedQuery()
subscribeParentTokenPush()
postToParent('mgr:ready')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
