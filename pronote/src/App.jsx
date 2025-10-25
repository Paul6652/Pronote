import { useState, useEffect } from 'react'
import Login from './components/Login'
import DashboardEleve from './components/DashboardEleve'
import DashboardParent from './components/DashboardParent'
import DashboardProfesseur from './components/DashboardProfesseur'
import DashboardAdmin from './components/DashboardAdmin'
import DashboardVieScolaire from './components/DashboardVieScolaire'

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      fetch('/api/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.id) {
          setUser(data)
        } else {
          localStorage.removeItem('token')
          setToken(null)
        }
      })
      .catch(() => {
        localStorage.removeItem('token')
        setToken(null)
      })
    }
  }, [token])

  const handleLogin = (userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    localStorage.setItem('token', authToken)
  }

  const handleLogout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div>
      {user.role === 'eleve' && <DashboardEleve user={user} token={token} onLogout={handleLogout} />}
      {user.role === 'parent' && <DashboardParent user={user} token={token} onLogout={handleLogout} />}
      {user.role === 'professeur' && <DashboardProfesseur user={user} token={token} onLogout={handleLogout} />}
      {user.role === 'admin' && <DashboardAdmin user={user} token={token} onLogout={handleLogout} />}
      {user.role === 'viescolaire' && <DashboardVieScolaire user={user} token={token} onLogout={handleLogout} />}
    </div>
  )
}

export default App
