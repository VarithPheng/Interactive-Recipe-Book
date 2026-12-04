// Catches errors while a page renders or its code loads, and shows a reload panel instead of a blank screen.
// The usual cause is a tab left open across a new deploy: the old page files are gone, and a reload fetches the new ones.
// A class component, because React only supports error boundaries as classes. Layout resets it on navigation via `key`.
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

type Props = { children: ReactNode }
type State = { failed: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="rounded-lg border border-border p-6">
        <h1 className="font-medium">This page couldn't be shown</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The app may have been updated since you opened it. Reload to get the latest version.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </div>
    )
  }
}
