import type { Answer, DomainId, FacetId, Item } from './data/ipip-neo-120'

export type Answers = Record<number, Answer>

export interface ScaleScore {
  /** Sum of item scores after reverse keying. */
  sum: number
  /** Number of items answered. */
  count: number
  /** Mean item score, 1-5. */
  mean: number
}

export interface Scores {
  domains: Record<DomainId, ScaleScore>
  facets: Partial<Record<FacetId, ScaleScore>>
}

/**
 * Keying as this app scores it. The N domain is shown as Emotional Stability, the
 * reverse of Neuroticism, so every domain reads "higher is seen more favorably".
 * N items are therefore reversed on top of their IPIP keying.
 */
export function effectiveKey(item: Item): 1 | -1 {
  return item.facet.startsWith('N') ? (item.keyed === 1 ? -1 : 1) : item.keyed
}

export function itemScore(item: Item, answer: Answer): number {
  return effectiveKey(item) === 1 ? answer : 6 - answer
}

function add(scale: ScaleScore | undefined, value: number): ScaleScore {
  const sum = (scale?.sum ?? 0) + value
  const count = (scale?.count ?? 0) + 1
  return { sum, count, mean: sum / count }
}

export function score(items: Item[], answers: Answers): Scores {
  const empty: ScaleScore = { sum: 0, count: 0, mean: 0 }
  const result: Scores = {
    domains: { N: empty, E: empty, O: empty, A: empty, C: empty },
    facets: {},
  }
  for (const item of items) {
    const answer = answers[item.num]
    if (answer === undefined) continue
    const value = itemScore(item, answer)
    const domain = item.facet[0] as DomainId
    result.domains[domain] = add(result.domains[domain], value)
    result.facets[item.facet] = add(result.facets[item.facet], value)
  }
  return result
}
