import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Modal, Form, Input, InputNumber, Select, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import { listCFDCases, registerCFDCase } from '@/services/api/data-asset'
import type { CFDCase } from '@/shared/types/data-asset'
import dayjs from 'dayjs'

export default function CFDListPage() {
  const [cases, setCases] = useState<CFDCase[]>([])
  const [loading, setLoading] = useState(false)
  const [regionId, setRegionId] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listCFDCases({ region_id: regionId, pagination: { page, page_size: 20 } })
      setCases(res.cases || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [regionId, page])

  useEffect(() => { load() }, [load])

  const handleRegister = async () => {
    const values = await form.validateFields()
    await registerCFDCase({ case_data: values })
    message.success('CFD 工况已注册')
    setModalOpen(false)
    form.resetFields()
    load()
  }

  const columns = [
    { title: '来流风速', dataIndex: 'inflow_speed', key: 'inflow_speed', width: 100, render: (v: number) => `${v} m/s` },
    { title: '来流风向', dataIndex: 'inflow_direction', key: 'inflow_direction', width: 100, render: (v: number) => `${v}°` },
    { title: '仿真方法', dataIndex: 'simulation_method', key: 'simulation_method', width: 80 },
    { title: '水平分辨率', dataIndex: 'grid_resolution_h', key: 'grid_resolution_h', width: 100, render: (v: number) => `${v}m` },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: (v: string) => <Tag color={v === 'active' ? 'green' : 'default'}>{v}</Tag> },
    { title: '标签', dataIndex: 'tags', key: 'tags', render: (tags: string[]) => tags?.map((t) => <Tag key={t}>{t}</Tag>) },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 140, render: (v: string) => dayjs(v).format('YYYY-MM-DD') },
  ]

  return (
    <div>
      <PageHeader title="CFD 仿真工况" description="管理 CFD 仿真库中的工况数据" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>注册工况</Button>
      } />
      <div className="mb-4 flex gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} placeholder="按区域过滤" style={{ width: 240 }} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={cases} columns={columns} rowKey="case_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title="注册 CFD 工况" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleRegister} destroyOnHidden width={520}>
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="region_id" label="区域" rules={[{ required: true }]}><RegionSelect /></Form.Item>
          <div className="grid grid-cols-2 gap-x-4">
            <Form.Item name="inflow_speed" label="来流风速 (m/s)" rules={[{ required: true }]}><InputNumber className="w-full" min={0} step={0.5} /></Form.Item>
            <Form.Item name="inflow_direction" label="来流风向 (°)" rules={[{ required: true }]}><InputNumber className="w-full" min={0} max={360} /></Form.Item>
            <Form.Item name="simulation_method" label="仿真方法" rules={[{ required: true }]}><Select options={[{ value: 'LES' }, { value: 'RANS' }]} /></Form.Item>
            <Form.Item name="stability_class" label="大气稳定度"><Input placeholder="如 D" /></Form.Item>
            <Form.Item name="grid_resolution_h" label="水平分辨率 (m)" rules={[{ required: true }]}><InputNumber className="w-full" min={0.1} step={0.5} /></Form.Item>
            <Form.Item name="grid_resolution_v" label="垂直分辨率 (m)" rules={[{ required: true }]}><InputNumber className="w-full" min={0.1} step={0.5} /></Form.Item>
          </div>
          <Form.Item name="result_path" label="结果对象路径" rules={[{ required: true }]}><Input placeholder="MinIO/OSS 路径" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
