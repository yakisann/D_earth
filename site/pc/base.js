/* Structure de la version PC : menu, barre du temps, fil latéral, recherche, raccourcis.
   Le moteur (moteur/moteur.js) expose ses fonctions dans GR, puis appelle PC_INIT juste avant d'afficher. */
const PC = window.PC = { vues: {} };
let G, h;
const local = (cle, v) => { try { return v === undefined ? localStorage.getItem('d-earth:' + cle) : localStorage.setItem('d-earth:' + cle, v); } catch { return null; } };
const cl = (...x) => x.filter(Boolean).join(' ');

/* Une rubrique = une question du joueur. Chaque écran n'existe qu'à un seul endroit. */
const RUBRIQUES = [
  { id: 'vie', n: 'Ma vie', icon: 'house', to: ['accueil', 'temps', 'evenements', 'historique'] },
  { id: 'carte', n: 'Carte', icon: 'pin', to: ['carte', 'logement'] },
  { id: 'proches', n: 'Proches', icon: 'users', to: ['reseau', 'relations', 'famille', 'succession'] },
  { id: 'carriere', n: 'Carrière', icon: 'briefcase', to: ['travail', 'etudes', 'activites', 'reseaux'] },
  { id: 'argent', n: 'Argent', icon: 'wallet', to: ['finances', 'banque', 'invest', 'trading', 'marches', 'casino'] },
  { id: 'pouvoir', n: 'Affaires et pouvoir', icon: 'ballot', to: ['entreprises', 'politique', 'louche'] },
  { id: 'moi', n: 'Personnage', icon: 'user', to: ['perso', 'sante', 'statut', 'inventaire', 'vehicules'] },
  { id: 'stats', n: 'Statistiques', icon: 'chart', to: ['stats', 'palmares'] },
];
const NOMS = { accueil: 'Tableau de bord', temps: 'Ma semaine', evenements: 'À suivre', historique: 'Journal', carte: 'Carte de France', reseau: 'Mon réseau', relations: 'Répertoire', reseaux: 'Réseaux sociaux', perso: 'Fiche', stats: 'Statistiques', marches: 'Marchés réels', louche: 'Affaires louches' };
const nomDe = id => NOMS[id] ?? G.infos[id]?.n ?? id;
const rubriqueDe = id => RUBRIQUES.find(r => r.to.includes(id));
/* écrans liés à une situation : ils n'apparaissent que lorsqu'elle existe */
const speciaux = s => [...(s.crime.run || (s.crime.jailUntil ?? 0) > s.day ? ['prison'] : []), ...(s.home.kind === 'rue' || s.street ? ['rue'] : [])];

const dernier = {};
const vers = r => G.aller(dernier[r.id] ?? r.to[0]);

/* ---------- petits composants ---------- */
PC.Bloc = ({ titre, lien, sur, large, cls, children }) => h('section', { class: cl('bloc', large && 'l' + large, cls) },
  titre && h('header', null, h('h2', null, titre), lien && h('button', { type: 'button', class: 'lien', onClick: sur }, lien, h(G.Icone, { n: 'right', s: 14 }))), children);
PC.Chiffre = ({ k, v, sub, ton, icon }) => h('div', { class: 'chiffre' }, h('span', { class: 'k' }, icon && h(G.Icone, { n: icon, s: 15 }), k), h('b', { class: cl('num', ton) }, v), sub && h('small', null, sub));
/* anneau de jauge */
PC.Anneau = ({ v, n, icon, c, t = 46, onClick }) => { const r = 19, p = 2 * Math.PI * r; return h('button', { type: 'button', class: 'anneau', title: `${n} : ${Math.round(v)} sur 100`, 'aria-label': `${n} : ${Math.round(v)} sur 100`, onClick },
  h('svg', { viewBox: '0 0 46 46', width: t, height: t }, h('circle', { cx: 23, cy: 23, r, class: 'fond' }), h('circle', { cx: 23, cy: 23, r, class: 'val', style: { stroke: c, strokeDasharray: `${p * Math.max(0, Math.min(100, v)) / 100} ${p}` } })), h(G.Icone, { n: icon, s: 18, c })); };
