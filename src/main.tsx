import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';

import { App } from './App';
import { LiveCodingPage } from './exercises/live-coding/LiveCodingPage';
import { CodeReviewPage } from './exercises/code-review/CodeReviewPage';
import './styles.css';

async function enableMocking() {
  if (import.meta.env.MODE === 'production') return;
  const { worker } = await import('./mocks/browser');
  await worker.start({
    onUnhandledRequest: 'bypass',
  });
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <nav className="topnav">
          <Link to="/">Home</Link>
          <Link to="/live-coding">Live coding</Link>
          <Link to="/code-review">Code review</Link>
        </nav>
        <main className="container">
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/live-coding" element={<LiveCodingPage />} />
            <Route path="/code-review" element={<CodeReviewPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </StrictMode>,
  );
});
