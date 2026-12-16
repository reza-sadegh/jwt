import { useEffect, useState } from "react";
import PersonsPage from "./PersonsPage.jsx";
import AdminPanel from "./AdminPanel.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function readJson(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status}).`);
  }

  return data;
}

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const loginData = await readJson(loginResponse);

      if (!loginData.token) {
        throw new Error("The server did not return an authentication token.");
      }

      localStorage.setItem("jwt_token", loginData.token);

      const profileResponse = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${loginData.token}`
        }
      });

      const profileData = await readJson(profileResponse);

      if (!profileData.user) {
        throw new Error("The server returned an invalid user profile.");
      }

      onLogin(profileData.user);
    } catch (requestError) {
      localStorage.removeItem("jwt_token");
      setError(requestError.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="login-card">
        <div className="brand-mark">JR</div>
        <p className="eyebrow">JWT RBAC SYSTEM</p>
        <h1>Welcome back</h1>
        <p className="subtitle">Sign in to continue to your account.</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder="Enter your username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && <div className="alert" role="alert">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="card-footer">Secure access powered by JWT authentication.</p>
      </section>
    </main>
  );
}

function ChangePasswordPage({ onBack }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 12 || newPassword.length > 200) {
      setError("New password must be between 12 and 200 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from the current password.");
      return;
    }

    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await readJson(response);
      setSuccess(data.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (requestError) {
      setError(requestError.message || "Unable to change password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="login-card change-password-card">
        <button type="button" className="back-button" onClick={onBack}>
          <span aria-hidden="true">&larr;</span> Back to Home
        </button>

        <div className="brand-mark">JR</div>
        <p className="eyebrow">ACCOUNT SECURITY</p>
        <h1>Change password</h1>
        <p className="subtitle">Enter your current password and choose a new one.</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="currentPassword">Current Password</label>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />

          <label htmlFor="newPassword">New Password</label>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="At least 12 characters"
            minLength={12}
            maxLength={200}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />

          <label htmlFor="confirmPassword">Confirm New Password</label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Enter new password again"
            minLength={12}
            maxLength={200}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />

          {error && <div className="alert" role="alert">{error}</div>}
          {success && <div className="success-message" role="status">{success}</div>}

          <button type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>
    </main>
  );
}
function HomePage({ user, onLogout, onChangePassword, onPersons, onAdminPanel }) {
  const roles = Array.isArray(user.roles) ? user.roles : [];

  return (
    <main className="home-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="small-mark">JR</span>
          <span>JWT RBAC</span>
        </div>
        <div className="topbar-actions">
          <button className="secondary-button" onClick={onChangePassword}>
            Change Password
          </button>
          <button className="secondary-button" onClick={onPersons}>Persons</button>
          <button className="secondary-button" onClick={onAdminPanel}>Admin Panel</button>
<button className="logout-button" onClick={onLogout}>Sign Out</button>
        </div>
      </header>

      <section className="welcome-panel">
        <p className="eyebrow">DASHBOARD</p>
        <h1>Welcome, {user.username}</h1>
        <p className="subtitle">You have successfully signed in.</p>
      </section>

      <section className="info-grid">
        <article className="info-card">
          <div className="info-icon">U</div>
          <p className="info-label">Username</p>
          <h2>{user.username}</h2>
          <p className="muted">Your account name</p>
        </article>

        <article className="info-card">
          <div className="info-icon">R</div>
          <p className="info-label">Roles</p>
          {roles.length > 0 ? (
            <div className="role-list">
              {roles.map((role) => (
                <span className="role-chip" key={role.id ?? role.name}>
                  {role.name}
                </span>
              ))}
            </div>
          ) : (
            <h2>No roles assigned</h2>
          )}
          <p className="muted">{roles.length} role(s) assigned to your account</p>
        </article>
      </section>

      <footer className="home-footer">JWT Role-Based Access Control</footer>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = localStorage.getItem("jwt_token");

      if (!token) {
        if (active) setCheckingSession(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await readJson(response);

        if (active) setUser(data.user);
      } catch {
        localStorage.removeItem("jwt_token");
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("jwt_token");
    setUser(null);
    setPage("home");
  }

  if (checkingSession) {
    return <main className="loading-screen">Loading...</main>;
  }

  if (!user) {
    return <LoginPage onLogin={(loggedInUser) => {
      setUser(loggedInUser);
      setPage("home");
    }} />;
  }

  if (page === "admin-panel") {
    return <AdminPanel user={user} onBack={() => setPage("home")} />;
  }
  if (page === "persons") {
    return <PersonsPage user={user} onBack={() => setPage("home")} />;
  }
  if (page === "change-password") {
    return <ChangePasswordPage onBack={() => setPage("home")} />;
  }

  return (
    <HomePage
      user={user}
      onLogout={handleLogout}
      onChangePassword={() => setPage("change-password")}
      onPersons={() => setPage("persons")}
      onAdminPanel={() => setPage("admin-panel")}
    />
  );
}