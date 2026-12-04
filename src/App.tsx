import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import AppShell from './components/layout/AppShell'
import AlarmAlertOverlay from './components/alarm/AlarmAlertOverlay'
import { useTheme } from './hooks/useTheme'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useCrossTabSync } from './hooks/useCrossTabSync'
import { useDSTRecalc } from './hooks/useDSTRecalc'
import { useAlarmScheduler } from './hooks/useAlarmScheduler'
import { useServiceWorkerAlarmSync } from './hooks/useServiceWorkerAlarmSync'
import { useAlarmStore } from './stores/alarmStore'
import { usePlaylistStore } from './stores/playlistStore'
import { useUIStore } from './stores/uiStore'
import { alarmScheduler } from './services/alarmScheduler'
import YouTubePlayerHost from './components/player/YouTubePlayerHost'
import PlaybackProvider from './components/player/PlaybackProvider'
import AlarmPage from './pages/AlarmPage'
import PlaylistsPage from './pages/PlaylistsPage'
import PlaylistDetailPage from './pages/PlaylistDetailPage'
import PlayerPage from './pages/PlayerPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  useTheme()
  useKeyboardShortcuts()
  useCrossTabSync()
  useDSTRecalc()
  useAlarmScheduler()
  useServiceWorkerAlarmSync()

  const loadAlarms = useAlarmStore((s) => s.loadAlarms)
  const loadPlaylists = usePlaylistStore((s) => s.loadPlaylists)
  const alarms = useAlarmStore((s) => s.alarms)
  const theme = useUIStore((s) => s.theme)

  useEffect(() => {
    loadAlarms()
  }, [loadAlarms])
  useEffect(() => {
    loadPlaylists()
  }, [loadPlaylists])

  useEffect(() => {
    function handleSWMessage(event: MessageEvent) {
      if (event.data?.type === 'PERIODIC_ALARM_CHECK') {
        alarmScheduler.checkMissedAlarms(alarms)
        alarmScheduler.rescheduleAll(alarms)
      }
    }
    navigator.serviceWorker?.addEventListener('message', handleSWMessage)
    return () => navigator.serviceWorker?.removeEventListener('message', handleSWMessage)
  }, [alarms])
  return (
    <>
      <YouTubePlayerHost />
      <PlaybackProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/alarms" replace />} />
            <Route path="/alarms" element={<AlarmPage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/playlists/:id" element={<PlaylistDetailPage />} />
            <Route path="/player" element={<PlayerPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/alarms" replace />} />
          </Routes>
        </AppShell>
      </PlaybackProvider>
      <Toaster position="bottom-center" theme={theme} />
      <AlarmAlertOverlay />
    </>
  )
}
