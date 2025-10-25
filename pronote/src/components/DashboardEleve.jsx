import { useState, useEffect } from 'react'

function DashboardEleve({ user, token, onLogout }) {
  const [activeTab, setActiveTab] = useState('accueil')
  const [eleveInfo, setEleveInfo] = useState(null)
  const [notes, setNotes] = useState([])
  const [absences, setAbsences] = useState([])
  const [emploiTemps, setEmploiTemps] = useState([])
  const [devoirs, setDevoirs] = useState([])

  useEffect(() => {
    fetch('/api/eleve/info', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      setEleveInfo(data)
      loadEmploiTemps(data.classe_id)
      loadDevoirs(data.classe_id)
    })

    loadNotes()
    loadAbsences()
  }, [token])

  const loadNotes = () => {
    fetch('/api/eleve/notes', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setNotes(data))
  }

  const loadAbsences = () => {
    fetch('/api/eleve/absences', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setAbsences(data))
  }

  const loadEmploiTemps = (classeId) => {
    fetch(`/api/emploi-temps/${classeId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setEmploiTemps(data))
  }

  const loadDevoirs = (classeId) => {
    fetch(`/api/devoirs/${classeId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setDevoirs(data))
  }

  const calculerMoyenne = () => {
    if (notes.length === 0) return 0
    const total = notes.reduce((sum, note) => {
      return sum + (note.note / note.sur * 20 * note.coefficient)
    }, 0)
    const totalCoef = notes.reduce((sum, note) => sum + note.coefficient, 0)
    return (total / totalCoef).toFixed(2)
  }

  return (
    <div>
      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>🎓 Espace Élève</h1>
            <p style={{ color: '#666', marginTop: '5px' }}>
              {user.prenom} {user.nom} 
              {eleveInfo && ` - Classe ${eleveInfo.classe_nom}`}
            </p>
          </div>
          <button onClick={onLogout} className="btn btn-danger">
            Déconnexion
          </button>
        </div>
        <div className="nav">
          <button 
            className={activeTab === 'accueil' ? 'active' : ''} 
            onClick={() => setActiveTab('accueil')}
          >
            🏠 Accueil
          </button>
          <button 
            className={activeTab === 'notes' ? 'active' : ''} 
            onClick={() => setActiveTab('notes')}
          >
            📊 Notes
          </button>
          <button 
            className={activeTab === 'emploi' ? 'active' : ''} 
            onClick={() => setActiveTab('emploi')}
          >
            📅 Emploi du temps
          </button>
          <button 
            className={activeTab === 'devoirs' ? 'active' : ''} 
            onClick={() => setActiveTab('devoirs')}
          >
            📚 Devoirs
          </button>
          <button 
            className={activeTab === 'absences' ? 'active' : ''} 
            onClick={() => setActiveTab('absences')}
          >
            🚫 Absences
          </button>
        </div>
      </div>

      <div className="container">
        {activeTab === 'accueil' && (
          <div>
            <div className="grid">
              <div className="stat-card">
                <h3>{calculerMoyenne()}/20</h3>
                <p>Moyenne générale</p>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                <h3>{absences.filter(a => !a.justifiee).length}</h3>
                <p>Absences non justifiées</p>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                <h3>{devoirs.length}</h3>
                <p>Devoirs à venir</p>
              </div>
            </div>

            <div className="card" style={{ marginTop: '20px' }}>
              <h2>📋 Informations personnelles</h2>
              {eleveInfo && (
                <div style={{ marginTop: '15px' }}>
                  <p><strong>Classe :</strong> {eleveInfo.classe_nom} ({eleveInfo.niveau})</p>
                  <p><strong>Date de naissance :</strong> {new Date(eleveInfo.date_naissance).toLocaleDateString('fr-FR')}</p>
                  {eleveInfo.parent_nom && (
                    <p><strong>Parent :</strong> {eleveInfo.parent_prenom} {eleveInfo.parent_nom} - {eleveInfo.parent_tel}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="card">
            <h2>📊 Mes Notes</h2>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea', marginTop: '10px' }}>
              Moyenne générale : {calculerMoyenne()}/20
            </p>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Matière</th>
                  <th>Note</th>
                  <th>Coefficient</th>
                  <th>Professeur</th>
                  <th>Commentaire</th>
                </tr>
              </thead>
              <tbody>
                {notes.map(note => (
                  <tr key={note.id}>
                    <td>{new Date(note.date).toLocaleDateString('fr-FR')}</td>
                    <td>{note.matiere_nom}</td>
                    <td>
                      <strong style={{ color: note.note >= note.sur * 0.6 ? '#48bb78' : '#f56565' }}>
                        {note.note}/{note.sur}
                      </strong>
                    </td>
                    <td>{note.coefficient}</td>
                    <td>{note.prof_prenom} {note.prof_nom}</td>
                    <td>{note.commentaire}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {notes.length === 0 && (
              <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
                Aucune note pour le moment
              </p>
            )}
          </div>
        )}

        {activeTab === 'emploi' && (
          <div className="card">
            <h2>📅 Emploi du temps</h2>
            <table>
              <thead>
                <tr>
                  <th>Jour</th>
                  <th>Horaire</th>
                  <th>Matière</th>
                  <th>Professeur</th>
                  <th>Salle</th>
                </tr>
              </thead>
              <tbody>
                {emploiTemps.map(cours => (
                  <tr key={cours.id}>
                    <td>{cours.jour}</td>
                    <td>{cours.heure_debut} - {cours.heure_fin}</td>
                    <td>
                      <span className="badge badge-info">{cours.matiere_nom}</span>
                    </td>
                    <td>{cours.prof_prenom} {cours.prof_nom}</td>
                    <td>{cours.salle_nom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'devoirs' && (
          <div className="card">
            <h2>📚 Cahier de textes</h2>
            <table>
              <thead>
                <tr>
                  <th>Matière</th>
                  <th>Titre</th>
                  <th>Description</th>
                  <th>Pour le</th>
                  <th>Professeur</th>
                </tr>
              </thead>
              <tbody>
                {devoirs.map(devoir => (
                  <tr key={devoir.id}>
                    <td>
                      <span className="badge badge-info">{devoir.matiere_nom}</span>
                    </td>
                    <td><strong>{devoir.titre}</strong></td>
                    <td>{devoir.description}</td>
                    <td>{new Date(devoir.date_rendu).toLocaleDateString('fr-FR')}</td>
                    <td>{devoir.prof_prenom} {devoir.prof_nom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {devoirs.length === 0 && (
              <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
                Aucun devoir à venir
              </p>
            )}
          </div>
        )}

        {activeTab === 'absences' && (
          <div className="card">
            <h2>🚫 Absences et retards</h2>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Horaire</th>
                  <th>Statut</th>
                  <th>Motif</th>
                </tr>
              </thead>
              <tbody>
                {absences.map(absence => (
                  <tr key={absence.id}>
                    <td>{new Date(absence.date).toLocaleDateString('fr-FR')}</td>
                    <td>{absence.heure_debut} - {absence.heure_fin}</td>
                    <td>
                      <span className={`badge ${absence.justifiee ? 'badge-success' : 'badge-danger'}`}>
                        {absence.justifiee ? 'Justifiée' : 'Non justifiée'}
                      </span>
                    </td>
                    <td>{absence.motif || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {absences.length === 0 && (
              <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>
                Aucune absence enregistrée
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardEleve
