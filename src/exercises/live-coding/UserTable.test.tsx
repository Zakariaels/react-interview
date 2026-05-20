import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { UserTable } from './UserTable';

describe('UserTable', () => {
  it('renders without crashing', () => {
    render(<UserTable />);
    expect(screen.getByText(/UserTable/i)).toBeInTheDocument();
  });
});
