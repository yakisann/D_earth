/* La gérante lancée par le serveur lui-même : il appelle Claude Code, installé et connecté sur cet ordinateur, une fois par réveil. Claude n'y reçoit aucun outil : du texte entre, du texte sort. */
const { spawn, execFile } = require('node:child_process'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const MODELES = { haiku: 'Haiku', sonnet: 'Sonnet', opus: 'Opus', fable: 'Fable' }, EFFORTS = { low: 'Légère', medium: 'Moyenne', high: 'Forte', xhigh: 'Très forte', max: 'Maximale' }, PLAFONDS = [25, 50, 75, 90, 100];
const vide = () => ({ appels: 0, lus: 0, cache: 0, ecrits: 0, cout: 0, barre: 0, temps: 0 });
function ajoute(c, x) { for (const k in x) c[k] = Math.round(((c[k] ?? 0) + x[k]) * 1e5) / 1e5; return c; }
class Claude {
  constructor(r = {}) { this.r = r; this.conso = vide(); this.depuis = Date.now(); this.file = Promise.resolve(); this.exe = this.trouve(); this.connecte = null; this.dossier = path.join(os.tmpdir(), 'd_earth-claude'); }
  trouve() { const n = process.platform === 'win32' ? 'claude.exe' : 'claude'; return [this.r.programme, path.join(os.homedir(), '.local', 'bin', n), ...(process.env.PATH ?? '').split(path.delimiter).map(d => path.join(d, n))].find(f => { try { return f && fs.statSync(f).isFile(); } catch { return false; } }) ?? null; }
  /* l'abonnement connecté, jamais une clé d'API oubliée sur l'ordinateur */
  env() { const e = { ...process.env, DISABLE_AUTOUPDATER: '1' }; for (const k of Object.keys(e)) if (/^(ANTHROPIC_|CLAUDE_CODE_|CLAUDECODE$|CLAUDE_EFFORT)/.test(k) && k !== 'CLAUDE_CODE_OAUTH_TOKEN') delete e[k]; return e; }
  args() { return this.r.avant ?? []; }
  async verifie(force) { if (!force && Date.now() - (this.vu ?? 0) < 20000) return this.connecte; this.vu = Date.now(); this.exe ??= this.trouve(); if (!this.exe) return this.connecte = false; return this.connecte = await new Promise(f => execFile(this.exe, [...this.args(), 'auth', 'status', '--json'], { env: this.env(), windowsHide: true, timeout: 20000 }, (_, s) => { try { f(!!JSON.parse(s).loggedIn); } catch { f(false); } })); }
  /* une vraie fenêtre : la connexion se fait dans le navigateur, le jeu n'en voit rien */
  connexion() { if (this.exe && process.platform === 'win32') spawn('cmd', ['/c', 'start', '"Connexion a Claude"', `"${this.exe}"`, 'auth', 'login'], { env: this.env(), detached: true, stdio: 'ignore', windowsVerbatimArguments: true }).on('error', () => {}); }
  /* La barre est celle de tout le compte. La part du jeu : ce qu'elle gagne entre deux réponses rapprochées (15 minutes). */
  barre(w) { const f = w?.five_hour; if (w?.seven_day) this.sept = { pct: w.seven_day.utilization * 100, fin: w.seven_day.resetsAt * 1000 }; if (!Number.isFinite(f?.utilization)) return 0; const n = { pct: f.utilization * 100, fin: f.resetsAt * 1000, t: Date.now() }, a = this.cinq; this.cinq = n; if (!a || n.t - a.t > 9e5) return 0; return Math.abs(a.fin - n.fin) < 12e4 ? Math.max(0, n.pct - a.pct) : n.pct; }
  etat() { const v = x => x && x.fin > Date.now() ? { pct: Math.round(x.pct), fin: x.fin } : null; return { la: !!this.exe, connecte: this.connecte, cinq: v(this.cinq), sept: v(this.sept), depuis: this.depuis, conso: this.conso, modeles: MODELES, efforts: EFFORTS, plafonds: PLAFONDS }; }
  demande(d) { const p = this.file.then(() => this.appelle(d)); this.file = p.catch(() => {}); return p; }
  appelle({ systeme, texte, modele, effort }) {
    return new Promise((ok, ko) => {
      fs.mkdirSync(this.dossier, { recursive: true }); const f = path.join(this.dossier, 'consigne.md'), t0 = Date.now(); fs.writeFileSync(f, systeme);
      const p = this.proc = spawn(this.exe, [...this.args(), '-p', '--output-format', 'stream-json', '--verbose', '--model', modele, '--effort', effort, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--disable-slash-commands', '--no-session-persistence', '--system-prompt-file', f], { cwd: this.dossier, env: this.env(), windowsHide: true });
      let reste = '', fin, w, refus, err = ''; const ligne = l => { let j; try { j = JSON.parse(l); } catch { return; } if (j.type === 'rate_limit_event') { const i = j.rate_limit_info ?? {}; w = i.unifiedWindows ?? (i.rateLimitType === 'five_hour' && Number.isFinite(i.utilization) ? { five_hour: i } : w); if (i.status === 'rejected') refus = (i.resetsAt ?? 0) * 1000 || Date.now() + 9e5; } else if (j.type === 'result') fin = j; };
      const h = setTimeout(() => p.kill(), 240000); p.stdout.setEncoding('utf8'); p.stdout.on('data', x => { const L = (reste + x).split('\n'); reste = L.pop(); L.forEach(ligne); }); p.stderr.on('data', x => { err = (err + x).slice(-400); }); p.on('error', e => { clearTimeout(h); ko(e); }); p.stdin.on('error', () => {}); p.stdin.end(texte);
      p.on('close', () => { clearTimeout(h); this.proc = null; if (reste) ligne(reste); const u = fin?.usage ?? {}, lus = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0), conso = { appels: 1, lus, cache: u.cache_read_input_tokens ?? 0, ecrits: u.output_tokens ?? 0, cout: fin?.total_cost_usd ?? 0, barre: this.barre(w), temps: (Date.now() - t0) / 1000 }; if (lus) ajoute(this.conso, conso);
        if (fin && !fin.is_error && fin.result) { this.connecte = true; return ok({ texte: fin.result, conso }); } const m = String(fin?.result ?? err ?? ''), e = new Error(m.slice(0, 200) || 'sans réponse'); e.conso = lus ? conso : null; e.refus = refus; if (/not logged in|\/login|authenticat/i.test(m)) { this.connecte = false; e.connexion = 1; } ko(e); });
    });
  }
  arrete() { this.proc?.kill(); }
}
module.exports = { Claude, MODELES, EFFORTS, PLAFONDS, vide, ajoute };
