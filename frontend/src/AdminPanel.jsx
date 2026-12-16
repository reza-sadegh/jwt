import { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
async function request(path, options = {}) {
  const token = localStorage.getItem("jwt_token");
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
  return data;
}
const send = (method, body) => ({ method, body: JSON.stringify(body) });

export default function AdminPanel({ user, onBack }) {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [newUser, setNewUser] = useState({ username: "", email: "", password: "", roleIds: [] });
  const [newRole, setNewRole] = useState({ name: "", description: "" });
  const [newPermission, setNewPermission] = useState({ name: "", description: "" });
  const [editingRoles, setEditingRoles] = useState({});
  const [editingPermissions, setEditingPermissions] = useState({});
  const [passwords, setPasswords] = useState({});
  const [filter, setFilter] = useState("");

  const grants = useMemo(() => new Set((user.roles || []).flatMap(r => (r.permissions || []).map(p => p.name))), [user]);
  const can = name => grants.has(name);
  const canAdminAssign = can("roles.manage");

  async function loadAll() {
    setError("");
    try {
      const tasks = [];
      if (can("users.read")) tasks.push(request("/users").then(d => setUsers(d.users || [])));
      if (can("roles.read")) tasks.push(request("/roles").then(d => setRoles(d.roles || [])));
      if (can("permissions.read")) tasks.push(request("/permissions").then(d => setPermissions(d.permissions || [])));
      await Promise.all(tasks);
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { loadAll(); }, []);

  function notify(message) { setNotice(message); setError(""); }
  async function perform(action, success) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); await loadAll(); notify(success); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  const visibleUsers = users.filter(u => `${u.username} ${u.email}`.toLowerCase().includes(filter.toLowerCase()));

  async function createUser(e) {
    e.preventDefault();
    if (!newUser.roleIds.length) return setError("Select at least one role.");
    await perform(async () => {
      await request("/users", send("POST", newUser));
      setNewUser({ username: "", email: "", password: "", roleIds: [] });
    }, "User created successfully.");
  }
  async function saveUserRoles(id) {
    await perform(() => request(`/users/${id}/roles`, send("PUT", { roleIds: editingRoles[id] || [] })), "User roles updated.");
  }
  async function toggleStatus(u) {
    await perform(() => request(`/users/${u.id}/status`, send("PATCH", { is_active: !u.is_active })), "User status updated.");
  }
  async function removeUser(u) {
    if (!window.confirm(`Delete user ${u.username}? This cannot be undone.`)) return;
    await perform(() => request(`/users/${u.id}`, { method: "DELETE" }), "User deleted.");
  }
  async function resetPassword(id) {
    const password = passwords[id] || "";
    if (password.length < 12) return setError("Password must be at least 12 characters.");
    await perform(async () => {
      await request(`/users/${id}/password`, send("PATCH", { password }));
      setPasswords(v => ({ ...v, [id]: "" }));
    }, "Password updated.");
  }
  async function createRole(e) {
    e.preventDefault();
    await perform(async () => {
      await request("/roles", send("POST", newRole));
      setNewRole({ name: "", description: "" });
    }, "Role created.");
  }
  async function saveRolePermissions(id) {
    await perform(() => request(`/roles/${id}/permissions`, send("PUT", { permissionIds: editingPermissions[id] || [] })), "Role permissions updated.");
  }
  async function deleteRole(role) {
    if (!window.confirm(`Delete role ${role.name}?`)) return;
    await perform(() => request(`/roles/${role.id}`, { method: "DELETE" }), "Role deleted.");
  }
  async function createPermission(e) {
    e.preventDefault();
    await perform(async () => {
      await request("/permissions", send("POST", newPermission));
      setNewPermission({ name: "", description: "" });
    }, "Permission created.");
  }
  async function deletePermission(permission) {
    if (!window.confirm(`Delete permission ${permission.name}?`)) return;
    await perform(() => request(`/permissions/${permission.id}`, { method: "DELETE" }), "Permission deleted.");
  }
  function toggleId(list, id) { return list.includes(id) ? list.filter(x => x !== id) : [...list, id]; }

  return <main className="admin-shell">
    <header className="admin-header">
      <div><p className="eyebrow">JWT RBAC SYSTEM</p><h1>Admin Panel</h1><p className="subtitle">Manage users, roles, and permissions.</p></div>
      <button className="secondary-button" onClick={onBack}>Back to Dashboard</button>
    </header>
    <nav className="admin-tabs">
      {can("users.read") && <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>Users</button>}
      {can("roles.read") && <button className={tab === "roles" ? "active" : ""} onClick={() => setTab("roles")}>Roles</button>}
      {can("permissions.read") && <button className={tab === "permissions" ? "active" : ""} onClick={() => setTab("permissions")}>Permissions</button>}
    </nav>
    {error && <div className="alert admin-alert">{error}</div>}
    {notice && <div className="success-message admin-alert">{notice}</div>}

    {tab === "users" && <section className="admin-section">
      <div className="admin-section-title"><h2>User Management</h2><input className="admin-search" placeholder="Search users..." value={filter} onChange={e => setFilter(e.target.value)} /></div>
      {can("users.update") && <form className="admin-card admin-create-grid" onSubmit={createUser}>
        <h3>Create User</h3>
        <input placeholder="Username" value={newUser.username} onChange={e => setNewUser(v => ({ ...v, username: e.target.value }))} required />
        <input type="email" placeholder="Email" value={newUser.email} onChange={e => setNewUser(v => ({ ...v, email: e.target.value }))} required />
        <input type="password" placeholder="Password (12+ characters)" minLength="12" value={newUser.password} onChange={e => setNewUser(v => ({ ...v, password: e.target.value }))} required />
        <div className="admin-role-picker"><strong>Assign roles</strong>{roles.map(r => <label key={r.id}><input type="checkbox" disabled={r.name === "admin" && !canAdminAssign} checked={newUser.roleIds.includes(r.id)} onChange={() => setNewUser(v => ({ ...v, roleIds: toggleId(v.roleIds, r.id) }))} /> {r.name}{r.name === "admin" && !canAdminAssign ? " (restricted)" : ""}</label>)}</div>
        <button disabled={busy || !roles.length}>Create User</button>
      </form>}
      <div className="admin-card admin-table-wrap"><table className="admin-table"><thead><tr><th>User</th><th>Status</th><th>Roles</th><th>Actions</th></tr></thead><tbody>
        {visibleUsers.map(u => <tr key={u.id}>
          <td><strong>{u.username}</strong><small>{u.email}</small></td>
          <td><span className={u.is_active ? "status-active" : "status-inactive"}>{u.is_active ? "Active" : "Inactive"}</span></td>
          <td><div className="admin-role-picker compact">{roles.map(r => <label key={r.id}><input type="checkbox" disabled={!can("users.update") || (r.name === "admin" && !canAdminAssign)} checked={(editingRoles[u.id] || (u.roles || []).map(x => x.id)).includes(r.id)} onChange={() => setEditingRoles(v => ({ ...v, [u.id]: toggleId(v[u.id] || (u.roles || []).map(x => x.id), r.id) }))} />{r.name}</label>)}</div>
            {can("users.update") && <button className="small-action" disabled={busy} onClick={() => saveUserRoles(u.id)}>Save Roles</button>}</td>
          <td className="admin-actions">
            {can("users.update") && <button className="small-action" disabled={busy || u.id === user.id} onClick={() => toggleStatus(u)}>{u.is_active ? "Deactivate" : "Activate"}</button>}
            {can("users.update") && <div className="password-reset"><input type="password" placeholder="New password (12+)" value={passwords[u.id] || ""} onChange={e => setPasswords(v => ({ ...v, [u.id]: e.target.value }))} /><button className="small-action" disabled={busy} onClick={() => resetPassword(u.id)}>Set</button></div>}
            {can("users.delete") && <button className="danger-action" disabled={busy || u.id === user.id} onClick={() => removeUser(u)}>Delete</button>}
          </td>
        </tr>)}
        {!visibleUsers.length && <tr><td colSpan="4">No users found.</td></tr>}
      </tbody></table></div>
    </section>}

    {tab === "roles" && <section className="admin-section">
      <h2>Role Management</h2>
      {can("roles.manage") && <form className="admin-card admin-create-grid" onSubmit={createRole}><h3>Create Role</h3><input placeholder="Role name" value={newRole.name} onChange={e => setNewRole(v => ({ ...v, name: e.target.value }))} required /><input placeholder="Description (optional)" value={newRole.description} onChange={e => setNewRole(v => ({ ...v, description: e.target.value }))} /><button disabled={busy}>Create Role</button></form>}
      <div className="admin-card admin-table-wrap"><table className="admin-table"><thead><tr><th>Role</th><th>Permissions</th><th>Actions</th></tr></thead><tbody>
        {roles.map(r => <tr key={r.id}><td><strong>{r.name}</strong><small>{r.description || "No description"}</small></td>
          <td><div className="admin-role-picker compact">{permissions.map(p => <label key={p.id}><input type="checkbox" disabled={!can("roles.manage")} checked={(editingPermissions[r.id] || (r.permissions || []).map(x => x.id)).includes(p.id)} onChange={() => setEditingPermissions(v => ({ ...v, [r.id]: toggleId(v[r.id] || (r.permissions || []).map(x => x.id), p.id) }))} />{p.name}</label>)}</div>
          {can("roles.manage") && <button className="small-action" onClick={() => saveRolePermissions(r.id)} disabled={busy}>Save Permissions</button>}</td>
          <td>{can("roles.manage") && <button className="danger-action" disabled={busy || r.name === "admin"} onClick={() => deleteRole(r)}>{r.name === "admin" ? "Protected" : "Delete"}</button>}</td>
        </tr>)}
      </tbody></table></div>
    </section>}

    {tab === "permissions" && <section className="admin-section">
      <h2>Permission Management</h2>
      {can("permissions.manage") && <form className="admin-card admin-create-grid" onSubmit={createPermission}><h3>Create Permission</h3><input placeholder="Permission name (e.g. reports.read)" value={newPermission.name} onChange={e => setNewPermission(v => ({ ...v, name: e.target.value }))} required /><input placeholder="Description (optional)" value={newPermission.description} onChange={e => setNewPermission(v => ({ ...v, description: e.target.value }))} /><button disabled={busy}>Create Permission</button></form>}
      <div className="admin-card admin-table-wrap"><table className="admin-table"><thead><tr><th>Permission</th><th>Description</th><th>Actions</th></tr></thead><tbody>
        {permissions.map(p => <tr key={p.id}><td><strong>{p.name}</strong></td><td>{p.description || "—"}</td><td>{can("permissions.manage") && <button className="danger-action" disabled={busy} onClick={() => deletePermission(p)}>Delete</button>}</td></tr>)}
      </tbody></table></div>
    </section>}
    <footer className="home-footer">JWT Role-Based Access Control</footer>
  </main>;
}
