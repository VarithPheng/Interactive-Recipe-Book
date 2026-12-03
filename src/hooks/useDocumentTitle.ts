// Sets the browser tab title for the current page, as "<title> | Recipe Book".
// The title lives outside React's tree, so it is set in an effect that re-runs when the title changes.
import { useEffect } from 'react'

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Recipe Book`
  }, [title])
}
