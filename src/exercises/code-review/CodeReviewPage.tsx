import { ProductList } from './ProductList';

export function CodeReviewPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-argonos-700">
          Exercise 2 · Code review
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          ProductList
        </h1>
        <p className="text-slate-600">
          Open{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
            src/exercises/code-review/ProductList.tsx
          </code>{' '}
          and read{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">BRIEF.md</code>.
          The component is rendered below against a mocked API so you can see its
          behavior.
        </p>
      </header>
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <ProductList
          categoryId="demo"
          filters={{ maxPrice: 100 }}
          onSelect={() => {}}
        />
      </div>
    </section>
  );
}
