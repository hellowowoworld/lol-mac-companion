import { NavLink, Outlet } from "react-router-dom";
import { appRoutes } from "../routes.config";

export function AppShell() {
  const homeRoute = appRoutes.find((route) => route.path === "/");
  const trackARoutes = appRoutes.filter((route) => route.track === "Track A");
  const trackBRoutes = appRoutes.filter((route) => route.track === "Track B");

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">LOL Companion</p>
          <h1>League Companion</h1>
          <p className="brand-copy">
            Draft, scout, review, and track your League workflow from one
            desktop shell.
          </p>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          {homeRoute ? (
            <NavLink
              to={homeRoute.path}
              end
              className={({ isActive }) =>
                isActive ? "nav-item nav-item-active" : "nav-item"
              }
            >
              <span className="nav-label">{homeRoute.label}</span>
              <span className="nav-caption">{homeRoute.caption}</span>
            </NavLink>
          ) : null}

          <div className="nav-section">
            <p className="nav-section-title">Track A</p>
            {trackARoutes.map((route) => (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive }) =>
                  [
                    "nav-item",
                    route.primary ? "nav-item-primary" : "",
                    isActive ? "nav-item-active" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")
                }
              >
                <span className="nav-label">{route.label}</span>
                <span className="nav-caption">{route.caption}</span>
              </NavLink>
            ))}
          </div>

          <div className="nav-section">
            <p className="nav-section-title">Track B</p>
            {trackBRoutes.map((route) => (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive }) =>
                  isActive ? "nav-item nav-item-active" : "nav-item"
                }
              >
                <span className="nav-label">{route.label}</span>
                <span className="nav-caption">{route.caption}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </aside>

      <main className="content-pane">
        <Outlet />
      </main>
    </div>
  );
}
