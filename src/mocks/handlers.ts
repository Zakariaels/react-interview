import { http, HttpResponse, delay } from 'msw';
import { USERS } from '../api/data';
import { PRODUCTS } from '../api/products';

export const handlers = [
  http.get('/api/users', async ({ request }) => {
    await delay(250 + Math.random() * 350);

    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10);
    const search = url.searchParams.get('search')?.toLowerCase().trim() ?? '';

    const filtered = search
      ? USERS.filter(
          (u) =>
            u.name.toLowerCase().includes(search) ||
            u.email.toLowerCase().includes(search),
        )
      : USERS;

    const start = (page - 1) * pageSize;
    return HttpResponse.json({
      users: filtered.slice(start, start + pageSize),
      total: filtered.length,
    });
  }),

  http.get('/api/products', async ({ request }) => {
    await delay(400 + Math.random() * 600);

    const url = new URL(request.url);
    const category = url.searchParams.get('category') ?? '';
    const filtered = category
      ? PRODUCTS.filter((p) => p.category === category)
      : PRODUCTS;

    return HttpResponse.json(filtered);
  }),
];
