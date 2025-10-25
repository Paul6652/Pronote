import { useState } from 'react'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showInfo, setShowInfo] = useState(true)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      })

      const data = await response.json()

      if (response.ok) {
        onLogin(data.user, data.token)
      } else {
        setError(data.error || 'Erreur de connexion')
      }
    } catch (err) {
      setError('Erreur de connexion au serveur')
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🏫 Pronote</h1>
        
        {showInfo && (
          <div className="success" style={{ marginBottom: '20px' }}>
            <strong>Comptes de démonstration :</strong>
            <div style={{ fontSize: '12px', marginTop: '10px' }}>
              <p>👨‍💼 Admin: admin / admin123</p>
              <p>🏫 Vie Scolaire: viescolaire / viescolaire123</p>
              <p>👨‍🏫 Professeur: prof.dupont / prof123</p>
              <p>👨‍👩‍👧 Parent: parent.bernard / parent123</p>
              <p>🎓 Élève: eleve.bernard / eleve123</p>
            </div>
            <button 
              onClick={() => setShowInfo(false)}
              style={{ marginTop: '10px', fontSize: '12px', padding: '5px 10px' }}
              className="btn btn-primary"
            >
              Masquer
            </button>
          </div>
        )}

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            Se connecter
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
