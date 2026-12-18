import type { FacetId } from './ipip-neo-120'
import { items } from './items'

// Liberalism (O6) asks about voting and political views. Japanese hiring guidance
// (MHLW) says employers must not collect beliefs or political views, and real
// pre-employment tests do not ask them, so this tool leaves the facet out.
export const excludedFacets: FacetId[] = ['O6']

export const testItems = items.filter((item) => !excludedFacets.includes(item.facet))

/**
 * Names this set of questions. Saved answers carry it, and answers saved for another set
 * (a question added, removed or replaced) are dropped instead of being matched to the wrong questions.
 */
export const itemSetId = `${testItems.length}-${hash(testItems.map((item) => `${item.num}:${item.facet}:${item.en}`).join('|'))}`

function hash(text: string) {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i)
  return (h >>> 0).toString(36)
}
