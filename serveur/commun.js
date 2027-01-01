/* Petites fonctions partagées par tout le moteur. */
const J = 864e5, MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
const jourDe = t => Math.floor(Date.parse(t) / J), dateDe = j => new Date(j * J);
const dateFr = (j, an = true) => { const d = dateDe(j), n = d.getUTCDate(); return `${n === 1 ? '1er' : n} ${MOIS[d.getUTCMonth()]}${an ? ' ' + d.getUTCFullYear() : ''}`; };
/* le hasard passe par ici : les essais peuvent le rendre répétable */
let source = Math.random; const r = () => source(), hasard = f => { source = f; };
const borne = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), entre = (a, b) => a + r() * (b - a), un = l => l[Math.floor(r() * l.length)], ent = (a, b) => Math.floor(entre(a, b + 1)), arr = (v, n = 0) => +(+v).toFixed(n), chance = c => r() * 100 < c;
const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / .7071; };
const euro = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e9 ? `${s}${arr(a / 1e9, 1).toLocaleString('fr')} Md€` : a >= 1e6 ? `${s}${arr(a / 1e6, 1).toLocaleString('fr')} M€` : `${s}${Math.round(a).toLocaleString('fr')} €`; };
const norme = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/* arrondi lisible : 1 234 567 devient 1 230 000 */
const rond = v => { const a = Math.abs(v); if (a < 10) return Math.round(v); const p = 10 ** Math.max(0, Math.floor(Math.log10(a)) - 2); return Math.round(v / p) * p; };
/* le premier du mois en cours, et celui d'après */
const premier = j => { const d = dateDe(j); return Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 864e5); }, suivant1er = j => { const d = dateDe(j); return Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) / 864e5); };
class Refus extends Error {} const non = t => { throw new Refus(t); };
module.exports = { premier, suivant1er, J, MOIS, jourDe, dateDe, dateFr, r, hasard, borne, entre, un, ent, arr, chance, gauss, euro, norme, rond, Refus, non };