PC.Secteurs = ({ parts, t = 150, centre, sous }) => { const tot = parts.reduce((a, p) => a + p.v, 0) || 1, r = 42, P = 2 * Math.PI * r; let o = 0;
  return h('div', { class: 'secteurs' }, h('svg', { viewBox: '0 0 100 100', width: t, height: t, role: 'img', 'aria-label': parts.map(p => `${p.n} : ${Math.round(p.v / tot * 100)} %`).join(', ') },
    h('circle', { cx: 50, cy: 50, r, class: 'fond' }), parts.map(p => { const l = p.v / tot * P, x = h('circle', { key: p.n, cx: 50, cy: 50, r, class: 'part', style: { stroke: p.c, strokeDasharray: `${Math.max(0, l - 1.2)} ${P}`, strokeDashoffset: -o } }); o += l; return x; }),
    centre && h('text', { x: 50, y: sous ? 49 : 54, class: 'c' }, centre), sous && h('text', { x: 50, y: 62, class: 's' }, sous)),
    h('ul', null, parts.map(p => h('li', { key: p.n }, h('i', { style: { background: p.c } }), h('span', null, p.n), h('b', { class: 'num' }, p.t ?? Math.round(p.v / tot * 100) + ' %')))));
};
PC.Radar = ({ axes, t = 270 }) => { const n = axes.length, R = 74, P = (i, v) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [130 + Math.cos(a) * v, 105 + Math.sin(a) * v]; }, tr = f => axes.map((a, i) => P(i, f(a)).map(x => x.toFixed(1)).join(',')).join(' ');
  return h('svg', { class: 'radar', viewBox: '0 0 260 210', style: { maxWidth: t * 1.5 }, role: 'img', 'aria-label': axes.map(a => `${a.n} : ${Math.round(a.v)}`).join(', ') },
    [25, 50, 75, 100].map(g => h('polygon', { key: g, class: 'g', points: tr(() => R * g / 100) })), axes.map((a, i) => { const [x, y] = P(i, R); return h('line', { key: i, class: 'g', x1: 130, y1: 105, x2: x, y2: y }); }),
    axes[0].v0 !== undefined && h('polygon', { class: 'v0', points: tr(a => R * a.v0 / 100) }), h('polygon', { class: 'v', points: tr(a => R * a.v / 100) }),
    axes.map((a, i) => { const [x, y] = P(i, R + 11); return h('text', { key: i, x, y: y + 3, 'text-anchor': Math.abs(x - 130) < 12 ? 'middle' : x > 130 ? 'start' : 'end' }, a.n, h('tspan', { class: 'n' }, ' ' + Math.round(a.v))); })); };
/* barres horizontales classées */
PC.Barres = ({ l, max, f = x => Math.round(x), onClick }) => { const m = max ?? Math.max(1e-9, ...l.map(x => Math.abs(x.v))); return h('div', { class: 'barres' }, l.map(x => h(onClick ? 'button' : 'div', { type: onClick && 'button', key: x.n, class: cl('br', x.moi && 'moi'), onClick: onClick && (() => onClick(x)) },
  h('span', null, x.n), h('i', null, h('u', { style: { width: Math.min(100, Math.abs(x.v) / m * 100) + '%', background: x.c } })), h('b', { class: 'num' }, f(x.v))))); };

/* ---------- entête des écrans repris du jeu d'origine ---------- */
PC.Entete = ({ titre, droite }) => { const J = G.J, r = rubriqueDe(J.route.id); return h('header', { class: 'tete' },
  J.route.arg !== undefined && h('button', { type: 'button', class: 'ib', 'aria-label': 'Retour', onClick: G.retour }, h(G.Icone, { n: 'left' })),
  h('h1', null, r && !J.route.arg ? nomDe(J.route.id) : titre ?? nomDe(J.route.id)), droite); };

