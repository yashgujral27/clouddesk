import { useEffect, useState } from "react";
import "../style/Dashboard.css";
import DashboardNavigation from "./DashboardNavigation";

const dashboardPages = [
  {
    label: "Dashboard",
    path: "/dashboard",
    short: "DB",
    description: "A clear view of your support workspace.",
    icon: <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>,
  },
  {
    label: "Tickets",
    path: "/tickets",
    short: "TK",
    description: "View and organize customer support requests.",
    icon: <svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v3a3 3 0 0 0 0 6v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 1 2-2Z" /><path d="M13 8v2m0 4v2" /></svg>,
  },
  {
    label: "Team",
    path: "/teams",
    short: "TM",
    description: "Manage the people working in your workspace.",
    icon: <svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1Zm13-9a3 3 0 1 0-1-5.8M18 14a5 5 0 0 1 3 4.6v1.4" /></svg>,
  },
  {
    label: "Customers",
    path: "/customers",
    short: "CU",
    description: "Find and manage your customer records.",
    icon: <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  },
  {
    label: "Reports",
    path: "/reports",
    short: "RP",
    description: "Review trends across your support work.",
    icon: <svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 5-6" /></svg>,
  },
  {
    label: "Settings",
    path: "/settings",
    short: "ST",
    description: "Configure your CloudDesk workspace.",
    icon: <svg viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" /></svg>,
  },
];

type DashboardUser = {
  firstName?: string;
  lastName?: string;
  email?: string;
};

type WorkspaceSummary = {
  organizationName: string;
  openTicketCount: number;
};

function getDashboardUser(): DashboardUser {
  try {
    const savedUser = sessionStorage.getItem("currentUser");
    return savedUser ? JSON.parse(savedUser) as DashboardUser : {};
  } catch {
    return {};
  }
}

function Dashboard() {
  const [workspaceSummary, setWorkspaceSummary] = useState<WorkspaceSummary | null>(null);
  const [workspaceSummaryError, setWorkspaceSummaryError] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const currentPage = dashboardPages.find((page) => page.path === window.location.pathname) ?? dashboardPages[0];
  const isDashboard = currentPage.path === "/dashboard";
  const user = getDashboardUser();
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || "CloudDesk member";
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? "Good morning" : currentHour < 18 ? "Good afternoon" : "Good evening";
  const initials = [user.firstName?.[0], user.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "CD";
  const navigationItems = dashboardPages.map((page) => (
    page.path === "/tickets" && workspaceSummary
      ? { ...page, badge: workspaceSummary.openTicketCount }
      : page
  ));

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear the local session even if the server cannot be reached.
    }

    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("currentUser");
    window.location.replace("/login?loggedOut=1");
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadWorkspaceSummary() {
      const accessToken = sessionStorage.getItem("accessToken");

      if (!accessToken) {
        setWorkspaceSummaryError("Please sign in again to load your workspace details.");
        return;
      }

      try {
        const response = await fetch("/api/auth/workspace-summary", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          signal: controller.signal,
        });
        let data: {
          message?: string;
          organizationName?: string;
          openTicketCount?: number;
        };

        try {
          data = await response.json();
        } catch {
          setWorkspaceSummaryError(
            "Could not read workspace details. Check that the backend is running and try again.",
          );
          return;
        }

        if (!response.ok) {
          setWorkspaceSummaryError(data.message || "Could not load workspace details. Please try again.");
          return;
        }

        if (typeof data.organizationName !== "string" || typeof data.openTicketCount !== "number") {
          setWorkspaceSummaryError("The server returned incomplete workspace details.");
          return;
        }

        setWorkspaceSummary({
          organizationName: data.organizationName,
          openTicketCount: data.openTicketCount,
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setWorkspaceSummaryError("Could not connect to CloudDesk. Check that the backend is running and try again.");
      }
    }

    void loadWorkspaceSummary();

    return () => controller.abort();
  }, []);

  return (
    <main className="dashboard-layout">
      <DashboardNavigation
        items={navigationItems}
        activePath={currentPage.path}
        workspaceName={
          workspaceSummary?.organizationName ??
          (workspaceSummaryError ? "Workspace unavailable" : "Loading workspace...")
        }
      />

      <div className="dashboard-content">
        <header className="top-navbar">
          <label className="navbar-search">
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
            <input aria-label="Search CloudDesk" placeholder="Search tickets, customers, teams..." type="search" />
          </label>

          <div className="navbar-actions">
            <button className="navbar-notification" aria-label="Notifications" type="button">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
              <span className="navbar-notification-dot" />
            </button>
            <div className="navbar-divider" />
            <div className="navbar-profile-wrap">
              <button
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="navbar-profile-button"
                onClick={() => setProfileMenuOpen((isOpen) => !isOpen)}
                type="button"
              >
                <span className="navbar-avatar" aria-hidden="true">{initials}</span>
                <span className="navbar-user-details">
                  <span className="navbar-user-name">{fullName}</span>
                </span>
                <svg aria-hidden="true" className="navbar-profile-chevron" viewBox="0 0 20 20"><path d="m5 7.5 5 5 5-5" /></svg>
              </button>
              {profileMenuOpen && (
                <div className="navbar-profile-menu" role="menu">
                  <button onClick={handleLogout} role="menuitem" type="button">Log out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="dashboard-page-body" aria-labelledby="dashboard-page-title">
          {!isDashboard && (
            <div className="dashboard-greeting">{greeting}, <strong>{fullName}</strong></div>
          )}
          {workspaceSummaryError && (
            <p className="dashboard-summary-error" role="alert">{workspaceSummaryError}</p>
          )}
          <header className={`dashboard-page-heading${isDashboard ? " dashboard-home-heading" : ""}`}>
            <div>
              <h1 id="dashboard-page-title">
                {isDashboard
                  ? <>{greeting}, {user.firstName || "there"} <span aria-hidden="true">👋</span></>
                  : currentPage.label}
              </h1>
              <p>
                {isDashboard
                  ? workspaceSummary
                    ? `Here’s what’s happening with ${workspaceSummary.organizationName} support.`
                    : "Here’s what’s happening with your support workspace."
                  : currentPage.description}
              </p>
            </div>
            {isDashboard && (
              <a className="dashboard-create-ticket" href="/tickets">
                <span aria-hidden="true">+</span>
                Create Ticket
              </a>
            )}
          </header>

          {!isDashboard && (
            <section className="dashboard-empty-card">
              <div className="dashboard-empty-symbol" aria-hidden="true">{currentPage.short}</div>
              <h2>{currentPage.label} workspace</h2>
              <p>This section is ready for its tools and data.</p>
              <a href="/dashboard">Return to dashboard <span aria-hidden="true">→</span></a>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
