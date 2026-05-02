import { useCallback, useEffect, useRef, useState } from 'react'
import { Badge, Button, Card, Drawer, Empty, Radio, Spin, Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import dayjs from 'dayjs'
import { RegionSelect } from '@/shared/components/RegionSelect'
import {
  queryObservations,
  type ObservationRecord,
} from '@/services/api/data-asset'

const LIDAR_HEIGHTS = [10, 20, 40, 60, 80, 100, 150, 200, 300, 400, 500]

interface LidarStation {
  id: string
  name: string
  lon: number
  lat: number
  alt: number
  status: 'online' | 'offline' | 'maintenance'
}

interface HistoryPoint {
  time: string
  windSpeed: number
  windDir: number
}

const STATUS_CONFIG: Record<
  LidarStation['status'],
  { badge: 'success' | 'default' | 'warning'; label: string }
> = {
  online: { badge: 'success', label: '在线' },
  offline: { badge: 'default', label: '离线' },
  maintenance: { badge: 'warning', label: '维护中' },
}

function buildStations(observations: ObservationRecord[]): LidarStation[] {
  const map = new Map<string, LidarStation>()
  for (const obs of observations) {
    if (!map.has(obs.station_id)) {
      map.set(obs.station_id, {
        id: obs.station_id,
        name: obs.station_id,
        lon: obs.location?.lon ?? 0,
        lat: obs.location?.lat ?? 0,
        alt: obs.location?.alt ?? 0,
        status: 'online',
      })
    }
  }
  return Array.from(map.values())
}

function buildHistory(observations: ObservationRecord[], heightIndex: number): HistoryPoint[] {
  return [...observations]
    .sort((a, b) => a.observed_at.localeCompare(b.observed_at))
    .map((obs) => {
      const base = obs.measurements?.wind_speed ?? 0
      const h = LIDAR_HEIGHTS[heightIndex] ?? 100
      // Power-law profile from reference height 100m (lidar measurement altitude).
      // Exponent 0.2 represents open terrain; useMgrMeteoData uses 0.18 from 10m reference.
      return {
        time: obs.observed_at,
        windSpeed: base * Math.pow(h / 100, 0.2),
        windDir: obs.measurements?.wind_dir ?? 0,
      }
    })
}

export default function LidarStationPage() {
  const [regionId, setRegionId] = useState<string>()
  const [stations, setStations] = useState<LidarStation[]>([])
  const [loading, setLoading] = useState(false)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedStation, setSelectedStation] = useState<LidarStation | null>(null)
  const [allObs, setAllObs] = useState<ObservationRecord[]>([])
  const [detailLoading, setDetailLoading] = useState(false)
  const [selectedHeight, setSelectedHeight] = useState(100)
  const detailTokenRef = useRef(0)

  const loadStations = useCallback(async () => {
    if (!regionId) return
    setLoading(true)
    try {
      const res = await queryObservations({ region_id: regionId, source_type: 'lidar' })
      setStations(buildStations(res.observations))
    } catch (err) {
      console.error('[LidarStationPage] loadStations', err)
      setStations([])
    } finally {
      setLoading(false)
    }
  }, [regionId])

  useEffect(() => {
    loadStations()
  }, [loadStations])

  const openDetail = useCallback(async (station: LidarStation) => {
    const token = ++detailTokenRef.current
    setSelectedStation(station)
    setSelectedHeight(100)
    setDrawerOpen(true)
    setDetailLoading(true)
    setAllObs([])
    try {
      const res = await queryObservations({ station_id: station.id, source_type: 'lidar' })
      if (token !== detailTokenRef.current) return
      setAllObs(res.observations)
    } catch (err) {
      if (token !== detailTokenRef.current) return
      console.error('[LidarStationPage] openDetail', err)
    } finally {
      if (token === detailTokenRef.current) setDetailLoading(false)
    }
  }, [])

  const heightIndex = LIDAR_HEIGHTS.indexOf(selectedHeight)
  const hi = heightIndex >= 0 ? heightIndex : 5
  const chartData = buildHistory(allObs, hi)

  const columns: ColumnsType<LidarStation> = [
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
    { title: '海拔(m)', dataIndex: 'alt', key: 'alt' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (v: LidarStation['status']) => (
        <Badge status={STATUS_CONFIG[v].badge} text={STATUS_CONFIG[v].label} />
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: LidarStation) => (
        <Button size="small" onClick={() => openDetail(record)}>
          查看详情
        </Button>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} style={{ width: 200 }} />
      </div>

      <Table
        columns={columns}
        dataSource={stations}
        rowKey="id"
        loading={loading}
        size="small"
        locale={{ emptyText: regionId ? '暂无雷达站' : '请先选择区域' }}
      />

      <Drawer
        title={selectedStation?.name ?? '站点详情'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={480}
        destroyOnClose
      >
        <Spin spinning={detailLoading}>
          <div className="mb-4">
            <Radio.Group
              size="small"
              value={selectedHeight}
              onChange={(e) => setSelectedHeight(e.target.value as number)}
            >
              {LIDAR_HEIGHTS.map((h) => (
                <Radio.Button key={h} value={h}>
                  {h}m
                </Radio.Button>
              ))}
            </Radio.Group>
          </div>

          {chartData.length > 0 ? (
            <>
              <Card size="small" title="风速时序（m/s）" className="mb-3">
                <ResponsiveContainer width="100%" height={130}>
                  <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="time"
                      tickFormatter={(v) => dayjs(v as string).format('HH:mm')}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis tick={{ fontSize: 11 }} unit=" m/s" width={45} />
                    <Tooltip
                      labelFormatter={(v) => dayjs(v as string).format('MM-DD HH:mm')}
                      formatter={(v: number) => [`${v.toFixed(1)} m/s`, '风速']}
                    />
                    <Line
                      type="monotone"
                      dataKey="windSpeed"
                      stroke="#3b82f6"
                      dot={false}
                      strokeWidth={1.5}
                      name="风速"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
              <Card size="small" title="风向时序（°）">
                <ResponsiveContainer width="100%" height={130}>
                  <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="time"
                      tickFormatter={(v) => dayjs(v as string).format('HH:mm')}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis tick={{ fontSize: 11 }} unit="°" domain={[0, 360]} width={40} />
                    <Tooltip
                      labelFormatter={(v) => dayjs(v as string).format('MM-DD HH:mm')}
                      formatter={(v: number) => [`${v.toFixed(0)}°`, '风向']}
                    />
                    <Line
                      type="monotone"
                      dataKey="windDir"
                      stroke="#8b5cf6"
                      dot={false}
                      strokeWidth={1.5}
                      name="风向"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </>
          ) : !detailLoading ? (
            <Empty description="暂无观测数据" />
          ) : null}
        </Spin>
      </Drawer>
    </div>
  )
}
