import { Play, Pause } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePlayerStore } from '../../stores/playerStore'
import AlbumArt from '../player/AlbumArt'
import TrackInfo from '../player/TrackInfo'
import MiniProgress from './MiniProgress'

export default function MiniPlayer() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const currentTrack = usePlayerStore((s) => s.currentTrack)
  const isPlaying = usePlayerStore((s) => s.isPlaying)
  const isBuffering = usePlayerStore((s) => s.isBuffering)
  const pause = usePlayerStore((s) => s.pause)
  const resume = usePlayerStore((s) => s.resume)

  if (!currentTrack || pathname === '/player') return null

  return (
    <div className="fixed bottom-14 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 md:bottom-0 md:left-60">
      <div className="flex items-center gap-3 px-4 py-2">
        <button onClick={() => navigate('/player')} className="flex flex-1 items-center gap-3 min-w-0 text-left">
          <AlbumArt size="sm" />
          <TrackInfo track={currentTrack} compact />
          {isBuffering && <span className="text-xs text-slate-500 dark:text-slate-400 animate-pulse">Buffering…</span>}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (isPlaying) pause()
              else resume()
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white transition-colors hover:bg-indigo-500"
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 1 }} />}
          </button>
        </div>
      </div>
      <MiniProgress />
    </div>
  )
}
