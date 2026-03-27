import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Select } from 'antd'
import { RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import { listImportJobs } from '@/services/api/data-asset'
import { JOB_STATUS_LABELS, JOB_STATUS_COLORS, ASSET_TYPE_LABELS } from '@/shared/utils/constants'
import type { ImportJob } from '@/shared/types/data-asset'
import dayjs from 'dayjs'

export default function ImportJobListPage() {
  const [jobs, setJobs] = useState<ImportJob[]>([])
  const [loading, setLoading] = useState(false)
  const [regionId, setRegionId] = useState<string>()
  const [assetType, setAssetType] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listImportJobs({ region_id: regionId, asset_type: assetType, status, pagination: { page, page_size: 20 } })
      setJobs(res.jobs || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [regionId, assetType, status, page])

  useEffect(() => { load() }, [load])

  const columns = [
    { title: '任务 ID', dataIndex: 'job_id', key: 'job_id', width: 200, ellipsis: true, render: (v: string) => <span className="font-mono text-xs">{v}</span> },
    { title: '资产类型', dataIndex: 'asset_type', key: 'asset_type', width: 120, render: (v: string) => ASSET_TYPE_LABELS[v] || v },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (v: string) => <Tag color={JOB_STATUS_COLORS[v]}>{JOB_STATUS_LABELS[v] || v}</Tag> },
    { title: '失败原因', dataIndex: 'failure_reason', key: 'failure_reason', ellipsis: true, render: (v: string) => v || '-' },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    { title: '完成时间', dataIndex: 'finished_at', key: 'finished_at', width: 160, render: (v: string) => v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-' },
  ]

  return (
    <div>
      <PageHeader title="数据导入任务" description="跟踪所有数据资产导入任务的执行状态" />
      <div className="mb-4 flex gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} placeholder="按区域过滤" style={{ width: 200 }} />
        <Select placeholder="资产类型" style={{ width: 140 }} allowClear onChange={setAssetType}
          options={Object.entries(ASSET_TYPE_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
        <Select placeholder="状态" style={{ width: 120 }} allowClear onChange={setStatus}
          options={Object.entries(JOB_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={jobs} columns={columns} rowKey="job_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />
    </div>
  )
}
