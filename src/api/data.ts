import type { User, Role } from './users';

const FIRST = ['Alice', 'Bob', 'Carol', 'David', 'Eve', 'Frank', 'Grace', 'Hank', 'Ivy', 'Jules', 'Kara', 'Leo', 'Mia', 'Noah', 'Olive', 'Paul', 'Quinn', 'Riya', 'Sam', 'Tara', 'Uma', 'Vince', 'Wade', 'Xena', 'Yara', 'Zane'];
const LAST = ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Petit', 'Richard', 'Durand', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David', 'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Morel'];
const ROLES: Role[] = ['admin', 'editor', 'viewer'];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const rand = seededRandom(42);

export const USERS: User[] = Array.from({ length: 237 }, (_, i): User => {
  const first = FIRST[Math.floor(rand() * FIRST.length)];
  const last = LAST[Math.floor(rand() * LAST.length)];
  const role = ROLES[Math.floor(rand() * ROLES.length)];
  const daysAgo = Math.floor(rand() * 900);
  const createdAt = new Date(Date.now() - daysAgo * 86400_000).toISOString();
  return {
    id: i + 1,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
    role,
    createdAt,
  };
});
