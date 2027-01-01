/* Le poids des joueurs sur le monde : gros ordres de bourse, bannissement, régimes, révoltes. Ajouté au Moteur. */
const { borne, arr, euro, chance, un, non, rond } = require('./commun.js'), { fait } = require('./vie.js'), { MARCHES } = require('./tables.js');
/* taille de départ de chaque marché, en milliards d'euros */
const TAILLES = { monde: 60000, europe: 12000, tech: 15000, obligations: 40000, immobilier: 1500, or: 14000, energie: 4000, crypto: 1200, ether: 300 }, POIDS = 2;
const REGIMES = { democratie: 'Démocratie', autoritaire: 'Pouvoir absolu', monarchie: 'Monarchie' };

const Puissance = {
  /* ---------- bourse : le prix suit le nombre de parts achetées, donc un aller-retour seul ne rapporte rien ---------- */
  parts_(id) { const x = this.marches()[id]; return x.parts ??= Math.round(TAILLES[id] * 1e9 / x.v); },
  tailleMarche(id) { return this.parts_(id) * this.marches()[id].v; },
  ordre(p, id, v) {
    const M = this.marches()[id], N = this.parts_(id), C = N * M.v, t = p.titres[id] ??= { n: 0, cout: 0 }, avant = M.v; let n, recu = 0;
    if (v > 0) { n = N / POIDS * Math.log1p(POIDS * v / C) * .997; M.v = Math.max(.01, M.v * (1 + POIDS * v / C)); t.n += n; t.cout += v; }
    else { const tout = -v, vaut = x => C / POIDS * (1 - Math.exp(-POIDS * x / N)); n = vaut(t.n) <= tout ? t.n : Math.min(t.n, -N / POIDS * Math.log(Math.max(1e-9, 1 - POIDS * tout / C))); recu = vaut(n); M.v = Math.max(.01, M.v * Math.exp(-POIDS * n / N)); }
    if (Math.abs(M.v / avant - 1) > 1e-4) M.h[M.h.length - 1] = [M.h.at(-1)[0], arr(M.v, 4)]; const pct = (M.v / avant - 1) * 100, part = t.n / N * 100;
    if (Math.abs(pct) >= 3) { const qui = p.notoriete > 25 || part > 5 ? this.nomDe(p) : 'Un investisseur inconnu'; this.nouvelle(`${MARCHES[id][0]} : ${pct > 0 ? 'le cours bondit' : 'le cours s’effondre'} de ${Math.abs(pct).toFixed(0)} %`, [], `${qui} ${pct > 0 ? 'achète massivement' : 'vend massivement'}.`); if (qui !== 'Un investisseur inconnu') { p.notoriete = arr(borne(p.notoriete + 4), 1); p.influence = arr(borne(p.influence + Math.min(6, Math.abs(pct) / 8)), 1); } }
    return { n, recu, pct, part };
  },
  /* la gérante ou un événement peuvent aussi bouger un cours */
  secoue(id, pct) { const M = this.marches()[id]; if (!M) return; M.v = arr(Math.max(.01, M.v * (1 + borne(pct, -60, 80) / 100)), 4); M.h[M.h.length - 1] = [M.h.at(-1)[0], M.v]; return `${MARCHES[id][0]} ${pct > 0 ? '+' : ''}${Math.round(borne(pct, -60, 80))} %`; },

  /* ---------- pouvoir sur les joueurs ---------- */
  dur(c) { return ['autoritaire', 'monarchie'].includes(c.regime); },
  titreChef(p, c) { return c.regime === 'monarchie' ? (p.sexe === 'f' ? 'Reine' : 'Roi') : c.regime === 'autoritaire' ? 'Chef suprême' : 'chef de l’État'; },
  banni(p, pays) { return !!this.pays(pays)?.bannis?.some(b => b.id === p.id); },
  bannis_(p) { return this.m.liste('pays').filter(c => c.bannis?.some(b => b.id === p.id)).map(c => c.nom); },
  passe_(p, pays) { if (pays !== p.pays && this.banni(p, pays)) non(`Vous êtes banni de ce pays (${this.pays(pays).nom}).`); },
  bannir(q, c, par) { (c.bannis ??= []).push({ id: q.id, par: par?.id, j: this.jour }); this.m.touche('pays', c, 'Bannissement'); if (q.pays !== c.id) return; const V = this.monde.villes.map((v, i) => [v, v.id ?? i]).filter(([v]) => v.pop > 4e5).map(([v, id]) => [id, this.controle(v.zone), this.km(q.ville, id)]).filter(([, pays]) => pays !== c.id && !this.banni(q, pays) && this.vivant(this.pays(pays))).sort((a, b) => a[2] - b[2])[0]; if (!V) return; if (q.metier?.salaire) this.quitteEmploi(q, 'Banni du pays', false); if (q.poste) this.quittePoste(q); q.candidat = null; q.formation = null; q.offres = []; const m2 = 20; this.installe(q, { statut: 'loue', type: 'studio', m2, loyer: this.loyer(V[0], m2), quartier: 'populaire', etat: 50, ville: V[0] }); q.annonces = []; return this.ville(V[0]).nom; },
  /* ---------- régimes ---------- */
  change_(c, p, r) { c.regime = r; for (const a of this.m.liste('agenda')) if (!a.fait && a.genre === 'election' && a.niveau === 5 && a.pays === c.id) { a.fait = 1; this.m.touche('agenda', a); } for (const q of this.m.liste('personnes')) if (q.candidat?.niveau === 5 && q.pays === c.id) { q.candidat = null; this.m.touche('personnes', q); } c.trone = r === 'monarchie' ? p.id : null; p.poste.titre = this.titreChef(p, c); p.poste.fin = this.jour + (r === 'democratie' ? 730 : 36500); if (r === 'democratie') this.agenda({ jour: this.jour + 730, titre: `Élection à la tête du pays (${c.nom})`, genre: 'election', pays: c.id, niveau: 5, public: 1 }); this.m.touche('pays', c, 'Régime'); this.m.touche('personnes', p); },
  renverse(p, c) { this.changeChef(c, null, 'révolte'); c.regime = 'democratie'; c.trone = null; c.opinion = 55; p.poste = null; p.influence = borne(p.influence * .45); p.reputation = borne(p.reputation - 15); const ou = this.bannir(p, c); this.chronique(p, `Renversé${p.sexe === 'f' ? 'e' : ''} par la rue.`, 'politique'); this.nouvelle(`${c.nom} : ${this.nomDe(p)} fuit le pays`, [c.id], 'La foule est entrée dans le palais.'); this.m.touche('personnes', p); return { t: `La foule entre dans le palais. Un avion vous dépose${ou ? ` près de ${ou}` : ' à l’étranger'}.`, v: -1 }; },
  succede(v, q) { const c = this.m.liste('pays').find(c => c.regime === 'monarchie' && c.trone === v.id); if (!c) return; if (q.pays !== c.id) { const g = this.monde.villes.map((w, i) => [w.id ?? i, w]).filter(([, w]) => this.controle(w.zone) === c.id).sort((a, b) => b[1].pop - a[1].pop)[0]; if (!g) return; q.ville = g[0]; q.pays = c.id; } this.prendPoste(q, 5); c.trone = q.id; q.poste.titre = this.titreChef(q, c); q.poste.fin = this.jour + 36500; this.nouvelle(`${c.nom} : ${this.nomDe(q)} monte sur le trône`, [c.id]); },
  moisPuissance(p, k, faits) { for (const s of p.statuts ?? []) if (s.fin && s.fin <= this.jour) { p.statuts = p.statuts.filter(x => x !== s); faits.push(fait('vie', `Fin : ${s.t.toLowerCase()}.`)); } if (p.poste?.niveau !== 5) return; const c = this.pays(p.poste.pays); if (this.dur(c)) { p.capital = borne((p.capital ?? 0) + 2 * k, 0, 200); c.opinion = arr(borne(c.opinion - .5 * k), 1); } if (c.opinion < 24 && chance((24 - c.opinion) * 1.3 * k)) faits.push(fait('politique', this.renverse(p, c).t, -1)); else if (c.opinion < 32) faits.push(fait('politique', 'Le pays gronde. Si l’opinion tombe encore, il vous renversera.', -1)); },

  pibE_(c) { return (c.pib ?? 1) * (c.pib > 1e7 ? 1 : 1e9); },

};
/* effets ajoutés à la liste fermée */
const EFFETS2 = {
  opinion: { aide: 'opinion d’un pays envers son dirigeant : cible = pays, valeur −20 à 20', fait(p, e) { const c = this.paysDe(e.cible) ?? this.pays(p.pays); c.opinion = borne(c.opinion + borne(e.valeur, -20, 20)); this.m.touche('pays', c); return `Opinion (${c.nom}) ${e.valeur > 0 ? '+' : '−'}${Math.abs(Math.round(borne(e.valeur, -20, 20)))}`; } },
  nomination: { aide: 'donne un mandat sans élection : valeur = niveau 1 à 5 (4 ministre, 5 chef de l’État)', fait(p, e) { const n = Math.round(borne(e.valeur, 1, 5)); if (this.age(p) < 18) return; this.prendPoste(p, n); return `Vous devenez ${p.poste.titre}`; } },
  marche: { aide: `fait bouger un cours pour tous : cible = ${Object.keys(TAILLES).join(', ')} ; valeur −60 à 80 (%)`, fait(p, e) { return this.secoue(Object.hasOwn(TAILLES, e.cible) ? e.cible : 'monde', e.valeur); } },
  nouvelle: { aide: 'une information que tous les joueurs liront : cible = titre, texte = une phrase', fait(p, e) { if (!e.cible) return; this.nouvelle(String(e.cible).slice(0, 110), [p.pays], String(e.texte).slice(0, 220)); return 'Le monde en parle'; } },
  regime: { aide: 'régime du pays du joueur : cible = democratie, autoritaire ou monarchie (il en devient le chef)', fait(p, e) { if (!Object.hasOwn(REGIMES, e.cible)) return; const c = this.pays(p.pays); if (p.poste?.niveau !== 5) this.prendPoste(p, 5); this.change_(c, p, e.cible); return `${c.nom} : ${REGIMES[e.cible].toLowerCase()}`; } },
  bannir: { aide: 'le joueur est chassé du pays où il vit et ne peut plus y revenir', fait(p) { const c = this.pays(p.pays), ou = this.bannir(p, c); return ou ? `Banni (${c.nom}), vous voilà à ${ou}` : null; } }, retour: { aide: 'lève un bannissement : cible = pays', fait(p, e) { const c = this.paysDe(e.cible); if (!c?.bannis) return; c.bannis = c.bannis.filter(b => b.id !== p.id); this.m.touche('pays', c); return `Vous pouvez revenir (${c.nom})`; } },
  liberation: { aide: 'le joueur sort de prison ou n’est plus recherché', fait(p) { if (!this.detenu(p) && !p.cavale) return; p.prison = this.jour; p.peine = p.taule = p.cavale = null; return 'Vous êtes libre'; } },
  statut: { aide: 'ce que rien d’autre ne permet : un titre, un bien, un pacte, un secret, une malédiction. cible = nom court, texte = ce que ça change, valeur = euros par mois (+ ou −, 0 sinon), detail = durée en mois (vide = pour toujours)', fait(p, e) { const t = String(e.cible).slice(0, 60); if (!t) return; const max = Math.max(3000, this.revenus(p) * 2, this.fortune(p) * .02), v = Math.round(borne(e.valeur, -max, max)), m = parseInt(e.detail); p.statuts = [...(p.statuts ?? []).filter(s => s.t !== t), { t, d: String(e.texte).slice(0, 160), v, j: this.jour, fin: m > 0 ? this.jour + Math.round(Math.min(600, m) * 30.4) : undefined }].slice(-12); return `${t}${v ? ` (${v > 0 ? '+' : ''}${euro(v)} par mois)` : ''}`; } },
  fin_statut: { aide: 'retire un statut : cible = son nom', fait(p, e) { const s = p.statuts?.find(s => s.t.toLowerCase() === String(e.cible).toLowerCase()); if (!s) return; p.statuts = p.statuts.filter(x => x !== s); return `Fin : ${s.t}`; } },
};
module.exports = { Puissance, EFFETS2, TAILLES };
