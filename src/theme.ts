import type { DomainId } from './data/ipip-neo-120'

// One color per domain, used everywhere the domain appears.
// Class names are written out in full so Tailwind can find them.
export interface DomainTheme {
  /** One character shown in the round badge. */
  mark: string
  badge: string
  bar: string
  text: string
  soft: string
  hex: string
}

export const domainTheme: Record<DomainId, DomainTheme> = {
  N: { mark: '情', badge: 'bg-rose-500', bar: 'bg-rose-400', text: 'text-rose-600', soft: 'bg-rose-50', hex: '#f43f5e' },
  E: { mark: '外', badge: 'bg-amber-500', bar: 'bg-amber-400', text: 'text-amber-600', soft: 'bg-amber-50', hex: '#f59e0b' },
  O: { mark: '開', badge: 'bg-teal-500', bar: 'bg-teal-400', text: 'text-teal-600', soft: 'bg-teal-50', hex: '#14b8a6' },
  A: { mark: '協', badge: 'bg-lime-600', bar: 'bg-lime-500', text: 'text-lime-700', soft: 'bg-lime-50', hex: '#65a30d' },
  C: { mark: '誠', badge: 'bg-blue-500', bar: 'bg-blue-400', text: 'text-blue-600', soft: 'bg-blue-50', hex: '#3b82f6' },
}
