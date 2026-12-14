import {
  ArrowRight, BriefcaseBusiness, Building2, CheckCircle2, FileSearch,
  MessageSquareText, Search, Sparkles, Target, Users, Zap
} from "lucide-react";

const tools = [
  {
    icon: FileSearch,
    title: "Resume intelligence",
    description: "Understand your resume strengths, missing skills, and practical ways to improve it."
  },
  {
    icon: Target,
    title: "Relevant job matching",
    description: "See why a role fits your skills instead of scrolling through unrelated listings."
  },
  {
    icon: MessageSquareText,
    title: "Career assistant",
    description: "Get grounded guidance for interviews, applications, and your next learning step."
  }
];

const steps = [
  ["01", "Build your profile", "Add your skills, projects, education, and experience."],
  ["02", "Discover opportunities", "Explore roles and understand how closely they match your profile."],
  ["03", "Move forward with clarity", "Track applications and prepare for interviews in one place."]
];

export default function Home() {
  return (
    <main>
      <header className="nav-wrap">
        <nav className="nav container">
          <a className="brand" href="#" aria-label="CareerBridge AI home">
            <span className="brand-mark"><Sparkles size={19} /></span>
            <span>CareerBridge<span className="brand-ai"> AI</span></span>
          </a>
          <div className="nav-links">
            <a href="#how-it-works">How it works</a>
            <a href="#for-candidates">For candidates</a>
            <a href="#for-recruiters">For recruiters</a>
          </div>
          <div className="nav-actions">
            <a className="login-link" href="#get-started">Log in</a>
            <a className="button button-small" href="#get-started">Get started <ArrowRight size={16} /></a>
          </div>
        </nav>
      </header>

      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> CAREER GROWTH, WITH CLARITY</div>
          <h1>Your next career move <span>starts here.</span></h1>
          <p className="hero-text">
            A smarter space to discover opportunities, understand your strengths,
            and connect with the right people — without the guesswork.
          </p>
          <div className="hero-actions">
            <a className="button" href="#get-started">Explore opportunities <ArrowRight size={17} /></a>
            <a className="text-button" href="#how-it-works">See how it works <span>→</span></a>
          </div>
          <div className="trust-row">
            <div className="avatar-stack"><i>A</i><i>J</i><i>K</i><i>+</i></div>
            <span>Built to make every career step more intentional.</span>
          </div>
        </div>
        <div className="hero-visual" aria-label="Career dashboard preview">
          <div className="visual-glow" />
          <div className="dashboard-card">
            <div className="dash-top"><div><span className="dash-kicker">YOUR CAREER SNAPSHOT</span><h3>Good morning, Alex</h3></div><span className="profile-dot">A</span></div>
            <div className="readiness">
              <div><span className="muted-label">Career readiness</span><strong>78<span>/100</span></strong><small><span className="positive">↑ 12%</span> this month</small></div>
              <div className="ring"><span>78%</span></div>
            </div>
            <div className="dash-divider" />
            <div className="match-heading"><span className="muted-label">RECOMMENDED FOR YOU</span><span className="match-count">3 new matches</span></div>
            <div className="job-mini"><div className="company-icon blue">N</div><div className="job-info"><b>Frontend Developer</b><small>Northstar Labs · Remote</small></div><strong>92%<small>match</small></strong></div>
            <div className="job-mini"><div className="company-icon purple">V</div><div className="job-info"><b>React Developer Intern</b><small>Vertex Digital · Hybrid</small></div><strong>87%<small>match</small></strong></div>
            <div className="insight"><Sparkles size={16} /><span><b>One helpful next step</b><br />Add TypeScript to your skills to strengthen your profile.</span></div>
          </div>
          <div className="floating-note"><span className="note-icon"><CheckCircle2 size={17} /></span><span><b>Profile insight ready</b><small>Your next step is clear.</small></span></div>
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats">
          <div><strong>One space</strong><span>for your career journey</span></div>
          <div><strong>Clear insights</strong><span>not confusing scores</span></div>
          <div><strong>Human-led</strong><span>AI-assisted decisions</span></div>
        </div>
      </section>

      <section className="section container" id="for-candidates">
        <div className="section-heading">
          <span className="section-label">A BETTER WAY FORWARD</span>
          <h2>Make your next move <span>with confidence.</span></h2>
          <p>Useful tools for the real challenges candidates and hiring teams face.</p>
        </div>
        <div className="tool-grid">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return <article className="tool-card" key={tool.title}><div className="tool-icon"><Icon size={21} /></div><h3>{tool.title}</h3><p>{tool.description}</p><a href="#get-started">Explore feature <ArrowRight size={15} /></a></article>;
          })}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="container how-inner">
          <div className="how-intro"><span className="section-label">SIMPLE BY DESIGN</span><h2>Less searching.<br /><span>More moving forward.</span></h2><p>Your career journey should feel organized, transparent, and focused on what matters next.</p></div>
          <div className="steps">{steps.map(([number, title, description]) => <div className="step" key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></div>)}</div>
        </div>
      </section>

      <section className="recruiter-section container" id="for-recruiters">
        <div className="recruiter-card">
          <div><span className="section-label light-label">FOR HIRING TEAMS</span><h2>Find the right fit.<br /><span>With better context.</span></h2><p>Organize applicants, compare role-related skills, and keep your hiring process clear. AI supports your team — people make the decisions.</p><a className="button button-white" href="#get-started">Explore recruiter tools <ArrowRight size={16} /></a></div>
          <div className="recruiter-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="people-icon"><Users size={42} /></div><div className="orbit-tag tag-one"><CheckCircle2 size={15} /> Skills aligned</div><div className="orbit-tag tag-two"><BriefcaseBusiness size={15} /> Role context</div><div className="orbit-tag tag-three"><Building2 size={15} /> Team workspace</div></div>
        </div>
      </section>

      <section className="cta-section container" id="get-started">
        <div className="cta-icon"><Zap size={22} /></div><h2>Your next chapter deserves<br />a <span>clear starting point.</span></h2><p>Start building a career journey that works for you.</p><a className="button" href="mailto:hello@careerbridge.ai">Get early access <ArrowRight size={17} /></a><small>Early product preview · More features coming soon</small>
      </section>

      <footer className="footer"><div className="container footer-inner"><a className="brand" href="#"><span className="brand-mark"><Sparkles size={17} /></span><span>CareerBridge<span className="brand-ai"> AI</span></span></a><span>© 2026 CareerBridge AI. Built for better career decisions.</span><a href="#top">Back to top ↑</a></div></footer>
    </main>
  );
}
