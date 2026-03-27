import { useState, useEffect } from 'react'
import { Table, Button, Tag } from 'antd'
import { RefreshCw, Download } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { JOB_STATUS_LABELS, JOB_STATUS_COLORS } from '@/shared/utils/constants'
import dayjs from 'dayjs'

// Note: Export jobs are listed via platform-service. For now we display a placeholder
// that can be connected once there's a dedicated list endpoint.

interface ExportJobRow {
  export_job_id: string
  report_type: string
  status: string
  format: string
  requested_by: string
  created_at: string
  artifact?: { download_url?: string; file_name?: string }
}

export default function ExportJobListPage() {
  const [jobs] = useState<ExportJobRow[]>([])
  const [loading] = useState(false)

  const columns = [
    { title: '任务 ID', dataIndex: 'export_job_id', key: 'id', width: 200, ellipsis: true, render: (v: string) => <span className="font-mono text-xs">{v}</span> },
    { title: '报告类型', dataIndex: 'report_type', key: 'type', width: 140 },
    { title: '格式', dataIndex: 'format', key: 'format', width: 80 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (v: string) => <Tag color={JOB_STATUS_COLORS[v]}>{JOB_STATUS_LABELS[v] || v}</Tag> },
    { title: '请求人', dataIndex: 'requested_by', key: 'requested_by', width: 120 },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (v: string) => v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-' },
    {
      title: '操作', key: 'action', width: 80,
      render: (_: unknown, r: ExportJobRow) => r.artifact?.download_url ? (
        <a href={r.artifact.download_url} target="_blank" rel="noopener noreferrer">
          <Button type="link" size="small" icon={<Download size={14} />}>下载</Button>
        </a>
      ) : null,
    },
  ]

  return (
    <div>
      <PageHeader title="报告导出" description="查看报告导出任务与下载产物" />
      <div className="mb-4">
        <Button icon={<RefreshCw size={14} />}>刷新</Button>
      </div>
      <Table dataSource={jobs} columns={columns} rowKey="export_job_id" loading={loading}
        pagination={{ pageSize: 20 }}
        locale={{ emptyText: '暂无导出任务，可在用户端航线评估模块发起报告导出' }} />
    </div>
  )
}
