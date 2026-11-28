import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  Plus,
  Sparkles,
  ClipboardList,
  Settings,
  CircleHelp,
  ChevronLeft,
  ChevronRight,
  Menu,
  FileText,
  ClipboardCheck,
  Users,
  ArrowLeft,
} from "lucide-react";
import Brand from "./Brand.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { apiFetch } from "../services/api.js";

const mainLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/reports", label: "Browse items", icon: Search },
  { to: "/report", label: "Report an item", icon: Plus },
  { to: "/matches", label: "Potential matches", icon: Sparkles },
  { to: "/claims", label: "My claims", icon: ClipboardList },
];

const adminLinks = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/reports", label: "Manage reports", icon: FileText },
  { to: "/admin/claims", label: "Manage claims", icon: ClipboardCheck },
  { to: "/admin/users", label: "Manage users", icon: Users },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  const links = isAdmin ? adminLinks : mainLinks;

  const { user } = useAuth();
  const [matchCount, setMatchCount] = useState(0);

  useEffect(() => {
    apiFetch("/matches?limit=1")
      .then((data) => setMatchCount(data.pagination.totalMatches))
      .catch(() => setMatchCount(0));
  }, [pathname]);

  const badges = { "/matches": matchCount };
  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();

  return (
    <>
      <button
        className="mobile-menu-button"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
      >
        <Menu size={20} />
      </button>
      {mobileOpen && (
        <button
          className="sidebar-scrim"
          onClick={closeMobile}
          aria-label="Close navigation"
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <Brand />
          <button
            className="sidebar-close"
            onClick={closeMobile}
            aria-label="Close navigation"
          >
            <ChevronLeft size={18} />
          </button>
        </div>
        <div className="nav-section-label">
          {isAdmin ? "ADMINISTRATION" : "WORKSPACE"}
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              onClick={closeMobile}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {badges[to] > 0 && (
                <span className="nav-count">{badges[to]}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-section-label">PREFERENCES</div>
          {isAdmin && (
            <NavLink to="/dashboard" onClick={closeMobile} className="nav-link">
              <ArrowLeft size={18} strokeWidth={1.8} />
              <span>Student view</span>
            </NavLink>
          )}
          <NavLink
            to="/settings"
            onClick={closeMobile}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Settings size={18} strokeWidth={1.8} />
            <span>Settings</span>
          </NavLink>
          <a className="nav-link" href="mailto:support@campusfind.example">
            <CircleHelp size={18} strokeWidth={1.8} />
            <span>Help & support</span>
          </a>
          <NavLink
            to="/settings"
            onClick={closeMobile}
            className="profile-mini"
          >
            <div className="avatar">{initials}</div>
            <div className="profile-copy">
              <strong>
                {user.firstName} {user.lastName}
              </strong>
              <small>
                {user.role === "Administrator"
                  ? "Administrator account"
                  : "Student account"}
              </small>
            </div>
            <ChevronRight size={16} className="profile-menu" />
          </NavLink>
        </div>
      </aside>
    </>
  );
}
