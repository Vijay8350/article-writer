import React, { Suspense } from 'react';

// Where a page renders. Pages load on demand (pages/lazy.js), so this shows a spinner
// while a page's code downloads and, if it can't load or crashes, a message with Reload
// instead of a blank app. Used inside Layout (menu stays) and around the public pages.

function PageLoading({ minHeight }) {
  return (
    <div style={{ minHeight, display: 'grid', placeItems: 'center' }}>
      <div className="spinner spinner-lg" />
    </div>
  );
}

class PageErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.error(err); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div style={{ minHeight: this.props.minHeight, display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>This page didn't load</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>The app may have just been updated. Reload to get the latest version.</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
        </div>
      </div>
    );
  }
}

// The first path segment: opening another page starts fresh, while
// /instagram-studio/:id/:tab doesn't remount the page on a tab change.
export const pageKey = (pathname) => (pathname || '').split('/')[1] || '';

export default function PageArea({ resetKey, minHeight = '60vh', children }) {
  return (
    <PageErrorBoundary key={resetKey} minHeight={minHeight}>
      <Suspense fallback={<PageLoading minHeight={minHeight} />}>{children}</Suspense>
    </PageErrorBoundary>
  );
}
