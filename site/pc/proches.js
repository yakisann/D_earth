/* Réseau : les gens autour du joueur. La distance au centre dit la force du lien, le secteur dit d'où vient la personne.
   Dessous : la mémoire des rencontres, qui existait dans le moteur sans être montrée. */
const CERCLES = [
  { id: 'famille', n: 'Famille', c: 'var(--c-proches)', r: ['conjoint', 'amour', 'enfant', 'pere', 'mere', 'frere', 'soeur', 'grandparent', 'petitenfant', 'beauparent'] },
  { id: 'amis', n: 'Amis', c: 'var(--c-social)', r: ['ami'] },
  { id: 'travail', n: 'Travail', c: 'var(--c-travail)', r: ['patron', 'collegue', 'mentor', 'associe'] },
  { id: 'autres', n: 'Connaissances', c: 'var(--c-loisir)', r: ['connaissance', 'voisin', 'ex', 'rival'] },
];
PC.vues.reseau = () => {
  const J = G.utiliser(), s = J.s, [vu, setV] = G.useState(null), gens = G.gens.alive(s), groupes = CERCLES.map(c => ({ ...c, l: gens.filter(p => c.r.includes(p.rel)).sort((a, b) => b.c - a.c).slice(0, 14) })).filter(c => c.l.length);
  /* chaque groupe reçoit une part du cercle selon sa taille */
  const poids = groupes.map(g => Math.max(1.6, g.l.length)), tot = poids.reduce((a, b) => a + b, 0) || 1; let a0 = -Math.PI / 2; const pts = [], arcs = [];
  groupes.forEach((g, k) => { const large = poids[k] / tot * 2 * Math.PI; arcs.push({ g, a: a0 + large / 2 }); g.l.forEach((p, i) => { const a = a0 + (i + .5) / g.l.length * large, R = 13 + (100 - p.c) / 100 * 27 + (g.l.length > 6 && i % 2 ? 4.5 : 0); pts.push({ p, g, a, x: 50 + Math.cos(a) * R * 1.12, y: 50 + Math.sin(a) * R }); }); a0 += large; });
  /* personne ne doit en cacher une autre : on écarte les visages trop proches, en gardant le centre libre */
  for (let t = 0; t < 60; t++) { for (let i = 0; i < pts.length; i++) { const A = pts[i]; for (let j = i + 1; j < pts.length; j++) { const B = pts[j], dx = (B.x - A.x) / 1.1, dy = (B.y - A.y) / 1.3, d = Math.hypot(dx, dy) || .01, m = 9.6 - d; if (m > 0) { const f = m / d / 2; A.x -= dx * f; A.y -= dy * f; B.x += dx * f; B.y += dy * f; } } const dx = A.x - 50, dy = A.y - 50, d = Math.hypot(dx, dy) || .01; if (d < 15) { A.x = 50 + dx / d * 15; A.y = 50 + dy / d * 15; } A.x = Math.min(94, Math.max(6, A.x)); A.y = Math.min(92, Math.max(7, A.y)); } }
  const o = vu && pts.find(x => x.p.id === vu)?.p, mem = s.mem.slice().sort((a, b) => (b.role ? 200 : 0) + Math.abs(b.v) - (a.role ? 200 : 0) - Math.abs(a.v)).slice(0, 12);
  return h('main', { class: 'view res-v' },
    h('section', { class: 'toile' }, h('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': true }, [15, 27, 40].map(r => h('ellipse', { key: r, cx: 50, cy: 50, rx: r * 1.12, ry: r, class: 'orb' })), pts.map(({ p, g, x, y }) => h('line', { key: p.id, x1: 50, y1: 50, x2: x, y2: y, style: { stroke: g.c, strokeWidth: .8 + p.c / 28, opacity: vu && vu !== p.id ? .12 : .25 + p.c / 180 } }))),
      arcs.map(({ g, a }) => h('span', { key: g.id, class: 'sect', style: { left: 50 + Math.cos(a) * 41 + '%', top: 50 + Math.sin(a) * 46 + '%', color: g.c } }, g.n)),
      h('span', { class: 'moi', style: { left: '50%', top: '50%' } }, h('span', { class: 'face' }, h(G.Avatar, { s, crop: 'rond', bg: 'var(--card2)' }))),
      pts.map(({ p, g, x, y }) => h('button', { type: 'button', key: p.id, class: 'pers', style: { left: x + '%', top: y + '%', '--g': g.c }, onMouseEnter: () => setV(p.id), onMouseLeave: () => setV(null), onFocus: () => setV(p.id), onBlur: () => setV(null), onClick: () => G.personne(s, p) }, h(G.Visage, { p, s: 46 }), h('b', null, p.first))),
      h('div', { class: 'bulle' }, o ? h(G.Fragment, null, h('b', null, `${o.first} ${o.last}`), h('span', null, `${G.gens.relLabel(o)}, ${G.metier(s, o).toLowerCase()}`), h('span', null, `Lien ${G.lien(o.c)}, confiance ${Math.round(o.trust)} sur 100`), o.city && h('span', null, `Vit à ${G.ville(o.city).name}`)) : h('span', null, 'Plus une personne est proche du centre, plus le lien est fort.'))),
    h('div', { class: 'res-b' },
      h(PC.Bloc, { titre: 'Ils se souviennent de vous' }, h('p', { class: 'note' }, 'Une personne aidée ou blessée peut revenir des années plus tard, à un poste qui compte.'),
        mem.length ? h('div', { class: 'mem' }, mem.map(m => { const p = s.ppl.find(x => x.id === m.who), r = m.role && G.memoire.MROLE[m.role]; return h(p ? 'button' : 'div', { type: p && 'button', key: m.id, class: cl(m.v < 0 ? 'neg' : 'pos'), onClick: p && (() => G.personne(s, p)) }, h(G.Visage, { p: { ...m, id: m.who, c: 50 + m.v / 2 }, s: 44 }), h('span', null, h('b', null, `${m.first} ${m.last}`, r && h('em', null, r.n[+(m.sex !== 'f')])), h('small', null, `${m.t}, ${G.memoire.since(s, m)}`), r && h('small', { class: 'eff' }, m.v < 0 ? r.bad : r.good)), h('strong', { class: 'num' }, (m.v > 0 ? '+' : '−') + Math.abs(Math.round(m.v)))); })) : h('p', { class: 'vide' }, 'Personne n’a encore de raison de se souvenir de vous.')),
      h(PC.Bloc, { titre: 'Force des liens' }, h(PC.Barres, { max: 100, l: pts.map(x => ({ n: x.p.first, v: x.p.c, c: x.g.c, p: x.p })).sort((a, b) => b.v - a.v).slice(0, 10), onClick: x => G.personne(s, x.p) }))));
};
