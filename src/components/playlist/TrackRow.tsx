import { memo } from 'react'
import { GripVertical, Play, Trash2, Music } from 'lucide-react'
import type { Track } from '../../types'
import { formatDuration } from '../../utils/time'

interface TrackRowProps {
  track: Track
  active?: boolean
  isPlaying?: boolean
  onPlay: () => void
  onRemove: () => void
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>
}

function TrackRowComponent({ track, active, isPlaying, onPlay, onRemove, dragHandleProps }: TrackRowProps) {
  return (
    <div
      className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
        active ? 'bg-indigo-600/10' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      <button
        {...dragHandleProps}
        aria-label="Drag to reorder"
        className="touch-none cursor-grab rounded p-0.5 text-slate-400 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus-visible:opacity-100 dark:text-slate-600"
      >
        <GripVertical size={16} />
      </button>

      <button
        onClick={onPlay}
        aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-600 transition-colors hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:text-slate-400"
      >
        {isPlaying ? (
          <span className="flex gap-0.5">
            <span className="h-3 w-0.5 animate-pulse rounded bg-indigo-500 dark:bg-indigo-400" />
            <span
              className="h-4 w-0.5 animate-pulse rounded bg-indigo-500 dark:bg-indigo-400"
              style={{ animationDelay: '0.2s' }}
            />
            <span
              className="h-2 w-0.5 animate-pulse rounded bg-indigo-500 dark:bg-indigo-400"
              style={{ animationDelay: '0.4s' }}
            />
          </span>
        ) : (
          <Play size={14} />
        )}
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md bg-slate-200 dark:bg-slate-800">
          <Music size={16} className="text-slate-500 dark:text-slate-600" />
        </div>
        <div className="min-w-0">
          <p
            className={`truncate text-sm font-medium ${
              active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-slate-200'
            }`}
          >
            {track.title}
          </p>
          <p className="truncate text-xs text-slate-500">{track.artist}</p>
        </div>
      </div>

      <span className="flex-shrink-0 text-xs text-slate-500">{formatDuration(track.duration)}</span>

      <button
        onClick={onRemove}
        aria-label={`Remove ${track.title} from playlist`}
        className="flex-shrink-0 rounded-lg p-1.5 text-slate-400 opacity-100 transition-opacity hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus-visible:opacity-100 dark:text-slate-600 dark:hover:text-red-400"
      >
        <Trash2 size={14} />
      </button>
    </div>
  )
}

const TrackRow = memo(TrackRowComponent)
export default TrackRow
