import type { FacetId } from './ipip-neo-120'
import { items } from './items'

// Liberalism (O6) asks about voting and political views. Japanese hiring guidance
// (MHLW) says employers must not collect beliefs or political views, and real
// pre-employment tests do not ask them, so this tool leaves the facet out.
export const excludedFacets: FacetId[] = ['O6']

export const testItems = items.filter((item) => !excludedFacets.includes(item.facet))
