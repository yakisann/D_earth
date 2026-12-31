/* Tableau de bord : la vie d'un coup d'œil. Une seule action par bloc. */
PC.moisNom = k => ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][k % 12] + ' ' + Math.floor(k / 12);
PC.somme = o => Object.values(o ?? {}).reduce((a, b) => a + b, 0);
/* heures par famille d'activité */
PC.parFamille = hrs => { const o = {}; for (const [a, v] of Object.entries(hrs)) { const c = a === 'libre' ? a : G.activites[a]?.cat ?? 'repos'; o[c] = (o[c] ?? 0) + v; } return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([c, v]) => ({ id: c, n: c === 'libre' ? 'Temps libre' : G.FAMILLES[c]?.n ?? c, c: `var(${G.FAMILLES[c]?.c ?? '--neutral'})`, v })); };
PC.CourbePatrimoine = ({ s, n = 60, h: haut = 150 }) => { const m = s.fin.months.filter(x => x.nw !== 0 || x.cash !== 0).slice(-n); if (m.length < 3) return h('p', { class: 'vide' }, 'La courbe se dessine au fil des mois.'); return h(G.Courbe, { title: 'Patrimoine', s: [{ n: 'Patrimoine', c: 'var(--s1)', v: m.map(x => x.nw) }], x: i => PC.moisNom(m[i].k), xs: () => '', h: haut }); };

PC.vues.accueil = () => {
  const J = G.utiliser(), s = J.s, v = G.ville(s.home.city), mois = s.fin.months.find(m => m.k === G.cleMois(s.day)), rec = PC.somme(mois?.in), dep = PC.somme(mois?.out);
  const semaine = {}; for (const j of s.plan.week) for (const a of j) if (a) semaine[a] = (semaine[a] ?? 0) + .5;
  const parts = PC.parFamille(semaine), gros = parts.slice(0, 5), reste = parts.slice(5).reduce((a, p) => a + p.v, 0); if (reste) gros.push({ n: 'Autres', c: 'var(--neutral)', v: reste });
  const proches = G.gens.alive(s).slice().sort((a, b) => +!!b.fav - +!!a.fav || b.c - a.c).slice(0, 6);
  const buts = G.donnees.GOALS, faits = buts.filter(b => s.goals.find(x => x.id === b.id)?.done).length, suite = buts.filter(b => !s.goals.find(x => x.id === b.id)?.done).slice(0, 4);
  const gestes = ['sport', 'amis', 'famille', 'couple', 'nature', 'etude', 'sortie', 'lecture', 'meditation'].filter(a => G.activites[a] && !G.faireNon(s, a) && !G.faireWhy(s, a)).slice(0, 5);
  return h('main', { class: 'view tdb' },
    h('section', { class: 'grande' }, h(G.Scene, { s }), h('div', { class: 'titre-scene' }, h('h1', null, `${s.me.first} ${s.me.last}`), h('p', null, `${G.situation(s)}, à ${v.name}`), h(G.Echelle, { s })), h('div', { class: 'jour' }, h(G.Ruban, { s, onClick: () => G.aller('temps') }))),
    h(PC.Bloc, { titre: 'Patrimoine', lien: 'Finances', sur: () => G.aller('finances'), cls: 'b-pat' }, h('div', { class: 'ligne-ch' }, h(PC.Chiffre, { k: 'Total', v: G.euro(G.patrimoine(s).total) }), h(PC.Chiffre, { k: 'Record', v: G.euro(s.life.peak) })), h(PC.CourbePatrimoine, { s })),
    h(PC.Bloc, { titre: 'Ce mois-ci', lien: 'Banque', sur: () => G.aller('banque'), cls: 'b-mois' }, h('div', { class: 'flux' }, [['Reçu', rec, 'var(--good)'], ['Dépensé', dep, 'var(--coral)']].map(([k, x, c]) => h('div', { key: k }, h('span', null, k), h('b', { class: 'num' }, G.euro(x)), h('i', null, h('u', { style: { width: x / Math.max(1, rec, dep) * 100 + '%', background: c } }))))), h('p', { class: 'solde' }, 'Il reste ', h('b', { class: cl('num', rec - dep < 0 ? 'bad' : 'good') }, G.euro(rec - dep)))),
    h(PC.Bloc, { titre: 'Ma semaine', lien: 'Organiser', sur: () => G.aller('temps'), cls: 'b-sem' }, h(PC.Secteurs, { parts: gros.map(p => ({ ...p, t: Math.round(p.v) + ' h' })), t: 128, centre: '168 h' })),
    h(PC.Bloc, { titre: 'Mes proches', lien: 'Réseau', sur: () => G.aller('reseau'), cls: 'b-pro' }, h('div', { class: 'gens' }, proches.map(p => h('button', { type: 'button', key: p.id, onClick: () => G.personne(s, p) }, h(G.Visage, { p, s: 54 }), h('b', null, p.first), h('small', null, G.gens.relLabel(p)), h('i', null, h('u', { style: { width: p.c + '%', background: G.couleur(p.c) } })))))),
    h(PC.Bloc, { titre: 'Faire maintenant', cls: 'b-now' }, h('div', { class: 'gestes' }, h('button', { type: 'button', onClick: () => G.resultat(G.dormir(s)) }, h(G.Icone, { n: 'moon', s: 20 }), 'Dormir'), gestes.map(a => h('button', { type: 'button', key: a, onClick: () => G.resultat(G.faire(s, a, 2)) }, h(G.Icone, { n: G.activites[a].icon, s: 20 }), G.activites[a].n, h('small', null, '2 h'))))),
    h(PC.Bloc, { titre: 'Buts de vie', lien: `${faits} sur ${buts.length}`, sur: () => G.aller('historique', 'buts'), cls: 'b-but' }, h('ul', { class: 'buts' }, suite.map(b => h('li', { key: b.id }, h(G.Icone, { n: 'target', s: 18 }), h('span', null, h('b', null, b.n), h('small', null, b.d)))))));
};
