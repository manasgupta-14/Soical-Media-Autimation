import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('The page crashed', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold">This page stopped working</h1>
          <p className="mt-1 text-muted">Your media and history are safe on the server.</p>
          <button type="button" onClick={() => window.location.assign('/')} className="mt-5 rounded-lg bg-wine-600 px-4 py-2 font-medium text-white hover:bg-wine-700">
            Open the dashboard
          </button>
        </div>
      </div>
    );
  }
}
