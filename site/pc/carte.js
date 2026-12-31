/* Carte de France : ce que vaut chaque territoire, et ce que la vie du joueur y a posé.
   Un territoire = les départements les plus proches d'une ville du jeu. */
const COUCHES = [
  { id: 'loyer', n: 'Loyers', u: ' €/m²', f: (s, v) => s.cities[v.id].rent, dec: 1, cher: true },
  { id: 'prix', n: 'Prix du m²', u: ' €', f: (s, v) => s.cities[v.id].price, cher: true },
  { id: 'emploi', n: 'Emploi', u: '', f: (s, v) => s.cities[v.id].jobs * 100, aide: 'base 100' },
  { id: 'salaire', n: 'Salaires', u: '', f: (s, v) => v.wage * 100, aide: 'base 100' },
  { id: 'reste', n: 'Pouvoir d’achat', u: '', f: (s, v) => v.wage / (v.cost * .6 + s.cities[v.id].rent / 14 * .4) * 100, aide: 'base 100' },
];
const zones = CARTE.dep.map(d => { let m = 1e9, z; for (const [id, [x, y]] of Object.entries(CARTE.villes)) { const q = (x - d.x) ** 2 + (y - d.y) ** 2; if (q < m) { m = q; z = id; } } return z; });
const vue = { x: 0, y: 0, k: 1 };
const presence = (s, id) => ({ moi: s.home.city === id, gens: s.ppl.filter(p => !p.dead && p.city === id), biens: s.props.filter(p => p.city === id), biz: s.biz.filter(b => b.city === id), emplois: s.work.jobs.filter(j => j.city === id), offres: s.work.offers.filter(o => o.city === id) });

