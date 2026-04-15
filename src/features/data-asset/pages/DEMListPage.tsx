import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Tag, Space, Modal, Form, Input, Upload, message, Popconfirm } from 'antd'
import { Plus, RefreshCw, Upload as UploadIcon } from 'lucide-react'
import type { UploadFile } from 'antd'
import { PageHeader } from '@/shared/components/PageHeader'
import { RegionSelect } from '@/shared/components/RegionSelect'
import {
  listDEMAssets,
  uploadAndImportDEM,
  updateDEMAsset,
  activateDEMVersion,
  archiveDEMAsset,
  deleteDEMAsset,
} from '@/services/api/data-asset'
import type { DEMAsset } from '@/shared/types/data-asset'
import { DEM_STATUS_LABELS, DEM_STATUS_COLORS } from '@/shared/utils/constants'
import dayjs from 'dayjs'

export default function DEMListPage() {
  const [assets, setAssets] = useState<DEMAsset[]>([])
  const [loading, setLoading] = useState(false)
  const [regionId, setRegionId] = useState<string>()
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<DEMAsset | null>(null)
  const [importForm] = Form.useForm()
  const [editForm] = Form.useForm()
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [uploading, setUploading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listDEMAssets({ region_id: regionId, pagination: { page, page_size: 20 } })
      setAssets(res.assets || [])
      setTotal(res.pagination?.total_count || 0)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [regionId, page])

  useEffect(() => { load() }, [load])

  const handleImport = async () => {
    const values = await importForm.validateFields()
    if (fileList.length === 0) {
      message.error('请选择 GeoTIFF 文件')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', fileList[0].originFileObj as File)
      formData.append('region_id', values.region_id)
      if (values.version_tag) formData.append('version_tag', values.version_tag)
      if (values.description) formData.append('description', values.description)

      await uploadAndImportDEM(formData)
      message.success('DEM 导入任务已创建')
      setImportModalOpen(false)
      importForm.resetFields()
      setFileList([])
      load()
    } catch (e) {
      console.error(e)
      message.error('导入失败')
    } finally {
      setUploading(false)
    }
  }

  const handleEdit = async () => {
    const values = await editForm.validateFields()
    if (!editingAsset) return
    await updateDEMAsset(editingAsset.asset_id, values)
    message.success('更新成功')
    setEditModalOpen(false)
    setEditingAsset(null)
    load()
  }

  const handleActivate = async (assetId: string) => {
    await activateDEMVersion(assetId)
    message.success('版本已激活')
    load()
  }

  const handleArchive = async (assetId: string) => {
    await archiveDEMAsset(assetId)
    message.success('已归档')
    load()
  }

  const handleDelete = async (assetId: string) => {
    await deleteDEMAsset(assetId)
    message.success('已删除')
    load()
  }

  const openEditModal = (asset: DEMAsset) => {
    setEditingAsset(asset)
    editForm.setFieldsValue({ version_tag: asset.version_tag, description: '' })
    setEditModalOpen(true)
  }

  const columns = [
    { title: '版本标签', dataIndex: 'version_tag', key: 'version_tag', width: 140 },
    { title: '覆盖范围', dataIndex: 'coverage', key: 'coverage', width: 200,
      render: (v?: { min_lon: number; min_lat: number; max_lon: number; max_lat: number }) =>
        v ? `${v.min_lon.toFixed(3)},${v.min_lat.toFixed(3)} ~ ${v.max_lon.toFixed(3)},${v.max_lat.toFixed(3)}` : '-',
    },
    { title: '分辨率', dataIndex: 'resolution_m', key: 'resolution_m', width: 100,
      render: (v: number) => v > 0 ? `${v.toFixed(1)}m` : '-' },
    { title: 'CRS', dataIndex: 'crs', key: 'crs', width: 120 },
    { title: '格式', dataIndex: 'format', key: 'format', width: 80 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (v: string) => (
        <Tag color={DEM_STATUS_COLORS[v] || 'default'}>
          {DEM_STATUS_LABELS[v] || v}
        </Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 160,
      render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm') },
    {
      title: '操作', key: 'action', width: 240,
      render: (_: unknown, r: DEMAsset) => (
        <Space size="small">
          {r.status === 'inactive' && (
            <Popconfirm title="确认激活该版本？当前活跃版本将被归档" onConfirm={() => handleActivate(r.asset_id)}>
              <Button type="link" size="small">激活</Button>
            </Popconfirm>
          )}
          {(r.status === 'inactive' || r.status === 'active') && (
            <Button type="link" size="small" onClick={() => openEditModal(r)}>编辑</Button>
          )}
          {r.status === 'active' && (
            <Popconfirm title="确认归档？" onConfirm={() => handleArchive(r.asset_id)}>
              <Button type="link" size="small">归档</Button>
            </Popconfirm>
          )}
          <Popconfirm title="确认删除？此操作不可恢复" onConfirm={() => handleDelete(r.asset_id)}
            okButtonProps={{ danger: true }}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="DEM 高程数据" description="管理数字高程模型资产" extra={
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setImportModalOpen(true)}>导入 DEM</Button>
      } />
      <div className="mb-4 flex gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} placeholder="按区域过滤" style={{ width: 240 }} />
        <Button icon={<RefreshCw size={14} />} onClick={load}>刷新</Button>
      </div>
      <Table dataSource={assets} columns={columns} rowKey="asset_id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showTotal: (t) => `共 ${t} 条` }} />

      {/* 导入弹窗 */}
      <Modal title="导入 DEM" open={importModalOpen} onCancel={() => { setImportModalOpen(false); setFileList([]) }}
        onOk={handleImport} confirmLoading={uploading} destroyOnHidden>
        <Form form={importForm} layout="vertical" className="mt-4">
          <Form.Item name="region_id" label="区域" rules={[{ required: true }]}>
            <RegionSelect />
          </Form.Item>
          <Form.Item label="GeoTIFF 文件" required>
            <Upload
              accept=".tif,.tiff"
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList }) => setFileList(fileList)}
            >
              <Button icon={<UploadIcon size={14} />}>选择文件</Button>
            </Upload>
          </Form.Item>
          <Form.Item name="version_tag" label="版本标签">
            <Input placeholder="v1.0" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑弹窗 */}
      <Modal title="编辑 DEM 元数据" open={editModalOpen}
        onCancel={() => { setEditModalOpen(false); setEditingAsset(null) }}
        onOk={handleEdit} destroyOnHidden>
        <Form form={editForm} layout="vertical" className="mt-4">
          <Form.Item name="version_tag" label="版本标签">
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
