import { dayName, dayNameLong } from '../../utils/time'

interface DayPickerProps {
  days: number[]
  onChange: (days: number[]) => void
}

const allDays = [0, 1, 2, 3, 4, 5, 6]

export default function DayPicker({ days, onChange }: DayPickerProps) {
  function toggle(day: number) {
    if (days.includes(day)) {
      onChange(days.filter((d) => d !== day))
    } else {
      onChange([...days, day].sort())
    }
  }

  return (
    <div className="flex justify-between gap-1 sm:justify-start sm:gap-1.5">
      {allDays.map((day) => {
        const active = days.includes(day)
        return (
          <button
            key={day}
            type="button"
            aria-pressed={active}
            aria-label={dayNameLong(day)}
            title={dayNameLong(day)}
            onClick={() => toggle(day)}
            className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-sm font-medium transition-colors ${
              active
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-200 text-slate-600 hover:bg-slate-300 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {dayName(day)[0]}
          </button>
        )
      })}
    </div>
  )
}
