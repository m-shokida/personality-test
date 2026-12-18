// URLs of the app's pages, defined once. Change a path here and every link follows.
export const paths = {
  top: '/',
  examination: '/examination',
  result: '/result',
  history: '/history',
  about: '/about',
  privacy: '/privacy',
} as const

/** Router state for the examination page: start a new attempt instead of resuming the saved one. */
export interface ExaminationState {
  fresh: true
}

/** Router state for the result page, so it can offer the way back to the history. */
export interface ResultState {
  from: 'history'
}

/** A finished result; without an id, the newest one. */
export const resultPath = (id?: string) => (id ? `${paths.result}?id=${encodeURIComponent(id)}` : paths.result)
