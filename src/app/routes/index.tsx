import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Spin } from 'antd'
import { AdminLayout } from '@/app/layouts/AdminLayout'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'
import { AdminGuard } from '@/shared/components/AdminGuard'
import { LoginPage } from '@/features/auth/pages/LoginPage'

const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'))
const RegionListPage = lazy(() => import('@/features/region/pages/RegionListPage'))
const UserListPage = lazy(() => import('@/features/user/pages/UserListPage'))
const DEMListPage = lazy(() => import('@/features/data-asset/pages/DEMListPage'))
const BuildingListPage = lazy(() => import('@/features/data-asset/pages/BuildingListPage'))
const NoFlyZoneListPage = lazy(() => import('@/features/data-asset/pages/NoFlyZoneListPage'))
const CFDListPage = lazy(() => import('@/features/data-asset/pages/CFDListPage'))
const ImportJobListPage = lazy(() => import('@/features/data-asset/pages/ImportJobListPage'))
const ModelVersionListPage = lazy(() => import('@/features/model/pages/ModelVersionListPage'))
const WindJobListPage = lazy(() => import('@/features/wind-job/pages/WindJobListPage'))
const AlertListPage = lazy(() => import('@/features/alert/pages/AlertListPage'))
const AlertRuleListPage = lazy(() => import('@/features/alert/pages/AlertRuleListPage'))
const RiskTemplateListPage = lazy(() => import('@/features/risk-template/pages/RiskTemplateListPage'))
const ExportJobListPage = lazy(() => import('@/features/report/pages/ExportJobListPage'))
const MeteoDataPage = lazy(() => import('@/features/meteo/pages/MeteoDataPage'))
const LidarStationPage = lazy(() => import('@/features/lidar/pages/LidarStationPage'))
const WeatherStationPage = lazy(() => import('@/features/weather-station/pages/WeatherStationPage'))

function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center">
      <Spin size="large" />
    </div>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="regions" element={<RegionListPage />} />
          <Route path="users" element={<UserListPage />} />
          <Route path="data-asset/dem" element={<DEMListPage />} />
          <Route path="data-asset/buildings" element={<BuildingListPage />} />
          <Route path="data-asset/no-fly-zones" element={<NoFlyZoneListPage />} />
          <Route path="data-asset/cfd" element={<CFDListPage />} />
          <Route path="data-asset/import-jobs" element={<ImportJobListPage />} />
          <Route path="models" element={<ModelVersionListPage />} />
          <Route path="wind-jobs" element={<WindJobListPage />} />
          <Route path="alerts" element={<AlertListPage />} />
          <Route path="alert-rules" element={<AlertRuleListPage />} />
          <Route path="risk-templates" element={<RiskTemplateListPage />} />
          <Route path="export-jobs" element={<ExportJobListPage />} />
          <Route path="data/meteo" element={<MeteoDataPage />} />
          <Route path="devices/lidar" element={<LidarStationPage />} />
          <Route path="devices/weather-station" element={<WeatherStationPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