/* ---------- menu de gauche ---------- */
function Menu({ s }) {
  const J = G.J, ici = rubriqueDe(J.route.id), faire = s && !s.over ? G.aFaire(s) : [];
  return h('nav', { class: 'menu-pc', 'aria-label': 'Navigation principale' },
    h('button', { type: 'button', class: 'marque', onClick: () => G.aller('accueil'), title: 'Tableau de bord' }, h('b', null, 'D_EARTH')),
    h('div', { class: 'rub' }, RUBRIQUES.map(r => { const n = faire.filter(f => f.tone < 0 && f.pr >= 40 && r.to.includes(f.go)).length; return h('button', { type: 'button', key: r.id, class: cl(ici === r && 'on'), 'aria-current': ici === r ? 'page' : undefined, onClick: () => vers(r) },
      h(G.Icone, { n: r.icon, s: 22 }), h('span', null, r.n), n > 0 && h('em', { title: 'À traiter' }, n)); })),
    h('div', { class: 'bas' }, [['parties', 'save', 'Parties'], ['reglages', 'gear', 'Réglages'], ['aide', 'help', 'Aide']].map(([id, i, n]) => h('button', { type: 'button', key: id, title: n, 'aria-label': n, class: cl(J.route.id === id && 'on'), onClick: () => G.aller(id) }, h(G.Icone, { n: i, s: 20 }))),
      h('button', { type: 'button', title: 'Revenir au titre', 'aria-label': 'Revenir au titre', onClick: G.quitter }, h(G.Icone, { n: 'out', s: 20 }))));
}

/* ---------- barre du haut : qui, quand, combien ---------- */
const VIT = ['1 j / 4 s', '1 j / s', '4 j / s', '12 j / s'];
const bloque = s => s.pend.length > 0 && G.J.hold;
function lecture() { const J = G.J, s = J.s; if (!s || s.over) return; if (bloque(s)) { J.hold = false; G.rafraichir(); } else G.lancer(!J.play); }
function Barre({ s }) {
  const J = G.J, d = G.ymd(s.day), p = G.patrimoine(s).total, prev = s.fin.months.filter(m => m.nw).slice(-2)[0]?.nw, var_ = prev ? p - prev : 0;
  return h('header', { class: 'barre' },
    h('button', { type: 'button', class: 'qui', onClick: () => G.aller('perso') }, h('span', { class: 'face' }, h(G.Avatar, { s, crop: 'rond', bg: 'var(--card2)' })), h('span', null, h('b', null, `${s.me.first} ${s.me.last}`), h('small', null, `${G.age(s)} ans, ${G.rang(s).name.toLowerCase()}`))),
    h('div', { class: 'temps' },
      h('button', { type: 'button', class: cl('lec', J.play && !s.pend.length && 'joue'), 'aria-label': J.play ? 'Mettre en pause' : 'Faire avancer le temps', title: 'Espace', onClick: lecture }, h(G.Icone, { n: bloque(s) ? 'bell' : J.play ? 'pause' : 'play', s: 22 })),
      h('div', { class: 'date' }, h('b', { class: 'num' }, `${G.maj(G.jours[G.jourSemaine(s.day)])} ${G.date(s.day)} ${d.y}`), h('small', null, bloque(s) ? 'Une décision vous attend' : J.skip && J.play ? 'Avance rapide jusqu’à la prochaine décision' : `${G.heure(s.min)}, ${G.situation(s).toLowerCase()}`)),
      h('div', { class: 'vit-pc', role: 'group', 'aria-label': 'Vitesse du temps' }, VIT.map((n, i) => h('button', { type: 'button', key: n, title: `Touche ${i + 1}`, class: cl(J.prefs.speed === i + 1 && !J.skip && 'on'), 'aria-pressed': J.prefs.speed === i + 1, onClick: () => { J.skip = false; G.preferences({ speed: i + 1 }); } }, n))),
      h('button', { type: 'button', class: 'saut', title: 'Touche N', onClick: () => G.sauter() }, h(G.Icone, { n: 'skip', s: 18 }), 'Prochaine décision')),
    h('div', { class: 'etat' }, G.constantes.map(c => { const v = c.get(s); return h(PC.Anneau, { key: c.k, v, n: c.n, icon: c.icon, c: G.couleur(v), t: 42, onClick: () => G.aller('sante') }); })),
    h('div', { class: 'sous' },
      h('button', { type: 'button', onClick: () => G.aller('banque') }, h('small', null, 'Disponible'), h('b', { class: cl('num', G.liquide(s) < 0 && 'bad') }, h(G.Nombre, { v: G.liquide(s), f: G.euroCourt }))),
      h('button', { type: 'button', onClick: () => G.aller('finances') }, h('small', null, 'Patrimoine'), h('b', { class: 'num' }, h(G.Nombre, { v: p, f: G.euroCourt }), Math.abs(var_) >= 1 && h('i', { class: var_ > 0 ? 'good' : 'bad', title: 'Depuis le mois dernier' }, h(G.Icone, { n: var_ > 0 ? 'trendup' : 'trenddown', s: 15 }))))),
    h('button', { type: 'button', class: 'cherche', onClick: () => ouvreRecherche(true), title: 'Ctrl + K', 'aria-label': 'Rechercher' }, h(G.Icone, { n: 'search', s: 20 })));
}

