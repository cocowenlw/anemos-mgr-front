import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Select, Popconfirm, message, Descriptions, Drawer } from 'antd'
import { RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { listModelVersions, activateModelVersion } from '@/services/api/wind'
import type { ModelVersionInfo } from '@/shared/types/wind'
import dayjs from 'dayjs'

const STATUS_MAP: Record<string, { color: string; label: string }> = {
  active: { color: 'green', label: '活跃' },
  inactive: { color: 'default', label: '停用' },
  deprecated: { color: 'red', label: '已废弃' },
}

export default function ModelVersionListPage() {
  const [versions, setVersions] = useState<ModelVersionInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [typeFilter, setTypeFilter] = useState<string>()
  const [statusFilter, setStatusFilter] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selected, setSelected] = useState<ModelVersionInfo | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listModelVersions({ model_type: typeFilter, status: statusFilter, page, page_size: 20 })
      setVersions(res.versions || [])
      setTotal(res.total || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [typeFilter, statusFilter, page])

  useEffect(() => { load() }, [load])

  const handleActivate = async (versionId: string) => {
    await activateModelVersion(versionId)
    message.success('模型版本已激活')
    load()
  }

  const columns = [
    { title: '模型类型', dataIndex: 'model_type', key: 'model_type', width: 160 },
    { title: '版本标签', dataIndex: 'version_tag', key: 'version_tag', width: 120 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (v: string) => { const s = STATUS_MAP[v]; return s ? <Tag color={s.color}>{s.label}</Tag> : <Tag>{v}</Tag> } },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '注册时间', dataIndex: 'registered_at', key: 'registered_at', width: 160, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    {
      title: '操作', key: 'action', width: 160,
      render: (_: unknown, r: ModelVersionInfo) => (
        <div className="flex gap-2">
          <Button type="link" size="small" onClick={() => { setSelected(r); setDetailOpen(true) }}>详情</Button>
          {r.status !== 'active' && (
            <Popconfirm title="确认激活该模型版本？同类型当前活跃版本将被停用" onConfirm={() => handleActivate(r.version_id)}>
              <Button type="link" size="small">激活</Button>
            </Popconfirm>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="模型版本管理" description="管理 AI 推理模型的版本生命周期" />
      <div className="mb-4 flex gap-3">
        <Select placeholder="模型类型" style={{ width: 200 }} allowClear onChange={setTypeFilter}
          options={[{ value: 'cfd-surrogate', label: 'CFD 代理模型' }, { value: 'diagnostic', label: '诊断模型' }]} />
        <Select placeholder="状态" style={{ width: 140 }} allowClear onChange={setStatusFilter}
          options={[{ value: 'active', label: '活跃' }, { value: 'inactive', label: '停用' }, { value: 'deprecated', label: '已废弃' }]} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={versions} columns={columns} rowKey="version_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <Drawer title="模型版本详情" open={detailOpen} onClose={() => setDetailOpen(false)} width={480}>
        {selected && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="版本 ID">{selected.version_id}</Descriptions.Item>
            <Descriptions.Item label="模型类型">{selected.model_type}</Descriptions.Item>
            <Descriptions.Item label="版本标签">{selected.version_tag}</Descriptions.Item>
            <Descriptions.Item label="状态">{STATUS_MAP[selected.status]?.label || selected.status}</Descriptions.Item>
            <Descriptions.Item label="存储路径">{selected.artifact_uri}</Descriptions.Item>
            <Descriptions.Item label="描述">{selected.description || '-'}</Descriptions.Item>
            <Descriptions.Item label="注册时间">{dayjs(selected.registered_at).format('YYYY-MM-DD HH:mm:ss')}</Descriptions.Item>
            <Descriptions.Item label="激活时间">{selected.activated_at ? dayjs(selected.activated_at).format('YYYY-MM-DD HH:mm:ss') : '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  )
}
