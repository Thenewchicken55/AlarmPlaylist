import { type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'
import MiniPlayer from './MiniPlayer'
import { usePlayerStore } from '../../stores/playerStore'

interface AppShellProps {
  children: ReactNode
}

export default function AppShell({ children }: AppShellProps) {
  const currentTrack = usePlayerStore((s) => s.currentTrack)
  const { pathname } = useLocation()
  const showMiniPlayer = Boolean(currentTrack) && pathname !== '/player'

  return (
    <div className="flex h-dvh">
      <Sidebar />
      <main className={`flex-1 overflow-y-auto ${showMiniPlayer ? 'pb-32 md:pb-20' : 'pb-16 md:pb-0'}`}>
        {children}
      </main>
      <BottomNav />
      <MiniPlayer />
    </div>
  )
}
