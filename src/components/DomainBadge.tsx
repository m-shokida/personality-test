import type { DomainId } from '../data/ipip-neo-120'
import { domainTheme } from '../theme'

export default function DomainBadge({ id, size = 'md' }: { id: DomainId; size?: 'sm' | 'md' }) {
  const theme = domainTheme[id]
  const box = size === 'sm' ? 'size-7 text-xs' : 'size-10 text-base'
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-sm ${box} ${theme.badge}`}
    >
      {theme.mark}
    </span>
  )
}
