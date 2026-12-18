// IPIP-NEO-120 (Johnson, 2014)
// Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a
// 120-item public domain inventory: Development of the IPIP-NEO-120.
// Journal of Research in Personality, 51, 78-89.
// Items: https://ipip.ori.org/30FacetNEO-PI-RItems.htm
// The Japanese wording is our own translation and has not been validated.

export type DomainId = 'N' | 'E' | 'O' | 'A' | 'C'
export type FacetNumber = 1 | 2 | 3 | 4 | 5 | 6
export type FacetId = `${DomainId}${FacetNumber}`

export interface Domain {
  id: DomainId
  en: string
  ja: string
  description: string
}

export interface Facet {
  id: FacetId
  en: string
  ja: string
}

export interface Item {
  /** Item number in the IPIP-NEO-120 (1-120). */
  num: number
  en: string
  ja: string
  facet: FacetId
  /** -1 means reverse keyed: the score is 6 minus the answer. */
  keyed: 1 | -1
}

export const domains: Domain[] = [
  // Shown as Emotional Stability: the reverse of Neuroticism (see effectiveKey in scoring.ts).
  { id: 'N', en: 'Emotional Stability', ja: '情緒の安定', description: '気持ちがどのくらい落ち着いていて、ストレスに強いかを表します。' },
  { id: 'E', en: 'Extraversion', ja: '外向性', description: '人との関わりや刺激を、どのくらい求めるかを表します。' },
  { id: 'O', en: 'Openness to Experience', ja: '開放性', description: '新しい考えや体験に、どのくらい関心を持つかを表します。' },
  { id: 'A', en: 'Agreeableness', ja: '協調性', description: '人を思いやり、どのくらい協力しやすいかを表します。' },
  { id: 'C', en: 'Conscientiousness', ja: '誠実性', description: '物事をどのくらい計画的に、責任を持って進めるかを表します。' },
]

export const facets: Record<FacetId, Facet> = {
  // Reversed IPIP facets: Anxiety, Anger, Depression, Self-Consciousness, Immoderation, Vulnerability.
  N1: { id: 'N1', en: 'Calmness (reversed Anxiety)', ja: '落ち着き' },
  N2: { id: 'N2', en: 'Even temper (reversed Anger)', ja: '穏やかさ' },
  N3: { id: 'N3', en: 'Positivity (reversed Depression)', ja: '前向きさ' },
  N4: { id: 'N4', en: 'Social poise (reversed Self-Consciousness)', ja: '人前での自信' },
  N5: { id: 'N5', en: 'Moderation (reversed Immoderation)', ja: '節度' },
  N6: { id: 'N6', en: 'Resilience (reversed Vulnerability)', ja: 'ストレス耐性' },
  E1: { id: 'E1', en: 'Friendliness', ja: '親しみやすさ' },
  E2: { id: 'E2', en: 'Gregariousness', ja: '社交性' },
  E3: { id: 'E3', en: 'Assertiveness', ja: '自己主張' },
  E4: { id: 'E4', en: 'Activity Level', ja: '活動性' },
  E5: { id: 'E5', en: 'Excitement-Seeking', ja: '刺激を求める' },
  E6: { id: 'E6', en: 'Cheerfulness', ja: '陽気さ' },
  O1: { id: 'O1', en: 'Imagination', ja: '想像力' },
  O2: { id: 'O2', en: 'Artistic Interests', ja: '芸術への関心' },
  O3: { id: 'O3', en: 'Emotionality', ja: '感受性' },
  O4: { id: 'O4', en: 'Adventurousness', ja: '冒険心' },
  O5: { id: 'O5', en: 'Intellect', ja: '知的好奇心' },
  O6: { id: 'O6', en: 'Liberalism', ja: '価値観の自由さ' },
  A1: { id: 'A1', en: 'Trust', ja: '信頼' },
  A2: { id: 'A2', en: 'Morality', ja: '正直さ' },
  A3: { id: 'A3', en: 'Altruism', ja: '利他性' },
  A4: { id: 'A4', en: 'Cooperation', ja: '協力' },
  A5: { id: 'A5', en: 'Modesty', ja: '謙虚さ' },
  A6: { id: 'A6', en: 'Sympathy', ja: '共感' },
  C1: { id: 'C1', en: 'Self-Efficacy', ja: '自己効力感' },
  C2: { id: 'C2', en: 'Orderliness', ja: '整頓' },
  C3: { id: 'C3', en: 'Dutifulness', ja: '責任感' },
  C4: { id: 'C4', en: 'Achievement-Striving', ja: '達成意欲' },
  C5: { id: 'C5', en: 'Self-Discipline', ja: '自制心' },
  C6: { id: 'C6', en: 'Cautiousness', ja: '慎重さ' },
}

export const choices = [
  // The labels under each circle are ja split into lines: short for wider screens,
  // tiny for phones (five characters a line at most). Every place uses these same words.
  { value: 1, ja: '当てはまらない', short: ['当てはまらない'], tiny: ['当てはま', 'らない'] },
  { value: 2, ja: 'あまり当てはまらない', short: ['あまり', '当てはまらない'], tiny: ['あまり', '当てはま', 'らない'] },
  { value: 3, ja: 'どちらともいえない', short: ['どちらとも', 'いえない'], tiny: ['どちらとも', 'いえない'] },
  { value: 4, ja: 'やや当てはまる', short: ['やや', '当てはまる'], tiny: ['やや', '当てはまる'] },
  { value: 5, ja: '当てはまる', short: ['当てはまる'], tiny: ['当てはまる'] },
] as const

export type Answer = (typeof choices)[number]['value']