/* ---------- fil de droite : décider, prévoir, se souvenir ---------- */
function Fil({ s }) {
  const faire = G.aFaire(s).slice(0, 5), venir = G.aVenir(s, 120).slice(0, 5), log = s.log.slice(-14).reverse(), J = G.J;
  const pli = local('fil') === '0';
  const bascule = () => { local('fil', pli ? '1' : '0'); G.rafraichir(); };
  if (pli) return h('aside', { class: 'fil plie' }, h('button', { type: 'button', onClick: bascule, 'aria-label': 'Ouvrir le fil', title: 'Ouvrir le fil' }, h(G.Icone, { n: 'left', s: 18 })), faire.length > 0 && h('em', null, faire.length));
  return h('aside', { class: 'fil' },
    h('button', { type: 'button', class: 'plier', onClick: bascule, 'aria-label': 'Replier le fil', title: 'Replier le fil' }, h(G.Icone, { n: 'right', s: 16 })),
    h('section', null, h('h2', null, 'À décider'),
      bloque(s) && h('button', { type: 'button', class: 'it urg', onClick: lecture }, h(G.Icone, { n: 'bell', s: 20 }), h('span', null, h('b', null, 'Une décision vous attend'), h('small', null, 'Le temps est suspendu.'))),
      faire.length ? faire.map(f => h('button', { type: 'button', key: f.id + (f.ref ?? ''), class: cl('it', f.tone < 0 ? (f.pr >= 60 ? 'mal' : 'att') : f.tone > 0 && 'bon'), onClick: () => G.aller(f.go, f.ref) }, h(G.Icone, { n: f.icon, s: 20 }), h('span', null, h('b', null, f.t), h('small', null, f.x)))) : !bloque(s) && h('p', null, 'Rien d’urgent. Profitez-en.')),
    venir.length > 0 && h('section', null, h('h2', null, 'À venir'), venir.map((v, i) => h('button', { type: 'button', key: i, class: 'it fin', onClick: () => G.aller(v.go ?? 'evenements') }, h(G.Icone, { n: v.icon, s: 17 }), h('span', null, h('b', null, v.t), h('small', null, `${G.date(v.d)}, ${G.dansJours(s, v.d)}`))))),
    h('section', null, h('h2', null, 'Ce qui s’est passé'), h('ol', null, log.map((l, i) => h('li', { key: s.nLog - i, class: cl(l.big && 'gros') }, h(G.Icone, { n: G.categories[l.k] ?? 'sun', s: 15 }), h('span', null, l.t, h('small', null, G.date(l.d))))))));
}

/* ---------- recherche ---------- */
let cherche = false;
const ouvreRecherche = v => { cherche = v; G.rafraichir(); };
const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function Recherche({ s }) {
  const [t, set] = G.useState(''), [i, seti] = G.useState(0), ref = G.useRef(null);
  G.useEffect(() => { ref.current?.focus(); }, []);
  const tout = G.useMemo(() => [
    ...RUBRIQUES.flatMap(r => r.to.map(id => ({ n: nomDe(id), s: r.n, icon: G.infos[id]?.icon ?? r.icon, go: () => G.aller(id) }))),
    ...s.ppl.filter(p => !p.dead).map(p => ({ n: `${p.first} ${p.last}`, s: `${G.gens.relLabel(p)}, ${G.metier(s, p).toLowerCase()}`, p, go: () => G.personne(s, p) })),
    ...G.VILLES.map(v => ({ n: v.name, s: 'Ville', icon: 'pin', go: () => { PC.villeChoisie = v.id; G.aller('carte'); } })),
  ], []);
  const l = tout.filter(x => sansAccent(x.n + ' ' + x.s).includes(sansAccent(t))).slice(0, 9), va = x => { if (!x) return; ouvreRecherche(false); x.go(); };
  return h('div', { class: 'rech', onClick: e => e.target === e.currentTarget && ouvreRecherche(false) }, h('div', { role: 'dialog', 'aria-label': 'Rechercher' },
    h('input', { ref, value: t, placeholder: 'Un écran, une personne, une ville', 'aria-label': 'Rechercher', onInput: e => { set(e.currentTarget.value); seti(0); }, onKeyDown: e => { if (e.key === 'ArrowDown') { seti(Math.min(l.length - 1, i + 1)); e.preventDefault(); } else if (e.key === 'ArrowUp') { seti(Math.max(0, i - 1)); e.preventDefault(); } else if (e.key === 'Enter') va(l[i]); else if (e.key === 'Escape') { e.stopPropagation(); ouvreRecherche(false); } } }),
    l.map((x, k) => h('button', { type: 'button', key: x.n + x.s, class: cl(k === i && 'on'), onMouseEnter: () => seti(k), onClick: () => va(x) }, x.p ? h(G.Visage, { p: x.p, s: 30 }) : h(G.Icone, { n: x.icon, s: 20 }), h('b', null, x.n), h('small', null, x.s))), !l.length && h('p', null, 'Rien à ce nom.')));
}

