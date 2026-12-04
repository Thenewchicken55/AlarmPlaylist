import { memo } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import Toggle from '../ui/Toggle'
import { formatTime, daysLabel } from '../../utils/time'
import type { Alarm } from '../../types'

interface AlarmCardProps {
  alarm: Alarm
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

function AlarmCardComponent({ alarm, onToggle, onEdit, onDelete }: AlarmCardProps) {
  // The name is optional, so unnamed alarms are described by their time.
  const label = alarm.name.trim() || formatTime(alarm.hour, alarm.minute)
  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        alarm.enabled
          ? 'border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:shadow-none'
          : 'border-slate-200/70 bg-slate-100/60 opacity-60 dark:border-slate-800 dark:bg-slate-900/50'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-3">
            <span
              className={`shrink-0 text-3xl sm:text-4xl font-bold tabular-nums ${
                alarm.enabled ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {formatTime(alarm.hour, alarm.minute)}
            </span>
            {alarm.name.trim() && <span className="truncate text-sm text-slate-500">{alarm.name}</span>}
          </div>
          <p
            className={`mt-1 text-sm ${
              alarm.enabled ? 'text-slate-600 dark:text-slate-400' : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {daysLabel(alarm.days)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            onClick={onEdit}
            aria-label={`Edit alarm "${label}"`}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={onDelete}
            aria-label={`Delete alarm "${label}"`}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-500 dark:hover:bg-slate-800 dark:hover:text-red-400"
          >
            <Trash2 size={16} />
          </button>
          <Toggle checked={alarm.enabled} onChange={onToggle} aria-label={`Toggle alarm "${label}"`} />
        </div>
      </div>
    </div>
  )
}

const AlarmCard = memo(AlarmCardComponent)
export default AlarmCard
