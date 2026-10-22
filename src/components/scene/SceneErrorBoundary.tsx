import { Component, type ReactNode } from 'react';

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

/** A decorative layer must never take the portfolio down with it. */
export class SceneErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[world] 3D scene disabled after an error:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
