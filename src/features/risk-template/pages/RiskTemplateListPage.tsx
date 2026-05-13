import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Select, Modal, Form, Input, InputNumber, Divider, Collapse, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { listRiskTemplates, upsertRiskTemplate } from '@/services/api/risk-template'
import { RISK_TYPE_LABELS } from '@/shared/utils/constants'
import type {
  RiskThresholdTemplate,
  RiskThresholdConfig,
  AircraftPhysicalLimits,
  GlobalAggregation,
} from '@/shared/types/flight'
import dayjs from 'dayjs'

const RISK_TYPES = ['crosswind', 'turbulence', 'windshear', 'composite'] as const

// V3 默认值（与后端 DefaultThresholdsV3 对齐）
const V3_DEFAULTS = {
  u_safe: 9,
  u_limit: 13,
  ti_limit: 0.3,
  gamma_limit: 0.5,
  beta_gust: 3,
  lambda_u: 0.7,
  alpha_gamma: 0.7,
  u_safe_takeoff_landing: 7,
  u_limit_takeoff_landing: 12,
  alpha_max: 0.5,
  alpha_avg: 0.3,
  alpha_high: 0.2,
  high_risk_threshold: 0.6,
}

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
      // V3 物理 + 聚合（合并默认值，避免空表单）
      const phys = tpl.physical ?? {}
      const agg = tpl.aggregation ?? {}
      Object.assign(values, {
        u_safe: phys.u_safe ?? V3_DEFAULTS.u_safe,
        u_limit: phys.u_limit ?? V3_DEFAULTS.u_limit,
        ti_limit: phys.ti_limit ?? V3_DEFAULTS.ti_limit,
        gamma_limit: phys.gamma_limit ?? V3_DEFAULTS.gamma_limit,
        beta_gust: phys.beta_gust ?? V3_DEFAULTS.beta_gust,
        lambda_u: phys.lambda_u ?? V3_DEFAULTS.lambda_u,
        alpha_gamma: phys.alpha_gamma ?? V3_DEFAULTS.alpha_gamma,
        u_safe_takeoff_landing: phys.u_safe_takeoff_landing ?? 0,
        u_limit_takeoff_landing: phys.u_limit_takeoff_landing ?? 0,
        alpha_max: agg.alpha_max ?? V3_DEFAULTS.alpha_max,
        alpha_avg: agg.alpha_avg ?? V3_DEFAULTS.alpha_avg,
        alpha_high: agg.alpha_high ?? V3_DEFAULTS.alpha_high,
        high_risk_threshold: agg.high_risk_threshold ?? V3_DEFAULTS.high_risk_threshold,
      })
      form.setFieldsValue(values)
    } else {
      form.resetFields()
      const defaults: Record<string, number> = {}
      RISK_TYPES.forEach((rt) => { defaults[`${rt}_low`] = 0.3; defaults[`${rt}_medium`] = 0.6; defaults[`${rt}_high`] = 0.8 })
      Object.assign(defaults, V3_DEFAULTS, { u_safe_takeoff_landing: 0, u_limit_takeoff_landing: 0 })
      form.setFieldsValue(defaults)
    }
    setModalOpen(true)
  }

  const handleSave = async () => {
    const values = await form.validateFields()
    const thresholds: RiskThresholdConfig[] = RISK_TYPES.map((rt) => ({
      risk_type: rt, low_max: values[`${rt}_low`], medium_max: values[`${rt}_medium`], high_max: values[`${rt}_high`],
    }))
    const physical: AircraftPhysicalLimits = {
      u_safe: values.u_safe,
      u_limit: values.u_limit,
      ti_limit: values.ti_limit,
      gamma_limit: values.gamma_limit,
      beta_gust: values.beta_gust,
      lambda_u: values.lambda_u,
      alpha_gamma: values.alpha_gamma,
      u_safe_takeoff_landing: values.u_safe_takeoff_landing,
      u_limit_takeoff_landing: values.u_limit_takeoff_landing,
    }
    const aggregation: GlobalAggregation = {
      alpha_max: values.alpha_max,
      alpha_avg: values.alpha_avg,
      alpha_high: values.alpha_high,
      high_risk_threshold: values.high_risk_threshold,
    }
    await upsertRiskTemplate({
      ...(editTemplate ? { template_id: editTemplate.template_id } : {}),
      name: values.name, aircraft_type: values.aircraft_type, description: values.description, thresholds,
      physical, aggregation,
    })
    message.success(editTemplate ? '模板已更新' : '模板已创建')
    setModalOpen(false)
    load()
  }

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '适用机型', dataIndex: 'aircraft_type', key: 'aircraft_type', width: 120 },
    {
      title: 'V3 物理阈值预览', key: 'preview_v3', render: (_: unknown, r: RiskThresholdTemplate) => {
        const p = r.physical
        if (!p) return <span className="text-text-quaternary">未配置</span>
        return `U_safe=${p.u_safe ?? '-'} / U_limit=${p.u_limit ?? '-'} / TI_limit=${p.ti_limit ?? '-'} / γ_limit=${p.gamma_limit ?? '-'}`
      },
    },
    { title: '更新时间', dataIndex: 'updated_at', key: 'updated_at', width: 150, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 80, render: (_: unknown, r: RiskThresholdTemplate) => <Button type="link" size="small" onClick={() => handleOpenEdit(r)}>编辑</Button> },
  ]

  return (
    <div>
      <PageHeader title="风险阈值模板" description="配置不同机型的 V3 风险评估阈值（物理量 + 全局聚合系数）" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => handleOpenEdit(null)}>新建模板</Button>
      } />
      <div className="mb-4 flex gap-3">
        <Select placeholder="机型" style={{ width: 160 }} allowClear onChange={setAircraftFilter}
          options={[{ value: 'light', label: '轻型多旋翼' }, { value: 'medium', label: '中型多旋翼' }, { value: 'heavy', label: '重型/工业级' }, { value: 'fixed_wing', label: '固定翼' }, { value: 'vtol', label: '垂直起降' }]} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={templates} columns={columns} rowKey="template_id" loading={loading} pagination={{ pageSize: 20 }} />

      <Modal title={editTemplate ? '编辑模板' : '新建模板'} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleSave} width={720} destroyOnHidden>
        <Form form={form} layout="vertical" className="mt-4">
          <div className="grid grid-cols-2 gap-x-4">
            <Form.Item name="name" label="模板名称" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="aircraft_type" label="适用机型"><Input placeholder="light / medium / heavy" /></Form.Item>
          </div>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>

          <Collapse defaultActiveKey={['physical', 'aggregation']} ghost>
            <Collapse.Panel key="physical" header="V3 物理阈值（机型）">
              <div className="grid grid-cols-3 gap-x-4">
                <Form.Item name="u_safe" label="U_safe (m/s)"><InputNumber className="w-full" min={0} step={0.5} /></Form.Item>
                <Form.Item name="u_limit" label="U_limit (m/s)"><InputNumber className="w-full" min={0} step={0.5} /></Form.Item>
                <Form.Item name="ti_limit" label="TI_limit"><InputNumber className="w-full" min={0} max={1} step={0.01} /></Form.Item>
                <Form.Item name="gamma_limit" label="γ_limit (s⁻¹)"><InputNumber className="w-full" min={0} step={0.01} /></Form.Item>
                <Form.Item name="beta_gust" label="β_gust"><InputNumber className="w-full" min={0} step={0.1} /></Form.Item>
                <Form.Item name="lambda_u" label="λ_U (max-avg blend)"><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
                <Form.Item name="alpha_gamma" label="α_γ (max-avg blend)"><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
                <Form.Item name="u_safe_takeoff_landing" label="起降 U_safe（0 沿用主值）"><InputNumber className="w-full" min={0} step={0.5} /></Form.Item>
                <Form.Item name="u_limit_takeoff_landing" label="起降 U_limit（0 沿用主值）"><InputNumber className="w-full" min={0} step={0.5} /></Form.Item>
              </div>
            </Collapse.Panel>
            <Collapse.Panel key="aggregation" header="V3 全局聚合系数">
              <div className="grid grid-cols-2 gap-x-4">
                <Form.Item name="alpha_max" label="α_max（max 权重）"><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
                <Form.Item name="alpha_avg" label="α_avg（avg 权重）"><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
                <Form.Item name="alpha_high" label="α_high（P_high 权重）"><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
                <Form.Item name="high_risk_threshold" label="P_high 触发阈值 θ_high"><InputNumber className="w-full" min={0} max={1} step={0.05} /></Form.Item>
              </div>
              <div className="text-xs text-text-quaternary mt-1">注：V3 采用乘积耦合，无需 4 维权重。</div>
            </Collapse.Panel>
            <Collapse.Panel key="legacy" header="旧 V2 阈值（兼容字段）">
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
            </Collapse.Panel>
          </Collapse>
        </Form>
      </Modal>
    </div>
  )
}
