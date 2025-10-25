import { useState, useEffect } from 'react'

function DashboardParent({ user, token, onLogout }) {
  const [enfants, setEnfants] = useState([])
  const [selectedEnfant, setSelectedEnfant] = useState(null)
  const [notes, setNotes] = useState([])
  const [absences, setAbsences] = useState([])
  const [emploiTemps, setEmploiTemps] = useState([])

  useEffect(() => {
    fetch('/api/parent/enfants', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      setEnfants(data)
      if (data.length > 0) {
        selectEnfant(data[0])
      }
    })
  }, [token])

  const selectEnfant = (enfant) => {
    setSelectedEnfant(enfant)
    
    fetch(`/api/eleve/notes?eleve_id=${enfant.id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setNotes(data))

    fetch(`/api/eleve/absences?eleve_id=${enfant.id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setAbsences(data))

    fetch(`/api/emploi-temps/${enfant.classe_id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setEmploiTemps(data))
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
            <h1>👨‍👩‍👧 Espace Parent</h1>
            <p style={{ color: '#666', marginTop: '5px' }}>
              {user.prenom} {user.nom}
            </p>
          </div>
          <button onClick={onLogout} className="btn btn-danger">
            Déconnexion
          </button>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <h2>👥 Mes enfants</h2>
          <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
            {enfants.map(enfant => (
              <button
                key={enfant.id}
                onClick={() => selectEnfant(enfant)}
                className={`btn ${selectedEnfant?.id === enfant.id ? 'btn-primary' : 'btn-success'}`}
              >
                {enfant.prenom} {enfant.nom} - {enfant.classe_nom}
              </button>
            ))}
          </div>
        </div>

        {selectedEnfant && (
          <>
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
                <h3>{notes.length}</h3>
                <p>Notes enregistrées</p>
              </div>
            </div>

            <div className="card">
              <h2>📊 Notes de {selectedEnfant.prenom}</h2>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Matière</th>
                    <th>Note</th>
                    <th>Coefficient</th>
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
                      <td>{note.commentaire}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h2>🚫 Absences</h2>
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
            </div>

            <div className="card">
              <h2>📅 Emploi du temps</h2>
              <table>
                <thead>
                  <tr>
                    <th>Jour</th>
                    <th>Horaire</th>
                    <th>Matière</th>
                    <th>Salle</th>
                  </tr>
                </thead>
                <tbody>
                  {emploiTemps.map(cours => (
                    <tr key={cours.id}>
                      <td>{cours.jour}</td>
                      <td>{cours.heure_debut} - {cours.heure_fin}</td>
                      <td>{cours.matiere_nom}</td>
                      <td>{cours.salle_nom}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default DashboardParent
