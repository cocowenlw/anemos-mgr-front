import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Switch, Modal, Form, Input, Select, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { listAlertRules, upsertAlertRule } from '@/services/api/alert'
import { ALERT_SEVERITY_LABELS, ALERT_SEVERITY_COLORS } from '@/shared/utils/constants'
import type { AlertRule } from '@/shared/types/platform'
import dayjs from 'dayjs'

export default function AlertRuleListPage() {
  const [rules, setRules] = useState<AlertRule[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editRule, setEditRule] = useState<AlertRule | null>(null)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listAlertRules({ pagination: { page: 1, page_size: 100 } })
      setRules(res.rules || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleOpenEdit = (rule: AlertRule | null) => {
    setEditRule(rule)
    if (rule) {
      form.setFieldsValue({ ...rule, push_sse: rule.notification?.push_sse, send_email: rule.notification?.send_email, email_recipients: rule.notification?.email_recipients?.join(', ') })
    } else { form.resetFields() }
    setModalOpen(true)
  }

  const handleSave = async () => {
    const values = await form.validateFields()
    const rule: Partial<AlertRule> = {
      ...(editRule ? { rule_id: editRule.rule_id } : {}),
      name: values.name, description: values.description, event_pattern: values.event_pattern,
      severity: values.severity, condition_expr: values.condition_expr, enabled: values.enabled ?? true,
      notification: { push_sse: values.push_sse ?? true, send_email: values.send_email ?? false, email_recipients: values.email_recipients ? values.email_recipients.split(',').map((e: string) => e.trim()) : [] },
    }
    await upsertAlertRule({ rule: rule as AlertRule })
    message.success(editRule ? '规则已更新' : '规则已创建')
    setModalOpen(false)
    load()
  }

  const columns = [
    { title: '规则名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '事件模式', dataIndex: 'event_pattern', key: 'event_pattern', width: 240, render: (v: string) => <span className="font-mono text-xs">{v}</span> },
    { title: '级别', dataIndex: 'severity', key: 'severity', width: 80, render: (v: string) => <Tag color={ALERT_SEVERITY_COLORS[v]}>{ALERT_SEVERITY_LABELS[v]}</Tag> },
    { title: '启用', dataIndex: 'enabled', key: 'enabled', width: 70, render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '是' : '否'}</Tag> },
    { title: '更新时间', dataIndex: 'updated_at', key: 'updated_at', width: 150, render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    { title: '操作', key: 'action', width: 80, render: (_: unknown, r: AlertRule) => <Button type="link" size="small" onClick={() => handleOpenEdit(r)}>编辑</Button> },
  ]

  return (
    <div>
      <PageHeader title="告警规则" description="配置系统告警触发规则与通知策略" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => handleOpenEdit(null)}>新建规则</Button>
      } />
      <div className="mb-4"><Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button></div>
      <Table dataSource={rules} columns={columns} rowKey="rule_id" loading={loading} pagination={{ pageSize: 20 }} />

      <Modal title={editRule ? '编辑规则' : '新建规则'} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleSave} width={560} destroyOnHidden>
        <Form form={form} layout="vertical" className="mt-4" initialValues={{ enabled: true, push_sse: true, severity: 'warning' }}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="event_pattern" label="事件模式 (NATS Subject)" rules={[{ required: true }]}><Input placeholder="events.wind.job.status.>" className="font-mono" /></Form.Item>
          <div className="grid grid-cols-2 gap-x-4">
            <Form.Item name="severity" label="级别"><Select options={Object.entries(ALERT_SEVERITY_LABELS).map(([k, v]) => ({ value: k, label: v }))} /></Form.Item>
            <Form.Item name="enabled" label="启用" valuePropName="checked"><Switch /></Form.Item>
          </div>
          <Form.Item name="condition_expr" label="条件表达式"><Input placeholder="CEL / JSONPath 表达式" /></Form.Item>
          <div className="grid grid-cols-2 gap-x-4">
            <Form.Item name="push_sse" label="SSE 推送" valuePropName="checked"><Switch /></Form.Item>
            <Form.Item name="send_email" label="邮件通知" valuePropName="checked"><Switch /></Form.Item>
          </div>
          <Form.Item name="email_recipients" label="收件人 (逗号分隔)"><Input placeholder="ops@anemos.io, admin@anemos.io" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
