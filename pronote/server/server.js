const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('./database');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'pronote-secret-key-2024';

app.use(cors());
app.use(express.json());

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Token manquant' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    
    if (!user) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    
    const token = jwt.sign({ 
      id: user.id, 
      username: user.username, 
      role: user.role,
      nom: user.nom,
      prenom: user.prenom
    }, JWT_SECRET, { expiresIn: '24h' });
    
    res.json({ 
      token, 
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.get('/api/me', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT id, username, role, nom, prenom, email FROM users WHERE id = ?').get(req.user.id);
  res.json(user);
});

app.get('/api/classes', authMiddleware, (req, res) => {
  const classes = db.prepare('SELECT * FROM classes ORDER BY niveau, nom').all();
  res.json(classes);
});

app.get('/api/matieres', authMiddleware, (req, res) => {
  const matieres = db.prepare('SELECT * FROM matieres ORDER BY nom').all();
  res.json(matieres);
});

app.get('/api/emploi-temps/:classeId', authMiddleware, (req, res) => {
  const emploiTemps = db.prepare(`
    SELECT et.*, m.nom as matiere_nom, m.code as matiere_code,
           u.nom as prof_nom, u.prenom as prof_prenom,
           s.nom as salle_nom
    FROM emploi_temps et
    JOIN matieres m ON et.matiere_id = m.id
    JOIN users u ON et.professeur_id = u.id
    JOIN salles s ON et.salle_id = s.id
    WHERE et.classe_id = ?
    ORDER BY 
      CASE et.jour
        WHEN 'Lundi' THEN 1
        WHEN 'Mardi' THEN 2
        WHEN 'Mercredi' THEN 3
        WHEN 'Jeudi' THEN 4
        WHEN 'Vendredi' THEN 5
        WHEN 'Samedi' THEN 6
      END,
      et.heure_debut
  `).all(req.params.classeId);
  
  res.json(emploiTemps);
});

app.get('/api/eleve/info', authMiddleware, (req, res) => {
  if (req.user.role !== 'eleve') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  const eleve = db.prepare(`
    SELECT e.*, c.nom as classe_nom, c.niveau,
           p.nom as parent_nom, p.prenom as parent_prenom, p.telephone as parent_tel
    FROM eleves e
    JOIN classes c ON e.classe_id = c.id
    LEFT JOIN users p ON e.parent_id = p.id
    WHERE e.user_id = ?
  `).get(req.user.id);
  
  res.json(eleve);
});

app.get('/api/eleve/notes', authMiddleware, (req, res) => {
  if (req.user.role !== 'eleve' && req.user.role !== 'parent') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  let eleveId;
  if (req.user.role === 'eleve') {
    const eleve = db.prepare('SELECT id FROM eleves WHERE user_id = ?').get(req.user.id);
    eleveId = eleve.id;
  } else {
    const query = req.query.eleve_id;
    if (!query) {
      return res.status(400).json({ error: 'ID élève manquant' });
    }
    
    const eleve = db.prepare('SELECT id FROM eleves WHERE id = ? AND parent_id = ?').get(query, req.user.id);
    if (!eleve) {
      return res.status(403).json({ error: 'Accès refusé à cet élève' });
    }
    eleveId = query;
  }
  
  const notes = db.prepare(`
    SELECT n.*, m.nom as matiere_nom, m.code as matiere_code,
           u.nom as prof_nom, u.prenom as prof_prenom
    FROM notes n
    JOIN matieres m ON n.matiere_id = m.id
    JOIN professeurs p ON n.professeur_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE n.eleve_id = ?
    ORDER BY n.date DESC
  `).all(eleveId);
  
  res.json(notes);
});

app.get('/api/eleve/absences', authMiddleware, (req, res) => {
  if (req.user.role !== 'eleve' && req.user.role !== 'parent') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  let eleveId;
  if (req.user.role === 'eleve') {
    const eleve = db.prepare('SELECT id FROM eleves WHERE user_id = ?').get(req.user.id);
    eleveId = eleve.id;
  } else {
    const query = req.query.eleve_id;
    if (!query) {
      return res.status(400).json({ error: 'ID élève manquant' });
    }
    
    const eleve = db.prepare('SELECT id FROM eleves WHERE id = ? AND parent_id = ?').get(query, req.user.id);
    if (!eleve) {
      return res.status(403).json({ error: 'Accès refusé à cet élève' });
    }
    eleveId = query;
  }
  
  const absences = db.prepare(`
    SELECT * FROM absences
    WHERE eleve_id = ?
    ORDER BY date DESC
  `).all(eleveId);
  
  res.json(absences);
});

app.post('/api/viescolaire/absence', authMiddleware, (req, res) => {
  if (req.user.role !== 'viescolaire' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  const { eleve_id, date, heure_debut, heure_fin, justifiee, motif } = req.body;
  
  const result = db.prepare(`
    INSERT INTO absences (eleve_id, date, heure_debut, heure_fin, justifiee, motif)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(eleve_id, date, heure_debut, heure_fin, justifiee || 0, motif || '');
  
  res.json({ id: result.lastInsertRowid, message: 'Absence enregistrée' });
});

app.get('/api/devoirs/:classeId', authMiddleware, (req, res) => {
  const devoirs = db.prepare(`
    SELECT d.*, m.nom as matiere_nom,
           u.nom as prof_nom, u.prenom as prof_prenom
    FROM devoirs d
    JOIN matieres m ON d.matiere_id = m.id
    JOIN professeurs p ON d.professeur_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE d.classe_id = ?
    ORDER BY d.date_rendu ASC
  `).all(req.params.classeId);
  
  res.json(devoirs);
});

app.post('/api/professeur/devoir', authMiddleware, (req, res) => {
  if (req.user.role !== 'professeur') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  const professeur = db.prepare('SELECT id FROM professeurs WHERE user_id = ?').get(req.user.id);
  const { matiere_id, classe_id, titre, description, date_donnee, date_rendu } = req.body;
  
  const result = db.prepare(`
    INSERT INTO devoirs (matiere_id, classe_id, professeur_id, titre, description, date_donnee, date_rendu)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(matiere_id, classe_id, professeur.id, titre, description, date_donnee, date_rendu);
  
  res.json({ id: result.lastInsertRowid, message: 'Devoir ajouté' });
});

app.post('/api/professeur/note', authMiddleware, (req, res) => {
  if (req.user.role !== 'professeur') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  const professeur = db.prepare('SELECT id FROM professeurs WHERE user_id = ?').get(req.user.id);
  const { eleve_id, matiere_id, note, sur, coefficient, date, commentaire } = req.body;
  
  const result = db.prepare(`
    INSERT INTO notes (eleve_id, matiere_id, note, sur, coefficient, date, commentaire, professeur_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(eleve_id, matiere_id, note, sur || 20, coefficient || 1, date, commentaire || '', professeur.id);
  
  res.json({ id: result.lastInsertRowid, message: 'Note ajoutée' });
});

app.get('/api/messages', authMiddleware, (req, res) => {
  const messages = db.prepare(`
    SELECT m.*, 
           e.nom as expediteur_nom, e.prenom as expediteur_prenom,
           d.nom as destinataire_nom, d.prenom as destinataire_prenom
    FROM messages m
    JOIN users e ON m.expediteur_id = e.id
    JOIN users d ON m.destinataire_id = d.id
    WHERE m.expediteur_id = ? OR m.destinataire_id = ?
    ORDER BY m.date_envoi DESC
  `).all(req.user.id, req.user.id);
  
  res.json(messages);
});

app.post('/api/messages', authMiddleware, (req, res) => {
  const { destinataire_id, sujet, contenu } = req.body;
  
  const result = db.prepare(`
    INSERT INTO messages (expediteur_id, destinataire_id, sujet, contenu)
    VALUES (?, ?, ?, ?)
  `).run(req.user.id, destinataire_id, sujet, contenu);
  
  res.json({ id: result.lastInsertRowid, message: 'Message envoyé' });
});

app.get('/api/users', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'viescolaire') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  const users = db.prepare('SELECT id, username, role, nom, prenom, email FROM users ORDER BY role, nom').all();
  res.json(users);
});

app.get('/api/eleves', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'viescolaire' && req.user.role !== 'professeur') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  const eleves = db.prepare(`
    SELECT e.*, u.nom, u.prenom, c.nom as classe_nom
    FROM eleves e
    JOIN users u ON e.user_id = u.id
    JOIN classes c ON e.classe_id = c.id
    ORDER BY c.nom, u.nom
  `).all();
  
  res.json(eleves);
});

app.get('/api/parent/enfants', authMiddleware, (req, res) => {
  if (req.user.role !== 'parent') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  
  const enfants = db.prepare(`
    SELECT e.*, u.nom, u.prenom, c.nom as classe_nom, c.niveau
    FROM eleves e
    JOIN users u ON e.user_id = u.id
    JOIN classes c ON e.classe_id = c.id
    WHERE e.parent_id = ?
  `).all(req.user.id);
  
  res.json(enfants);
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Serveur Pronote démarré sur le port ${PORT}`);
});
