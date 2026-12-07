import "./App.css";
import CloudDeskMark from "./components/CloudDeskMark";
import Dashboard from "./components/Dashboard";
import ForgotPassword from "./components/ForgotPassword";
import Login from "./components/Login";
import Registration from "./components/Registration";

function App() {
  const dashboardPaths = ["/dashboard", "/tickets", "/teams", "/customers", "/reports", "/settings"];

  if (dashboardPaths.includes(window.location.pathname) && !sessionStorage.getItem("accessToken")) {
    window.location.replace("/login?loggedOut=1");
    return <Login />;
  }

  if (dashboardPaths.includes(window.location.pathname)) {
    return <Dashboard />;
  }

  if (window.location.pathname === "/login") {
    return <Login />;
  }

  if (window.location.pathname === "/forgot-password") {
    return <ForgotPassword />;
  }

  if (window.location.pathname === "/register") {
    return <Registration />;
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="CloudDesk home">
          <CloudDeskMark />
          <span>Cloud<span className="brand-light">Desk</span></span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a href="#overview">Overview</a>
          <a href="#workspace">Workspace preview</a>
          <a href="#workflow">How it works</a>
        </nav>

        <div className="header-actions">
          <a className="sign-in-link" href="/login">Sign in</a>
          <a className="button button-dark button-small" href="/register">
            Create workspace
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <section className="hero section-shell" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> SUPPORT, WITH ROOM TO BREATHE</div>
          <h1>Make every<br />support moment<br /><span>feel simple.</span></h1>
          <p className="hero-description">
            CloudDesk gives your team one clear place to organize requests,
            share context, and keep conversations moving.
          </p>
          <div className="hero-actions">
            <a className="button button-lime" href="/register">
              Create your workspace <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href="#workspace">Take a look around <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-note">
            <span className="note-icon" aria-hidden="true">✳</span>
            A calmer queue starts with a clearer view.
          </div>
        </div>

        <div className="workspace-wrap" id="workspace">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="workspace-card">
            <div className="workspace-topbar">
              <div className="window-dots" aria-hidden="true"><i /><i /><i /></div>
              <span className="preview-label">SAMPLE WORKSPACE</span>
              <span className="topbar-menu" aria-hidden="true">•••</span>
            </div>
            <div className="workspace-body">
              <aside className="workspace-sidebar" aria-label="Sample workspace sections">
                <div className="sidebar-logo"><CloudDeskMark /><span>CloudDesk</span></div>
                <div className="sidebar-section-label">WORKSPACE</div>
                <div className="sidebar-link sidebar-link-active"><span>▦</span> Overview</div>
                <div className="sidebar-link"><span>▤</span> All requests <b>8</b></div>
                <div className="sidebar-link"><span>◷</span> My queue</div>
                <div className="sidebar-section-label sidebar-label-lower">YOUR TEAM</div>
                <div className="team-line"><span className="team-avatar avatar-mint">J</span> Jordan Lee</div>
                <div className="team-line"><span className="team-avatar avatar-peach">A</span> Alex Chen</div>
                <div className="team-line"><span className="team-avatar avatar-lilac">M</span> Morgan Patel</div>
                <div className="sidebar-help"><span>✳</span><div><strong>Need a hand?</strong><small>Your team is here.</small></div></div>
              </aside>

              <div className="workspace-main">
                <div className="dashboard-heading">
                  <div>
                    <div className="dashboard-kicker">MONDAY, MAY 19</div>
                    <h2>Your support overview</h2>
                    <p>Here’s what’s happening with your requests.</p>
                  </div>
                  <button className="new-request-button" type="button" aria-label="Sample new request button">＋ New request</button>
                </div>

                <div className="summary-grid">
                  <div className="summary-tile summary-open"><span>Open</span><strong>08</strong><small>Needs a first reply</small></div>
                  <div className="summary-tile summary-progress"><span>In progress</span><strong>04</strong><small>Being worked on</small></div>
                  <div className="summary-tile summary-resolved"><span>Resolved</span><strong>12</strong><small>Recently completed</small></div>
                </div>

                <div className="request-panel">
                  <div className="request-panel-heading"><div><strong>Recent requests</strong><span>Sample data</span></div><button type="button" aria-label="More sample request options">•••</button></div>
                  <div className="request-row">
                    <span className="request-icon icon-blue">↗</span>
                    <div className="request-details"><strong>Can’t access my account</strong><small>Access · #1048</small></div>
                    <span className="status-pill status-open">Open</span>
                    <span className="assignee avatar-peach">A</span>
                  </div>
                  <div className="request-row">
                    <span className="request-icon icon-orange">$</span>
                    <div className="request-details"><strong>Question about my invoice</strong><small>Billing · #1047</small></div>
                    <span className="status-pill status-progress">In progress</span>
                    <span className="assignee avatar-mint">J</span>
                  </div>
                  <div className="request-row">
                    <span className="request-icon icon-violet">✳</span>
                    <div className="request-details"><strong>Update our team members</strong><small>General · #1046</small></div>
                    <span className="status-pill status-resolved">Resolved</span>
                    <span className="assignee avatar-lilac">M</span>
                  </div>
                  <a className="view-requests" href="#workflow">See how requests move <span aria-hidden="true">→</span></a>
                </div>
              </div>
            </div>
          </div>
          <div className="floating-note"><span className="floating-check">✓</span><span><strong>Everyone in the loop</strong><small>Context stays with the request</small></span></div>
          <div className="preview-caption"><span /> A look inside a sample CloudDesk workspace</div>
        </div>
        <a className="scroll-cue" href="#overview"><span>↓</span> SCROLL TO EXPLORE</a>
      </section>

      <section className="intro-section section-shell" id="overview">
        <div className="section-label">A BETTER WAY TO PICK UP THE THREAD</div>
        <div className="intro-content">
          <h2>Good support is a team effort.<br /><span>Make it easier to work together.</span></h2>
          <p>Requests have a place. Teammates have context. And everyone can see what needs attention next.</p>
        </div>
      </section>

      <section className="workflow-section section-shell" id="workflow">
        <div className="workflow-heading">
          <div>
            <div className="section-label">FROM FIRST MESSAGE TO FOLLOW-THROUGH</div>
            <h2>A clear path for every request.</h2>
          </div>
          <p>Keep the work visible from the moment a request arrives to the moment it’s resolved.</p>
        </div>

        <div className="workflow-grid">
          <article className="workflow-card">
            <div className="workflow-number">01 <span>—</span> INTAKE</div>
            <div className="workflow-illustration intake-art" aria-hidden="true"><div className="art-message"><span>New request</span><i>•••</i><b>“I need help with my account.”</b><small>Just now · Access</small></div><div className="art-spark">✳</div></div>
            <h3>Bring requests into view.</h3>
            <p>Give every customer question a clear place in the team’s queue.</p>
          </article>
          <article className="workflow-card">
            <div className="workflow-number">02 <span>—</span> OWNERSHIP</div>
            <div className="workflow-illustration ownership-art" aria-hidden="true"><div className="art-owner"><span className="team-avatar avatar-mint">J</span><div><small>ASSIGNED TO</small><b>Jordan Lee</b></div><span className="owner-check">✓</span></div><div className="art-status"><i /> In progress <span>Today</span></div></div>
            <h3>Make the next step clear.</h3>
            <p>Show who’s handling a request and whether it still needs attention.</p>
          </article>
          <article className="workflow-card">
            <div className="workflow-number">03 <span>—</span> CONTEXT</div>
            <div className="workflow-illustration context-art" aria-hidden="true"><div className="art-comment"><span className="team-avatar avatar-peach">A</span><div><b>Alex Chen <small>· teammate note</small></b><p>Customer is following up on the same issue.</p></div></div><div className="art-comment second-comment"><span className="team-avatar avatar-lilac">M</span><div><b>Morgan Patel <small>· reply</small></b><p>Thanks, I’ll take it from here.</p></div></div></div>
            <h3>Keep the conversation together.</h3>
            <p>Share notes and replies with the request, so the team has the context it needs.</p>
          </article>
        </div>
      </section>

      <section className="closing-section section-shell">
        <div className="closing-card">
          <div className="closing-spark" aria-hidden="true">✳</div>
          <div className="section-label">YOUR TEAM’S NEXT CHAPTER</div>
          <h2>Make room for better<br />support conversations.</h2>
          <p>Start with one shared workspace for your customer support team.</p>
          <a className="button button-lime" href="/register">Create your workspace <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <footer className="site-footer section-shell">
        <a className="brand footer-brand" href="#top"><CloudDeskMark /><span>Cloud<span className="brand-light">Desk</span></span></a>
        <span>Support work, a little more in sync.</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}

export default App;
