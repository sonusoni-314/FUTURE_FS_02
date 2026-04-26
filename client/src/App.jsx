import { useEffect, useMemo, useState } from 'react'

function App() {
  const API_BASE_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [token, setToken] = useState(localStorage.getItem('crm_token') || '')
  const [adminName, setAdminName] = useState(localStorage.getItem('crm_admin') || '')
  const [leads, setLeads] = useState([])
  const [leadForm, setLeadForm] = useState({ name: '', email: '', source: '' })
  const [noteDrafts, setNoteDrafts] = useState({})
  const [statusFilter, setStatusFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const filteredLeads = useMemo(() => {
    if (statusFilter === 'all') {
      return leads
    }

    return leads.filter((lead) => lead.status === statusFilter)
  }, [leads, statusFilter])

  const setAuthState = (authToken, name) => {
    localStorage.setItem('crm_token', authToken)
    localStorage.setItem('crm_admin', name)
    setToken(authToken)
    setAdminName(name)
  }

  const clearFeedback = () => {
    setError('')
    setSuccess('')
  }

  const request = async (path, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong.')
    }

    return data
  }

  const fetchLeads = async () => {
    setIsLoading(true)
    clearFeedback()

    try {
      const data = await request('/leads')
      setLeads(data)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchLeads()
    }
  }, [token])

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    clearFeedback()

    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register'
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : authForm

      const data = await request(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setAuthState(data.token, data.name)
      setSuccess(authMode === 'login' ? 'Login successful.' : 'Account created.')
      setAuthForm({ name: '', email: '', password: '' })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCreateLead = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    clearFeedback()

    try {
      const created = await request('/leads', {
        method: 'POST',
        body: JSON.stringify(leadForm),
      })
      setLeads((current) => [created, ...current])
      setLeadForm({ name: '', email: '', source: '' })
      setSuccess('Lead added successfully.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleStatusChange = async (leadId, status) => {
    clearFeedback()

    try {
      const updatedLead = await request(`/leads/${leadId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })

      setLeads((current) =>
        current.map((lead) => (lead._id === leadId ? updatedLead : lead)),
      )
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const handleAddNote = async (leadId) => {
    const text = (noteDrafts[leadId] || '').trim()
    if (!text) {
      setError('Please write a note before adding.')
      return
    }

    clearFeedback()

    try {
      const updatedLead = await request(`/leads/${leadId}/notes`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      })

      setLeads((current) =>
        current.map((lead) => (lead._id === leadId ? updatedLead : lead)),
      )
      setNoteDrafts((current) => ({ ...current, [leadId]: '' }))
      setSuccess('Follow-up note added.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const logout = () => {
    localStorage.removeItem('crm_token')
    localStorage.removeItem('crm_admin')
    setToken('')
    setAdminName('')
    setLeads([])
    setStatusFilter('all')
    clearFeedback()
  }

  if (!token) {
    return (
      <main className="app-shell auth-bg">
        <section className="auth-card">
          <p className="eyebrow">Mini CRM</p>
          <h1>Client Lead Management System</h1>
          <p className="subtext">
            Secure admin panel for managing incoming website leads.
          </p>

          <div className="mode-toggle" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => setAuthMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              className={authMode === 'register' ? 'active' : ''}
              onClick={() => setAuthMode('register')}
            >
              Register
            </button>
          </div>

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <label>
                Admin name
                <input
                  type="text"
                  required
                  value={authForm.name}
                  onChange={(event) =>
                    setAuthForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(event) =>
                  setAuthForm((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
              />
            </label>

            <label>
              Password
              <input
                type="password"
                required
                minLength={6}
                value={authForm.password}
                onChange={(event) =>
                  setAuthForm((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
              />
            </label>

            <button disabled={isSaving} type="submit" className="primary-btn">
              {isSaving
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Login'
                  : 'Create account'}
            </button>
          </form>

          {error && <p className="feedback error">{error}</p>}
          {success && <p className="feedback success">{success}</p>}
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h1>Client Lead Management</h1>
        </div>
        <div className="topbar-actions">
          <p className="admin-name">{adminName}</p>
          <button type="button" className="ghost-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <section className="panel lead-form-panel">
        <h2>Add New Lead</h2>
        <form className="lead-form" onSubmit={handleCreateLead}>
          <label>
            Name
            <input
              type="text"
              required
              value={leadForm.name}
              onChange={(event) =>
                setLeadForm((current) => ({ ...current, name: event.target.value }))
              }
            />
          </label>
          <label>
            Email
            <input
              type="email"
              required
              value={leadForm.email}
              onChange={(event) =>
                setLeadForm((current) => ({ ...current, email: event.target.value }))
              }
            />
          </label>
          <label>
            Source
            <input
              type="text"
              placeholder="Website contact form"
              value={leadForm.source}
              onChange={(event) =>
                setLeadForm((current) => ({ ...current, source: event.target.value }))
              }
            />
          </label>
          <button className="primary-btn" type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Add Lead'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Leads</h2>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
          </select>
        </div>

        {error && <p className="feedback error">{error}</p>}
        {success && <p className="feedback success">{success}</p>}

        {isLoading && <p className="empty-state">Loading leads...</p>}
        {!isLoading && filteredLeads.length === 0 && (
          <p className="empty-state">No leads found for this filter.</p>
        )}

        <div className="lead-grid">
          {filteredLeads.map((lead) => (
            <article key={lead._id} className="lead-card">
              <div className="lead-head">
                <h3>{lead.name}</h3>
                <span className={`status-pill ${lead.status}`}>{lead.status}</span>
              </div>

              <p>
                <strong>Email:</strong> {lead.email}
              </p>
              <p>
                <strong>Source:</strong> {lead.source}
              </p>

              <div className="status-controls">
                <label htmlFor={`status-${lead._id}`}>Update status</label>
                <select
                  id={`status-${lead._id}`}
                  value={lead.status}
                  onChange={(event) => handleStatusChange(lead._id, event.target.value)}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="converted">Converted</option>
                </select>
              </div>

              <div className="notes-wrap">
                <h4>Follow-up Notes</h4>
                {lead.notes.length === 0 && (
                  <p className="mini-empty">No notes added yet.</p>
                )}
                {lead.notes.map((note) => (
                  <div key={note._id} className="note-item">
                    <p>{note.text}</p>
                    <small>
                      {note.createdBy} | {new Date(note.createdAt).toLocaleString()}
                    </small>
                  </div>
                ))}

                <div className="add-note-row">
                  <textarea
                    placeholder="Add follow-up details"
                    rows={2}
                    value={noteDrafts[lead._id] || ''}
                    onChange={(event) =>
                      setNoteDrafts((current) => ({
                        ...current,
                        [lead._id]: event.target.value,
                      }))
                    }
                  />
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => handleAddNote(lead._id)}
                  >
                    Add Note
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default App
