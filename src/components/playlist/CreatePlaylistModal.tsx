import { useState } from 'react'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { toast } from 'sonner'
import { usePlaylistStore } from '../../stores/playlistStore'
import { parseYouTubePlaylistUrl, fetchYouTubePlaylist } from '../../services/youtube'
import type { PlaylistSource, Track } from '../../types'
interface CreatePlaylistModalProps {
  open: boolean
  onClose: () => void
}

const colors = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#3b82f6',
]

export default function CreatePlaylistModal({ open, onClose }: CreatePlaylistModalProps) {
  const [source, setSource] = useState<PlaylistSource>('local')
  const [name, setName] = useState('')
  const [color, setColor] = useState(colors[0])
  const [loading, setLoading] = useState(false)
  const [url, setUrl] = useState('')
  const [fetchedTracks, setFetchedTracks] = useState<Track[]>([])
  const [playlistTitle, setPlaylistTitle] = useState('')

  const createPlaylist = usePlaylistStore((s) => s.createPlaylist)
  const addTrack = usePlaylistStore((s) => s.addTrack)

  async function handleFetch() {
    const playlistId = parseYouTubePlaylistUrl(url.trim())
    if (!playlistId) {
      toast.error('Invalid YouTube playlist URL')
      return
    }

    setLoading(true)
    const toastId = toast.loading('Fetching playlist…')
    try {
      const result = await fetchYouTubePlaylist(playlistId, (loaded, total) => {
        if (total > 50) toast.loading(`Fetching tracks… ${loaded}/${total}`, { id: toastId })
      })
      setFetchedTracks(result.tracks)
      setPlaylistTitle(result.title)
      setName(result.title)
      if (result.partial) {
        toast.warning(
          `Got ${result.tracks.length} tracks so far — this playlist may be larger. ` +
            `Add a YouTube API key in Settings for a complete import.`,
          { id: toastId, duration: 8000 },
        )
      } else {
        toast.success(`Found ${result.tracks.length} tracks`, { id: toastId })
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to fetch playlist', { id: toastId })
    } finally {
      setLoading(false)
    }
  }

  async function handleImport() {
    if (fetchedTracks.length === 0) return
    setLoading(true)
    try {
      const playlist = await createPlaylist({
        name: name.trim() || playlistTitle || 'YouTube Playlist',
        source: 'youtube',
        sourceUrl: url.trim(),
        color,
      })

      for (const track of fetchedTracks) {
        await addTrack(playlist.id, track)
      }

      toast.success(`Imported "${playlist.name}" (${fetchedTracks.length} tracks)`)
      handleClose()
    } catch {
      toast.error('Failed to import playlist')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (source !== 'local') return
    if (!name.trim()) {
      toast.error('Please enter a playlist name')
      return
    }

    setLoading(true)
    try {
      await createPlaylist({ name: name.trim(), source, color })
      toast.success('Playlist created')
      handleClose()
    } catch {
      toast.error('Failed to create playlist')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setUrl('')
    setFetchedTracks([])
    setPlaylistTitle('')
    setName('')
    setColor(colors[0])
  }

  // Wrap onClose so every close path (Cancel button, Escape, backdrop click,
  // submit success) resets the form. Previously a fetched-but-not-imported
  // playlist would linger into the next open.
  function handleClose() {
    reset()
    onClose()
  }

  const showRemoteConfig = source !== 'local'

  return (
    <Modal open={open} onClose={handleClose} title="New Playlist">
      <div className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Source</label>
          <div className="flex gap-2">
            {(['local', 'youtube'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSource(s)
                  reset()
                }}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors ${
                  source === s
                    ? 'border-indigo-500 bg-indigo-600/15 text-indigo-600 dark:bg-indigo-600/20 dark:text-indigo-400'
                    : 'border-slate-300 bg-slate-100 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {s === 'local' ? 'Local Files' : s}
              </button>
            ))}
          </div>
        </div>

        {!showRemoteConfig && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Playlist"
              required
              autoFocus
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Color</label>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Color ${c}`}
                    aria-pressed={color === c}
                    onClick={() => setColor(c)}
                    className={`h-7 w-7 rounded-full transition-transform ${
                      color === c
                        ? 'scale-125 ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-slate-900'
                        : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" type="button" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" loading={loading} disabled={!name.trim()}>
                Create
              </Button>
            </div>
          </form>
        )}

        {showRemoteConfig && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Paste a YouTube playlist URL to import its tracks. Tracks will play through the embedded YouTube player.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://youtube.com/playlist?list=..."
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <Button onClick={handleFetch} loading={loading} disabled={!url.trim()}>
                Fetch
              </Button>
            </div>

            {fetchedTracks.length === 0 && (
              <div className="flex justify-end pt-2">
                <Button variant="secondary" onClick={handleClose}>
                  Cancel
                </Button>
              </div>
            )}

            {fetchedTracks.length > 0 && (
              <div className="space-y-3">
                <Input
                  label="Playlist Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Playlist"
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Color</label>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Color ${c}`}
                        aria-pressed={color === c}
                        onClick={() => setColor(c)}
                        className={`h-7 w-7 rounded-full transition-transform ${
                          color === c
                            ? 'scale-125 ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-slate-900'
                            : ''
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                  {fetchedTracks.slice(0, 50).map((track) => (
                    <div
                      key={track.id}
                      className="flex items-center gap-3 border-b border-slate-200 px-3 py-2 text-sm last:border-0 dark:border-slate-700/50"
                    >
                      <div className="min-w-0 flex-1 truncate">
                        <div className="truncate text-slate-900 dark:text-slate-200">{track.title}</div>
                        <div className="truncate text-xs text-slate-500">{track.artist}</div>
                      </div>
                    </div>
                  ))}
                  {fetchedTracks.length > 50 && (
                    <div className="px-3 py-2 text-xs text-slate-500">+{fetchedTracks.length - 50} more tracks</div>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="secondary" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button onClick={handleImport} loading={loading}>
                    Import ({fetchedTracks.length})
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