/* ---------- racine ---------- */
PC.Racine = () => {
  const J = G.utiliser(), s = J.s, id = J.route.id, Ecran = G.ecrans[id] ?? G.ecrans.accueil;
  G.useEffect(() => { G.verifieFin(); });
  G.useEffect(() => { document.documentElement.classList.toggle('fiche-ouverte', J.sheets.length > 0); });
  if (['titre', 'creation', 'fin'].includes(id)) return h('div', { class: 'plein p-' + id }, h(G.Protege, { key: id }, h(Ecran)), h(G.Protege, { sheet: true }, h(G.Fiches)), h(G.Messages));
  const joue = s && !s.over, r = rubriqueDe(id);
  if (r) dernier[r.id] = id;
  if (id !== 'logement') PC.marche = undefined;
  return h(G.Fragment, null,
    h('div', { class: cl('coque', !joue && 'seul') }, joue && h(Menu, { s }), joue && h(Barre, { s }),
      h('div', { class: 'centre' },
        joue && r && h('div', { class: 'onglets', role: 'tablist' }, [...r.to, ...(r.id === 'vie' ? speciaux(s) : [])].map(x => h('button', { type: 'button', role: 'tab', key: x, 'aria-selected': x === id, class: cl(x === id && 'on', speciaux(s).includes(x) && 'alerte'), onClick: () => G.aller(x) }, nomDe(x)))),
        h('div', { class: cl('contenu', 'e-' + id), key: id }, h(G.Protege, { key: id + (J.route.arg ?? '') }, h(Ecran)))),
      joue && h(Fil, { s })),
    h(G.Protege, { sheet: true }, h(G.Fiches)), h(G.Protege, { sheet: true }, h(G.Evenement)), h(G.Protege, { sheet: true }, h(G.Nego)), joue && cherche && h(Recherche, { s }), h(G.Messages));
};

window.PC_INIT = gr => {
  G = PC.G = gr;
  h = PC.h = (t, p, ...e) => { const { key, ...a } = p ?? {}; if (e.length) a.children = e.length > 1 ? e : e[0]; return G.q(t, a, key); };
  document.documentElement.classList.add('version-pc');
  for (const [id, f] of Object.entries(PC.vues)) G.ecrans[id] = f;
  Object.assign(G.infos, { carte: { n: 'Carte de France', icon: 'pin' }, reseau: { n: 'Mon réseau', icon: 'users' }, stats: { n: 'Statistiques', icon: 'chart' } });
  addEventListener('keydown', e => {
    const J = G.J, s = J.s; if (!s || s.over || ['titre', 'creation', 'fin'].includes(J.route.id)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return ouvreRecherche(!cherche); }
    if (cherche || e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || J.sheets.length || J.out || s.nego || (s.pend.length && !J.hold)) return;
    if (e.code === 'Space') { e.preventDefault(); lecture(); }
    else if (/^(Digit|Numpad)[1-4]$/.test(e.code)) { J.skip = false; G.preferences({ speed: +e.code.slice(-1) }); }
    else if (e.key.toLowerCase() === 'n') G.sauter();
  });
};
