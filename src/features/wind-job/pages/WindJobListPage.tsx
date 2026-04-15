import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Select, Space, Progress, Modal, Form, Input, DatePicker, Drawer, Descriptions, Timeline, Popconfirm, message } from 'antd'
import { Plus, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import { listWindJobs, getWindJob, createGenerationJob, cancelWindJob, retryWindJob } from '@/services/api/wind'
import { JOB_STATUS_LABELS, JOB_STATUS_COLORS } from '@/shared/utils/constants'
import type { WindJob, CreateGenerationJobRequest } from '@/shared/types/wind'
import type { JobStageStatus } from '@/shared/types/common'
import dayjs from 'dayjs'

export default function WindJobListPage() {
  const [jobs, setJobs] = useState<WindJob[]>([])
  const [loading, setLoading] = useState(false)
  const [regionId, setRegionId] = useState<string>()
  const [statusFilter, setStatusFilter] = useState<string>()
  const [typeFilter, setTypeFilter] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState<WindJob | null>(null)
  const [form] = Form.useForm()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listWindJobs({ region_id: regionId, status: statusFilter, job_type: typeFilter, pagination: { page, page_size: 20 } })
      setJobs(res.jobs || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [regionId, statusFilter, typeFilter, page])

  useEffect(() => { load() }, [load])

  const handleCreate = async () => {
    const values = await form.validateFields()
    const data: CreateGenerationJobRequest = {
      region_id: values.region_id, job_type: values.job_type, priority: values.priority, reason: values.reason, model_version: values.model_version,
      time_window: values.time_range ? { start: values.time_range[0].toISOString(), end: values.time_range[1].toISOString() } : undefined,
    }
    await createGenerationJob(data)
    message.success('任务已创建')
    setCreateOpen(false)
    form.resetFields()
    load()
  }

  const handleViewDetail = async (job: WindJob) => {
    const detail = await getWindJob(job.job_id)
    setSelectedJob(detail)
    setDetailOpen(true)
  }

  const handleCancel = async (jobId: string) => {
    await cancelWindJob({ job_id: jobId, reason: '管理员手动取消' })
    message.success('任务已取消')
    load()
  }

  const handleRetry = async (jobId: string) => {
    await retryWindJob({ job_id: jobId, reason: '管理员手动重试' })
    message.success('重试任务已创建')
    load()
  }

  const columns = [
    { title: '类型', dataIndex: 'job_type', key: 'job_type', width: 100 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100, render: (v: string) => <Tag color={JOB_STATUS_COLORS[v]}>{JOB_STATUS_LABELS[v] || v}</Tag> },
    { title: '进度', dataIndex: 'progress', key: 'progress', width: 120, render: (v: number) => <Progress percent={Math.round(v)} size="small" /> },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 80 },
    { title: '提交人', dataIndex: 'submitted_by', key: 'submitted_by', width: 100, ellipsis: true },
    { title: '提交时间', dataIndex: 'submitted_at', key: 'submitted_at', width: 150, render: (v: string) => dayjs(v).format('MM-DD HH:mm') },
    {
      title: '操作', key: 'action', width: 200,
      render: (_: unknown, r: WindJob) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleViewDetail(r)}>详情</Button>
          {(r.status === 'queued' || r.status === 'running') && <Popconfirm title="确认取消？" onConfirm={() => handleCancel(r.job_id)}><Button type="link" size="small" danger>取消</Button></Popconfirm>}
          {r.status === 'failed' && <Button type="link" size="small" onClick={() => handleRetry(r.job_id)}>重试</Button>}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="风场任务中心" description="管理风场生成与补算任务" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>创建任务</Button>
      } />
      <div className="mb-4 flex gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} placeholder="区域" style={{ width: 200 }} />
        <Select placeholder="类型" style={{ width: 130 }} allowClear onChange={setTypeFilter}
          options={[{ value: 'generation', label: '生成' }, { value: 'recompute', label: '补算' }, { value: 'backfill', label: '回填' }]} />
        <Select placeholder="状态" style={{ width: 120 }} allowClear onChange={setStatusFilter}
          options={Object.entries(JOB_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={jobs} columns={columns} rowKey="job_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title="创建风场任务" open={createOpen} onCancel={() => setCreateOpen(false)} onOk={handleCreate} destroyOnHidden>
        <Form form={form} layout="vertical" className="mt-4" initialValues={{ job_type: 'recompute', priority: 'normal' }}>
          <Form.Item name="region_id" label="区域" rules={[{ required: true }]}><RegionSelect /></Form.Item>
          <Form.Item name="job_type" label="类型" rules={[{ required: true }]}>
            <Select options={[{ value: 'recompute', label: '补算' }, { value: 'backfill', label: '回填' }]} />
          </Form.Item>
          <Form.Item name="time_range" label="时间窗口"><DatePicker.RangePicker showTime className="w-full" /></Form.Item>
          <Form.Item name="priority" label="优先级"><Select options={[{ value: 'low', label: '低' }, { value: 'normal', label: '普通' }, { value: 'high', label: '高' }]} /></Form.Item>
          <Form.Item name="reason" label="原因"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="model_version" label="模型版本"><Input placeholder="留空使用当前活跃版本" /></Form.Item>
        </Form>
      </Modal>

      <Drawer title="任务详情" open={detailOpen} onClose={() => setDetailOpen(false)} width={520}>
        {selectedJob && (
          <>
            <Descriptions column={1} bordered size="small" className="mb-4">
              <Descriptions.Item label="任务 ID">{selectedJob.job_id}</Descriptions.Item>
              <Descriptions.Item label="类型">{selectedJob.job_type}</Descriptions.Item>
              <Descriptions.Item label="状态"><Tag color={JOB_STATUS_COLORS[selectedJob.status]}>{JOB_STATUS_LABELS[selectedJob.status]}</Tag></Descriptions.Item>
              <Descriptions.Item label="模型版本">{selectedJob.model_version || '-'}</Descriptions.Item>
              <Descriptions.Item label="提交人">{selectedJob.submitted_by || '-'}</Descriptions.Item>
              {selectedJob.failure_reason && <Descriptions.Item label="失败原因"><span className="text-red-500">{selectedJob.failure_reason}</span></Descriptions.Item>}
              {selectedJob.result_id && <Descriptions.Item label="结果 ID">{selectedJob.result_id}</Descriptions.Item>}
            </Descriptions>
            {selectedJob.stages?.length > 0 && (
              <>
                <h4 className="text-sm font-medium mb-2">执行阶段</h4>
                <Timeline items={selectedJob.stages.map((s: JobStageStatus) => ({
                  color: s.status === 'completed' ? 'green' : s.status === 'running' ? 'blue' : 'gray',
                  children: <div><span className="font-medium">{s.stage_name}</span> — {s.status}{s.finished_at && ` (${dayjs(s.finished_at).format('HH:mm:ss')})`}</div>,
                }))} />
              </>
            )}
          </>
        )}
      </Drawer>
    </div>
  )
}
