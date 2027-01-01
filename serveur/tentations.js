/* Ce qui tente : consommation et dépendance, casino et paris, coups à préparer. Volontairement abstrait : des effets sur une vie, jamais un mode d'emploi. Ajouté au Moteur. */
const { borne, entre, ent, un, arr, chance, r, euro, rond, dateFr, non } = require('./commun.js'), { fait } = require('./vie.js');
/* [nom, légal, prix d'une prise, énergie, stress, moral, santé, accroche, phrase] : effets juste après une prise, sans habitude */
const PRODUITS = {
  cafe: ['Café et boissons énergisantes', 1, 4, 8, 3, 0, -.1, .5, 'Un coup de fouet léger.'],
  alcool: ['Alcool', 1, 22, -5, -9, 6, -.5, 1.1, 'La soirée passe, le lendemain aussi.'],
  tabac: ['Tabac', 1, 12, 1, -5, 1, -.5, 2, 'Une pause, vite répétée.'],
  somnifere: ['Somnifères', 1, 15, 11, -4, 0, -.3, 1.5, 'Une vraie nuit, pour une fois.'],
  calmant: ['Anxiolytiques', 1, 18, -3, -15, 2, -.3, 1.8, 'La pression retombe.'],
  cannabis: ['Cannabis', 0, 25, -6, -12, 6, -.5, 1.2, 'Tout ralentit, même vous.'],
  fete: ['Drogues de fête', 0, 45, 8, -6, 17, -1.6, 1.7, 'Une nuit immense.'],
  stimulant: ['Stimulants illégaux', 0, 85, 32, 9, 8, -2, 3, 'La fatigue disparaît. Elle attend dehors.'],
};
const RYTHMES = ['Jamais', 'De temps en temps', 'Chaque semaine', 'Tous les jours'], PRISES = [0, 2, 5, 26], PART = [0, .18, .4, .75];
/* [nom, respect, heures, gain, chance de base, savoir, attention de la police, phrase] */
const COUPS = {
  arnaque: ['Arnaque bien montée', 5, 25, 5500, 46, 'expression', 12, 'Une belle histoire, une cible pressée.'],
  cambriolage: ['Cambriolage', 14, 40, 13000, 40, 'ruse', 20, 'Entrer, sortir, ne croiser personne.'],
  piratage: ['Attaque informatique', 20, 70, 42000, 28, 'technique', 24, 'Aucune porte forcée, beaucoup de traces.'],
  cargaison: ['Cargaison détournée', 34, 90, 95000, 28, 'commandement', 32, 'Un camion qui n’arrivera pas.'],
  casse: ['Le casse du siècle', 58, 220, 850000, 12, 'commandement', 60, 'Un seul essai. Tout le pays en parlera.'],
};
const ROUGES = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]), ROUE = { rouge: ['Rouge', 2, n => ROUGES.has(n)], noir: ['Noir', 2, n => n && !ROUGES.has(n)], pair: ['Pair', 2, n => n && n % 2 === 0], impair: ['Impair', 2, n => n % 2 === 1], d1: ['1 à 12', 3, n => n > 0 && n < 13], d2: ['13 à 24', 3, n => n > 12 && n < 25], d3: ['25 à 36', 3, n => n > 24] };
const SYMB = [['cerise', 6, 5], ['citron', 5, 8], ['cloche', 4, 12], ['trefle', 3, 40], ['diamant', 2, 120], ['sept', 1, 600]];
const TOURNOIS = { bar: ['Tournoi du bar', 50], ville: ['Tournoi régional', 600], grand: ['Grand tournoi', 10000] }, TIRAGE = 2e6;
const points = m => { let s = m.reduce((a, c) => a + (c.v > 10 ? 10 : c.v === 1 ? 11 : c.v), 0), as = m.filter(c => c.v === 1).length; while (s > 21 && as--) s -= 10; return s; };
const carte = () => ({ v: ent(1, 13), c: ent(0, 3) }), majeur = (M, p) => { if (M.age(p) < 18) non('Interdit avant 18 ans.'); };

