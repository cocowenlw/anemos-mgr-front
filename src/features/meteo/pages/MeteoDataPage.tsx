import { useState, useMemo } from 'react'
import { Button, Card, Descriptions, Empty, Radio, Spin } from 'antd'
import { RefreshCw } from 'lucide-react'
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
import { useMgrMeteoData, MGR_METEO_HEIGHTS } from '../hooks/useMgrMeteoData'

function MeteoLineChart({
  chartData,
  dataKey,
  color,
  unit,
  yDomain,
}: {
  chartData: Array<{ time: string; value: number }>
  dataKey: string
  color: string
  unit: string
  yDomain?: [number, number]
}) {
  return (
    <ResponsiveContainer width="100%" height={150}>
      <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="time"
          tickFormatter={(v) => dayjs(v as string).format('HH:mm')}
          tick={{ fontSize: 11 }}
          interval={5}
        />
        <YAxis tick={{ fontSize: 11 }} domain={yDomain} unit={unit} width={48} />
        <Tooltip
          labelFormatter={(v) => dayjs(v as string).format('MM-DD HH:mm')}
          formatter={(v: number) => [`${v.toFixed(1)}${unit}`, dataKey]}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          dot={false}
          strokeWidth={1.5}
          name={dataKey}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default function MeteoDataPage() {
  const [regionId, setRegionId] = useState<string>()
  const { data, loading, selectedHeight, setSelectedHeight, load, hi } =
    useMgrMeteoData(regionId)

  const windSpeedData = useMemo(
    () => data?.timeSeries.map((t) => ({ time: t.time, value: t.windSpeed[hi] ?? 0 })) ?? [],
    [data, hi],
  )
  const windDirData = useMemo(
    () => data?.timeSeries.map((t) => ({ time: t.time, value: t.windDir[hi] ?? 0 })) ?? [],
    [data, hi],
  )
  const tempData = useMemo(
    () => data?.timeSeries.map((t) => ({ time: t.time, value: t.temperature[hi] ?? 0 })) ?? [],
    [data, hi],
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <RegionSelect value={regionId} onChange={setRegionId} style={{ width: 200 }} />
        <Button icon={<RefreshCw size={14} />} onClick={load} loading={loading}>
          刷新
        </Button>
      </div>

      {data && (
        <Card size="small">
          <Descriptions size="small" column={3}>
            <Descriptions.Item label="数据源">{data.source}</Descriptions.Item>
            <Descriptions.Item label="分辨率">{data.resolution}</Descriptions.Item>
            <Descriptions.Item label="时间点数">{data.timeSeries.length}</Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      <Card
        size="small"
        title="高度层"
        extra={
          <Radio.Group
            size="small"
            value={selectedHeight}
            onChange={(e) => setSelectedHeight(e.target.value as number)}
          >
            {MGR_METEO_HEIGHTS.map((h) => (
              <Radio.Button key={h} value={h}>
                {h}m
              </Radio.Button>
            ))}
          </Radio.Group>
        }
      >
        <Spin spinning={loading}>
          {data && data.timeSeries.length > 0 ? (
            <div className="flex flex-col gap-5">
              <div>
                <div className="mb-1 text-sm font-medium text-gray-500">风速（m/s）</div>
                <MeteoLineChart
                  chartData={windSpeedData}
                  dataKey="风速"
                  color="#3b82f6"
                  unit=" m/s"
                />
              </div>
              <div>
                <div className="mb-1 text-sm font-medium text-gray-500">风向（°）</div>
                <MeteoLineChart
                  chartData={windDirData}
                  dataKey="风向"
                  color="#8b5cf6"
                  unit="°"
                  yDomain={[0, 360]}
                />
              </div>
              <div>
                <div className="mb-1 text-sm font-medium text-gray-500">温度（°C）</div>
                <MeteoLineChart
                  chartData={tempData}
                  dataKey="温度"
                  color="#f97316"
                  unit="°C"
                />
              </div>
            </div>
          ) : !loading ? (
            <Empty description={regionId ? '暂无气象数据' : '请先选择区域'} />
          ) : null}
        </Spin>
      </Card>
    </div>
  )
}
