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
  const query = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
    ...(params.search ? { search: params.search } : {}),
  });

  const response = await fetch(`/api/users?${query.toString()}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch users (${response.status})`);
  }
  return response.json();
}
