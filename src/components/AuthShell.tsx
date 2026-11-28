import { Logo } from "./Logo";

/** Branded frame for the sign-in, join and password screens (Pulse look): navy story panel + form card. */
export function AuthShell({ children, title, sub }: { children: React.ReactNode; title: string; sub?: React.ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-brand">
        <Logo height={34} />
        <div className="auth-tag">A Vibe Electronics simulation</div>
        <svg className="auth-pulse" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="0,50 120,50 140,30 160,70 185,8 210,50 260,50 275,40 290,50 400,50" fill="none" stroke="var(--pulse)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 className="auth-head">Launch a smart health wearables company. Beat seven rivals to the buyers who matter.</h2>
        <ul className="auth-points">
          <li>Pick your segments and design products for them</li>
          <li>Win partners and buyers in four regions</li>
          <li>Report to the Vibe Electronics board</li>
        </ul>
        <div className="auth-foot">MKT 475 Marketing Strategy · Concordia University Irvine</div>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <h1>{title}</h1>
          {sub && <p className="muted" style={{ marginTop: -4 }}>{sub}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}
