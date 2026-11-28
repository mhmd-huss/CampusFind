import { useState } from "react";
import { Save } from "lucide-react";
import { apiFetch } from "../services/api.js";
import { useAuth } from "../hooks/useAuth.js";

function FormMessage({ message }) {
  if (!message) return null;

  const messageClass =
    message.type === "error"
      ? "form-error"
      : message.type === "info"
        ? "settings-info"
        : "form-success";

  return (
    <div className={messageClass} role="status" aria-live="polite">
      {message.text}
    </div>
  );
}

export default function Settings() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone || "",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [notifications, setNotifications] = useState({
    matches: user.notifyMatches ?? true,
    claims: user.notifyClaims ?? true,
  });

  const [profileMessage, setProfileMessage] = useState(null);
  const [passwordMessage, setPasswordMessage] = useState(null);

  const [notificationMessage, setNotificationMessage] = useState(null);

  function handleProfileChange(event) {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target;
    setPasswords((previous) => ({ ...previous, [name]: value }));
  }

  function handleNotificationChange(event) {
    const { name, checked } = event.target;
    setNotifications((previous) => ({ ...previous, [name]: checked }));
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();

    if (
      !profile.firstName.trim() ||
      !profile.lastName.trim() ||
      !profile.email.trim()
    ) {
      setProfileMessage({
        type: "error",
        text: "First name, last name, and email are required.",
      });
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(profile.email.trim())) {
      setProfileMessage({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    try {
      const data = await apiFetch("/users/me", {
        method: "PUT",
        body: JSON.stringify(profile),
      });

      setUser((previous) => ({ ...previous, ...data.user }));
      setProfileMessage({ type: "success", text: "Profile updated." });
    } catch (error) {
      setProfileMessage({ type: "error", text: error.message });
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setPasswordMessage({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (passwords.next.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 8 characters.",
      });
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setPasswordMessage({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    try {
      await apiFetch("/users/me/password", {
        method: "PUT",
        body: JSON.stringify({
          currentPassword: passwords.current,
          newPassword: passwords.next,
        }),
      });

      setPasswordMessage({
        type: "success",
        text: "Password updated successfully.",
      });
      setPasswords({ current: "", next: "", confirm: "" });
    } catch (error) {
      setPasswordMessage({ type: "error", text: error.message });
    }
  }

  async function handleNotificationSubmit(event) {
    event.preventDefault();

    try {
      const data = await apiFetch("/users/me/notifications", {
        method: "PUT",
        body: JSON.stringify(notifications),
      });

      setUser((previous) => ({
        ...previous,
        notifyMatches: data.notifyMatches,
        notifyClaims: data.notifyClaims,
      }));
      setNotificationMessage({ type: "success", text: "Preferences saved." });
    } catch (error) {
      setNotificationMessage({ type: "error", text: error.message });
    }
  }

  return (
    <div className="report-form-page">
      <div className="report-form-heading">
        <div>
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1>Settings</h1>
          <p>Manage your profile, password, and notification preferences.</p>
        </div>
      </div>

      {/* Profile */}
      <form
        className="report-form settings-card"
        onSubmit={handleProfileSubmit}
      >
        <section className="form-section">
          <div className="form-section-heading">
            <div>
              <span className="section-number">01</span>
              <h2>Profile</h2>
            </div>
            <p>Your personal information.</p>
          </div>

          <div className="form-fields-grid">
            <div className="form-field">
              <label htmlFor="settings-first-name">First name *</label>
              <input
                id="settings-first-name"
                name="firstName"
                value={profile.firstName}
                onChange={handleProfileChange}
                placeholder="First name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="settings-last-name">Last name *</label>
              <input
                id="settings-last-name"
                name="lastName"
                value={profile.lastName}
                onChange={handleProfileChange}
                placeholder="Last name"
              />
            </div>
          </div>

          <div className="form-fields-grid">
            <div className="form-field">
              <label htmlFor="settings-email">University email *</label>
              <input
                id="settings-email"
                name="email"
                type="email"
                value={profile.email}
                onChange={handleProfileChange}
                placeholder="you@university.edu"
              />
            </div>

            <div className="form-field">
              <label htmlFor="settings-phone">Phone (optional)</label>
              <input
                id="settings-phone"
                name="phone"
                type="tel"
                value={profile.phone}
                onChange={handleProfileChange}
                placeholder="Phone number"
              />
            </div>
          </div>

          <FormMessage message={profileMessage} />
        </section>

        <div className="form-footer">
          <p>Fields marked with * are required.</p>

          <button type="submit" className="report-submit-button">
            <Save size={17} />
            Save profile
          </button>
        </div>
      </form>

      {/* Password */}
      <form
        className="report-form settings-card"
        onSubmit={handlePasswordSubmit}
      >
        <section className="form-section">
          <div className="form-section-heading">
            <div>
              <span className="section-number">02</span>
              <h2>Change password</h2>
            </div>
            <p>Use at least 8 characters.</p>
          </div>

          <div className="form-field">
            <label htmlFor="settings-current-password">Current password</label>
            <input
              id="settings-current-password"
              name="current"
              type="password"
              value={passwords.current}
              onChange={handlePasswordChange}
              placeholder="Enter your current password"
            />
          </div>

          <div className="form-fields-grid">
            <div className="form-field">
              <label htmlFor="settings-new-password">New password</label>
              <input
                id="settings-new-password"
                name="next"
                type="password"
                value={passwords.next}
                onChange={handlePasswordChange}
                placeholder="New password"
              />
            </div>

            <div className="form-field">
              <label htmlFor="settings-confirm-password">
                Confirm new password
              </label>
              <input
                id="settings-confirm-password"
                name="confirm"
                type="password"
                value={passwords.confirm}
                onChange={handlePasswordChange}
                placeholder="Re-enter new password"
              />
            </div>
          </div>

          <FormMessage message={passwordMessage} />
        </section>

        <div className="form-footer">
          <p>You will stay signed in after changing your password.</p>

          <button type="submit" className="report-submit-button">
            <Save size={17} />
            Update password
          </button>
        </div>
      </form>

      {/* Notifications */}
      <form
        className="report-form settings-card"
        onSubmit={handleNotificationSubmit}
      >
        <section className="form-section">
          <div className="form-section-heading">
            <div>
              <span className="section-number">03</span>
              <h2>Notifications</h2>
            </div>
            <p>Choose what you want to hear about.</p>
          </div>

          <label className="settings-toggle">
            <span>
              <strong>Potential match alerts</strong>
              <small>Get notified when a report may match your item.</small>
            </span>
            <input
              type="checkbox"
              name="matches"
              checked={notifications.matches}
              onChange={handleNotificationChange}
            />
            <span className="toggle-track" />
          </label>

          <label className="settings-toggle">
            <span>
              <strong>Claim status updates</strong>
              <small>
                Get notified when an administrator reviews your claim.
              </small>
            </span>
            <input
              type="checkbox"
              name="claims"
              checked={notifications.claims}
              onChange={handleNotificationChange}
            />
            <span className="toggle-track" />
          </label>

          <FormMessage message={notificationMessage} />
        </section>

        <div className="form-footer">
          <p>These apply to new notifications only.</p>

          <button type="submit" className="report-submit-button">
            <Save size={17} />
            Save preferences
          </button>
        </div>
      </form>
    </div>
  );
}
