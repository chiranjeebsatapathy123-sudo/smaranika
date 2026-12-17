import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class BirthdayErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center text-champagne-100">
          <h1 className="font-display text-3xl font-bold text-champagne-200">
            One Click, One Wish
          </h1>
          <p className="mt-3 max-w-md text-sm text-champagne-200/80">
            Something unexpected happened. Click below to reload One Click, One Wish.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-champagne-300 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian"
          >
            Reload One Click, One Wish
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BirthdayErrorBoundary>
      <App />
    </BirthdayErrorBoundary>
  </React.StrictMode>
);
