import { Component, type ReactNode } from 'react'

/** Keeps the timer usable when the browser cannot create a WebGL context for the 3D cube. */
export class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasFailed: boolean }
> {
  state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  render() {
    if (!this.state.hasFailed) return this.props.children
    return (
      <p className="flex size-full items-center justify-center text-center text-sm text-muted-foreground">
        3D view is not available in this browser
      </p>
    )
  }
}
