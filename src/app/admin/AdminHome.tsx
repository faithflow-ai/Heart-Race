"use client";
import { useEffect, useState } from "react";
import { api, fmtTime } from "@/components/client";
import { ROUNDS } from "@/sim/config";
import { Empty } from "@/components/Empty";
import type { ClassRow as G } from "@/lib/game";

/** The class list arrives with the page (server-rendered), so it shows at once, even before scripts load. */
export function AdminHome({ initialGames, initialGuest, viewAsEnded }: { initialGames: G[]; initialGuest: boolean; viewAsEnded?: boolean }) {
  const [games, setGames] = useState<G[] | null>(initialGames);
  const [name, setName] = useState("MKT 475 Spring 2027");
  const [teams, setTeams] = useState(6);
  const [err, setErr] = useState("");
  const [demoBusy, setDemoBusy] = useState(false);
  const [guest, setGuest] = useState(initialGuest);
  const [showcase, setShowcase] = useState<string | null>(null);
  async function createShowcase() {
    if (!window.confirm("Create a showcase class? It adds 2 separate classes with the same 4 teams: one that has played every round, from Practice to the Final round, and one in progress with Round 2 open, where guests can type in the fields to try them (nothing is saved). One read-only guest login sees both. Building them takes a few minutes. Your other classes are not touched, and you can delete it any time.")) return;
    setErr("");
    try {
      setShowcase("Creating the class and teams…");
      const r = await api("/api/games/showcase", { body: {} });
      let done = false;
      while (!done) {
        const st = await api(`/api/games/${r.game.id}/showcase`, { body: {} });
        setShowcase(`Finished class: ${st.built} of ${st.total} rounds played…`);
        done = st.done;
      }
      done = !r.pairId;
      while (!done) {
        const st = await api(`/api/games/${r.pairId}/showcase`, { body: {} });
        setShowcase(`Class in progress: ${st.built} of ${st.total} rounds played…`);
        done = st.done;
      }
      window.location.href = `/admin/${r.game.id}`;
    } catch (e) {
      setErr((e as Error).message + " You can open the class from the list and click Continue building to finish.");
      setShowcase(null);
    }
  }
  async function createDemo() {
    if (!window.confirm("Create a demo class? It adds a separate class labeled DEMO with 13 fake students, 4 teams and 3 rounds already played. Your other classes are not touched, and you can delete the demo any time.")) return;
    setDemoBusy(true);
    setErr("");
    try {
      const r = await api("/api/games/demo", { body: {} });
      window.location.href = `/admin/${r.game.id}`;
    } catch (e) {
      setErr((e as Error).message);
      setDemoBusy(false);
    }
  }
  useEffect(() => {
    // Refresh in the background (for example after the page sat open for a while).
    api("/api/games")
      .then((r) => {
        setGames(r.games);
        setGuest(!!r.guest);
      })
      .catch(() => {});
  }, []);
  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      const r = await api("/api/games", { body: { name, teams } });
      window.location.href = `/admin/${r.game.id}`;
    } catch (e) {
      setErr((e as Error).message);
    }
  }
  return (
    <>
      <h1 style={{ marginBottom: 2 }}>Your classes</h1>
      <p className="muted" style={{ marginTop: 0 }}>Heart Race: the MKT 475 Marketing Capstone simulation. Student teams run smart health wearables companies and compete with each other and AI rivals.</p>
      {viewAsEnded && <div className="notice info">Your &quot;View as student&quot; visit had ended (it lasts 8 hours, and ends early if that class was deleted), so you&apos;re back on your classes. Open a class and click <b>View as student</b> next to a team to look again.</div>}
      <div className="panel">
        {!games && <p className="muted">Loading…</p>}
        {games && !games.length && !guest && <Empty title="No classes yet">Create a class below, or make a demo class to click through a game that is already under way.</Empty>}
        {games && !games.length && guest && <Empty title="This guest login has no classes right now">The showcase classes it opened may have been deleted. Please ask the instructor who sent you this login for a new one.</Empty>}
        {games && games.length > 0 && (
          <table>
            <thead><tr><th>Class</th><th>Code</th><th>Status</th><th>Round</th><th>Next deadline</th></tr></thead>
            <tbody>
              {games.map((g) => (
                <tr key={g.id}>
                  <td><a href={`/admin/${g.id}`}>{g.name}</a>{g.name.startsWith("DEMO") && <span className="badge warn" style={{ marginLeft: 6 }}>Demo</span>}{g.name.startsWith("SHOWCASE") && <span className="badge accent" style={{ marginLeft: 6 }}>Showcase</span>}</td>
                  <td><code>{g.code}</code></td>
                  <td>{g.status}</td>
                  <td>{ROUNDS.names[g.current_round] ?? "Finished"}</td>
                  <td>{fmtTime(g.deadline, g.timezone)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {guest && games && games.length > 0 && (
        <div className="row" style={{ gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
          {[...games].sort((a, b) => b.current_round - a.current_round).map((g) => (
            <a key={g.id} className="btn primary" href={`/admin/${g.id}`}>Open {g.name.replace(/^SHOWCASE:\s*/, "")}</a>
          ))}
        </div>
      )}
      {guest && <div className="notice info">You&apos;re signed in as a <b>read-only guest</b>. Open the class above to look around: the class screen, each team&apos;s decisions and results, and &quot;View as student&quot;. Nothing you do can change anything.</div>}
      {!guest && <>
      <div className="panel" style={{ maxWidth: 520 }}>
        <h2 style={{ marginTop: 0 }}>Create a class</h2>
        <form onSubmit={create}>
          <label>Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
          <label>Number of student teams (1 to 7)</label>
          <input type="number" min={1} max={7} value={teams} onChange={(e) => setTeams(Number(e.target.value))} />
          <p className="small muted">AI rivals fill the market to 8 firms ({8 - teams} AI with {teams} teams). You can change this until Round 1.</p>
          {err && <div className="notice bad">{err}</div>}
          <button className="primary">Create class</button>
        </form>
      </div>
      <div className="panel" style={{ maxWidth: 520 }}>
        <h2 style={{ marginTop: 0 }}>Try it with sample data</h2>
        <p className="small">Creates a separate class labeled <b>DEMO</b> with fake students on 4 teams, sample decisions and the Practice round, Round 1 and Round 2 already scored. Use it to review the results screens, the student view and the CSV exports. It never touches your other classes, and you can delete it from its class screen.</p>
        <button disabled={demoBusy} onClick={createDemo}>{demoBusy ? "Building the demo class (about 10 seconds)…" : "Create demo class"}</button>
      </div>
      <div className="panel" style={{ maxWidth: 520 }}>
        <h2 style={{ marginTop: 0 }}>Show Heart Race to colleagues</h2>
        <p className="small">Creates a separate class labeled <b>SHOWCASE</b> where 4 teams with different strategies have played the whole game, Practice to the Final round: every decision, research study, result, creative submission and reflection. It comes with a <b>read-only guest login</b> you can give colleagues, so they can browse as the instructor or as any team without changing anything.</p>
        <button disabled={!!showcase} onClick={createShowcase}>{showcase ?? "Create showcase class"}</button>
      </div>
      </>}
    </>
  );
}
