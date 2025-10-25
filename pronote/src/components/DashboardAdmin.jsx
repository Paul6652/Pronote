import { useState, useEffect } from 'react'

function DashboardAdmin({ user, token, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [users, setUsers] = useState([])
  const [classes, setClasses] = useState([])
  const [matieres, setMatieres] = useState([])
  const [eleves, setEleves] = useState([])

  useEffect(() => {
    loadUsers()
    loadClasses()
    loadMatieres()
    loadEleves()
  }, [token])

  const loadUsers = () => {
    fetch('/api/users', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setUsers(data))
  }

  const loadClasses = () => {
    fetch('/api/classes', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setClasses(data))
  }

  const loadMatieres = () => {
    fetch('/api/matieres', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setMatieres(data))
  }

  const loadEleves = () => {
    fetch('/api/eleves', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setEleves(data))
  }

  const countByRole = (role) => {
    return users.filter(u => u.role === role).length
  }

  return (
    <div>
      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>👨‍💼 Administration</h1>
            <p style={{ color: '#666', marginTop: '5px' }}>
              {user.prenom} {user.nom}
            </p>
          </div>
          <button onClick={onLogout} className="btn btn-danger">
            Déconnexion
          </button>
        </div>
        <div className="nav">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''} 
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Tableau de bord
          </button>
          <button 
            className={activeTab === 'users' ? 'active' : ''} 
            onClick={() => setActiveTab('users')}
          >
            👥 Utilisateurs
          </button>
          <button 
            className={activeTab === 'classes' ? 'active' : ''} 
            onClick={() => setActiveTab('classes')}
          >
            🏫 Classes
          </button>
          <button 
            className={activeTab === 'matieres' ? 'active' : ''} 
            onClick={() => setActiveTab('matieres')}
          >
            📚 Matières
          </button>
        </div>
      </div>

      <div className="container">
        {activeTab === 'dashboard' && (
          <div>
            <h2 style={{ marginBottom: '20px' }}>📊 Statistiques</h2>
            <div className="grid">
              <div className="stat-card">
                <h3>{users.length}</h3>
                <p>Total utilisateurs</p>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <h3>{countByRole('eleve')}</h3>
                <p>Élèves</p>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                <h3>{countByRole('professeur')}</h3>
                <p>Professeurs</p>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                <h3>{classes.length}</h3>
                <p>Classes</p>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
                <h3>{matieres.length}</h3>
                <p>Matières</p>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)' }}>
                <h3>{countByRole('parent')}</h3>
                <p>Parents</p>
              </div>
            </div>

            <div className="card" style={{ marginTop: '20px' }}>
              <h2>ℹ️ Informations système</h2>
              <p style={{ marginTop: '15px', lineHeight: '1.8' }}>
                <strong>Année scolaire :</strong> 2024-2025<br/>
                <strong>Établissement :</strong> Collège Pronote Demo<br/>
                <strong>Version :</strong> 1.0.0<br/>
                <strong>Dernière mise à jour :</strong> {new Date().toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card">
            <h2>👥 Gestion des utilisateurs</h2>
            <p style={{ color: '#666', marginBottom: '15px' }}>
              Total : {users.length} utilisateurs
            </p>
            <table>
              <thead>
                <tr>
                  <th>Nom d'utilisateur</th>
                  <th>Nom complet</th>
                  <th>Email</th>
                  <th>Rôle</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td><strong>{u.username}</strong></td>
                    <td>{u.prenom} {u.nom}</td>
                    <td>{u.email || '-'}</td>
                    <td>
                      <span className={`badge ${
                        u.role === 'admin' ? 'badge-danger' :
                        u.role === 'professeur' ? 'badge-info' :
                        u.role === 'eleve' ? 'badge-success' :
                        u.role === 'parent' ? 'badge-warning' :
                        'badge-info'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'classes' && (
          <div className="card">
            <h2>🏫 Gestion des classes</h2>
            <p style={{ color: '#666', marginBottom: '15px' }}>
              Total : {classes.length} classes
            </p>
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Niveau</th>
                  <th>Année scolaire</th>
                  <th>Nombre d'élèves</th>
                </tr>
              </thead>
              <tbody>
                {classes.map(classe => (
                  <tr key={classe.id}>
                    <td><strong>{classe.nom}</strong></td>
                    <td>{classe.niveau}</td>
                    <td>{classe.annee_scolaire}</td>
                    <td>
                      {eleves.filter(e => e.classe_id === classe.id).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'matieres' && (
          <div className="card">
            <h2>📚 Gestion des matières</h2>
            <p style={{ color: '#666', marginBottom: '15px' }}>
              Total : {matieres.length} matières
            </p>
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Code</th>
                  <th>Coefficient</th>
                </tr>
              </thead>
              <tbody>
                {matieres.map(matiere => (
                  <tr key={matiere.id}>
                    <td><strong>{matiere.nom}</strong></td>
                    <td><span className="badge badge-info">{matiere.code}</span></td>
                    <td>{matiere.coefficient}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardAdmin
