import { useState } from 'react'
import { Layout, Menu, Dropdown, Avatar, Breadcrumb } from 'antd'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, MapPin, Users, Database, Brain, Cpu, Bell, Shield, FileText,
  ChevronLeft, ChevronRight, LogOut, Building2, Mountain, Plane, FlaskConical,
  Import, UserCog, CloudSun, Activity, Wind, Radar,
} from 'lucide-react'
import { useAuth } from '@/shared/hooks/useAuth'
import { isEmbedded } from '@/shared/utils/embedded'

const { Sider, Header, Content } = Layout

const menuItems = [
  { key: '/', icon: <LayoutDashboard size={18} />, label: '系统总览' },
  { key: '/regions', icon: <MapPin size={18} />, label: '区域管理' },
  { key: '/users', icon: <Users size={18} />, label: '用户管理' },
  {
    key: 'data-asset',
    icon: <Database size={18} />,
    label: '数据资产',
    children: [
      { key: '/data-asset/dem', icon: <Mountain size={16} />, label: 'DEM 高程' },
      { key: '/data-asset/buildings', icon: <Building2 size={16} />, label: '建筑数据' },
      { key: '/data-asset/no-fly-zones', icon: <Plane size={16} />, label: '禁飞区' },
      { key: '/data-asset/cfd', icon: <FlaskConical size={16} />, label: 'CFD 工况' },
      { key: '/data-asset/import-jobs', icon: <Import size={16} />, label: '导入任务' },
    ],
  },
  {
    key: 'data-mgmt',
    icon: <CloudSun size={18} />,
    label: '数据管理',
    children: [
      { key: '/data/meteo', icon: <Wind size={16} />, label: '气象数据' },
    ],
  },
  {
    key: 'device-mgmt',
    icon: <Activity size={18} />,
    label: '检测设备管理',
    children: [
      { key: '/devices/lidar', icon: <Radar size={16} />, label: '雷达站' },
      { key: '/devices/weather-station', icon: <Wind size={16} />, label: '六要素监测器' },
    ],
  },
  { key: '/models', icon: <Brain size={18} />, label: '模型管理' },
  { key: '/wind-jobs', icon: <Cpu size={18} />, label: '任务中心' },
  {
    key: 'alert-group',
    icon: <Bell size={18} />,
    label: '告警管理',
    children: [
      { key: '/alerts', label: '告警记录' },
      { key: '/alert-rules', label: '告警规则' },
    ],
  },
  { key: '/risk-templates', icon: <Shield size={18} />, label: '风险模板' },
  { key: '/export-jobs', icon: <FileText size={18} />, label: '报告导出' },
]

const breadcrumbMap: Record<string, string> = {
  '/': '系统总览',
  '/regions': '区域管理',
  '/users': '用户管理',
  '/data-asset/dem': 'DEM 高程',
  '/data-asset/buildings': '建筑数据',
  '/data-asset/no-fly-zones': '禁飞区',
  '/data-asset/cfd': 'CFD 工况',
  '/data-asset/import-jobs': '导入任务',
  '/models': '模型管理',
  '/wind-jobs': '任务中心',
  '/alerts': '告警记录',
  '/alert-rules': '告警规则',
  '/risk-templates': '风险模板',
  '/export-jobs': '报告导出',
  '/data/meteo': '气象数据',
  '/devices/lidar': '雷达站',
  '/devices/weather-station': '六要素监测器',
}

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const currentPath = location.pathname
  const breadcrumbTitle = breadcrumbMap[currentPath] || ''

  // iframe 嵌入模式：隐藏侧栏 / 顶栏，避免 anemos-front 主应用已有导航的
  // 情况下出现双层顶栏 / 面包屑冗余。
  const embedded = isEmbedded()
  if (embedded) {
    return (
      <Layout className="min-h-screen">
        <Content className="p-4 bg-surface overflow-auto">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </Content>
      </Layout>
    )
  }

  const userMenuItems = [
    {
      key: 'user-info',
      label: (
        <div className="px-1 py-1">
          <div className="font-medium">{user?.display_name || user?.username}</div>
          <div className="text-xs text-gray-400">管理员</div>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogOut size={14} />,
      label: '退出登录',
      danger: true,
      onClick: () => {
        logout()
        navigate('/login')
      },
    },
  ]

  return (
    <Layout className="min-h-screen">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        width={240}
        className="!bg-white border-r border-gray-100"
        theme="light"
      >
        <div className="flex h-16 items-center justify-center border-b border-gray-100 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-bold text-sm">
              A
            </div>
            {!collapsed && (
              <span className="text-base font-semibold text-gray-900 whitespace-nowrap">
                Anemos 管理端
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col h-[calc(100vh-64px)] justify-between">
          <Menu
            mode="inline"
            selectedKeys={[currentPath]}
            defaultOpenKeys={['data-asset', 'alert-group', 'data-mgmt', 'device-mgmt']}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            className="border-none !bg-transparent mt-2"
          />
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center justify-center h-12 border-t border-gray-100 text-gray-400 hover:text-primary cursor-pointer transition-colors"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </Sider>

      <Layout>
        <Header className="!bg-white !px-6 flex items-center justify-between border-b border-gray-100 h-16">
          <Breadcrumb
            items={[
              { title: '管理控制台' },
              ...(breadcrumbTitle ? [{ title: breadcrumbTitle }] : []),
            ]}
          />
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
            <button className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded-lg px-3 py-1.5 transition-colors">
              <Avatar size={32} className="bg-primary">
                {(user?.display_name || user?.username || 'A').charAt(0).toUpperCase()}
              </Avatar>
              <span className="text-sm text-gray-700">{user?.display_name || user?.username}</span>
            </button>
          </Dropdown>
        </Header>

        <Content className="p-6 bg-surface overflow-auto">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
