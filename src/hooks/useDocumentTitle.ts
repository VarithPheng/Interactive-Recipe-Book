// Sets the tab title to "<title> | Recipe Book" in an effect.
import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Recipe Book`;
  }, [title]);
}
