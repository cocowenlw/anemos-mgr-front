import { useCallback, useEffect, useState } from 'react'
import { Badge, Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { RegionSelect } from '@/shared/components/RegionSelect'
import {
  queryObservations,
  type ObservationRecord,
} from '@/services/api/data-asset'

interface WeatherStationRow {
  id: string
  name: string
  lon: number
  lat: number
  wind_speed?: number
  wind_dir?: number
  temperature?: number
  pressure?: number
  observed_at?: string
}

function buildRows(observations: ObservationRecord[]): WeatherStationRow[] {
  const latestMap = new Map<string, WeatherStationRow>()
  for (const obs of observations) {
    const prev = latestMap.get(obs.station_id)
    if (!prev || obs.observed_at > (prev.observed_at ?? '')) {
      latestMap.set(obs.station_id, {
        id: obs.station_id,
        name: obs.station_id,
        lon: obs.location?.lon ?? 0,
        lat: obs.location?.lat ?? 0,
        wind_speed: obs.measurements?.wind_speed,
        wind_dir: obs.measurements?.wind_dir,
        temperature: obs.measurements?.temperature,
        pressure: obs.measurements?.pressure,
        observed_at: obs.observed_at,
      })
    }
  }
  return Array.from(latestMap.values())
}

const columns: ColumnsType<WeatherStationRow> = [
  { title: '站点名', dataIndex: 'name', key: 'name' },
  {
    title: '经度',
    dataIndex: 'lon',
    key: 'lon',
    render: (v: number) => v.toFixed(4),
  },
  {
    title: '纬度',
    dataIndex: 'lat',
    key: 'lat',
    render: (v: number) => v.toFixed(4),
  },
  {
    title: '状态',
    key: 'status',
    render: () => <Badge status="success" text="在线" />,
  },
  {
    title: '风速(m/s)',
    dataIndex: 'wind_speed',
    key: 'wind_speed',
    render: (v?: number) => (v !== undefined ? v.toFixed(1) : '—'),
  },
  {
    title: '风向(°)',
    dataIndex: 'wind_dir',
    key: 'wind_dir',
    render: (v?: number) => (v !== undefined ? v.toFixed(0) : '—'),
  },
  {
    title: '温度(°C)',
    dataIndex: 'temperature',
    key: 'temperature',
    render: (v?: number) => (v !== undefined ? v.toFixed(1) : '—'),
  },
  {
    title: '气压(hPa)',
    dataIndex: 'pressure',
    key: 'pressure',
    render: (v?: number) => (v !== undefined ? v.toFixed(0) : '—'),
  },
  {
    title: '更新时间',
    dataIndex: 'observed_at',
    key: 'observed_at',
    render: (v?: string) => (v ? dayjs(v).format('MM-DD HH:mm') : '—'),
  },
]

export default function WeatherStationPage() {
  const [regionId, setRegionId] = useState<string>()
  const [rows, setRows] = useState<WeatherStationRow[]>([])
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!regionId) return
    setLoading(true)
    try {
      const res = await queryObservations({ region_id: regionId, source_type: 'anemometer' })
      setRows(buildRows(res.observations))
    } catch (err) {
      console.error('[WeatherStationPage] load', err)
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [regionId])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} style={{ width: 200 }} />
      </div>

      <Table
        columns={columns}
        dataSource={rows}
        rowKey="id"
        loading={loading}
        size="small"
        locale={{ emptyText: regionId ? '暂无监测站数据' : '请先选择区域' }}
      />
    </div>
  )
}
