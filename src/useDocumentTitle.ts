import { useEffect } from 'react'

/** Keep the tab title in step with the page. The prerendered HTML has the initial one. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}
