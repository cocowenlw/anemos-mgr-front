import { useState, useCallback, useEffect } from 'react'
import { getMeteoSnapshot, queryMeteoTimeseries } from '@/services/api/data-asset'

const METEO_HEIGHTS = [10, 50, 100, 200, 300, 500]
const REFERENCE_HEIGHT = 10
const WIND_PROFILE_EXPONENT = 0.18
const TEMP_LAPSE_RATE = 0.0065

export interface MeteoTimePoint {
  time: string
  heights: number[]
  windSpeed: number[]
  windDir: number[]
  temperature: number[]
}

export interface MgrMeteoData {
  source: string
  resolution: string
  timeSeries: MeteoTimePoint[]
}

export const MGR_METEO_HEIGHTS = METEO_HEIGHTS

export function useMgrMeteoData(regionId: string | undefined) {
  const [data, setData] = useState<MgrMeteoData | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedHeight, setSelectedHeight] = useState(100)

  const load = useCallback(async () => {
    if (!regionId) return
    setLoading(true)
    try {
      const now = Date.now()
      const start_time = new Date(now - 12 * 3600_000).toISOString()
      const end_time = new Date(now + 48 * 3600_000).toISOString()
      const [snapshotRes, timeseriesRes] = await Promise.all([
        getMeteoSnapshot({ region_id: regionId }),
        queryMeteoTimeseries({ region_id: regionId, start_time, end_time }),
      ])
      const timeSeries: MeteoTimePoint[] = timeseriesRes.data_points.map((pt) => {
        const u = pt.fields?.wind_u ?? 0
        const v = pt.fields?.wind_v ?? 0
        const refSpeed = Math.sqrt(u * u + v * v)
        const refDir =
          u === 0 && v === 0
            ? 0
            : (270 - (Math.atan2(v, u) * 180) / Math.PI + 360) % 360
        const refTemp = pt.fields?.temperature ?? 20
        return {
          time: pt.time,
          heights: [...METEO_HEIGHTS],
          windSpeed: METEO_HEIGHTS.map((h) =>
            Math.max(0.1, refSpeed * Math.pow(h / REFERENCE_HEIGHT, WIND_PROFILE_EXPONENT)),
          ),
          windDir: METEO_HEIGHTS.map(
            (h) => (refDir + ((h - REFERENCE_HEIGHT) / 100) * 5 + 360) % 360,
          ),
          temperature: METEO_HEIGHTS.map(
            (h) => refTemp - (h - REFERENCE_HEIGHT) * TEMP_LAPSE_RATE,
          ),
        }
      })
      setData({
        source: timeseriesRes.source || snapshotRes.snapshot?.source || 'BFF',
        resolution: snapshotRes.snapshot?.resolution_deg
          ? `${snapshotRes.snapshot.resolution_deg}°`
          : '—',
        timeSeries,
      })
    } catch (err) {
      console.error('[useMgrMeteoData]', err)
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [regionId])

  useEffect(() => {
    load()
  }, [load])

  const heightIndex = METEO_HEIGHTS.indexOf(selectedHeight)
  const hi = heightIndex >= 0 ? heightIndex : 2

  return { data, loading, selectedHeight, setSelectedHeight, load, hi }
}
