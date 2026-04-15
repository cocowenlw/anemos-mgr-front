import { useEffect } from 'react'
import { Modal, Form, Input, InputNumber, Select, message } from 'antd'
import { createRegion, updateRegion } from '@/services/api/region'
import type { Region } from '@/shared/types/common'

interface Props {
  open: boolean
  region: Region | null
  onClose: () => void
  onSuccess: () => void
}

export function RegionFormModal({ open, region, onClose, onSuccess }: Props) {
  const [form] = Form.useForm()
  const isEdit = !!region

  useEffect(() => {
    if (open && region) {
      form.setFieldsValue({
        name: region.name,
        description: region.description,
        min_lon: region.boundary?.bbox?.min_lon,
        min_lat: region.boundary?.bbox?.min_lat,
        max_lon: region.boundary?.bbox?.max_lon,
        max_lat: region.boundary?.bbox?.max_lat,
        min_altitude: region.min_altitude,
        max_altitude: region.max_altitude,
        status: region.status,
      })
    } else if (open) {
      form.resetFields()
      form.setFieldsValue({ min_altitude: 0, max_altitude: 300 })
    }
  }, [open, region, form])

  const handleSubmit = async () => {
    const values = await form.validateFields()
    const boundary = {
      crs: 'EPSG:4326',
      bbox: { min_lon: values.min_lon, min_lat: values.min_lat, max_lon: values.max_lon, max_lat: values.max_lat },
    }

    if (isEdit) {
      await updateRegion({ region_id: region.region_id, name: values.name, description: values.description, boundary, min_altitude: values.min_altitude, max_altitude: values.max_altitude, status: values.status })
      message.success('区域已更新')
    } else {
      await createRegion({ name: values.name, description: values.description, boundary, min_altitude: values.min_altitude, max_altitude: values.max_altitude })
      message.success('区域已创建')
    }
    onSuccess()
  }

  return (
    <Modal title={isEdit ? '编辑区域' : '创建区域'} open={open} onCancel={onClose} onOk={handleSubmit} width={560} destroyOnHidden>
      <Form form={form} layout="vertical" className="mt-4">
        <Form.Item name="name" label="区域名称" rules={[{ required: true }]}>
          <Input placeholder="如：深圳南山试验区" />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={2} placeholder="区域描述信息" />
        </Form.Item>

        <div className="text-sm font-medium text-gray-700 mb-2">边界范围 (BoundingBox)</div>
        <div className="grid grid-cols-2 gap-x-4">
          <Form.Item name="min_lon" label="最小经度" rules={[{ required: true }]}>
            <InputNumber className="w-full" step={0.001} placeholder="113.92" />
          </Form.Item>
          <Form.Item name="max_lon" label="最大经度" rules={[{ required: true }]}>
            <InputNumber className="w-full" step={0.001} placeholder="113.96" />
          </Form.Item>
          <Form.Item name="min_lat" label="最小纬度" rules={[{ required: true }]}>
            <InputNumber className="w-full" step={0.001} placeholder="22.51" />
          </Form.Item>
          <Form.Item name="max_lat" label="最大纬度" rules={[{ required: true }]}>
            <InputNumber className="w-full" step={0.001} placeholder="22.55" />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-x-4">
          <Form.Item name="min_altitude" label="最低高度 (m)" rules={[{ required: true }]}>
            <InputNumber className="w-full" min={0} />
          </Form.Item>
          <Form.Item name="max_altitude" label="最高高度 (m)" rules={[{ required: true }]}>
            <InputNumber className="w-full" min={0} />
          </Form.Item>
        </div>

        {isEdit && (
          <Form.Item name="status" label="状态">
            <Select options={[{ value: 'REGION_STATUS_ACTIVE', label: '已激活' }, { value: 'REGION_STATUS_INACTIVE', label: '已停用' }, { value: 'REGION_STATUS_PREPARING', label: '准备中' }]} />
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}
