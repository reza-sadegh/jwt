import { useCallback, useEffect, useMemo, useState } from "react";
import { gregorianToJalali, jalaliToGregorian } from "./jalaliDate";
import JalaliDatePicker from "./JalaliDatePicker";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function request(path, options = {}) {
  const token = localStorage.getItem("jwt_token");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
  return data;
}

export default function PersonsPage({ user, onBack }) {
  const permissions = useMemo(() => new Set(
    (user.roles || []).flatMap(role => (role.permissions || []).map(permission => permission.name))
  ), [user]);
  const canRead = permissions.has("content.read");
  const canCreate = permissions.has("content.create");
  const canUpdate = permissions.has("content.update");
  const canDelete = permissions.has("content.delete");

  const [rows, setRows] = useState([]);
  const [jubs, setJubs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState("persons");
  const [editingJubId, setEditingJubId] = useState(null);
  const [jubForm, setJubForm] = useState("");
  const [form, setForm] = useState({ name: "", family: "", jub: "", hire_date: "" });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [peopleResult, jubsResult] = await Promise.all([
        request(`/persons?page=${page}&limit=10`),
        request("/persons/jubs")
      ]);
      setRows(peopleResult.data || []);
      setTotalPages(peopleResult.totalPages || 1);
      setJubs(jubsResult.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { if (canRead) load(); else setLoading(false); }, [canRead, load]);

  function changeField(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  function resetForm() {
    setEditingId(null);
    setForm({ name: "", family: "", jub: "", hire_date: "" });
  }

  function beginEdit(person) {
    setEditingId(person.id);
    setForm({
      name: person.name || "",
      family: person.family || "",
      jub: person.jub || "",
      hire_date: gregorianToJalali(person.hire_date ? String(person.hire_date).slice(0, 10) : "")
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const payload = { ...form, hire_date: form.hire_date.trim() ? jalaliToGregorian(form.hire_date) : null, jub: form.jub || null };
      if (editingId) {
        await request(`/persons/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        setNotice("Person updated successfully.");
      } else {
        await request("/persons", { method: "POST", body: JSON.stringify(payload) });
        setNotice("Person created successfully.");
        setPage(1);
      }
      resetForm();
      await load();
    } catch (err) { setError(err.message); }
  }

  async function removePerson(id) {
    if (!window.confirm("Delete this person?")) return;
    setError("");
    setNotice("");
    try {
      await request(`/persons/${id}`, { method: "DELETE" });
      setNotice("Person deleted successfully.");
      await load();
    } catch (err) { setError(err.message); }
  }

  function beginEditJub(item) {
    setEditingJubId(item.ld);
    setJubForm(item.jub || "");
    setError("");
    setNotice("");
  }

  function resetJubForm() {
    setEditingJubId(null);
    setJubForm("");
  }

  async function submitJub(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const payload = { jub: jubForm.trim() };
      if (editingJubId) {
        await request(`/persons/jubs/${editingJubId}`, { method: "PUT", body: JSON.stringify(payload) });
        setNotice("Jub updated successfully.");
      } else {
        await request("/persons/jubs", { method: "POST", body: JSON.stringify(payload) });
        setNotice("Jub created successfully.");
      }
      resetJubForm();
      await load();
    } catch (err) { setError(err.message); }
  }

  async function removeJub(item) {
    if (!window.confirm(`Delete jub "${item.jub}"?`)) return;
    setError("");
    setNotice("");
    try {
      await request(`/persons/jubs/${item.ld}`, { method: "DELETE" });
      setNotice("Jub deleted successfully.");
      await load();
    } catch (err) { setError(err.message); }
  }

  if (!canRead) {
    return <main className="persons-shell"><button className="back-button" onClick={onBack}>← Back to Home</button><div className="alert">You do not have permission to view persons.</div></main>;
  }

  return (
    <main className="persons-shell">
      <div className="persons-heading">
        <div>
          <p className="eyebrow">DIRECTORY MANAGEMENT</p>
          <h1>Persons</h1>
          <p className="subtitle">Manage people and their assigned jubs.</p>
        </div>
        <button className="secondary-button" onClick={onBack}>Back to Home</button>
      </div>

      <nav className="persons-tabs" aria-label="Persons management sections">
        <button type="button" className={activeTab === "persons" ? "active" : ""} onClick={() => setActiveTab("persons")}>People</button>
        <button type="button" className={activeTab === "jubs" ? "active" : ""} onClick={() => { setActiveTab("jubs"); resetJubForm(); }}>Jubs</button>
      </nav>

      {error && <div className="alert" role="alert">{error}</div>}
      {notice && <div className="success-message" role="status">{notice}</div>}

      {activeTab === "persons" && <>
      {(canCreate || canUpdate) && (
        <section className="persons-panel">
          <h2>{editingId ? "Edit Person" : "Add Person"}</h2>
          <form className="persons-form" onSubmit={submit}>
            <label>First Name<input name="name" value={form.name} onChange={changeField} required maxLength={255} /></label>
            <label>Family Name<input name="family" value={form.family} onChange={changeField} required maxLength={255} /></label>
            <label>Jub
              <select name="jub" value={form.jub} onChange={changeField}>
                <option value="">Select a jub</option>
                {jubs.map(item => <option key={item.ld} value={item.jub}>{item.jub}</option>)}
              </select>
            </label>
            <label>Hire Date (Jalali)<JalaliDatePicker value={form.hire_date} onChange={value => setForm(current => ({ ...current, hire_date: value }))} /></label>
            <div className="persons-form-actions">
              <button type="submit" disabled={editingId ? !canUpdate : !canCreate}>{editingId ? "Save Changes" : "Add Person"}</button>
              {editingId && <button type="button" className="secondary-button" onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </section>
      )}

      <section className="persons-panel">
        <div className="persons-table-heading"><h2>People List</h2><button className="secondary-button" onClick={load}>Refresh</button></div>
        {loading ? <p className="muted">Loading persons...</p> : (
          <div className="table-wrap">
            <table className="persons-table">
              <thead><tr><th>ID</th><th>Name</th><th>Family</th><th>Jub</th><th>Hire Date</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.length === 0 ? <tr><td colSpan="6">No persons found.</td></tr> : rows.map(person => (
                  <tr key={person.id}>
                    <td>{person.id}</td><td>{person.name}</td><td>{person.family}</td><td>{person.jub || "—"}</td><td>{person.hire_date ? gregorianToJalali(String(person.hire_date).slice(0, 10)) : "—"}</td>
                    <td className="table-actions">
                      {canUpdate && <button className="small-action" onClick={() => beginEdit(person)}>Edit</button>}
                      {canDelete && <button className="small-action danger" onClick={() => removePerson(person.id)}>Delete</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="persons-pagination">
          <button className="secondary-button" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</button>
          <span>Page {page} of {totalPages}</span>
          <button className="secondary-button" disabled={page >= totalPages} onClick={() => setPage(value => value + 1)}>Next</button>
        </div>
      </section>
      </>}

      {activeTab === "jubs" && <>
        {(canCreate || canUpdate) && (
          <section className="persons-panel">
            <h2>{editingJubId ? "Edit Jub" : "Add Jub"}</h2>
            <form className="jub-form" onSubmit={submitJub}>
              <label>Jub Name
                <input value={jubForm} onChange={event => setJubForm(event.target.value)} maxLength={10} required placeholder="Enter jub name" />
              </label>
              <div className="persons-form-actions">
                <button type="submit" disabled={editingJubId ? !canUpdate : !canCreate}>{editingJubId ? "Save Changes" : "Add Jub"}</button>
                {editingJubId && <button type="button" className="secondary-button" onClick={resetJubForm}>Cancel</button>}
              </div>
            </form>
          </section>
        )}
        <section className="persons-panel">
          <div className="persons-table-heading"><h2>Jubs List</h2><button className="secondary-button" onClick={load}>Refresh</button></div>
          {loading ? <p className="muted">Loading jubs...</p> : (
            <div className="table-wrap">
              <table className="persons-table">
                <thead><tr><th>ID</th><th>Jub Name</th><th>Actions</th></tr></thead>
                <tbody>
                  {jubs.length === 0 ? <tr><td colSpan="3">No jubs found.</td></tr> : jubs.map(item => (
                    <tr key={item.ld}>
                      <td>{item.ld}</td><td>{item.jub}</td>
                      <td className="table-actions">
                        {canUpdate && <button className="small-action" onClick={() => beginEditJub(item)}>Edit</button>}
                        {canDelete && <button className="small-action danger" onClick={() => removeJub(item)}>Delete</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>}
    </main>
  );
}
