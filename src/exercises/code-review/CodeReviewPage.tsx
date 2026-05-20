import { ProductList } from './ProductList';

export function CodeReviewPage() {
  return (
    <section>
      <h1>Code review — ProductList</h1>
      <p>
        Open <code>src/exercises/code-review/ProductList.tsx</code> and read{' '}
        <code>BRIEF.md</code>.
      </p>
      <p>
        <em>The component renders below against a mocked API:</em>
      </p>
      <hr />
      <ProductList categoryId="demo" filters={{ maxPrice: 100 }} onSelect={() => {}} />
    </section>
  );
}
