import { useState, useEffect } from 'react'
import { Select } from 'antd'
import { listRegions } from '@/services/api/region'
import type { Region } from '@/shared/types/common'

interface Props {
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  allowClear?: boolean
  style?: React.CSSProperties
}

export function RegionSelect({ value, onChange, placeholder = '选择区域', allowClear = true, style }: Props) {
  const [regions, setRegions] = useState<Region[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    listRegions({ pagination: { page: 1, page_size: 100 } })
      .then((res) => setRegions(res.regions))
      .catch((err) => console.error('Failed to load regions:', err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Select
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      allowClear={allowClear}
      loading={loading}
      style={style}
      showSearch
      optionFilterProp="label"
      options={regions.map((r) => ({ value: r.region_id, label: r.name }))}
    />
  )
}
