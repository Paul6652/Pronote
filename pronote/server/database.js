const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');

const db = new Database(path.join(__dirname, 'pronote.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    nom TEXT NOT NULL,
    prenom TEXT NOT NULL,
    email TEXT,
    telephone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT UNIQUE NOT NULL,
    niveau TEXT NOT NULL,
    annee_scolaire TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS matieres (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    coefficient REAL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS salles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT UNIQUE NOT NULL,
    batiment TEXT,
    capacite INTEGER
  );

  CREATE TABLE IF NOT EXISTS emploi_temps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    classe_id INTEGER NOT NULL,
    matiere_id INTEGER NOT NULL,
    professeur_id INTEGER NOT NULL,
    salle_id INTEGER NOT NULL,
    jour TEXT NOT NULL,
    heure_debut TEXT NOT NULL,
    heure_fin TEXT NOT NULL,
    FOREIGN KEY (classe_id) REFERENCES classes(id),
    FOREIGN KEY (matiere_id) REFERENCES matieres(id),
    FOREIGN KEY (professeur_id) REFERENCES users(id),
    FOREIGN KEY (salle_id) REFERENCES salles(id)
  );

  CREATE TABLE IF NOT EXISTS eleves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    classe_id INTEGER NOT NULL,
    date_naissance DATE,
    adresse TEXT,
    parent_id INTEGER,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (classe_id) REFERENCES classes(id),
    FOREIGN KEY (parent_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS professeurs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    specialite TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eleve_id INTEGER NOT NULL,
    matiere_id INTEGER NOT NULL,
    note REAL NOT NULL,
    sur REAL DEFAULT 20,
    coefficient REAL DEFAULT 1,
    date DATE NOT NULL,
    commentaire TEXT,
    professeur_id INTEGER NOT NULL,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    FOREIGN KEY (matiere_id) REFERENCES matieres(id),
    FOREIGN KEY (professeur_id) REFERENCES professeurs(id)
  );

  CREATE TABLE IF NOT EXISTS absences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eleve_id INTEGER NOT NULL,
    date DATE NOT NULL,
    heure_debut TEXT NOT NULL,
    heure_fin TEXT NOT NULL,
    justifiee BOOLEAN DEFAULT 0,
    motif TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id)
  );

  CREATE TABLE IF NOT EXISTS retards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eleve_id INTEGER NOT NULL,
    date DATE NOT NULL,
    heure TEXT NOT NULL,
    duree_minutes INTEGER NOT NULL,
    justifie BOOLEAN DEFAULT 0,
    motif TEXT,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id)
  );

  CREATE TABLE IF NOT EXISTS devoirs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    matiere_id INTEGER NOT NULL,
    classe_id INTEGER NOT NULL,
    professeur_id INTEGER NOT NULL,
    titre TEXT NOT NULL,
    description TEXT,
    date_donnee DATE NOT NULL,
    date_rendu DATE NOT NULL,
    FOREIGN KEY (matiere_id) REFERENCES matieres(id),
    FOREIGN KEY (classe_id) REFERENCES classes(id),
    FOREIGN KEY (professeur_id) REFERENCES professeurs(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expediteur_id INTEGER NOT NULL,
    destinataire_id INTEGER NOT NULL,
    sujet TEXT NOT NULL,
    contenu TEXT NOT NULL,
    date_envoi DATETIME DEFAULT CURRENT_TIMESTAMP,
    lu BOOLEAN DEFAULT 0,
    FOREIGN KEY (expediteur_id) REFERENCES users(id),
    FOREIGN KEY (destinataire_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS sanctions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eleve_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    date DATE NOT NULL,
    duree TEXT,
    created_by INTEGER NOT NULL,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS bulletins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eleve_id INTEGER NOT NULL,
    periode TEXT NOT NULL,
    annee_scolaire TEXT NOT NULL,
    moyenne_generale REAL,
    appreciation_generale TEXT,
    FOREIGN KEY (eleve_id) REFERENCES eleves(id)
  );
`);

async function initDatabase() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  try {
    db.prepare('INSERT INTO users (username, password, role, nom, prenom, email) VALUES (?, ?, ?, ?, ?, ?)').run(
      'admin',
      hashedPassword,
      'admin',
      'Administrateur',
      'Système',
      'admin@pronote.fr'
    );

    const vieScoPassword = await bcrypt.hash('viescolaire123', 10);
    db.prepare('INSERT INTO users (username, password, role, nom, prenom, email) VALUES (?, ?, ?, ?, ?, ?)').run(
      'viescolaire',
      vieScoPassword,
      'viescolaire',
      'Scolaire',
      'Vie',
      'viescolaire@pronote.fr'
    );

    db.prepare('INSERT INTO classes (nom, niveau, annee_scolaire) VALUES (?, ?, ?)').run('3ème A', '3ème', '2024-2025');
    db.prepare('INSERT INTO classes (nom, niveau, annee_scolaire) VALUES (?, ?, ?)').run('3ème B', '3ème', '2024-2025');
    db.prepare('INSERT INTO classes (nom, niveau, annee_scolaire) VALUES (?, ?, ?)').run('4ème A', '4ème', '2024-2025');

    db.prepare('INSERT INTO matieres (nom, code, coefficient) VALUES (?, ?, ?)').run('Mathématiques', 'MATH', 3);
    db.prepare('INSERT INTO matieres (nom, code, coefficient) VALUES (?, ?, ?)').run('Français', 'FR', 3);
    db.prepare('INSERT INTO matieres (nom, code, coefficient) VALUES (?, ?, ?)').run('Histoire-Géographie', 'HG', 2);
    db.prepare('INSERT INTO matieres (nom, code, coefficient) VALUES (?, ?, ?)').run('Anglais', 'ANG', 2);
    db.prepare('INSERT INTO matieres (nom, code, coefficient) VALUES (?, ?, ?)').run('Sciences Physiques', 'PHY', 2);
    db.prepare('INSERT INTO matieres (nom, code, coefficient) VALUES (?, ?, ?)').run('SVT', 'SVT', 2);
    db.prepare('INSERT INTO matieres (nom, code, coefficient) VALUES (?, ?, ?)').run('EPS', 'EPS', 1);

    db.prepare('INSERT INTO salles (nom, batiment, capacite) VALUES (?, ?, ?)').run('Salle 101', 'A', 30);
    db.prepare('INSERT INTO salles (nom, batiment, capacite) VALUES (?, ?, ?)').run('Salle 102', 'A', 30);
    db.prepare('INSERT INTO salles (nom, batiment, capacite) VALUES (?, ?, ?)').run('Labo Sciences', 'B', 24);
    db.prepare('INSERT INTO salles (nom, batiment, capacite) VALUES (?, ?, ?)').run('Gymnase', 'C', 40);

    const profPassword = await bcrypt.hash('prof123', 10);
    const profMath = db.prepare('INSERT INTO users (username, password, role, nom, prenom, email) VALUES (?, ?, ?, ?, ?, ?)').run(
      'prof.dupont',
      profPassword,
      'professeur',
      'Dupont',
      'Marie',
      'marie.dupont@pronote.fr'
    );
    db.prepare('INSERT INTO professeurs (user_id, specialite) VALUES (?, ?)').run(profMath.lastInsertRowid, 'Mathématiques');

    const profFr = db.prepare('INSERT INTO users (username, password, role, nom, prenom, email) VALUES (?, ?, ?, ?, ?, ?)').run(
      'prof.martin',
      profPassword,
      'professeur',
      'Martin',
      'Jean',
      'jean.martin@pronote.fr'
    );
    db.prepare('INSERT INTO professeurs (user_id, specialite) VALUES (?, ?)').run(profFr.lastInsertRowid, 'Français');

    const parentPassword = await bcrypt.hash('parent123', 10);
    const parent1 = db.prepare('INSERT INTO users (username, password, role, nom, prenom, email, telephone) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      'parent.bernard',
      parentPassword,
      'parent',
      'Bernard',
      'Sophie',
      'sophie.bernard@email.com',
      '0601020304'
    );

    const elevePassword = await bcrypt.hash('eleve123', 10);
    const eleve1 = db.prepare('INSERT INTO users (username, password, role, nom, prenom, email) VALUES (?, ?, ?, ?, ?, ?)').run(
      'eleve.bernard',
      elevePassword,
      'eleve',
      'Bernard',
      'Lucas',
      'lucas.bernard@eleve.fr'
    );
    db.prepare('INSERT INTO eleves (user_id, classe_id, date_naissance, parent_id) VALUES (?, ?, ?, ?)').run(
      eleve1.lastInsertRowid,
      1,
      '2010-05-15',
      parent1.lastInsertRowid
    );

    const eleve2 = db.prepare('INSERT INTO users (username, password, role, nom, prenom, email) VALUES (?, ?, ?, ?, ?, ?)').run(
      'eleve.martin',
      elevePassword,
      'eleve',
      'Martin',
      'Emma',
      'emma.martin@eleve.fr'
    );
    db.prepare('INSERT INTO eleves (user_id, classe_id, date_naissance, parent_id) VALUES (?, ?, ?, ?)').run(
      eleve2.lastInsertRowid,
      1,
      '2010-08-22',
      parent1.lastInsertRowid
    );

    db.prepare(`INSERT INTO emploi_temps (classe_id, matiere_id, professeur_id, salle_id, jour, heure_debut, heure_fin) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`).run(1, 1, 1, 1, 'Lundi', '08:00', '09:00');
    db.prepare(`INSERT INTO emploi_temps (classe_id, matiere_id, professeur_id, salle_id, jour, heure_debut, heure_fin) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`).run(1, 2, 2, 2, 'Lundi', '09:00', '10:00');
    db.prepare(`INSERT INTO emploi_temps (classe_id, matiere_id, professeur_id, salle_id, jour, heure_debut, heure_fin) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`).run(1, 1, 1, 1, 'Mardi', '10:00', '11:00');

    console.log('✅ Base de données initialisée avec succès');
    console.log('📝 Comptes créés:');
    console.log('   Admin: username=admin, password=admin123');
    console.log('   Vie Scolaire: username=viescolaire, password=viescolaire123');
    console.log('   Professeur: username=prof.dupont, password=prof123');
    console.log('   Parent: username=parent.bernard, password=parent123');
    console.log('   Élève: username=eleve.bernard, password=eleve123');
  } catch (error) {
    if (error.message.includes('UNIQUE constraint')) {
      console.log('ℹ️ Base de données déjà initialisée');
    } else {
      throw error;
    }
  }
}

initDatabase();

module.exports = db;
