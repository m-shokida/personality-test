import { domains, type DomainId } from '../data/ipip-neo-120'
import { domainTheme } from '../theme'

interface Props {
  /** Mean score (1-5) for each domain. */
  values: Record<DomainId, number>
  /** A small chart: larger labels so they stay readable when scaled down, and no numbers. */
  compact?: boolean
}

// The view box hugs the chart and its labels, so there is no empty band above or below.
// A pentagon reaches further up (one vertex) than down (two vertices at 54°), so the
// center sits below the middle. Wider than tall so the side labels fit.
const RADIUS = 120
/** Labels sit this far out, as a share of the radius. */
const LABEL_AT = 1.25
const WIDTH = 380
const HEIGHT = 318
const CX = WIDTH / 2
const CY = 166

// The base colors; the five domain colors appear only on the dots.
const NAVY = '#243B5E'
const GRID = '#e2e8f0'

function point(axis: number, ratio: number) {
  // Start at the top and go clockwise.
  const angle = -Math.PI / 2 + (axis * 2 * Math.PI) / domains.length
  return [CX + Math.cos(angle) * RADIUS * ratio, CY + Math.sin(angle) * RADIUS * ratio]
}

const polygon = (ratios: number[]) => ratios.map((r, i) => point(i, r).join(',')).join(' ')

export default function RadarChart({ values, compact = false }: Props) {
  // Mean 1 sits at the center and 5 at the edge.
  const ratios = domains.map((d) => (values[d.id] - 1) / 4)
  const rings = [0.25, 0.5, 0.75, 1]

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="mx-auto w-full max-w-md"
      role="img"
      aria-label={domains.map((d) => `${d.ja} ${values[d.id].toFixed(1)}`).join('、')}
    >
      {rings.map((r) => (
        <polygon key={r} points={polygon(domains.map(() => r))} fill="none" stroke={GRID} strokeWidth="1" />
      ))}
      {domains.map((d, i) => {
        const [x, y] = point(i, 1)
        return <line key={d.id} x1={CX} y1={CY} x2={x} y2={y} stroke={GRID} />
      })}
      <polygon
        points={polygon(ratios)}
        fill={NAVY}
        fillOpacity="0.12"
        stroke={NAVY}
        strokeWidth={compact ? 3 : 2}
        strokeLinejoin="round"
      />
      {domains.map((d, i) => {
        const [x, y] = point(i, ratios[i])
        return (
          <circle
            key={d.id}
            cx={x}
            cy={y}
            r={compact ? 9 : 6}
            fill={domainTheme[d.id].hex}
            stroke="white"
            strokeWidth="2"
          />
        )
      })}
      {domains.map((d, i) => {
        const [x, y] = point(i, LABEL_AT)
        return (
          <text
            key={d.id}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#334155"
            className={`font-bold ${compact ? 'text-[22px]' : 'text-[14px]'}`}
          >
            {d.ja}
            {!compact && (
              <tspan x={x} dy="17" fill={NAVY}>
                {values[d.id].toFixed(1)}
              </tspan>
            )}
          </text>
        )
      })}
    </svg>
  )
}
