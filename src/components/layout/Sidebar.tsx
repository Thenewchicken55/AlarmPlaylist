import { NavLink } from 'react-router-dom'
import { AlarmClock, Music, Play, Settings } from 'lucide-react'

const links = [
  { to: '/alarms', label: 'Alarms', icon: AlarmClock },
  { to: '/playlists', label: 'Playlists', icon: Music },
  { to: '/player', label: 'Player', icon: Play },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-60 flex-col border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <h1 className="mb-8 text-xl font-bold text-indigo-600 dark:text-indigo-400">AlarmPlaylist</h1>
      <nav className="flex flex-col gap-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-600 dark:bg-indigo-600/20 dark:text-indigo-400'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
