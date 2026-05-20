import { useEffect, useMemo, useState } from 'react';

type Props = {
  categoryId: string;
  filters: Record<string, any>;
  onSelect: (id: number) => void;
};

export function ProductList({ categoryId, filters, onSelect }: Props) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchingCount, setMatchingCount] = useState(0);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?category=${categoryId}`)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [categoryId]);

  useEffect(() => {
    const count = products.filter((p) => p.price <= filters.maxPrice).length;
    setMatchingCount(count);
  }, [products]);

  const sortOptions = { field: 'price', order: 'asc' };

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) =>
      sortOptions.order === 'asc'
        ? a[sortOptions.field] - b[sortOptions.field]
        : b[sortOptions.field] - a[sortOptions.field],
    );
  }, [products, sortOptions]);

  const handleClick = (id: number) => {
    onSelect(id);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <p>Showing {matchingCount} matching products</p>
      <ul>
        {sortedProducts.map((p, i) => (
          <li key={i} onClick={() => handleClick(p.id)} style={{ cursor: 'pointer' }}>
            {p.name} — ${p.price}
          </li>
        ))}
      </ul>
    </div>
  );
}
