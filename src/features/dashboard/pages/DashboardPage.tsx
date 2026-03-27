import { useState, useEffect } from 'react'
import { Card, Statistic, Row, Col, Table, Tag } from 'antd'
import { MapPin, Users, Cpu, Bell } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { listRegions } from '@/services/api/region'
import { listUsers } from '@/services/api/admin'
import { listWindJobs } from '@/services/api/wind'
import { listAlerts } from '@/services/api/alert'
import { JOB_STATUS_LABELS, JOB_STATUS_COLORS, ALERT_SEVERITY_COLORS } from '@/shared/utils/constants'
import dayjs from 'dayjs'

const statCards = [
  { key: 'regions', title: '受管区域', icon: <MapPin size={24} />, color: '#1677FF' },
  { key: 'users', title: '活跃用户', icon: <Users size={24} />, color: '#52C41A' },
  { key: 'jobs', title: '今日任务', icon: <Cpu size={24} />, color: '#722ED1' },
  { key: 'alerts', title: '待确认告警', icon: <Bell size={24} />, color: '#FF4D4F' },
]

export default function DashboardPage() {
  const [stats, setStats] = useState({ regions: 0, users: 0, jobs: 0, alerts: 0 })
  const [recentJobs, setRecentJobs] = useState<Array<Record<string, string | number>>>([])
  const [recentAlerts, setRecentAlerts] = useState<Array<Record<string, string | number>>>([])

  useEffect(() => {
    Promise.all([
      listRegions({ pagination: { page: 1, page_size: 1 } }),
      listUsers({ pagination: { page: 1, page_size: 1 } }),
      listWindJobs({ pagination: { page: 1, page_size: 5 } }),
      listAlerts({ ack_status: 'unacked', page_size: 5 }),
    ]).then(([regRes, userRes, jobRes, alertRes]) => {
      setStats({
        regions: regRes.pagination?.total_count ?? 0,
        users: userRes.pagination?.total_count ?? 0,
        jobs: jobRes.pagination?.total_count ?? 0,
        alerts: alertRes.total_count ?? 0,
      })
      setRecentJobs(jobRes.jobs as unknown as Array<Record<string, string | number>>)
      setRecentAlerts(alertRes.alerts as unknown as Array<Record<string, string | number>>)
    }).catch((err) => console.error('Dashboard load error:', err))
  }, [])

  const jobColumns = [
    { title: '任务 ID', dataIndex: 'job_id', key: 'job_id', ellipsis: true, width: 200, render: (v: string) => <span className="font-mono text-xs">{v?.slice(0, 12)}...</span> },
    { title: '类型', dataIndex: 'job_type', key: 'job_type', width: 100 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (v: string) => <Tag color={JOB_STATUS_COLORS[v]}>{JOB_STATUS_LABELS[v] || v}</Tag> },
    { title: '提交时间', dataIndex: 'submitted_at', key: 'submitted_at', width: 160, render: (v: string) => v ? dayjs(v).format('MM-DD HH:mm') : '-' },
  ]

  const alertColumns = [
    { title: '级别', dataIndex: 'severity', key: 'severity', width: 80, render: (v: string) => <Tag color={ALERT_SEVERITY_COLORS[v]}>{v}</Tag> },
    { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
    { title: '时间', dataIndex: 'triggered_at', key: 'triggered_at', width: 160, render: (v: string) => v ? dayjs(v).format('MM-DD HH:mm') : '-' },
  ]

  return (
    <div>
      <PageHeader title="系统总览" description="平台运行状态一览" />

      <Row gutter={[16, 16]} className="mb-6">
        {statCards.map((card, idx) => (
          <Col xs={24} sm={12} lg={6} key={card.key}>
            <Card hoverable className="animate-slide-up" style={{ animationDelay: `${idx * 80}ms` }}>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: `${card.color}15`, color: card.color }}>
                  {card.icon}
                </div>
                <Statistic title={card.title} value={stats[card.key as keyof typeof stats]} valueStyle={{ fontSize: 28, fontWeight: 600 }} />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="近期任务" size="small">
            <Table dataSource={recentJobs} columns={jobColumns} pagination={false} rowKey="job_id" size="small" />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="待确认告警" size="small">
            <Table dataSource={recentAlerts} columns={alertColumns} pagination={false} rowKey="alert_id" size="small" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