const Tentations = {
  conso_(p, id) { return (p.conso ??= {})[id] ??= { dep: 0, hab: 0, n: 0 }; },
  prixPrise(p, id) { return Math.max(1, Math.round(PRODUITS[id][2] * this.niveau(this.pays(p.pays)))); },
  risqueSurdose(p, id) { const P = PRODUITS[id], c = this.conso_(p, id); return id === 'cafe' || id === 'tabac' ? 0 : arr(borne((P[1] ? .15 : .8) + Math.max(0, c.n - 1) * P[7] * 2.2 + Math.max(0, 45 - p.sante) * .15, 0, 70), 1); },
  /* ce que les habitudes changent, mois après mois : lu par les jauges */
  effetsConso(p) { const E = { energie: [], stress: [], moral: [], sante: [] }; for (const id in p.conso ?? {}) { if (!PRODUITS[id]) continue; const P = PRODUITS[id], c = p.conso[id], f = PART[c.hab] * borne(1.05 - c.dep / 95, .05, 1), manque = Math.max(0, c.dep - 30) * ([1, .7, .35, 0][c.hab]), g = (o, n, v) => Math.abs(v) >= .05 && E[o].push([n, v]); if (c.hab) { g('energie', P[0], P[3] * f); g('stress', P[0], P[4] * (P[4] > 0 ? PART[c.hab] : f)); g('moral', P[0], P[5] * f); g('sante', P[0], P[6] * [0, .15, .4, 1][c.hab]); } if (manque) { g('energie', `Manque : ${P[0].toLowerCase()}`, -manque * .28); g('stress', `Manque : ${P[0].toLowerCase()}`, manque * .42); g('moral', `Manque : ${P[0].toLowerCase()}`, -manque * .34); } } const jeu = p.casino?.dep ?? 0; if (jeu > 40) { E.moral.push(['Dépendance au jeu', -(jeu - 40) * .22]); E.stress.push(['Dépendance au jeu', (jeu - 40) * .25]); } return E; },
  coutConso(p) { let s = 0; for (const id in p.conso ?? {}) if (PRODUITS[id]) s += this.prixPrise(p, id) * PRISES[p.conso[id].hab]; return s; },

  conso(p, o) {
    const k = this.niveau(this.pays(p.pays));
    if (o.quoi === 'groupe') { if (p.tour.soins?.groupe) non('Une fois par tour.'); const L = Object.entries(p.conso ?? {}).filter(([, c]) => c.dep > 8); if (!L.length && !(p.casino?.dep > 8)) non('Vous n’êtes dépendant de rien.'); (p.tour.soins ??= {}).groupe = 1; for (const [, c] of L) c.dep = arr(borne(c.dep - 8), 1); if (p.casino) p.casino.dep = borne(p.casino.dep - 9); p.moral = borne(p.moral + 3); return { t: 'Vous écoutez, puis vous parlez. La dépendance recule un peu.', v: 1 }; }
    if (o.quoi === 'sevrage') { if (p.tour.soins?.sevrage) non('Une fois par tour.'); const L = Object.values(p.conso ?? {}).filter(c => c.dep > 15); if (!L.length) non('Aucune dépendance qui demande une cure.'); this.paye_(p, 2600 * k * [1, .45, .1, 0][p.train.mutuelle], 'Santé'); (p.tour.soins ??= {}).sevrage = 1; for (const c of L) { c.dep = arr(borne(c.dep * .4 - 8), 1); c.hab = 0; } p.energie = borne(p.energie - 8); p.stress = borne(p.stress + 5); p.sante = borne(p.sante + 5); if (p.metier?.salaire) p.metier.perf = borne(p.metier.perf - 5); this.chronique(p, 'Fait une cure de sevrage.', 'santé'); return { t: 'Trois semaines difficiles, et la tête enfin claire.', v: 1 }; }
    const P = PRODUITS[Object.hasOwn(PRODUITS, String(o.id)) ? o.id : non('Produit inconnu.')], c = this.conso_(p, o.id); if (o.id !== 'cafe') majeur(this, p);
    if (o.quoi === 'rythme') { const n = Math.round(borne(o.valeur, 0, 3)); if (n && !P[1] && this.detenu(p)) non('Trop surveillé ici.'); if (n < c.hab && c.dep > 65 && !chance(100 - c.dep * .7)) { p.stress = borne(p.stress + 3); return { t: 'Vous tenez deux jours, puis vous craquez. Un groupe de parole ou une cure aiderait.', v: -1 }; } c.hab = n; return { t: `${P[0]} : ${RYTHMES[n].toLowerCase()}.`, v: 0 }; }
    if (o.quoi !== 'prendre') non('Demande inconnue.');
    if (c.n >= 5) non('Votre corps n’en supportera pas plus ce tour-ci.'); this.paye_(p, this.prixPrise(p, o.id), 'Consommation'); const risque = this.risqueSurdose(p, o.id), f = borne(1.05 - c.dep / 95, .1, 1) * .8 ** c.n; c.n++; c.dep = arr(borne(c.dep + P[7] * 1.3), 1);
    if (!P[1]) p.ombre.chaleur = arr(borne(p.ombre.chaleur + .8), 1);
    if (chance(risque)) { p.sante = borne(p.sante - ent(14, 26), 3); p.energie = borne(p.energie - 20); p.stress = borne(p.stress + 14); this.chronique(p, 'Passe une nuit aux urgences.', 'santé'); return { t: 'Votre corps lâche. Urgences, une nuit sous surveillance, et la peur de votre vie.', v: -1 }; }
    p.energie = borne(p.energie + P[3] * f); p.stress = borne(p.stress + P[4] * (P[4] > 0 ? 1 : f)); p.moral = borne(p.moral + P[5] * f); p.sante = arr(borne(p.sante + P[6] * .6), 1);
    return { t: P[8] + (c.dep > 30 ? ' Il en faut de plus en plus.' : ''), v: 1 };
  },

  /* ---------- casino et paris ---------- */
  salle(p) { return p.casino ??= { dep: 0, gagne: 0, perdu: 0, tour: 0, paris: [], ticket: 0 }; },
  mise_(p, v, min = 1) { majeur(this, p); if (this.detenu(p)) non('Impossible depuis la prison.'); const c = this.salle(p); if (c.interdit > this.jour) non(`Vous vous êtes fait interdire de jeu jusqu’au ${dateFr(c.interdit)}.`); if ((p.tour.parties ?? 0) >= 40) non('Il est cinq heures du matin. La salle ferme : revenez au prochain tour.'); v = Math.round(v); if (!(v >= min)) non(`La mise minimum est de ${euro(min)}.`); const max = this.miseMax(p); if (v > max) non(`La table refuse plus de ${euro(max)}.`); if (p.argent < v) non('Vous n’avez pas cette somme.'); p.tour.parties = (p.tour.parties ?? 0) + 1; c.perdu += v; this.compta(p, -v, 'Jeu'); c.dep = arr(borne(c.dep + borne(v / Math.max(300, this.fortune(p)) * 30, .12, 4) * (p.traits?.includes('prudent') ? .6 : 1)), 1); return v; },
  miseMax(p) { return rond(5000 * this.niveau(this.pays(p.pays)) * (p.notoriete > 50 || this.fortune(p) > 2e6 ? 20 : 1)); },
  rend_(p, v, mise) { const c = this.salle(p); v = Math.round(v); if (v) { c.gagne += v; this.compta(p, v, 'Jeu'); } const d = (v - mise) / Math.max(1500, p.argent + p.livret + mise); p.moral = borne(p.moral + borne(d * 30, -9, 9)); p.stress = borne(p.stress + borne(-d * 14, -2, 10)); if (v - mise > 50000) this.chronique(p, `Gagne ${euro(v - mise)} au jeu.`, 'argent'); return v; },
  casino(p, o) {
    const c = this.salle(p), dit = (v, m, t) => ({ t, v: v > m ? 1 : v < m ? -1 : 0 });
    switch (o.quoi) {
      case 'interdit': c.interdit = this.jour + 365; c.bj = null; c.dep = borne(c.dep - 12); return { t: 'Votre nom est sur la liste. Aucune salle ne vous laissera entrer pendant un an.', v: 1 };
      case 'roulette': { const n = /^\d+$/.test(o.id) ? +o.id : null, R = n === null ? Object.hasOwn(ROUE, String(o.id)) && ROUE[o.id] : n <= 36 && [`Le ${n}`, 36, x => x === n]; if (!R) non('Choisissez une case.'); const m = this.mise_(p, o.valeur), x = ent(0, 36), v = this.rend_(p, R[2](x) ? m * R[1] : 0, m); c.dernier = { jeu: 'roulette', n: x, rouge: ROUGES.has(x), sur: R[0], mise: m, gain: v, k: (c.dernier?.k ?? 0) + 1 }; c.sorties = [x, ...(c.sorties ?? [])].slice(0, 10); return dit(v, m, `${x} ${x ? ROUGES.has(x) ? 'rouge' : 'noir' : ''}. ${v ? `Vous gagnez ${euro(v - m)}.` : 'Perdu.'}`.replace(' .', '.')); }
      case 'machine': { const m = this.mise_(p, o.valeur), t = () => { let x = r() * 21; return SYMB.findIndex(s => (x -= s[1]) < 0); }, l = [t(), t(), t()], g = l[0] === l[1] && l[1] === l[2] ? SYMB[l[0]][2] : l.filter(x => !x).length === 2 ? 2 : 0, v = this.rend_(p, m * g, m); c.dernier = { jeu: 'machine', l, mise: m, gain: v, k: (c.dernier?.k ?? 0) + 1 }; return dit(v, m, v ? `La machine s’affole : ${euro(v)}.` : 'Rien cette fois.'); }
      case 'donne': { if (c.bj && !c.bj.fini) non('Finissez d’abord cette main.'); const m = this.mise_(p, o.valeur); c.bj = { mise: m, moi: [carte(), carte()], lui: [carte(), carte()] }; if (points(c.bj.moi) === 21) return this.finBj(p); return; }
      case 'tirer': case 'doubler': case 'rester': { const b = c.bj; if (!b || b.fini) non('Aucune main en cours.'); if (o.quoi === 'doubler') { if (b.moi.length > 2) non('Trop tard pour doubler.'); if (p.argent < b.mise) non('Vous n’avez pas de quoi doubler.'); c.perdu += b.mise; this.compta(p, -b.mise, 'Jeu'); b.mise *= 2; } if (o.quoi !== 'rester') b.moi.push(carte()); return o.quoi !== 'tirer' || points(b.moi) >= 21 ? this.finBj(p) : undefined; }
      case 'poker': { const T = TOURNOIS[o.id] ?? non('Tournoi inconnu.'), prix = Math.round(T[1] * this.niveau(this.pays(p.pays))); if (p.tour.poker) non('Un seul tournoi par tour.'); if (p.argent < prix) non('Vous n’avez pas l’inscription.'); this.mise_(p, Math.min(prix, this.miseMax(p))); if (prix > this.miseMax(p)) this.compta(p, this.miseMax(p) - prix, 'Jeu'); p.tour.poker = 1; const w = this.chancePoker(p), x = r() * 100, rang = x < w ? 1 : x < w * 2 ? 2 : x < w * 3.1 ? 3 : ent(4, 60), v = this.rend_(p, prix * ({ 1: 5, 2: 2.5, 3: 1.2 }[rang] ?? 0), prix); this.apprend(p, 'ruse', 1.5); if (rang === 1) { p.reputation = borne(p.reputation + 1); this.chronique(p, `Gagne un tournoi de poker (${T[0].toLowerCase()}).`, 'argent'); } return dit(v, prix, rang === 1 ? `Vous remportez le tournoi : ${euro(v)}.` : rang < 4 ? `${rang}e place : ${euro(v)}.` : `Éliminé à la ${rang}e place.`); }
      case 'pari': { const M = this.affiches(p)[o.n] ?? non('Ce match est passé.'), i = ['1', 'x', '2'].indexOf(String(o.id)); if (i < 0) non('Choisissez un résultat.'); if (c.paris.length >= 6) non('Six paris au maximum par tour.'); const m = this.mise_(p, o.valeur); c.paris.push({ t: `${M.a} – ${M.b}`, sur: [`victoire de ${M.a}`, 'match nul', `victoire de ${M.b}`][i], cote: M.cotes[i], p: M.p[i], mise: m }); return { t: `Pari pris. Résultat à la fin du tour.`, v: 0 }; }
      case 'loto': { const n = Math.round(borne(o.valeur || 1, 1, 20)); this.mise_(p, 3 * n); c.ticket += n; return { t: `${n} grille${n > 1 ? 's' : ''} validée${n > 1 ? 's' : ''}. Tirage à la fin du tour.`, v: 0 }; }
    } non('Demande inconnue.');
  },
  finBj(p) { const b = p.casino.bj, a = points(b.moi), bj = a === 21 && b.moi.length === 2; b.fini = 1; if (a <= 21 && !bj) while (points(b.lui) < 17) b.lui.push(carte()); const c = points(b.lui), bl = c === 21 && b.lui.length === 2, k = a > 21 ? 0 : bj ? (bl ? 1 : 2.5) : bl ? 0 : c > 21 || a > c ? 2 : a === c ? 1 : 0; b.gain = this.rend_(p, b.mise * k, b.mise); b.dit = a > 21 ? `${a} : vous sautez.` : bj && !bl ? 'Blackjack !' : k === 2 ? (c > 21 ? 'La banque saute.' : `${a} contre ${c} : gagné.`) : k === 1 ? 'Égalité, la mise revient.' : `${a} contre ${c} : perdu.`; return { t: b.dit, v: k > 1 ? 1 : k === 1 ? 0 : -1 }; },
  chancePoker(p) { return Math.round(borne(5 + this.sav(p, 'ruse') * .075 + this.sav(p, 'gestion') * .035 - Math.max(0, p.stress - 55) * .07, 2, 17)); },
  /* trois matchs par tour, les mêmes pour tout le salon */
  affiches() { const n = this.m.p.nPeriode ?? 1; if (this.m.p.matchs?.n !== n) { const V = ['Lyon', 'Milan', 'Porto', 'Séville', 'Glasgow', 'Prague', 'Marseille', 'Turin', 'Gand', 'Hambourg', 'Lille', 'Bilbao', 'Athènes', 'Zurich', 'Leeds', 'Naples'].sort(() => r() - .5); this.m.p.matchs = { n, l: [0, 1, 2].map(i => { const f = entre(.22, .62), x = entre(.2, .28), p = [f, x, 1 - f - x]; return { a: V[i * 2], b: V[i * 2 + 1], p: p.map(y => arr(y, 3)), cotes: p.map(y => arr(Math.max(1.05, .93 / y), 2)) }; }) }; } return this.m.p.matchs.l; },

  /* ---------- coups ---------- */
  chanceCoup(p) { const c = p.ombre.coup; if (!c) return 0; const C = COUPS[c.q]; return Math.round(borne(C[4] + this.sav(p, C[5]) * .28 + p.ombre.rue * .12 + (c.prep - 60) * .45 + c.bande * 6 - p.ombre.chaleur * .3, 2, 92)); },
  gainCoup(p, q = p.ombre.coup?.q, bande = p.ombre.coup?.bande ?? 0) { return rond(COUPS[q][3] * this.niveau(this.pays(p.pays)) / (1 + bande * .45)); },
  coup(p, o) {
    const b = p.ombre, c = b.coup; switch (o.quoi) {
      case 'preparer': { if (!Object.hasOwn(COUPS, String(o.id))) non('Coup inconnu.'); const C = COUPS[o.id]; if (c) non('Un coup à la fois.'); if (b.rue < C[1]) non(`Il faut ${C[1]} de respect dans la rue.`); b.coup = { q: o.id, prep: 0, bande: 0 }; if (!p.temps.ombre) p.temps.ombre = 8; return { t: `${C[0]} : vos heures d’ombre servent d’abord à le préparer.`, v: 0 }; }
      case 'bande': if (!c) non('Rien en préparation.'); c.bande = Math.round(borne(o.valeur, 0, 3)); return;
      case 'laisser': b.coup = null; return { t: 'Vous laissez tomber. Personne n’en saura rien.', v: 0 };
      case 'lancer': { if (!c) non('Rien en préparation.'); if (c.prep < 40) non('Il faut au moins 40 % de préparation.'); const C = COUPS[c.q], ch = this.chanceCoup(p), g = Math.round(this.gainCoup(p) * entre(.8, 1.25)); b.coup = null; if (chance(ch)) { b.sale += g; b.rue = arr(borne(b.rue + 3 + C[6] * .12), 1); b.chaleur = arr(borne(b.chaleur + C[6] * .6), 1); p.stress = borne(p.stress + 6); this.apprend(p, 'ruse', 4); return { t: `${C[0]} : réussi. ${euro(g)} en liquide.`, v: 1 }; } b.chaleur = arr(borne(b.chaleur + C[6]), 1); p.stress = borne(p.stress + 14); if (!p.proces && chance(35 + b.chaleur * .35 - this.sav(p, 'ruse') * .2)) return { t: `${C[0]} : raté. ${this.arrestation(p)}`, v: -1 }; b.rue = borne(b.rue - 3); return { t: `${C[0]} : raté. Vous filez de justesse, les mains vides.`, v: -1 }; }
    } non('Demande inconnue.');
  },
  arrestation(p) { const o = p.ombre, v = Math.round(o.sale * .7); o.sale -= v; p.proces = { jour: this.jour + ent(40, 95), avocat: 0, force: o.chaleur }; this.agenda({ jour: p.proces.jour, titre: 'Votre procès', personne: p.id, genre: 'proces' }); p.stress = borne(p.stress + 20); p.reputation = borne(p.reputation - 8); this.chronique(p, 'Arrêté par la police, puis remis en liberté avant son procès.', 'justice'); return `La police vous arrête${v ? ` et saisit ${euro(v)}` : ''}. Procès le ${dateFr(p.proces.jour)} : pensez à l’avocat.`; },

  moisTentations(p, k, faits) {
    for (const id in p.conso ?? {}) { const P = PRODUITS[id], c = p.conso[id]; if (!P) continue; c.n = 0; c.dep = arr(borne(c.dep + P[7] * [0, .5, 1.7, 4.2][c.hab] * k * (1 - c.dep / 130) - (c.hab === 0 ? 5.5 : c.hab === 1 ? 2.5 : 0) * k), 1);
      if (c.hab < 3 && c.dep > 42 && chance((c.dep - 30) * .45 * k)) { c.hab++; faits.push(fait('sante', `${P[0]} : vous craquez. Désormais, ${RYTHMES[c.hab].toLowerCase()}.`, -1)); }
      if (!P[1] && c.hab > 1 && p.metier?.salaire && !this.detenu(p) && chance(1.6 * c.hab * k)) { p.metier.perf = borne(p.metier.perf - 14); p.metier.ambiance = borne(p.metier.ambiance - 10); faits.push(fait('travail', 'Au travail, quelqu’un a remarqué votre état. Les regards changent.', -1)); }
      if (!P[1] && c.hab && chance(.7 * c.hab * k)) { const a = Math.round(200 * this.niveau(this.pays(p.pays))); this.compta(p, -a, 'Amende'); p.ombre.chaleur = borne(p.ombre.chaleur + 5); faits.push(fait('ombre', `Contrôle de police dans la rue : ${euro(a)} d’amende.`, -1)); }
      if (c.hab === 3 && ['alcool', 'fete', 'stimulant'].includes(id) && chance(2.2 * P[7] * k)) { p.sante = borne(p.sante - ent(6, 14), 3); faits.push(fait('sante', `${P[0]} : un malaise vous envoie aux urgences.`, -1)); } }
    const c = p.casino; if (!c) return;
    for (const x of c.paris) { const ok = r() < x.p, v = this.rend_(p, ok ? x.mise * x.cote : 0, x.mise); faits.push(fait('argent', `${x.t} : ${ok ? `bien vu, ${euro(v)}` : `pari perdu, ${euro(x.mise)}`}.`, ok ? 1 : -1)); } c.paris = [];
    if (c.ticket) { let v = 0, gros = 0; for (let i = 0; i < c.ticket; i++) { const x = r(); if (x < 1 / TIRAGE) { v += 3e6; gros = 1; } else if (x < .00005) v += 4000; else if (x < .004) v += 60; else if (x < .09) v += 6; } v = this.rend_(p, v, 0); faits.push(fait('argent', gros ? `Le tirage sort vos six numéros. ${euro(v)}.` : v ? `Loto : ${euro(v)}.` : 'Loto : aucun bon numéro.', v ? 1 : 0)); if (gros) this.chronique(p, 'Gagne le gros lot du loto.', 'argent'); c.ticket = 0; }
    if (c.bj && !c.bj.fini) this.finBj(p); if (!p.tour?.parties) c.dep = arr(borne(c.dep - 3 * k), 1);
    if (c.dep > 50 && !(c.interdit > this.jour) && !this.detenu(p) && p.argent > 200 && chance((c.dep - 35) * .5 * k)) { const v = Math.round(Math.min(p.argent * entre(.08, .28), this.miseMax(p))); c.perdu += v; this.compta(p, -v, 'Jeu'); p.moral = borne(p.moral - 6); faits.push(fait('argent', `Vous n’avez pas pu vous en empêcher : une nuit au casino, ${euro(v)} perdus.`, -1)); }
  },

  vueConso(p) { return { liste: Object.entries(PRODUITS).map(([id, P]) => { const c = p.conso?.[id] ?? { dep: 0, hab: 0, n: 0 }, f = borne(1.05 - c.dep / 95, .1, 1) * .8 ** c.n; return { id, n: P[0], legal: P[1], prix: this.prixPrise(p, id), mois: this.prixPrise(p, id) * PRISES[c.hab], dep: Math.round(c.dep), hab: c.hab, pris: c.n, e: [['Énergie', P[3] * f], ['Stress', P[4] * (P[4] > 0 ? 1 : f)], ['Moral', P[5] * f]].map(([n, v]) => [n, Math.round(v)]).filter(x => x[1]), risque: p.conso?.[id] ? this.risqueSurdose(p, id) : id === 'cafe' || id === 'tabac' ? 0 : P[1] ? .2 : .8 }; }), rythmes: RYTHMES, jeu: Math.round(p.casino?.dep ?? 0), prix: Math.round(2600 * this.niveau(this.pays(p.pays)) * [1, .45, .1, 0][p.train.mutuelle]), majeur: this.age(p) >= 18 }; },
  vueCasino(p) { const c = p.casino ?? { dep: 0, gagne: 0, perdu: 0, paris: [], ticket: 0 }, b = c.bj, k = this.niveau(this.pays(p.pays)); return { ...c, bj: b && { ...b, lui: b.fini ? b.lui : [b.lui[0]], pm: points(b.moi), pl: points(b.fini ? b.lui : [b.lui[0]]), double: b.moi.length === 2 && p.argent >= b.mise }, max: this.miseMax(p), reste: 40 - (p.tour?.parties ?? 0), interdit: c.interdit > this.jour ? c.interdit : 0, majeur: this.age(p) >= 18, paris: c.paris.map(({ p: _, ...x }) => x), matchs: this.affiches().map(({ p: _, ...x }) => x), poker: { fait: p.tour?.poker, chance: this.chancePoker(p), l: Object.entries(TOURNOIS).map(([id, T]) => ({ id, n: T[0], prix: Math.round(T[1] * k) })) }, symboles: SYMB.map(s => [s[0], s[2]]), lot: 3e6, tirage: TIRAGE }; },
  vueCoups(p) { const b = p.ombre, c = b.coup; return { cours: c && { ...c, n: COUPS[c.q][0], dit: COUPS[c.q][7], heures: COUPS[c.q][2], chance: this.chanceCoup(p), gain: this.gainCoup(p) }, liste: Object.entries(COUPS).map(([id, C]) => ({ id, n: C[0], rue: C[1], h: C[2], gain: this.gainCoup(p, id, 0), sav: C[5], dit: C[7], risque: C[6] })) }; },
};
module.exports = { Tentations, COUPS, PRODUITS };
