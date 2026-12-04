import { memo } from 'react'
import { Music } from 'lucide-react'

interface AlbumArtProps {
  size?: 'sm' | 'lg'
}

function AlbumArtComponent({ size = 'lg' }: AlbumArtProps) {
  const isLg = size === 'lg'
  const dim = isLg ? 'h-64 w-64 sm:h-72 sm:w-72' : 'h-10 w-10'

  return (
    <div
      className={`${dim} flex flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-slate-200 shadow-lg dark:from-indigo-900 dark:to-slate-900`}
    >
      <Music size={isLg ? 48 : 20} className="text-indigo-500/70 dark:text-indigo-400/60" />
    </div>
  )
}

const AlbumArt = memo(AlbumArtComponent)
export default AlbumArt
