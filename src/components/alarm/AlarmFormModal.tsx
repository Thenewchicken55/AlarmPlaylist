import { useState } from 'react'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'
import Toggle from '../ui/Toggle'
import TimePicker from '../ui/TimePicker'
import DayPicker from '../ui/DayPicker'
import { useAlarmStore } from '../../stores/alarmStore'
import { usePlaylistStore } from '../../stores/playlistStore'
import { toast } from 'sonner'
import type { Alarm } from '../../types'

interface AlarmFormModalProps {
  open: boolean
  onClose: () => void
  editAlarm?: Alarm | null
}

export default function AlarmFormModal({ open, onClose, editAlarm }: AlarmFormModalProps) {
  const [name, setName] = useState(editAlarm?.name ?? '')
  const [hour, setHour] = useState(editAlarm?.hour ?? 7)
  const [minute, setMinute] = useState(editAlarm?.minute ?? 0)
  const [days, setDays] = useState<number[]>(editAlarm?.days ?? [1, 2, 3, 4, 5])
  const [playlistId, setPlaylistId] = useState<string | null>(editAlarm?.playlistId ?? null)
  const [specificTrackId, setSpecificTrackId] = useState<string | null>(editAlarm?.specificTrackId ?? null)
  const [volume, setVolume] = useState(editAlarm?.volume ?? 70)
  const [fadeIn, setFadeIn] = useState(editAlarm?.fadeIn ?? false)
  const [fadeInDuration, setFadeInDuration] = useState(editAlarm?.fadeInDuration ?? 5)
  const [snoozeMinutes, setSnoozeMinutes] = useState(editAlarm?.snoozeMinutes ?? 5)
  const [maxSnoozes, setMaxSnoozes] = useState(editAlarm?.maxSnoozes ?? 3)
  const [loading, setLoading] = useState(false)

  const createAlarm = useAlarmStore((s) => s.createAlarm)
  const updateAlarm = useAlarmStore((s) => s.updateAlarm)
  const playlists = usePlaylistStore((s) => s.playlists)

  const selectedPlaylist = playlists.find((p) => p.id === playlistId)

  async function requestNotif() {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      if (!editAlarm) requestNotif()

      if (editAlarm) {
        await updateAlarm(editAlarm.id, {
          name: name.trim(),
          hour,
          minute,
          days,
          playlistId,
          specificTrackId,
          volume,
          fadeIn,
          fadeInDuration,
          snoozeMinutes,
          maxSnoozes,
        })
        toast.success('Alarm updated')
      } else {
        await createAlarm({
          name: name.trim(),
          hour,
          minute,
          days,
          playlistId,
          specificTrackId,
          volume,
          fadeIn,
          fadeInDuration,
          snoozeMinutes,
          maxSnoozes,
        })
        toast.success('Alarm created')
      }
      onClose()
    } catch {
      toast.error('Failed to save alarm')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editAlarm ? 'Edit Alarm' : 'New Alarm'}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Wake Up"
          autoFocus
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Time</label>
          <TimePicker
            hour={hour}
            minute={minute}
            onChange={(h, m) => {
              setHour(h)
              setMinute(m)
            }}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Repeat</label>
          <DayPicker days={days} onChange={setDays} />
          {days.length === 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">No days selected: this alarm will not repeat.</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="alarm-playlist" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Playlist
          </label>
          <select
            id="alarm-playlist"
            value={playlistId ?? ''}
            onChange={(e) => {
              setPlaylistId(e.target.value || null)
              setSpecificTrackId(null)
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="">No playlist (system sound)</option>
            {playlists.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.tracks.length} tracks)
              </option>
            ))}
          </select>
        </div>

        {selectedPlaylist && selectedPlaylist.tracks.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Song</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSpecificTrackId(null)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  specificTrackId === null
                    ? 'border-indigo-500 bg-indigo-600/15 text-indigo-600 dark:bg-indigo-600/20 dark:text-indigo-400'
                    : 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                Random
              </button>
              <select
                aria-label="Specific track"
                value={specificTrackId ?? ''}
                onChange={(e) => setSpecificTrackId(e.target.value || null)}
                className="flex-[2] min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">Specific track...</option>
                {selectedPlaylist.tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} - {t.artist}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="alarm-volume" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Volume: {volume}%
          </label>
          <input
            id="alarm-volume"
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(parseInt(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-300 dark:bg-slate-700 accent-indigo-500"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Fade in</span>
            <Toggle checked={fadeIn} onChange={setFadeIn} aria-label="Fade in" />
          </div>
          {fadeIn && (
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="fade-duration" className="text-xs text-slate-500">
                Fade duration
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="fade-duration"
                  type="number"
                  min={1}
                  max={120}
                  value={fadeInDuration}
                  onChange={(e) => setFadeInDuration(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <span className="text-xs text-slate-500">seconds</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Snooze</label>
          <div className="flex flex-wrap gap-3 sm:flex-nowrap">
            <div className="flex flex-1 items-center gap-2">
              <input
                type="number"
                aria-label="Snooze minutes"
                min={1}
                max={60}
                value={snoozeMinutes}
                onChange={(e) => setSnoozeMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <span className="text-xs text-slate-500">minutes</span>
            </div>
            <div className="flex flex-1 items-center gap-2">
              <input
                type="number"
                aria-label="Maximum snoozes"
                min={0}
                max={20}
                value={maxSnoozes}
                onChange={(e) => setMaxSnoozes(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <span className="text-xs text-slate-500">max times (0 = unlimited)</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : editAlarm ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
