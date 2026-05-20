import { UserTable } from './UserTable';

export function LiveCodingPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-argonos-700">
          Exercise 1 · Live coding
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          UserTable
        </h1>
        <p className="text-slate-600">
          Requirements are in{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
            src/exercises/live-coding/BRIEF.md
          </code>
          . Implement the component in{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">UserTable.tsx</code>{' '}
          — it will render below.
        </p>
      </header>
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <UserTable />
      </div>
    </section>
  );
}
