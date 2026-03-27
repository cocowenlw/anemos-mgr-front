import { useState } from 'react'
import { Form, Input, Button, message } from 'antd'
import { Lock, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { login } from '@/services/api/auth'
import { useAuthStore } from '@/stores/auth'
import type { LoginRequest } from '@/shared/types/platform'

export function LoginPage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const handleLogin = async (values: LoginRequest) => {
    setLoading(true)
    try {
      const res = await login(values)
      // roles 可能是字符串 ("ADMIN") 或数字枚举 (3)
      const isAdmin = res.user.roles?.some(
        (r) => (typeof r === 'string' ? r.toUpperCase() === 'ADMIN' : Number(r) === 3),
      )
      if (!isAdmin) {
        message.error('该账户无管理员权限，请使用管理员账户登录')
        setLoading(false)
        return
      }
      setAuth(res.user, {
        access_token: res.access_token,
        refresh_token: res.refresh_token,
        expires_at: Date.now() + res.expires_in * 1000,
      })
      message.success('登录成功')
      navigate('/')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '登录失败'
      message.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left brand area */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-gradient-to-br from-primary to-primary-dark relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-32 right-16 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative z-10 text-center text-white px-12">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm text-2xl font-bold">
              A
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-4">Anemos 管理控制台</h1>
          <p className="text-lg text-white/80 leading-relaxed">
            复杂低空微环境风场快速仿真预测平台
            <br />
            系统管理与数据运维中心
          </p>
        </div>
      </div>

      {/* Right login form */}
      <div className="flex flex-1 items-center justify-center bg-white px-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-bold">
              A
            </div>
            <span className="text-xl font-semibold text-gray-900">Anemos 管理端</span>
          </div>

          <h2 className="text-2xl font-semibold text-gray-900 mb-2">管理员登录</h2>
          <p className="text-sm text-gray-500 mb-8">请使用管理员账户登录系统</p>

          <Form layout="vertical" onFinish={handleLogin} size="large" requiredMark={false}>
            <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
              <Input
                prefix={<User size={16} className="text-gray-400" />}
                placeholder="用户名"
                autoComplete="username"
              />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password
                prefix={<Lock size={16} className="text-gray-400" />}
                placeholder="密码"
                autoComplete="current-password"
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block className="h-11">
                登 录
              </Button>
            </Form.Item>
          </Form>

          <p className="text-center text-xs text-gray-400 mt-12">
            © 2026 Anemos Platform · 管理控制台
          </p>
        </div>
      </div>
    </div>
  )
}
