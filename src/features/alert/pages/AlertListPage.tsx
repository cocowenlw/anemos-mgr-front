import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Select, Modal, Form, Input, message } from 'antd'
import { RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { listAlerts, ackAlert } from '@/services/api/alert'
import { ALERT_SEVERITY_LABELS, ALERT_SEVERITY_COLORS } from '@/shared/utils/constants'
import type { Alert } from '@/shared/types/platform'
import dayjs from 'dayjs'

export default function AlertListPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(false)
  const [severityFilter, setSeverityFilter] = useState<string>()
  const [ackFilter, setAckFilter] = useState<string>()
  const [ackModalOpen, setAckModalOpen] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listAlerts({
        severity: severityFilter as Alert['severity'],
        ack_status: ackFilter as Alert['ack_status'],
        page_size: 50,
      })
      setAlerts(res.alerts || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [severityFilter, ackFilter])

  useEffect(() => { load() }, [load])

  const handleAck = async () => {
    if (!selectedAlert) return
    const values = await form.validateFields()
    await ackAlert({ alert_id: selectedAlert.alert_id, ack_note: values.ack_note })
    message.success('告警已确认')
    setAckModalOpen(false)
    load()
  }

  const columns = [
    { title: '级别', dataIndex: 'severity', key: 'severity', width: 80, render: (v: string) => <Tag color={ALERT_SEVERITY_COLORS[v]}>{ALERT_SEVERITY_LABELS[v] || v}</Tag> },
    { title: '标题', dataIndex: 'title', key: 'title', width: 240, ellipsis: true },
    { title: '消息', dataIndex: 'message', key: 'message', ellipsis: true },
    { title: '来源', dataIndex: 'source_subject', key: 'source_subject', width: 200, ellipsis: true, render: (v: string) => <span className="font-mono text-xs">{v}</span> },
    { title: '状态', dataIndex: 'ack_status', key: 'ack_status', width: 80, render: (v: string) => <Tag color={v === 'acked' ? 'green' : 'orange'}>{v === 'acked' ? '已确认' : '待确认'}</Tag> },
    { title: '触发时间', dataIndex: 'triggered_at', key: 'triggered_at', width: 150, render: (v: string) => dayjs(v).format('MM-DD HH:mm') },
    {
      title: '操作', key: 'action', width: 80,
      render: (_: unknown, r: Alert) => r.ack_status !== 'acked' ? (
        <Button type="link" size="small" onClick={() => { setSelectedAlert(r); setAckModalOpen(true); form.resetFields() }}>确认</Button>
      ) : null,
    },
  ]

  return (
    <div>
      <PageHeader title="告警记录" description="查看与确认系统告警" />
      <div className="mb-4 flex gap-3">
        <Select placeholder="级别" style={{ width: 120 }} allowClear onChange={setSeverityFilter}
          options={Object.entries(ALERT_SEVERITY_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
        <Select placeholder="状态" style={{ width: 120 }} allowClear onChange={setAckFilter}
          options={[{ value: 'unacked', label: '待确认' }, { value: 'acked', label: '已确认' }]} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={alerts} columns={columns} rowKey="alert_id" loading={loading} pagination={{ pageSize: 20 }} />

      <Modal title="确认告警" open={ackModalOpen} onCancel={() => setAckModalOpen(false)} onOk={handleAck} destroyOnHidden>
        <div className="mb-3 p-3 bg-gray-50 rounded-lg">
          <div className="text-sm font-medium">{selectedAlert?.title}</div>
          <div className="text-xs text-gray-500 mt-1">{selectedAlert?.message}</div>
        </div>
        <Form form={form} layout="vertical">
          <Form.Item name="ack_note" label="确认备注"><Input.TextArea rows={3} placeholder="可选填写确认说明" /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
