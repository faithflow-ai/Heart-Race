/** Friendly empty state: a flat pulse line, a short heading, what will appear here and when. */
export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <svg viewBox="0 0 160 40" aria-hidden="true">
        <polyline points="2,26 58,26 66,16 74,34 84,6 94,26 158,26" fill="none" stroke="var(--line)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  );
}
