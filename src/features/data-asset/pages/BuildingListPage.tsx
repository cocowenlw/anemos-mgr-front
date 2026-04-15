import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Space, Modal, Form, Input, Select, message, Popconfirm } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import { listBuildingVersions, importBuildings, activateBuildingVersion } from '@/services/api/data-asset'
import type { BuildingVersion } from '@/shared/types/data-asset'
import dayjs from 'dayjs'

export default function BuildingListPage() {
  const [versions, setVersions] = useState<BuildingVersion[]>([])
  const [loading, setLoading] = useState(false)
  const [regionId, setRegionId] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listBuildingVersions({ region_id: regionId, pagination: { page, page_size: 20 } })
      setVersions(res.versions || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [regionId, page])

  useEffect(() => { load() }, [load])

  const handleImport = async () => {
    const values = await form.validateFields()
    await importBuildings(values)
    message.success('建筑导入任务已创建')
    setModalOpen(false)
    form.resetFields()
    load()
  }

  const handleActivate = async (versionId: string) => {
    await activateBuildingVersion({ version_id: versionId })
    message.success('版本已激活')
    load()
  }

  const columns = [
    { title: '版本标签', dataIndex: 'version_tag', key: 'version_tag', width: 140 },
    { title: '建筑数量', dataIndex: 'building_count', key: 'building_count', width: 100 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (v: string) => <Tag color={v === 'active' ? 'green' : v === 'importing' ? 'blue' : 'default'}>{v}</Tag> },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    {
      title: '操作', key: 'action', width: 120,
      render: (_: unknown, r: BuildingVersion) => (
        r.status !== 'active' && r.status !== 'importing' ? (
          <Popconfirm title="确认激活该版本？当前活跃版本将被停用" onConfirm={() => handleActivate(r.version_id)}>
            <Button type="link" size="small">激活</Button>
          </Popconfirm>
        ) : null
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="建筑数据" description="管理建筑三维数据版本" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>导入建筑</Button>
      } />
      <div className="mb-4 flex gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} placeholder="按区域过滤" style={{ width: 240 }} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={versions} columns={columns} rowKey="version_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title="导入建筑数据" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleImport} destroyOnHidden>
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="region_id" label="区域" rules={[{ required: true }]}><RegionSelect /></Form.Item>
          <Form.Item name="file_reference" label="文件路径" rules={[{ required: true }]}><Input placeholder="MinIO/OSS 路径" /></Form.Item>
          <Form.Item name="version_tag" label="版本标签"><Input placeholder="v1.0" /></Form.Item>
          <Form.Item name="format" label="数据格式"><Select options={[{ value: 'GeoJSON' }, { value: 'CityGML' }, { value: '3DTiles' }]} placeholder="选择格式" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
