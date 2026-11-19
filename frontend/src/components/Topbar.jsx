import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  Settings,
  LogOut,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

// Sample notifications. Real ones will come from the backend.
const initialNotifications = [
  {
    id: 1,
    title: "Possible match found",
    text: "White wireless earbuds may match a found report.",
    time: "10 min ago",
    to: "/matches",
    unread: true,
  },
  {
    id: 2,
    title: "Claim approved",
    text: "Your claim for the silver water bottle was approved.",
    time: "2 hours ago",
    to: "/claims",
    unread: true,
  },
  {
    id: 3,
    title: "Claim not approved",
    text: "Your claim for the wireless headphones was reviewed.",
    time: "Yesterday",
    to: "/claims",
    unread: false,
  },
];

export default function Topbar() {
  const [openMenu, setOpenMenu] = useState(null);
  const [notifications, setNotifications] = useState(initialNotifications);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isAdmin = pathname.startsWith("/admin");
  const hasUnread = notifications.some((item) => item.unread);

  function toggleMenu(name) {
    setOpenMenu((current) => (current === name ? null : name));
  }

  function closeMenu() {
    setOpenMenu(null);
  }

  function openNotification(notification) {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === notification.id ? { ...item, unread: false } : item,
      ),
    );
    closeMenu();
    navigate(notification.to);
  }

  function markAllRead() {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, unread: false })),
    );
  }

  function signOut() {
    closeMenu();
    // Real sign out will be handled by the backend later.
    navigate("/login");
  }

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>CampusFind</span>
        <span className="breadcrumb-slash">/</span>
        <strong>Workspace</strong>
      </div>

      {openMenu && (
        <button
          className="menu-scrim"
          onClick={closeMenu}
          aria-label="Close menu"
        />
      )}

      <div className="topbar-actions">
        <div className="topbar-menu">
          <button
            className="icon-button notification-button"
            aria-label="Notifications"
            aria-expanded={openMenu === "notifications"}
            onClick={() => toggleMenu("notifications")}
          >
            <Bell size={18} strokeWidth={1.8} />
            {hasUnread && <i />}
          </button>

          {openMenu === "notifications" && (
            <div className="dropdown notifications-dropdown">
              <div className="dropdown-header">
                <strong>Notifications</strong>
                <button onClick={markAllRead} disabled={!hasUnread}>
                  Mark all as read
                </button>
              </div>

              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  className={`notification-item ${
                    notification.unread ? "unread" : ""
                  }`}
                  onClick={() => openNotification(notification)}
                >
                  <span className="notification-dot" />
                  <span>
                    <strong>{notification.title}</strong>
                    <small>{notification.text}</small>
                    <em>{notification.time}</em>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="topbar-menu">
          <button
            className="topbar-user"
            aria-expanded={openMenu === "user"}
            onClick={() => toggleMenu("user")}
          >
            <div className="avatar avatar-small">MA</div>
            <span>Mahdi</span>
            <ChevronDown size={14} />
          </button>

          {openMenu === "user" && (
            <div className="dropdown">
              <div className="dropdown-user">
                <strong>Mahdi</strong>
                <small>
                  {isAdmin ? "Administrator account" : "Student account"}
                </small>
              </div>

              <Link
                to="/settings"
                className="dropdown-item"
                onClick={closeMenu}
              >
                <Settings size={15} />
                Settings
              </Link>

              {isAdmin ? (
                <Link
                  to="/dashboard"
                  className="dropdown-item"
                  onClick={closeMenu}
                >
                  <ArrowLeft size={15} />
                  Student view
                </Link>
              ) : (
                <Link to="/admin" className="dropdown-item" onClick={closeMenu}>
                  <ShieldCheck size={15} />
                  Admin area
                </Link>
              )}

              <button className="dropdown-item" onClick={signOut}>
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
