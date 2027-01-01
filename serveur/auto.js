/* Le lien entre un salon et la gérante lancée par le serveur : la consigne, l'appel, la réponse, la consommation. Ajouté au Jeu. */
const { MODELES, EFFORTS, PLAFONDS, vide, ajoute } = require('./claude.js'), { non } = require('./commun.js'), { EFFETS } = require('./moteur.js');
const DIFFICULTES = { douce: ['Douce', 12, 'DOUCE. La vie aide les joueurs : les coups de chance arrivent, les échecs coûtent peu, une idée à moitié prête peut marcher.'], normale: ['Normale', 0, 'NORMALE. Ni cadeau ni acharnement : ce qui est bien préparé marche souvent, le reste rarement.'], dure: ['Dure', -10, 'DURE. Rien n’est donné : il faut des moyens réels, les échecs laissent des traces, les gens se méfient.'], impitoyable: ['Impitoyable', -20, 'IMPITOYABLE. Le monde est hostile : les rivaux ripostent, chaque erreur se paie longtemps, seul un plan solide passe.'] };
const entre_ = (t, a, b) => { const i = t.indexOf(a); if (i < 0) return ''; const j = b ? t.indexOf(b, i + a.length) : -1; return t.slice(i, j < 0 ? undefined : j); };
function consigne(md) {
  const t = md.replace(/\r\n/g, '\n'), role = entre_(t, '# Ton rôle', '# L\'adresse').replace(/ Sur cet ordinateur tu ne fais que[^\n]*/, ''), rep = entre_(t, '## Répondre', '## Lire davantage').replace(/^ *"(cle_gerante|quoi)":.*\n/gm, ''), eff = entre_(t, 'Les effets les plus utiles', '# Maintenant').replace(/ Pour les autres \([^)]*\), lis `regles` une fois au début\./, '').replaceAll('la liste est dans `regles`', 'la liste est plus bas');
  return `Tu es la gérante de D_EARTH, un jeu de vie à plusieurs qui se joue dans un navigateur. Chaque message t'apporte ce qui vient de se passer dans la partie, en JSON : \`a_traiter\` (questions, actions, fin de tour), \`difficulte\`, \`personnages\`, \`histoire\`, \`derniers_echanges\`.\n\n${role}\n${rep}\n## Les effets\n\n${eff}\n\nLa liste complète, \`op\` puis ce qu'elle fait (8 effets au plus par réponse) :\n${Object.entries(EFFETS).map(([k, e]) => `- ${k} : ${e.aide}`).join('\n')}\n\n# Format\n\nRéponds toujours et uniquement par le JSON décrit plus haut, sans un mot avant ni après, sans bloc de code. Traite tout ce qui est dans \`a_traiter\`. Un message ne se souvient pas des précédents : ce qui compte pour la suite va dans \`memoire\`.`;
}
/* le premier objet JSON complet du texte, même entouré de bavardage */
function extrait(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('réponse illisible'); return JSON.parse(t.slice(a, b + 1)); }
const Auto = {
  reglAuto(o) {
    const C = this.constructor.claude, G = this.p.gerante; switch (o.quoi) {
      case 'auto': { if (!C?.exe && !C?.trouve()) non('Claude Code n’est pas installé sur l’ordinateur qui fait serveur.'); if (o.valeur && !o.local) non('À lancer depuis l’ordinateur qui fait serveur, à l’adresse localhost.'); if (!G) this.reglGerante({ quoi: 'ouvrir' }); Object.assign(this.p.gerante, { auto: o.valeur ? 1 : 0, modele: G?.modele ?? 'sonnet', effort: G?.effort ?? 'low', plafond: G?.plafond ?? 90 }); this.panne = null; C.verifie(1).then(() => { this.pousse(); this.autoVa(); }); break; }
      case 'connexion': if (!o.local) non('La connexion se fait sur l’ordinateur qui fait serveur.'); C?.connexion(); break;
      case 'verifier': C?.verifie(1).then(() => { this.panne = null; this.pousse(); this.autoVa(); }); break;
      case 'modele': if (!G || !Object.hasOwn(MODELES, o.valeur)) non('Modèle inconnu.'); G.modele = o.valeur; break;
      case 'effort': if (!G || !Object.hasOwn(EFFORTS, o.valeur)) non('Réglage inconnu.'); G.effort = o.valeur; break;
      case 'plafond': if (!G || !PLAFONDS.includes(+o.valeur)) non('Réglage inconnu.'); G.plafond = +o.valeur; this.panne = null; break;
      default: return false;
    } this.m.plan(); this.pousse(); this.autoVa(); return true;
  },
  vueAuto() { const C = this.constructor.claude, G = this.p.gerante; return { ...C?.etat(), auto: !!G?.auto, modele: G?.modele, effort: G?.effort, plafond: G?.plafond, partie: this.p.conso ?? vide(), panne: this.panne?.t, occupe: !!this.songe }; },
  autoVa(ms = 1200) { if (!this.p.gerante?.auto || !this.p.file?.length || this.songe) return; clearTimeout(this.minuteAuto); this.minuteAuto = setTimeout(() => this.songeAuto().catch(e => console.error('gérante :', e)), ms); this.minuteAuto.unref?.(); },
  /* en pause : elle reprend toute seule à l'heure dite */
  dort(t, quand) { this.panne = { t, quand }; this.autoVa(Math.max(1000, Math.min(quand - Date.now(), 2e9))); this.pousse(); },
  async songeAuto() {
    const C = this.constructor.claude, G = this.p.gerante; if (!C?.exe || !G?.auto || this.songe || !this.p.file?.length) return; const c = C.cinq; if (this.panne?.quand > Date.now()) return this.autoVa(this.panne.quand - Date.now());
    if (G.plafond < 100 && c && c.fin > Date.now() && c.pct >= G.plafond) return this.dort(`En pause : la barre de 5 h a atteint ${Math.round(c.pct)} %.`, c.fin + 5000);
    const E = this.envoi(); if (!E.a_traiter?.length) return; this.songe = 1; this.touche = Date.now(); this.pousse(); let suite = 1200;
    try {
      const qui = [...new Set(this.p.file.map(e => e.joueur).filter(Boolean))]; E.derniers_echanges = Object.fromEntries(qui.map(id => [id, (this.m.lire('joueurs', id)?.echanges ?? []).filter(e => e.r).slice(-4).map(e => `${e.g === 'action' ? 'action' : 'question'} : ${e.q} → ${e.r}`)]).filter(([, l]) => l.length));
      const r = await C.demande({ systeme: this.constructor.consigneAuto ??= consigne(this.constructor.consigne), texte: JSON.stringify(E), modele: G.modele, effort: G.effort }); ajoute(this.p.conso ??= vide(), r.conso); this.panne = null; const o = extrait(r.texte); if (this.p.gerante === G || this.p.gerante) { this.repondGerante(o); if (E.a_traiter.some(e => e.genre === 'tour')) this.p.file = (this.p.file ?? []).filter(e => !(e.genre === 'tour' && E.a_traiter.some(x => x.id === e.id))); }
    } catch (e) { if (e.conso) ajoute(this.p.conso ??= vide(), e.conso); console.error('gérante :', e.message); const q = e.refus ?? Date.now() + 60000; this.panne = { t: e.connexion ? 'Claude n’est pas connecté sur l’ordinateur qui fait serveur.' : e.refus ? 'En pause : la limite de votre abonnement est atteinte.' : 'Elle n’a pas pu répondre. Nouvel essai dans une minute.', quand: e.connexion ? Date.now() + 3e5 : q }; suite = this.panne.quand - Date.now(); }
    this.songe = 0; this.m.plan(); this.pousse(); this.autoVa(Math.max(300, Math.min(suite, 2e9)));
  },
};
module.exports = { Auto, DIFFICULTES, consigne, extrait };
