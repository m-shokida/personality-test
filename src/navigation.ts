// What the history page asks the test page to do, passed as router location state.
// The top page starts a new attempt (asking first if an unfinished one is saved); reopening results starts from history.
export type TestAction = { type: 'resume' } | { type: 'view'; id: string }

export const HISTORY_PATH = '/history'
