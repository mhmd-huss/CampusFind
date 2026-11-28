import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  Settings,
  LogOut,
  ShieldCheck,
  ArrowLeft,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import { apiFetch } from "../services/api.js";

export default function Topbar() {
  const [openMenu, setOpenMenu] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isAdmin = pathname.startsWith("/admin");
  const hasUnread = notifications.some((item) => !item.isRead);
  useEffect(() => {
    function load() {
      apiFetch("/notifications")
        .then((data) => setNotifications(data.notifications))
        .catch((error) => console.error(error));
    }

    load();
    const timer = setInterval(load, 30000);

    return () => clearInterval(timer);
  }, []);

  const { user, logout } = useAuth();
  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();

  function toggleMenu(name) {
    setOpenMenu((current) => (current === name ? null : name));
  }

  function closeMenu() {
    setOpenMenu(null);
  }

  async function openNotification(notification) {
    closeMenu();

    if (!notification.isRead) {
      try {
        await apiFetch(`/notifications/${notification.id}/read`, {
          method: "PATCH",
        });
        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id ? { ...item, isRead: true } : item,
          ),
        );
      } catch (error) {
        console.error(error);
      }
    }

    if (notification.link) navigate(notification.link);
  }

  async function markAllRead() {
    try {
      await apiFetch("/notifications/read-all", { method: "PATCH" });
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true })),
      );
    } catch (error) {
      console.error(error);
    }
  }

  async function deleteNotification(id) {
    try {
      await apiFetch(`/notifications/${id}`, { method: "DELETE" });
      setNotifications((previous) => previous.filter((item) => item.id !== id));
    } catch (error) {
      console.error(error);
    }
  }

  async function clearAll() {
    try {
      await apiFetch("/notifications", { method: "DELETE" });
      setNotifications([]);
    } catch (error) {
      console.error(error);
    }
  }

  function signOut() {
    closeMenu();
    logout();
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
                <div className="dropdown-header-actions">
                  <button onClick={markAllRead} disabled={!hasUnread}>
                    Mark all as read
                  </button>
                  <button
                    onClick={clearAll}
                    disabled={notifications.length === 0}
                  >
                    Clear all
                  </button>
                </div>
              </div>
              {notifications.length === 0 && (
                <div className="dropdown-empty">No notifications yet.</div>
              )}

              {notifications.map((notification) => (
                <div key={notification.id} className="notification-row">
                  <button
                    className={`notification-item ${
                      !notification.isRead ? "unread" : ""
                    }`}
                    onClick={() => openNotification(notification)}
                  >
                    <span className="notification-dot" />
                    <span>
                      <strong>{notification.title}</strong>
                      <small>{notification.message}</small>
                      <em>
                        {new Date(notification.createdAt).toLocaleString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          },
                        )}
                      </em>
                    </span>
                  </button>

                  <button
                    className="notification-delete"
                    onClick={() => deleteNotification(notification.id)}
                    aria-label="Delete notification"
                  >
                    <X size={14} />
                  </button>
                </div>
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
            <div className="avatar avatar-small">{initials}</div>
            <span>{user.firstName}</span>
            <ChevronDown size={14} />
          </button>

          {openMenu === "user" && (
            <div className="dropdown">
              <div className="dropdown-user">
                <strong>
                  {user.firstName} {user.lastName}
                </strong>
                <small>
                  {user.role === "Administrator"
                    ? "Administrator account"
                    : "Student account"}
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

              {user.role === "Administrator" &&
                (isAdmin ? (
                  <Link
                    to="/dashboard"
                    className="dropdown-item"
                    onClick={closeMenu}
                  >
                    <ArrowLeft size={15} />
                    Student view
                  </Link>
                ) : (
                  <Link
                    to="/admin"
                    className="dropdown-item"
                    onClick={closeMenu}
                  >
                    <ShieldCheck size={15} />
                    Admin area
                  </Link>
                ))}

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
