import { UserTable } from './UserTable';

export function LiveCodingPage() {
  return (
    <section>
      <h1>Live coding — UserTable</h1>
      <p>
        See <code>src/exercises/live-coding/BRIEF.md</code> for requirements.
      </p>
      <UserTable />
    </section>
  );
}
