import { Link, useNavigate } from "react-router";

const CAST = [
  { e: "🦊", n: "Maya", c: "#ffb26b" },
  { e: "🐙", n: "Dev", c: "#b79cff" },
  { e: "🦄", n: "Priya", c: "#ff9fd0" },
  { e: "🐸", n: "Jordan", c: "#7fe0c0" },
  { e: "🐼", n: "Sam", c: "#ffd84d" },
];

const STEPS = [
  { i: "01", t: "Post your day", d: "Drop quick updates in your group all day. Off-the-record posts stay out of the show." },
  { i: "02", t: "AI writes the episode", d: "At night your day becomes a 30-second animated episode with heroes, villains and a cliffhanger." },
  { i: "03", t: "Watch, react, compete", d: "Replay with the squad, react to scenes, and climb the monthly leaderboard." },
];

export function LandingPage() {
  const nav = useNavigate();
  return (
    <div className="landing">
      <header className="l-nav">
        <span className="l-logo">Plot Twist</span>
        <div className="l-nav-actions">
          <Link to="/login" className="l-link">Sign in</Link>
          <Link to="/register" className="l-btn l-btn-sm">Join free</Link>
        </div>
      </header>

      <section className="l-hero">
        <div className="l-copy">
          <span className="l-sticker">New episode every night</span>
          <h1>Your friends' day, turned into a <em>TV show.</em></h1>
          <p>Post what happens. At the end of the day, we cut it into a tiny animated episode starring your whole group.</p>
          <div className="l-cta">
            <Link to="/register" className="l-btn">Start your show</Link>
            <Link to="/login" className="l-btn l-btn-ghost">I have an account</Link>
          </div>
        </div>

        <button className="l-thumb" onClick={() => nav("/register")} aria-label="Join to watch episodes like this">
          <div className="l-stage">
            <span className="l-prop p1">☕</span>
            <span className="l-prop p2">🏢</span>
            <span className="l-prop p3">📎</span>
            <div className="l-bubble">It was oat latte!</div>
            <div className="l-cast">
              {CAST.map((p, i) => (
                <div key={p.n} className="l-actor" style={{ animationDelay: `${i * 0.18}s` }}>
                  <span className="l-face" style={{ background: p.c }}>{p.e}</span>
                  <span className="l-name">{p.n}</span>
                </div>
              ))}
            </div>
            <span className="l-badge">Disaster Comedy</span>
            <span className="l-time">0:30</span>
            <span className="l-play" aria-hidden>▶</span>
            <div className="l-title">A Recipe For Domestic Disaster</div>
          </div>
        </button>
      </section>

      <section className="l-steps">
        {STEPS.map((s) => (
          <div key={s.t} className="l-step">
            <span className="l-step-i">{s.i}</span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </div>
        ))}
      </section>
      <footer className="l-foot">Built for Supabase Builder Day · Supabase + Gemini</footer>
    </div>
  );
}
