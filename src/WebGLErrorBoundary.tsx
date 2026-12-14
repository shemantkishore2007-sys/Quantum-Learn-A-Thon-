import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export default class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || '3D WebGL context could not be initialized.'
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Scene ErrorBoundary caught error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="webgl-fallback" role="alert">
          <h3>3D Quantum Channel Unavailable</h3>
          <p>
            WebGL rendering is unavailable or blocked in this browser environment
            ({this.state.message}). All BB84 simulation tables, photon inspection,
            and laboratory tools remain fully functional.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
