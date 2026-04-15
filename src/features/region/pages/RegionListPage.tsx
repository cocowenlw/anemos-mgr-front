import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Space, Input, Select, Popconfirm, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionFormModal } from '../components/RegionFormModal'
import { listRegions, deleteRegion, updateRegion } from '@/services/api/region'
import { REGION_STATUS_LABELS, REGION_STATUS_COLORS } from '@/shared/utils/constants'
import type { Region } from '@/shared/types/common'
import dayjs from 'dayjs'

export default function RegionListPage() {
  const [regions, setRegions] = useState<Region[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>()
  const [modalOpen, setModalOpen] = useState(false)
  const [editRegion, setEditRegion] = useState<Region | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listRegions({ search, status_filter: statusFilter as Region['status'], pagination: { page, page_size: 20 } })
      setRegions(res.regions)
      setTotal(res.pagination.total_count)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [page, search, statusFilter])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    await deleteRegion(id)
    message.success('区域已删除')
    load()
  }

  const handleStatusChange = async (region: Region, status: string) => {
    await updateRegion({ region_id: region.region_id, status: status as Region['status'] })
    message.success('状态已更新')
    load()
  }

  const columns = [
    { title: '区域名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (v: string) => <Tag color={REGION_STATUS_COLORS[v]}>{REGION_STATUS_LABELS[v] || v}</Tag> },
    { title: '高度范围', key: 'alt', width: 150, render: (_: unknown, r: Region) => `${r.min_altitude}m ~ ${r.max_altitude}m` },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    {
      title: '操作', key: 'action', width: 240,
      render: (_: unknown, record: Region) => (
        <Space>
          <Button type="link" size="small" onClick={() => { setEditRegion(record); setModalOpen(true) }}>编辑</Button>
          {record.status !== 'REGION_STATUS_ACTIVE' && <Button type="link" size="small" onClick={() => handleStatusChange(record, 'REGION_STATUS_ACTIVE')}>激活</Button>}
          {record.status === 'REGION_STATUS_ACTIVE' && <Button type="link" size="small" onClick={() => handleStatusChange(record, 'REGION_STATUS_INACTIVE')}>停用</Button>}
          <Popconfirm title="确认删除该区域？" onConfirm={() => handleDelete(record.region_id)}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="区域管理" description="管理平台受管区域的配置与状态" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => { setEditRegion(null); setModalOpen(true) }}>创建区域</Button>
      } />

      <div className="mb-4 flex gap-3">
        <Input.Search placeholder="搜索区域名称" style={{ width: 240 }} allowClear onSearch={setSearch} />
        <Select placeholder="状态" style={{ width: 140 }} allowClear onChange={setStatusFilter}
          options={[{ value: 'REGION_STATUS_ACTIVE', label: '已激活' }, { value: 'REGION_STATUS_INACTIVE', label: '已停用' }, { value: 'REGION_STATUS_PREPARING', label: '准备中' }]} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>

      <Table dataSource={regions} columns={columns} rowKey="region_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <RegionFormModal open={modalOpen} region={editRegion} onClose={() => setModalOpen(false)} onSuccess={() => { setModalOpen(false); load() }} />
    </div>
  )
}
