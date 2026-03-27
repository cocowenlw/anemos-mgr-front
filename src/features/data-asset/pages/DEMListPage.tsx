import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Modal, Form, Input, InputNumber, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import { listDEMAssets, importDEM } from '@/services/api/data-asset'
import type { DEMAsset } from '@/shared/types/data-asset'
import dayjs from 'dayjs'

export default function DEMListPage() {
  const [assets, setAssets] = useState<DEMAsset[]>([])
  const [loading, setLoading] = useState(false)
  const [regionId, setRegionId] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listDEMAssets({ region_id: regionId, pagination: { page, page_size: 20 } })
      setAssets(res.assets || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [regionId, page])

  useEffect(() => { load() }, [load])

  const handleImport = async () => {
    const values = await form.validateFields()
    await importDEM({ region_id: values.region_id, file_reference: values.file_reference, version_tag: values.version_tag, description: values.description })
    message.success('DEM 导入任务已创建')
    setModalOpen(false)
    form.resetFields()
    load()
  }

  const columns = [
    { title: '版本标签', dataIndex: 'version_tag', key: 'version_tag', width: 140 },
    { title: '分辨率', dataIndex: 'resolution_m', key: 'resolution_m', width: 100, render: (v: number) => `${v}m` },
    { title: '格式', dataIndex: 'format', key: 'format', width: 80 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (v: string) => <Tag color={v === 'active' ? 'green' : 'default'}>{v}</Tag> },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
  ]

  return (
    <div>
      <PageHeader title="DEM 高程数据" description="管理数字高程模型资产" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>导入 DEM</Button>
      } />
      <div className="mb-4 flex gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} placeholder="按区域过滤" style={{ width: 240 }} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={assets} columns={columns} rowKey="asset_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title="导入 DEM" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleImport} destroyOnClose>
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="region_id" label="区域" rules={[{ required: true }]}><RegionSelect /></Form.Item>
          <Form.Item name="file_reference" label="文件路径" rules={[{ required: true }]}><Input placeholder="MinIO/OSS 路径" /></Form.Item>
          <Form.Item name="version_tag" label="版本标签"><Input placeholder="v1.0" /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
