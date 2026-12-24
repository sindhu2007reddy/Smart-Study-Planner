import { useEffect, useState } from 'react'
import './App.css'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

const emptySession = {
  subject: '',
  topic: '',
  date: '',
  duration: 60,
  reminderTime: '',
  status: 'Pending'
}

function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('studyPlannerAuth')
    return saved ? JSON.parse(saved) : null
  })
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [sessions, setSessions] = useState([])
  const [sessionForm, setSessionForm] = useState(emptySession)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  const request = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        ...options.headers
      }
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.message || 'Request failed')
    return data
  }

  const logout = () => {
    localStorage.removeItem('studyPlannerAuth')
    setAuth(null)
    setSessions([])
  }

  const loadSessions = async () => {
    setLoading(true)
    try {
      setSessions(await request('/api/sessions'))
    } catch (error) {
      setNotice(error.message)
      if (error.message.includes('token')) logout()
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!auth?.token) return
    fetch(`${API_URL}/api/sessions`, {
      headers: { Authorization: `Bearer ${auth.token}` }
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.message || 'Request failed')
        setSessions(data)
      })
      .catch((error) => {
        setNotice(error.message)
        if (error.message.toLowerCase().includes('token')) logout()
      })
  }, [auth])

  const submitAuth = async (event) => {
    event.preventDefault()
    setAuthError('')
    try {
      const data = await request(`/api/auth/${authMode}`, {
        method: 'POST',
        body: JSON.stringify(authForm)
      })
      if (authMode === 'register') {
        setAuthMode('login')
        setAuthForm((form) => ({ ...form, password: '' }))
        setNotice('Registration successful. Please sign in.')
      } else {
        const nextAuth = { token: data.token, user: data.user }
        localStorage.setItem('studyPlannerAuth', JSON.stringify(nextAuth))
        setAuth(nextAuth)
      }
    } catch (error) {
      setAuthError(error.message)
    }
  }

  const saveSession = async (event) => {
    event.preventDefault()
    setNotice('')
    try {
      await request(editingId ? `/api/sessions/${editingId}` : '/api/sessions', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({
          ...sessionForm,
          duration: Number(sessionForm.duration),
          reminderTime: sessionForm.reminderTime || undefined
        })
      })
      setSessionForm(emptySession)
      setEditingId(null)
      setNotice(editingId ? 'Study session updated.' : 'Study session added.')
      await loadSessions()
    } catch (error) {
      setNotice(error.message)
    }
  }

  const editSession = (session) => {
    setEditingId(session._id)
    setSessionForm({
      subject: session.subject,
      topic: session.topic,
      date: session.date ? session.date.slice(0, 10) : '',
      duration: session.duration,
      reminderTime: session.reminderTime ? session.reminderTime.slice(0, 16) : '',
      status: session.status
    })
    document.querySelector('#session-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  const deleteSession = async (id) => {
    if (!window.confirm('Delete this study session?')) return
    try {
      await request(`/api/sessions/${id}`, { method: 'DELETE' })
      setNotice('Study session deleted.')
      await loadSessions()
    } catch (error) {
      setNotice(error.message)
    }
  }

  const toggleStatus = async (session) => {
    await request(`/api/sessions/${session._id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: session.status === 'Completed' ? 'Pending' : 'Completed' })
    }).then(loadSessions).catch((error) => setNotice(error.message))
  }

  if (!auth) {
    return (
      <div className="auth-page">
        <section className="auth-card">
          <div className="brand">Smart Study Planner</div>
          <h1>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p>{authMode === 'login' ? 'Sign in to manage your study plan.' : 'Start organizing your study sessions.'}</p>
          {authError && <div className="alert error">{authError}</div>}
          {notice && <div className="alert success">{notice}</div>}
          <form onSubmit={submitAuth}>
            {authMode === 'register' && (
              <label>Name<input value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} required /></label>
            )}
            <label>Email<input type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} required /></label>
            <label>Password<input type="password" minLength={6} value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} required /></label>
            <button className="primary" type="submit">{authMode === 'login' ? 'Sign In' : 'Register'}</button>
          </form>
          <button className="text-button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); setNotice('') }}>
            {authMode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
          </button>
        </section>
      </div>
    )
  }

  const completed = sessions.filter((session) => session.status === 'Completed').length
  const progress = sessions.length ? Math.round((completed / sessions.length) * 100) : 0
  const subjects = new Set(sessions.map((session) => session.subject)).size
  const studyHours = Math.round(sessions.reduce((sum, session) => sum + Number(session.duration || 0), 0) / 60)

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>StudyPlanner</h2>
        <nav>
          <a href="#overview">Dashboard</a>
          <a href="#session-form">Add Session</a>
          <a href="#sessions">My Sessions</a>
        </nav>
        <button className="logout" onClick={logout}>Sign Out</button>
      </aside>

      <main className="main-content">
        <header>
          <div><h1>Welcome, {auth.user.name}!</h1><p>Plan your studies. Achieve your goals.</p></div>
          <div className="profile">{auth.user.email}</div>
        </header>

        {notice && <div className={`alert ${notice.includes('failed') || notice.includes('denied') ? 'error' : 'success'}`}>{notice}</div>}

        <section className="cards" id="overview">
          <div className="card"><h3>Subjects</h3><h2>{subjects}</h2><p>Subjects planned</p></div>
          <div className="card"><h3>Sessions</h3><h2>{sessions.length}</h2><p>Study sessions</p></div>
          <div className="card"><h3>Study Time</h3><h2>{studyHours} hrs</h2><p>Total planned</p></div>
          <div className="card"><h3>Progress</h3><h2>{progress}%</h2><p>Sessions completed</p></div>
        </section>

        <section className="session-panel" id="session-form">
          <h2>{editingId ? 'Edit Study Session' : 'Add Study Session'}</h2>
          <form className="session-form" onSubmit={saveSession}>
            <label>Subject<input value={sessionForm.subject} onChange={(e) => setSessionForm({ ...sessionForm, subject: e.target.value })} required /></label>
            <label>Topic<input value={sessionForm.topic} onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })} required /></label>
            <label>Date<input type="date" value={sessionForm.date} onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })} required /></label>
            <label>Duration (minutes)<input type="number" min="1" value={sessionForm.duration} onChange={(e) => setSessionForm({ ...sessionForm, duration: e.target.value })} required /></label>
            <label>Reminder Time<input type="datetime-local" value={sessionForm.reminderTime} onChange={(e) => setSessionForm({ ...sessionForm, reminderTime: e.target.value })} /></label>
            <label>Status<select value={sessionForm.status} onChange={(e) => setSessionForm({ ...sessionForm, status: e.target.value })}><option>Pending</option><option>Completed</option></select></label>
            <div className="form-actions">
              <button className="primary" type="submit">{editingId ? 'Save Changes' : 'Add Session'}</button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setSessionForm(emptySession) }}>Cancel</button>}
            </div>
          </form>
        </section>

        <section className="sessions" id="sessions">
          <h2>My Study Sessions</h2>
          {loading && <p>Loading sessions...</p>}
          {!loading && sessions.length === 0 && <p>No study sessions yet.</p>}
          {sessions.map((session) => (
            <article className="session-row" key={session._id}>
              <label className="status-check">
                <input type="checkbox" checked={session.status === 'Completed'} onChange={() => toggleStatus(session)} />
                <span className={session.status === 'Completed' ? 'completed' : ''}><strong>{session.subject}</strong> - {session.topic}</span>
              </label>
              <div className="session-meta">{new Date(session.date).toLocaleDateString()} | {session.duration} min | {session.status}</div>
              <div className="row-actions">
                <button onClick={() => editSession(session)}>Edit</button>
                <button className="delete-btn" onClick={() => deleteSession(session._id)}>Delete</button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App
