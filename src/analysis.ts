import type { Answer, FacetId, Item } from './data/ipip-neo-120'
import { effectiveKey, itemScore, type Answers } from './scoring'

// All thresholds here are rules of thumb on the 1-5 answer scale.
// There are no Japanese norms yet, so they are not percentiles.

export type Level = 'high' | 'mid' | 'low'

/** Scores are shown with one decimal, so judge the same rounded value the user sees. */
export const round1 = (value: number) => Math.round(value * 10) / 10

export function level(mean: number): Level {
  const shown = round1(mean)
  if (shown >= 3.5) return 'high'
  if (shown <= 2.5) return 'low'
  return 'mid'
}

export const levelLabel: Record<Level, string> = { high: '高め', mid: 'ふつう', low: '低め' }

/**
 * The caution for a high trait is about it being too high ("極端に高いと…"),
 * so it is shown only from this score on, where it actually applies.
 */
export const EXTREME_HIGH = 4.5

/** Whether a trait's caution text should be shown at this score. Low-trait cautions always apply. */
export const showsCaution = (lv: Level, mean: number) => lv === 'low' || (lv === 'high' && round1(mean) >= EXTREME_HIGH)

export interface ScoredItem {
  item: Item
  answer: Answer
  /** Score after reverse keying, 1-5. */
  score: number
}

export interface FacetConsistency {
  facet: FacetId
  /** Largest minus smallest item score (after reverse keying) in the facet. */
  spread: number
  items: ScoredItem[]
  /** The two items furthest apart: the clearest contradiction. */
  pair: [ScoredItem, ScoredItem]
}

/** A facet is flagged when its items, which measure the same thing, are scored far apart. */
export const INCONSISTENT_SPREAD = 3

export function consistency(items: Item[], answers: Answers) {
  const byFacet = new Map<FacetId, ScoredItem[]>()
  for (const item of items) {
    const answer = answers[item.num]
    if (answer === undefined) continue
    const list = byFacet.get(item.facet) ?? []
    list.push({ item, answer, score: itemScore(item, answer) })
    byFacet.set(item.facet, list)
  }
  const facets: FacetConsistency[] = [...byFacet.entries()].map(([facet, list]) => {
    const sorted = [...list].sort((a, b) => b.score - a.score)
    const high = sorted[0]
    const low = sorted[sorted.length - 1]
    return { facet, items: list, spread: high.score - low.score, pair: [high, low] }
  })
  const flagged = facets.filter((f) => f.spread >= INCONSISTENT_SPREAD)
  return {
    facets,
    flagged,
    /** Share of facets answered consistently, 0-100. */
    percent: facets.length === 0 ? 100 : Math.round(((facets.length - flagged.length) / facets.length) * 100),
  }
}

/** The answer a recruiter would see as most favorable for this item. */
function desirableAnswer(item: Item): Answer {
  // Every domain is scored so that higher tends to be seen as favorable.
  return effectiveKey(item) === 1 ? 5 : 1
}

export interface ResponseStyle {
  /** Share of answers at either end (1 or 5), 0-1. */
  extreme: number
  /** Share of "neither" answers (3), 0-1. */
  neutral: number
  /** Share of answers at the most favorable end, 0-1. */
  desirable: number
}

export function responseStyle(items: Item[], answers: Answers): ResponseStyle {
  let total = 0
  let extreme = 0
  let neutral = 0
  let desirable = 0
  for (const item of items) {
    const answer = answers[item.num]
    if (answer === undefined) continue
    total++
    if (answer === 1 || answer === 5) extreme++
    if (answer === 3) neutral++
    if (answer === desirableAnswer(item)) desirable++
  }
  if (total === 0) return { extreme: 0, neutral: 0, desirable: 0 }
  return { extreme: extreme / total, neutral: neutral / total, desirable: desirable / total }
}

export type Rating = 'good' | 'fair' | 'poor'

/** At or above this share of consistent facets, answers read as consistent. */
export const CONSISTENCY_TARGET = 90

export function consistencyRating(percent: number): Rating {
  if (percent >= CONSISTENCY_TARGET) return 'good'
  if (percent >= 75) return 'fair'
  return 'poor'
}

export const STYLE_LIMITS = {
  /** More than this share of 1s and 5s reads as answering in extremes. */
  extreme: 0.6,
  /** More than this share of 3s reads as avoiding a stance. */
  neutral: 0.4,
  /** More than this share of favorable extremes reads as trying to look good. */
  desirable: 0.5,
}
