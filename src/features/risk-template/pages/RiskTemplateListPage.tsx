import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Select, Modal, Form, Input, InputNumber, Divider, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { listRiskTemplates, upsertRiskTemplate } from '@/services/api/risk-template'
import { RISK_TYPE_LABELS } from '@/shared/utils/constants'
import type { RiskThresholdTemplate, RiskThresholdConfig } from '@/shared/types/flight'
import dayjs from 'dayjs'

const RISK_TYPES = ['crosswind', 'turbulence', 'windshear', 'composite'] as const

export default function RiskTemplateListPage() {
  const [templates, setTemplates] = useState<RiskThresholdTemplate[]>([])
  const [loading, setLoading] = useState(false)
  const [aircraftFilter, setAircraftFilter] = useState<string>()
  const [modalOpen, setModalOpen] = useState(false)
  const [editTemplate, setEditTemplate] = useState<RiskThresholdTemplate | null>(null)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listRiskTemplates({ aircraft_type: aircraftFilter, pagination: { page: 1, page_size: 100 } })
      setTemplates(res.templates || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [aircraftFilter])

  useEffect(() => { load() }, [load])

  const handleOpenEdit = (tpl: RiskThresholdTemplate | null) => {
    setEditTemplate(tpl)
    if (tpl) {
      const values: Record<string, unknown> = { name: tpl.name, aircraft_type: tpl.aircraft_type, description: tpl.description }
      tpl.thresholds?.forEach((t) => {
        values[`${t.risk_type}_low`] = t.low_max
        values[`${t.risk_type}_medium`] = t.medium_max
        values[`${t.risk_type}_high`] = t.high_max
      })
      form.setFieldsValue(values)
    } else {
      form.resetFields()
      const defaults: Record<string, number> = {}
      RISK_TYPES.forEach((rt) => { defaults[`${rt}_low`] = 0.3; defaults[`${rt}_medium`] = 0.6; defaults[`${rt}_high`] = 0.8 })
      form.setFieldsValue(defaults)
    }
    setModalOpen(true)
  }

  const handleSave = async () => {
    const values = await form.validateFields()
    const thresholds: RiskThresholdConfig[] = RISK_TYPES.map((rt) => ({
      risk_type: rt, low_max: values[`${rt}_low`], medium_max: values[`${rt}_medium`], high_max: values[`${rt}_high`],
    }))
    await upsertRiskTemplate({
      ...(editTemplate ? { template_id: editTemplate.template_id } : {}),
      name: values.name, aircraft_type: values.aircraft_type, description: values.description, thresholds,
    })
    message.success(editTemplate ? '模板已更新' : '模板已创建')
    setModalOpen(false)
    load()
  }

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '适用机型', dataIndex: 'aircraft_type', key: 'aircraft_type', width: 120 },
    { title: '阈值预览', key: 'preview', render: (_: unknown, r: RiskThresholdTemplate) => r.thresholds?.map((t) => `${RISK_TYPE_LABELS[t.risk_type] || t.risk_type}: ${t.high_max}`).join(' | ') },
    { title: '更新时间', dataIndex: 'updated_at', key: 'updated_at', width: 150, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 80, render: (_: unknown, r: RiskThresholdTemplate) => <Button type="link" size="small" onClick={() => handleOpenEdit(r)}>编辑</Button> },
  ]

  return (
    <div>
      <PageHeader title="风险阈值模板" description="配置不同机型的风险评估阈值" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => handleOpenEdit(null)}>新建模板</Button>
      } />
      <div className="mb-4 flex gap-3">
        <Select placeholder="机型" style={{ width: 160 }} allowClear onChange={setAircraftFilter}
          options={[{ value: 'quadrotor', label: '多旋翼' }, { value: 'fixed_wing', label: '固定翼' }, { value: 'vtol', label: '垂直起降' }]} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={templates} columns={columns} rowKey="template_id" loading={loading} pagination={{ pageSize: 20 }} />

      <Modal title={editTemplate ? '编辑模板' : '新建模板'} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleSave} width={600} destroyOnHidden>
        <Form form={form} layout="vertical" className="mt-4">
          <div className="grid grid-cols-2 gap-x-4">
            <Form.Item name="name" label="模板名称" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="aircraft_type" label="适用机型"><Input placeholder="quadrotor / fixed_wing" /></Form.Item>
          </div>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>

          {RISK_TYPES.map((rt) => (
            <div key={rt}>
              <Divider plain className="!text-xs">{RISK_TYPE_LABELS[rt] || rt}</Divider>
              <div className="grid grid-cols-3 gap-x-4">
                <Form.Item name={`${rt}_low`} label="低 (low_max)" rules={[{ required: true }]}><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
                <Form.Item name={`${rt}_medium`} label="中 (medium_max)" rules={[{ required: true }]}><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
                <Form.Item name={`${rt}_high`} label="高 (high_max)" rules={[{ required: true }]}><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
              </div>
            </div>
          ))}
        </Form>
      </Modal>
    </div>
  )
}
