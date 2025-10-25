import { useState, useEffect } from 'react'

function DashboardVieScolaire({ user, token, onLogout }) {
  const [activeTab, setActiveTab] = useState('eleves')
  const [eleves, setEleves] = useState([])
  const [showAddAbsence, setShowAddAbsence] = useState(false)
  const [absenceForm, setAbsenceForm] = useState({
    eleve_id: '',
    date: new Date().toISOString().split('T')[0],
    heure_debut: '',
    heure_fin: '',
    justifiee: false,
    motif: ''
  })

  useEffect(() => {
    loadEleves()
  }, [token])

  const loadEleves = () => {
    fetch('/api/eleves', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setEleves(data))
  }

  const handleAddAbsence = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/viescolaire/absence', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(absenceForm)
      })
      
      if (response.ok) {
        alert('Absence enregistrée avec succès')
        setShowAddAbsence(false)
        setAbsenceForm({
          eleve_id: '',
          date: new Date().toISOString().split('T')[0],
          heure_debut: '',
          heure_fin: '',
          justifiee: false,
          motif: ''
        })
      }
    } catch (error) {
      alert('Erreur lors de l\'enregistrement de l\'absence')
    }
  }

  return (
    <div>
      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>🏫 Vie Scolaire</h1>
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
            className={activeTab === 'eleves' ? 'active' : ''} 
            onClick={() => setActiveTab('eleves')}
          >
            🎓 Élèves
          </button>
          <button 
            className={activeTab === 'absences' ? 'active' : ''} 
            onClick={() => setActiveTab('absences')}
          >
            🚫 Gérer les absences
          </button>
        </div>
      </div>

      <div className="container">
        {activeTab === 'eleves' && (
          <div className="card">
            <h2>🎓 Liste des élèves</h2>
            <p style={{ color: '#666', marginBottom: '15px' }}>
              Total : {eleves.length} élèves
            </p>
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Prénom</th>
                  <th>Classe</th>
                  <th>Date de naissance</th>
                </tr>
              </thead>
              <tbody>
                {eleves.map(eleve => (
                  <tr key={eleve.id}>
                    <td><strong>{eleve.nom}</strong></td>
                    <td>{eleve.prenom}</td>
                    <td><span className="badge badge-info">{eleve.classe_nom}</span></td>
                    <td>{new Date(eleve.date_naissance).toLocaleDateString('fr-FR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'absences' && (
          <div className="card">
            <h2>🚫 Enregistrer une absence</h2>
            <form onSubmit={handleAddAbsence}>
              <div className="form-group">
                <label>Élève</label>
                <select
                  value={absenceForm.eleve_id}
                  onChange={(e) => setAbsenceForm({...absenceForm, eleve_id: e.target.value})}
                  required
                >
                  <option value="">Sélectionner un élève</option>
                  {eleves.map(eleve => (
                    <option key={eleve.id} value={eleve.id}>
                      {eleve.prenom} {eleve.nom} - {eleve.classe_nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={absenceForm.date}
                  onChange={(e) => setAbsenceForm({...absenceForm, date: e.target.value})}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Heure début</label>
                  <input
                    type="time"
                    value={absenceForm.heure_debut}
                    onChange={(e) => setAbsenceForm({...absenceForm, heure_debut: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Heure fin</label>
                  <input
                    type="time"
                    value={absenceForm.heure_fin}
                    onChange={(e) => setAbsenceForm({...absenceForm, heure_fin: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="checkbox"
                    checked={absenceForm.justifiee}
                    onChange={(e) => setAbsenceForm({...absenceForm, justifiee: e.target.checked})}
                    style={{ width: 'auto' }}
                  />
                  Absence justifiée
                </label>
              </div>

              <div className="form-group">
                <label>Motif</label>
                <textarea
                  value={absenceForm.motif}
                  onChange={(e) => setAbsenceForm({...absenceForm, motif: e.target.value})}
                  rows="3"
                  placeholder="Raison de l'absence..."
                />
              </div>

              <button type="submit" className="btn btn-success">
                Enregistrer l'absence
              </button>
            </form>

            <div style={{ marginTop: '30px', padding: '15px', background: '#e6f7ff', borderRadius: '5px' }}>
              <h3 style={{ marginBottom: '10px' }}>⚠️ Restrictions</h3>
              <p style={{ fontSize: '14px', color: '#666' }}>
                En tant que vie scolaire, vous pouvez gérer les absences et suivre les élèves, 
                mais vous ne pouvez pas modifier les emplois du temps, les classes ou les salles.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardVieScolaire
