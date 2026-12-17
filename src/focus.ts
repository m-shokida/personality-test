import { useOutletContext } from 'react-router'

/** While set, the page is in focus mode: no menu or footer, only an exit button. */
export interface FocusMode {
  onExit: () => void
}

export interface LayoutContext {
  setFocus: (focus: FocusMode | null) => void
}

export function useFocusMode() {
  return useOutletContext<LayoutContext>().setFocus
}
