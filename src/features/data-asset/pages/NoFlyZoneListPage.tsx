import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Modal, Form, Input, DatePicker, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import { listNoFlyZoneSets, importNoFlyZoneSet } from '@/services/api/data-asset'
import type { NoFlyZoneSet } from '@/shared/types/data-asset'
import dayjs from 'dayjs'

export default function NoFlyZoneListPage() {
  const [sets, setSets] = useState<NoFlyZoneSet[]>([])
  const [loading, setLoading] = useState(false)
  const [regionId, setRegionId] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listNoFlyZoneSets({ region_id: regionId, pagination: { page, page_size: 20 } })
      setSets(res.zone_sets || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [regionId, page])

  useEffect(() => { load() }, [load])

  const handleImport = async () => {
    const values = await form.validateFields()
    const data = { region_id: values.region_id, file_reference: values.file_reference, version_tag: values.version_tag,
      effective_from: values.effective_range?.[0]?.toISOString(), effective_to: values.effective_range?.[1]?.toISOString() }
    await importNoFlyZoneSet(data)
    message.success('禁飞区导入任务已创建')
    setModalOpen(false)
    form.resetFields()
    load()
  }

  const columns = [
    { title: '版本标签', dataIndex: 'version_tag', key: 'version_tag', width: 140 },
    { title: '禁飞区数', key: 'zone_count', width: 100, render: (_: unknown, r: NoFlyZoneSet) => r.zones?.length || 0 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (v: string) => <Tag color={v === 'active' ? 'green' : 'default'}>{v}</Tag> },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
  ]

  return (
    <div>
      <PageHeader title="禁飞区管理" description="管理空域约束与禁飞区数据" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>导入禁飞区</Button>
      } />
      <div className="mb-4 flex gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} placeholder="按区域过滤" style={{ width: 240 }} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={sets} columns={columns} rowKey="set_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title="导入禁飞区" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleImport} destroyOnHidden>
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="region_id" label="区域" rules={[{ required: true }]}><RegionSelect /></Form.Item>
          <Form.Item name="file_reference" label="文件路径" rules={[{ required: true }]}><Input placeholder="MinIO/OSS 路径" /></Form.Item>
          <Form.Item name="version_tag" label="版本标签"><Input placeholder="v1.0" /></Form.Item>
          <Form.Item name="effective_range" label="生效时间范围"><DatePicker.RangePicker showTime className="w-full" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
