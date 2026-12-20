import React, { Component, Suspense, lazy, useEffect, useState } from 'react';

const LazyGoldAiCore = lazy(() => import('./GoldAiCore.jsx'));

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    // Gracefully fall back to the sculpted CSS metallic core
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function GoldCoreFallback() {
  return (
    <div className="gold-core-fallback" aria-hidden="true">
      <div className="gold-core-fallback-ring" />
      <div className="gold-core-fallback-ring r2" />
      <div className="gold-core-fallback-gem" />
    </div>
  );
}

/**
 * Lazy-loaded, reduced-motion-aware wrapper for the Three.js metallic gold AI core.
 */
export function GoldAiCoreStage({ lightMode = false }) {
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    try {
      const canvas = document.createElement('canvas');
      const supported = Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
      setCanRender3D(supported);
    } catch {
      setCanRender3D(false);
    }
  }, []);

  const fallback = <GoldCoreFallback />;

  return (
    <div className="hero-stage-3d">
      {canRender3D ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <LazyGoldAiCore lightMode={lightMode} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}
      <div className="hero-stage-ring-label">
        <span className="status-dot ai" />
        <span>Neural Translation Core</span>
      </div>
    </div>
  );
}
