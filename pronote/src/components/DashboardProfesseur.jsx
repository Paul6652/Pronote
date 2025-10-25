import { useState, useEffect } from 'react'

function DashboardProfesseur({ user, token, onLogout }) {
  const [activeTab, setActiveTab] = useState('classes')
  const [classes, setClasses] = useState([])
  const [matieres, setMatieres] = useState([])
  const [eleves, setEleves] = useState([])
  const [showAddNote, setShowAddNote] = useState(false)
  const [showAddDevoir, setShowAddDevoir] = useState(false)
  const [selectedEleve, setSelectedEleve] = useState('')
  const [noteForm, setNoteForm] = useState({
    eleve_id: '',
    matiere_id: '',
    note: '',
    sur: '20',
    coefficient: '1',
    date: new Date().toISOString().split('T')[0],
    commentaire: ''
  })
  const [devoirForm, setDevoirForm] = useState({
    matiere_id: '',
    classe_id: '',
    titre: '',
    description: '',
    date_donnee: new Date().toISOString().split('T')[0],
    date_rendu: ''
  })

  useEffect(() => {
    loadClasses()
    loadMatieres()
    loadEleves()
  }, [token])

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

  const handleAddNote = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/professeur/note', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(noteForm)
      })
      
      if (response.ok) {
        alert('Note ajoutée avec succès')
        setShowAddNote(false)
        setNoteForm({
          eleve_id: '',
          matiere_id: '',
          note: '',
          sur: '20',
          coefficient: '1',
          date: new Date().toISOString().split('T')[0],
          commentaire: ''
        })
      }
    } catch (error) {
      alert('Erreur lors de l\'ajout de la note')
    }
  }

  const handleAddDevoir = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/professeur/devoir', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(devoirForm)
      })
      
      if (response.ok) {
        alert('Devoir ajouté avec succès')
        setShowAddDevoir(false)
        setDevoirForm({
          matiere_id: '',
          classe_id: '',
          titre: '',
          description: '',
          date_donnee: new Date().toISOString().split('T')[0],
          date_rendu: ''
        })
      }
    } catch (error) {
      alert('Erreur lors de l\'ajout du devoir')
    }
  }

  return (
    <div>
      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>👨‍🏫 Espace Professeur</h1>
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
            className={activeTab === 'classes' ? 'active' : ''} 
            onClick={() => setActiveTab('classes')}
          >
            📚 Classes
          </button>
          <button 
            className={activeTab === 'notes' ? 'active' : ''} 
            onClick={() => setActiveTab('notes')}
          >
            ✏️ Saisir une note
          </button>
          <button 
            className={activeTab === 'devoirs' ? 'active' : ''} 
            onClick={() => setActiveTab('devoirs')}
          >
            📝 Ajouter un devoir
          </button>
        </div>
      </div>

      <div className="container">
        {activeTab === 'classes' && (
          <div>
            <div className="card">
              <h2>📚 Mes Classes</h2>
              <table>
                <thead>
                  <tr>
                    <th>Classe</th>
                    <th>Niveau</th>
                    <th>Année scolaire</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map(classe => (
                    <tr key={classe.id}>
                      <td><strong>{classe.nom}</strong></td>
                      <td>{classe.niveau}</td>
                      <td>{classe.annee_scolaire}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h2>🎓 Liste des élèves</h2>
              <table>
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Prénom</th>
                    <th>Classe</th>
                  </tr>
                </thead>
                <tbody>
                  {eleves.map(eleve => (
                    <tr key={eleve.id}>
                      <td>{eleve.nom}</td>
                      <td>{eleve.prenom}</td>
                      <td><span className="badge badge-info">{eleve.classe_nom}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="card">
            <h2>✏️ Saisir une note</h2>
            <form onSubmit={handleAddNote}>
              <div className="form-group">
                <label>Élève</label>
                <select
                  value={noteForm.eleve_id}
                  onChange={(e) => setNoteForm({...noteForm, eleve_id: e.target.value})}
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
                <label>Matière</label>
                <select
                  value={noteForm.matiere_id}
                  onChange={(e) => setNoteForm({...noteForm, matiere_id: e.target.value})}
                  required
                >
                  <option value="">Sélectionner une matière</option>
                  {matieres.map(matiere => (
                    <option key={matiere.id} value={matiere.id}>
                      {matiere.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Note</label>
                  <input
                    type="number"
                    step="0.25"
                    value={noteForm.note}
                    onChange={(e) => setNoteForm({...noteForm, note: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Sur</label>
                  <input
                    type="number"
                    value={noteForm.sur}
                    onChange={(e) => setNoteForm({...noteForm, sur: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Coefficient</label>
                  <input
                    type="number"
                    step="0.5"
                    value={noteForm.coefficient}
                    onChange={(e) => setNoteForm({...noteForm, coefficient: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={noteForm.date}
                  onChange={(e) => setNoteForm({...noteForm, date: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Commentaire (optionnel)</label>
                <textarea
                  value={noteForm.commentaire}
                  onChange={(e) => setNoteForm({...noteForm, commentaire: e.target.value})}
                  rows="3"
                />
              </div>

              <button type="submit" className="btn btn-success">
                Enregistrer la note
              </button>
            </form>
          </div>
        )}

        {activeTab === 'devoirs' && (
          <div className="card">
            <h2>📝 Ajouter un devoir</h2>
            <form onSubmit={handleAddDevoir}>
              <div className="form-group">
                <label>Classe</label>
                <select
                  value={devoirForm.classe_id}
                  onChange={(e) => setDevoirForm({...devoirForm, classe_id: e.target.value})}
                  required
                >
                  <option value="">Sélectionner une classe</option>
                  {classes.map(classe => (
                    <option key={classe.id} value={classe.id}>
                      {classe.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Matière</label>
                <select
                  value={devoirForm.matiere_id}
                  onChange={(e) => setDevoirForm({...devoirForm, matiere_id: e.target.value})}
                  required
                >
                  <option value="">Sélectionner une matière</option>
                  {matieres.map(matiere => (
                    <option key={matiere.id} value={matiere.id}>
                      {matiere.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Titre</label>
                <input
                  type="text"
                  value={devoirForm.titre}
                  onChange={(e) => setDevoirForm({...devoirForm, titre: e.target.value})}
                  placeholder="Ex: Exercices page 45-46"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={devoirForm.description}
                  onChange={(e) => setDevoirForm({...devoirForm, description: e.target.value})}
                  rows="4"
                  placeholder="Détails du devoir..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Date donnée</label>
                  <input
                    type="date"
                    value={devoirForm.date_donnee}
                    onChange={(e) => setDevoirForm({...devoirForm, date_donnee: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Date de rendu</label>
                  <input
                    type="date"
                    value={devoirForm.date_rendu}
                    onChange={(e) => setDevoirForm({...devoirForm, date_rendu: e.target.value})}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-success">
                Ajouter le devoir
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardProfesseur
