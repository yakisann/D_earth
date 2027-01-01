/* Base de données : un fichier SQLite par serveur. Chaque changement est écrit aussitôt, et noté dans le journal (qui, quoi, avant, après, pourquoi). */
const { DatabaseSync } = require('node:sqlite');
const TABLES = ['joueurs', 'personnes', 'liens', 'chroniques', 'entreprises', 'pays', 'territoires', 'relations', 'guerres', 'actions', 'conscience', 'agenda', 'situations', 'syntheses', 'nouvelles', 'fils'];
/* champs dont on garde l'avant et l'après */
const SUIVIS = { personnes: ['argent', 'metier', 'poste', 'ville', 'sante', 'reputation', 'influence', 'popularite', 'couple', 'mort', 'niveauVie'], liens: ['lien', 'role'], entreprises: ['caisse', 'dirigeant', 'effectif', 'notoriete', 'satisfaction', 'fermee', 'sites'], pays: ['dirigeant', 'opinion', 'croissance', 'chomage', 'inflation', 'dette', 'soldats', 'tension'], territoires: ['controle', 'legal', 'nom', 'coupe'], relations: ['v'], guerres: ['fin', 'front'], joueurs: [], agenda: ['fait'] };

class Base {
  constructor(fichier) {
    const db = this.db = new DatabaseSync(fichier);
    db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; CREATE TABLE IF NOT EXISTS parties(id TEXT PRIMARY KEY, code TEXT, nom TEXT, etat TEXT, jour INTEGER, maj TEXT, d TEXT); CREATE TABLE IF NOT EXISTS journal(n INTEGER PRIMARY KEY, partie TEXT, jour INTEGER, quand TEXT, objet TEXT, id TEXT, champ TEXT, avant TEXT, apres TEXT, cause TEXT); CREATE INDEX IF NOT EXISTS j1 ON journal(partie, objet, id); CREATE TABLE IF NOT EXISTS reglages(cle TEXT PRIMARY KEY, v TEXT);');
    this.ecrit = {}; for (const t of TABLES) { db.exec(`CREATE TABLE IF NOT EXISTS ${t}(partie TEXT, id TEXT, jour INTEGER, nom TEXT, d TEXT, PRIMARY KEY(partie,id))`); this.ecrit[t] = db.prepare(`INSERT INTO ${t}(partie,id,jour,nom,d) VALUES(?,?,?,?,?) ON CONFLICT(partie,id) DO UPDATE SET jour=excluded.jour, nom=excluded.nom, d=excluded.d`); }
    this.note = db.prepare('INSERT INTO journal(partie,jour,quand,objet,id,champ,avant,apres,cause) VALUES(?,?,?,?,?,?,?,?,?)');
    this.enregistre = db.prepare('INSERT INTO parties(id,code,nom,etat,jour,maj,d) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET code=excluded.code, nom=excluded.nom, etat=excluded.etat, jour=excluded.jour, maj=excluded.maj, d=excluded.d');
  }
  reglage(c, v) { if (v === undefined) { const r = this.db.prepare('SELECT v FROM reglages WHERE cle=?').get(c); return r && JSON.parse(r.v); } this.db.prepare('INSERT INTO reglages VALUES(?,?) ON CONFLICT(cle) DO UPDATE SET v=excluded.v').run(c, JSON.stringify(v)); return v; }
  parties() { return this.db.prepare('SELECT id,code,nom,etat,jour,maj,d FROM parties ORDER BY maj DESC').all(); }
  charge(partie) { const o = {}; for (const t of TABLES) o[t] = new Map(this.db.prepare(`SELECT id,d FROM ${t} WHERE partie=? ORDER BY rowid`).all(partie).map(r => [r.id, JSON.parse(r.d)])); return o; }
  journal(partie, objet, id, n = 60) { return this.db.prepare('SELECT jour,champ,avant,apres,cause FROM journal WHERE partie=? AND objet=? AND id=? ORDER BY n DESC LIMIT ?').all(partie, objet, id, n); }
}

/* Une partie en mémoire : on lit et on modifie les objets, les changements partent en base par lots de quelques millisecondes. */
class Magasin {
  constructor(base, id, infos) { this.base = base; this.id = id; this.p = infos; this.t = base.charge(id); this.sale = new Map(); this.avant = new Map(); this.cause = ''; for (const t of TABLES) for (const [k, o] of this.t[t]) this.photo(t, k, o); this.sales = false; }
  photo(t, k, o) { if (SUIVIS[t]) this.avant.set(t + k, SUIVIS[t].map(c => JSON.stringify(o[c]))); }
  lire(t, id) { return this.t[t].get(String(id)); }
  liste(t) { return [...this.t[t].values()]; }
  id_(t) { this.p.seq = (this.p.seq ?? 0) + 1; return t[0] + this.p.seq.toString(36); }
  pose(t, o, cause) { o.id ??= this.id_(t); this.t[t].set(String(o.id), o); return this.touche(t, o, cause), o; }
  touche(t, o, cause) { const k = t + '|' + o.id; if (!this.sale.has(k) || cause) this.sale.set(k, [t, o, cause ?? this.cause]); this.plan(); this.change?.(); return o; }
  plan() { if (!this.sales) { this.sales = true; setTimeout(() => this.vider(), 40); } }
  vider() {
    this.sales = false; const b = this.base, quand = new Date().toISOString(); b.db.exec('BEGIN');
    try {
      for (const [t, o, cause] of this.sale.values()) { b.ecrit[t].run(this.id, String(o.id), this.p.jour ?? 0, String(o.nom ?? o.titre ?? '').slice(0, 120), JSON.stringify(o)); if (SUIVIS[t]) { const a = this.avant.get(t + o.id), n = SUIVIS[t].map(c => JSON.stringify(o[c])); SUIVIS[t].forEach((c, i) => { if (a?.[i] !== n[i] && n[i] !== undefined) b.note.run(this.id, this.p.jour ?? 0, quand, t, String(o.id), c, a?.[i] ?? null, n[i], cause || ''); }); this.avant.set(t + o.id, n); } }
      this.sale.clear(); b.enregistre.run(this.id, this.p.code, this.p.nom, this.p.etat, this.p.jour ?? 0, quand, JSON.stringify(this.p)); b.db.exec('COMMIT');
    } catch (e) { b.db.exec('ROLLBACK'); throw e; }
  }
}
module.exports = { Base, Magasin, TABLES };
