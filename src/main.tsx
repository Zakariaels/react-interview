import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';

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

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-white/15 text-white'
      : 'text-white/70 hover:bg-white/10 hover:text-white',
  ].join(' ');

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-argonos-900/40 bg-argonos-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              aria-hidden
              className="grid h-9 w-9 place-items-center rounded-md bg-gradient-to-br from-argonos-400 to-argonos-700 text-sm font-bold shadow-sm"
            >
              A
            </div>
            <div className="leading-tight">
              <div className="text-base font-semibold tracking-tight">Argonos</div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-white/60">
                ChapsVision · React Senior Interview
              </div>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Overview
            </NavLink>
            <NavLink to="/live-coding" className={navLinkClass}>
              Live coding
            </NavLink>
            <NavLink to="/code-review" className={navLinkClass}>
              Code review
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs text-slate-500">
          <span>© ChapsVision — Argonos team</span>
          <span className="font-mono">React 18 · TS 5 · Vite 6 · SWR · MSW</span>
        </div>
      </footer>
    </div>
  );
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <Shell>
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/live-coding" element={<LiveCodingPage />} />
            <Route path="/code-review" element={<CodeReviewPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Shell>
      </BrowserRouter>
    </StrictMode>,
  );
});
