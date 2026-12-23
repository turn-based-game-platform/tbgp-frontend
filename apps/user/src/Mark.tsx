/** The neutral mark; a deployment's own logo takes its place. */
export function Mark({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <circle cx="7.5" cy="7.5" r="5.5" fill="var(--accent)" />
      <circle cx="16.5" cy="16.5" r="4.5" fill="none" stroke="var(--text)" strokeWidth="2" />
    </svg>
  );
}
