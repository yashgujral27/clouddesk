import type { ReactNode } from "react";
import "../style/DashboardNavigation.css";

export type DashboardNavigationItem = {
  label: string;
  path: string;
  icon: ReactNode;
  badge?: number;
};

type DashboardNavigationProps = {
  items: DashboardNavigationItem[];
  activePath: string;
  workspaceName?: string;
  workspaceLabel?: string;
};

function DashboardNavigation({
  items,
  activePath,
  workspaceName = "Loading workspace...",
  workspaceLabel = "Workspace",
}: DashboardNavigationProps) {
  const workspaceInitials = workspaceName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "CD";

  return (
    <aside className="dashboard-sidebar">
      <a className="sidebar-logo" href="/dashboard" aria-label="CloudDesk dashboard">
        <span className="sidebar-logo-icon" aria-hidden="true">✳</span>
        <span className="sidebar-logo-text">CloudDesk</span>
      </a>

      <div className="sidebar-workspace">
        <div className="workspace-avatar" aria-hidden="true">{workspaceInitials}</div>
        <div className="workspace-details">
          <div className="workspace-name">{workspaceName}</div>
          <div className="workspace-label">{workspaceLabel}</div>
        </div>
        <svg className="workspace-chevron" aria-hidden="true" viewBox="0 0 24 24">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>

      <nav className="sidebar-menu" aria-label="Workspace navigation">
        {items.map((item) => (
          <a
            aria-current={activePath === item.path ? "page" : undefined}
            className={`sidebar-link${activePath === item.path ? " active" : ""}`}
            href={item.path}
            key={item.path}
            title={item.label}
          >
            <span className="sidebar-link-icon" aria-hidden="true">{item.icon}</span>
            <span className="sidebar-link-text">{item.label}</span>
            {item.badge !== undefined && (
              <span className="sidebar-link-badge" aria-label={`${item.badge} open tickets`}>
                {item.badge}
              </span>
            )}
          </a>
        ))}
      </nav>
    </aside>
  );
}

export default DashboardNavigation;
