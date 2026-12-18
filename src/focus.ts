import { useOutletContext } from 'react-router'

/** While set, the page is in focus mode: no menu or footer, only an exit button. */
export interface FocusMode {
  onExit: () => void
}

export interface LayoutContext {
  setFocus: (focus: FocusMode | null) => void
  /** Start the examination; asks first if an unfinished attempt is saved. */
  startExamination: () => void
}

export function useFocusMode() {
  return useOutletContext<LayoutContext>().setFocus
}

export function useStartExamination() {
  return useOutletContext<LayoutContext>().startExamination
}
