import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { UserTable } from './UserTable';

describe('UserTable', () => {
  it('renders without crashing', () => {
    render(<UserTable />);
    expect(screen.getByText(/UserTable/i)).toBeInTheDocument();
  });

  // Add more tests as you build:
  //  - shows a loading state initially
  //  - renders 10 rows after data loads
  //  - typing in search filters after debounce
  //  - pagination buttons work
});
