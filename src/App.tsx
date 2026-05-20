import { Link } from 'react-router-dom';

export function App() {
  return (
    <section className="space-y-10">
      <header className="space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-argonos-100 px-3 py-1 text-xs font-medium text-argonos-800">
          <span className="h-1.5 w-1.5 rounded-full bg-argonos-500" />
          Argonos · Frontend team
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          React Senior Interview
        </h1>
        <p className="max-w-2xl text-slate-600">
          Welcome — this short sandbox contains the two exercises we&apos;ll work
          through together during the technical session at{' '}
          <strong>ChapsVision</strong> for the <strong>Argonos</strong> product.
          No prep required; the briefs below describe the scope.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <ExerciseCard
          step="1"
          title="Live coding — UserTable"
          description="Build a small, accessible user table component with sorting and a filter. Real API via MSW; SWR is wired if you want it."
          to="/live-coding"
          brief="src/exercises/live-coding/BRIEF.md"
        />
        <ExerciseCard
          step="2"
          title="Code review — ProductList"
          description="Read an existing component running against a mock API and walk us through what you'd change and why."
          to="/code-review"
          brief="src/exercises/code-review/BRIEF.md"
        />
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Useful commands
        </h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <CommandRow cmd="yarn dev" desc="Vite dev server on :5173" />
          <CommandRow cmd="yarn test" desc="Vitest in watch mode" />
          <CommandRow cmd="yarn typecheck" desc="One-shot TypeScript check" />
          <CommandRow cmd="yarn build" desc="Production build" />
        </dl>
      </section>
    </section>
  );
}

function ExerciseCard({
  step,
  title,
  description,
  to,
  brief,
}: {
  step: string;
  title: string;
  description: string;
  to: string;
  brief: string;
}) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:border-argonos-300 hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-argonos-50 text-xs font-semibold text-argonos-700">
          {step}
        </span>
        <h2 className="text-lg font-semibold text-slate-900 group-hover:text-argonos-700">
          {title}
        </h2>
      </div>
      <p className="text-sm text-slate-600">{description}</p>
      <code className="mt-auto inline-block w-fit rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
        {brief}
      </code>
    </Link>
  );
}

function CommandRow({ cmd, desc }: { cmd: string; desc: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <code className="rounded bg-slate-100 px-2 py-1 font-mono text-xs text-slate-800">
        {cmd}
      </code>
      <dd className="text-xs text-slate-500">{desc}</dd>
    </div>
  );
}
