import { Result, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'

interface Props {
  children: React.ReactNode
}

export function AdminGuard({ children }: Props) {
  const isAdmin = useAuthStore((s) => s.isAdmin)()
  const navigate = useNavigate()

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Result
          status="403"
          title="无权访问"
          subTitle="管理控制台仅限管理员角色使用"
          extra={
            <Button type="primary" onClick={() => navigate('/login')}>
              重新登录
            </Button>
          }
        />
      </div>
    )
  }

  return <>{children}</>
}
