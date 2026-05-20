import { USERS } from './data';

export type Role = 'admin' | 'editor' | 'viewer';

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
};

export type FetchUsersParams = {
  page: number;
  pageSize: number;
  search?: string;
};

export type FetchUsersResult = {
  users: User[];
  total: number;
};

export async function fetchUsers(params: FetchUsersParams): Promise<FetchUsersResult> {
  await new Promise((resolve) => setTimeout(resolve, 250 + Math.random() * 350));

  const q = params.search?.trim().toLowerCase() ?? '';
  const filtered = q
    ? USERS.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
      )
    : USERS;

  const start = (params.page - 1) * params.pageSize;
  return {
    users: filtered.slice(start, start + params.pageSize),
    total: filtered.length,
  };
}