PC.vues.carte = () => {
  const J = G.utiliser(), s = J.s, [couche, setC] = G.useState(PC.couche ?? 'loyer'), [mode, setM] = G.useState('carte'), [sel, setS] = G.useState(PC.villeChoisie ?? s.home.city), [, maj] = G.useState(0), svg = G.useRef(null), drag = G.useRef(null);
  G.useEffect(() => { if (PC.villeChoisie) { setS(PC.villeChoisie); PC.villeChoisie = undefined; } });
  const c = COUCHES.find(x => x.id === couche), vals = Object.fromEntries(G.VILLES.map(v => [v.id, c.f(s, v)])), l = Object.values(vals).sort((a, b) => a - b), rang = id => l.indexOf(vals[id]) / (l.length - 1);
  const txt = x => G.nombre(x, c.dec ?? 0) + c.u;
  const choisir = id => { setS(id); G.son('tap'); };
  const borne = () => { const w = CARTE.l * (vue.k - 1), hh = CARTE.h * (vue.k - 1); vue.x = Math.min(0, Math.max(-w, vue.x)); vue.y = Math.min(0, Math.max(-hh, vue.y)); };
  const point = e => { const m = svg.current.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
  const zoom = (f, x = CARTE.l / 2, y = CARTE.h / 2) => { const k = Math.min(6, Math.max(1, vue.k * f)); vue.x = x - (x - vue.x) * k / vue.k; vue.y = y - (y - vue.y) * k / vue.k; vue.k = k; borne(); maj(n => n + 1); };
  G.useEffect(() => { const e = svg.current; if (!e) return; const w = ev => { ev.preventDefault(); zoom(ev.deltaY < 0 ? 1.18 : 1 / 1.18, ...point(ev)); }; e.addEventListener('wheel', w, { passive: false }); return () => e.removeEventListener('wheel', w); }, [mode]);
  const v = G.ville(sel), e = s.cities[sel], pr = presence(s, sel), ici = s.home.city === sel;
  const marche = o => { G.biens.refreshListings(s, sel); G.ongletLogement(o); PC.marche = sel; G.aller('logement'); };
  return h('main', { class: 'view carte-v' },
    h('div', { class: 'carte-g' },
      h('div', { class: 'couches' }, h('div', { role: 'group', 'aria-label': 'Donnée affichée' }, COUCHES.map(x => h('button', { type: 'button', key: x.id, class: cl(x.id === couche && 'on'), 'aria-pressed': x.id === couche, onClick: () => { PC.couche = x.id; setC(x.id); } }, x.n))), h('button', { type: 'button', class: 'tab-b', onClick: () => setM(mode === 'carte' ? 'tableau' : 'carte') }, h(G.Icone, { n: mode === 'carte' ? 'list' : 'pin', s: 18 }), mode === 'carte' ? 'Tableau' : 'Carte')),
      mode === 'carte' ? h('div', { class: 'cadre' },
        h('svg', { ref: svg, viewBox: `0 0 ${CARTE.l} ${CARTE.h}`, class: cl('carte', drag.current && 'tire'), role: 'group', 'aria-label': 'Carte de France',
          onPointerDown: ev => { drag.current = { p: point(ev), x: vue.x, y: vue.y, b: 0 }; },
          onPointerMove: ev => { const d = drag.current; if (!d || !ev.buttons) { drag.current = null; return; } const [x, y] = point(ev); if (Math.abs(x - d.p[0]) + Math.abs(y - d.p[1]) > 6) d.b = 1; if (d.b && vue.k > 1) { vue.x = d.x + x - d.p[0]; vue.y = d.y + y - d.p[1]; borne(); maj(n => n + 1); } },
          onClickCapture: ev => { if (drag.current?.b) ev.stopPropagation(); drag.current = null; } },
          h('g', { transform: `translate(${vue.x} ${vue.y}) scale(${vue.k})` },
            CARTE.voisins.map(p => h('path', { key: p.n, d: p.d, class: 'voisin' })),
            CARTE.dep.map((d, i) => h('path', { key: d.c, d: d.d, class: cl('dep', zones[i] === sel && 'sel'), style: { fill: `color-mix(in oklab, var(--carte-b) ${Math.round(rang(zones[i]) * 100)}%, var(--carte-a))` }, onClick: () => choisir(zones[i]) }, h('title', null, `${d.n}, territoire de ${G.ville(zones[i]).name} : ${txt(vals[zones[i]])}`))),
            h('path', { d: CARTE.fleuves, class: 'fleuve' }), CARTE.reg.map(r => h('path', { key: r.n, d: r.d, class: 'reg' })),
            G.VILLES.map(x => { const [X, Y] = CARTE.villes[x.id], a = presence(s, x.id), r = 5 + x.prestige / 16, k = 1 / Math.sqrt(vue.k), nb = a.biens.length + a.biz.length; return h('g', { key: x.id, class: cl('ville', x.id === sel && 'sel', a.moi && 'moi'), transform: `translate(${X} ${Y}) scale(${k})`, onClick: () => choisir(x.id), role: 'button', tabIndex: 0, 'aria-label': `${x.name}, ${txt(vals[x.id])}`, onKeyDown: ev => ev.key === 'Enter' && choisir(x.id) },
              a.moi && h('circle', { r: r + 9, class: 'onde' }), h('circle', { r: r + 14, class: 'zone' }), h('circle', { r, class: 'pt' }), h('text', { y: -r - 9, class: 'nom' }, x.name), h('text', { y: r + 19, class: 'val' }, txt(vals[x.id])),
              nb > 0 && h('g', { transform: `translate(${r + 13} 0)` }, h('circle', { r: 10, class: 'poss' }), h('text', { y: 4.500, class: 'pn' }, nb)), a.gens.length > 0 && h('g', { transform: `translate(${-r - 13} 0)` }, h('circle', { r: 10, class: 'gensb' }), h('text', { y: 4.500, class: 'pn' }, a.gens.length))); }))),
        h('div', { class: 'zooms' }, h('button', { type: 'button', 'aria-label': 'Agrandir', onClick: () => zoom(1.4) }, h(G.Icone, { n: 'plus', s: 18 })), h('button', { type: 'button', 'aria-label': 'Réduire', onClick: () => zoom(1 / 1.4) }, h(G.Icone, { n: 'minus', s: 18 }))),
        h('div', { class: 'legende' }, h('b', null, c.n, c.aide && h('small', null, `, ${c.aide}`)), h('i'), h('span', { class: 'num' }, txt(l[0])), h('span', { class: 'num' }, txt(l.at(-1))), h('p', null, h('u', { class: 'g' }), 'Vos connaissances ', h('u', { class: 'p' }), 'Vos biens et sociétés')))
      : h('div', { class: 'cadre tableau' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Ville'), COUCHES.map(x => h('th', { key: x.id }, h('button', { type: 'button', class: cl(x.id === couche && 'on'), onClick: () => setC(x.id) }, x.n))), h('th', null, 'Connaissances'))), h('tbody', null, G.VILLES.slice().sort((a, b) => vals[b.id] - vals[a.id]).map(x => h('tr', { key: x.id, class: cl(x.id === sel && 'sel'), onClick: () => choisir(x.id) }, h('td', null, h('b', null, x.name), s.home.city === x.id && h('small', null, 'Vous êtes ici')), COUCHES.map(k => h('td', { key: k.id, class: 'num' }, G.nombre(k.f(s, x), k.dec ?? 0) + k.u)), h('td', { class: 'num' }, presence(s, x.id).gens.length))))))),
    h('aside', { class: 'ville-p', key: sel }, h('div', { class: 'vue-v' }, h(G.Bande, { n: 'c-' + v.scene, h: 190 }), h('div', null, h('h2', null, v.name), h('p', null, ici ? 'Vous vivez ici' : pr.gens.length ? `${G.pluriel(pr.gens.length, 'connaissance')} sur place` : 'Vous n’y connaissez personne'))),
      h('p', { class: 'desc' }, v.desc),
      h('div', { class: 'ligne-ch' }, h(PC.Chiffre, { k: 'Loyer', v: G.nombre(e.rent, 1) + ' €/m²' }), h(PC.Chiffre, { k: 'Achat', v: G.nombre(e.price) + ' €/m²' })),
      h(PC.Barres, { max: 100, l: [{ n: 'Emploi', v: Math.min(100, e.jobs * 72), c: 'var(--s3)' }, { n: 'Études', v: v.uni, c: 'var(--s1)' }, { n: 'Transports', v: v.transit * 100, c: 'var(--s7)' }, { n: 'Prestige', v: v.prestige, c: 'var(--s4)' }] }),
      h('h3', null, 'Prix du m² dans le temps'), e.hist.length > 5 ? h(G.Courbe, { title: 'Prix du m²', h: 90, s: [{ n: v.name, c: 'var(--s2)', v: e.hist.slice(-240) }], x: i => { const n = Math.min(240, e.hist.length); return PC.moisNom(G.cleMois(s.day) - n + 1 + i); }, xs: () => '', f: x => G.nombre(Math.round(x)) }) : h('p', { class: 'vide' }, 'Il faut quelques mois de recul.'),
      (pr.gens.length > 0 || pr.biens.length > 0 || pr.biz.length > 0 || pr.emplois.length > 0) && h(G.Fragment, null, h('h3', null, 'Votre vie ici'), h('div', { class: 'ici' }, pr.emplois.map(j => h('button', { type: 'button', key: 'e' + j.id, onClick: () => G.aller('travail') }, h(G.Icone, { n: 'briefcase', s: 18 }), j.title)), pr.biz.map(b => h('button', { type: 'button', key: 'z' + b.id, onClick: () => G.aller('entreprises', b.id) }, h(G.Icone, { n: 'store', s: 18 }), b.name)), pr.biens.map(b => h('button', { type: 'button', key: 'b' + b.id, onClick: () => G.aller('logement', b.id) }, h(G.Icone, { n: 'house', s: 18 }), b.name)), pr.gens.slice(0, 8).map(p => h('button', { type: 'button', key: p.id, onClick: () => G.personne(s, p) }, h(G.Visage, { p, s: 26 }), p.first)))),
      h('div', { class: 'actes' }, h('button', { type: 'button', class: 'pri', onClick: () => marche('louer') }, 'Louer ici'), h('button', { type: 'button', onClick: () => marche('acheter') }, 'Acheter ici'))));
};
