import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from '@/components/Layout'
import { ToastProvider } from '@/components/Toast'
import LotteryPage from '@/pages/LotteryPage'
import PoolPage from '@/pages/PoolPage'
import HistoryPage from '@/pages/HistoryPage'
import DisplayPage from '@/pages/DisplayPage'
import AdminPage from '@/pages/AdminPage'
import { usePoolStore } from '@/store/pool'
import { useSessionStore } from '@/store/session'
import { useAuthStore } from '@/store/auth'

export default function App() {
  const loadPool = usePoolStore((s) => s.load)
  const loadSessions = useSessionStore((s) => s.load)
  const initAuth = useAuthStore((s) => s.init)

  useEffect(() => {
    initAuth()
    void loadPool()
    void loadSessions()
  }, [initAuth, loadPool, loadSessions])

  return (
    <ToastProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<LotteryPage />} />
            <Route path="pool" element={<PoolPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route path="/display" element={<DisplayPage />} />
        </Routes>
      </HashRouter>
    </ToastProvider>
  )
}
