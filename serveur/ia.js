/* L'IA qui arbitre et raconte. Au choix : Claude, ChatGPT ou Gemini avec une clé, ou un modèle sur son propre ordinateur (Ollama, LM Studio).
   La clé reste dans la base du serveur. Elle n'est jamais envoyée aux joueurs.
   Formats vérifiés dans les documentations officielles le 01/01/2027 : Messages API (Claude), Responses API (OpenAI), Interactions API (Gemini). */
const FOURNISSEURS = {
  claude: { nom: 'Claude (Anthropic)', adresse: 'https://api.anthropic.com', env: 'ANTHROPIC_API_KEY', defaut: 'claude-opus-5-6', filtre: /^claude/, cle: 'https://platform.claude.com/settings/keys' },
  openai: { nom: 'ChatGPT (OpenAI)', adresse: 'https://api.openai.com', env: 'OPENAI_API_KEY', defaut: 'gpt-6.2-sol', filtre: /^gpt-(?!.*(image|audio|realtime|transcribe|tts|search|codex))/, cle: 'https://platform.openai.com/api-keys' },
  gemini: { nom: 'Gemini (Google)', adresse: 'https://generativelanguage.googleapis.com', env: 'GEMINI_API_KEY', defaut: 'gemini-helium', filtre: /^gemini-(?!.*(image|banana|tts|audio|live|embedding|robotics|decision))/, cle: 'https://aistudio.google.com/apikey' },
  local: { nom: 'IA locale (Ollama, LM Studio)', adresse: 'http://127.0.0.1:11434' },
};
const attend = ms => new Promise(r => setTimeout(r, ms));
/* chaque service a ses limites : Claude refuse maxItems, et tous veulent des objets fermés */
function schemaPour(s, f) { if (Array.isArray(s)) return s.map(x => schemaPour(x, f)); if (!s || typeof s !== 'object') return s; const o = {}; for (const k in s) { if (f === 'claude' && k === 'maxItems') continue; o[k] = schemaPour(s[k], f); } if (o.type === 'object') o.additionalProperties = false; return o; }
/* lit un flux d'événements, ligne par ligne */
async function* evenements(corps) { let reste = ''; const d = new TextDecoder(); for await (const b of corps) { reste += d.decode(b, { stream: true }); const l = reste.split('\n'); reste = l.pop(); for (let x of l) { x = x.trim(); if (x.startsWith('data:')) x = x.slice(5).trim(); else if (!x.startsWith('{')) continue; if (x && x !== '[DONE]') yield JSON.parse(x); } } if (reste.trim().startsWith('{')) yield JSON.parse(reste); }

class IA {
  constructor(r = {}) { this.r = { fournisseur: 'claude', cles: {}, modeles: {}, adresse: '', active: true, ...r }; this.file = []; this.enCours = 0; this.etat = { ok: false, texte: 'IA pas encore réglée' }; this.conso = { demandes: 0, entree: 0, sortie: 0 }; }
  get f() { return FOURNISSEURS[this.r.fournisseur] ? this.r.fournisseur : 'claude'; }
  get cle() { const F = FOURNISSEURS[this.f]; return this.r.cles[this.f] || process.env[F.env] || ''; }
  get modele() { return this.r.modeles[this.f] || FOURNISSEURS[this.f].defaut || ''; }
  get base() { return ((this.f === 'local' && this.r.adresse) || FOURNISSEURS[this.f].adresse).replace(/\/+$/, ''); }
  get prete() { return this.r.active && this.etat.ok; }
  regle(n) { if (FOURNISSEURS[n.fournisseur]) this.r.fournisseur = n.fournisseur; if (typeof n.cle === 'string') { const c = n.cle.trim(); if (c) this.r.cles[this.f] = c; else if (n.effacer) delete this.r.cles[this.f]; } if (typeof n.modele === 'string') this.r.modeles[this.f] = n.modele; if (typeof n.adresse === 'string' && /^(https?:\/\/\S+)?$/.test(n.adresse)) this.r.adresse = n.adresse; if (typeof n.active === 'boolean') this.r.active = n.active; return this.verifie(); }
  /* ce que l'écran de réglages a le droit de voir : jamais la clé */
  public() { return { fournisseur: this.f, modele: this.modele, adresse: this.r.adresse, active: this.r.active, cle: this.cle ? '••••' + this.cle.slice(-4) : '', liste: this.liste ?? [], conso: this.conso, fournisseurs: Object.entries(FOURNISSEURS).map(([id, x]) => ({ id, nom: x.nom, lien: x.cle })) }; }
  entetes() { const c = this.cle, h = { 'Content-Type': 'application/json' }; return this.f === 'claude' ? { ...h, 'x-api-key': c, 'anthropic-version': '2026-10-21' } : this.f === 'openai' ? { ...h, Authorization: 'Bearer ' + c } : this.f === 'gemini' ? { ...h, 'x-goog-api-key': c } : h; }
  async verifie() {
    const fin = (ok, texte) => this.etat = { ok, texte }; this.liste = []; if (!this.r.active) return fin(false, 'IA coupée : le moteur décide seul'); const F = FOURNISSEURS[this.f], lit = async c => { const r = await fetch(this.base + c, { headers: this.entetes(), signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Object.assign(new Error(await this.raison(r)), { code: r.status }); return r.json(); };
    if (this.f !== 'local' && !this.cle) return fin(false, `Il manque la clé ${F.nom}`);
    try {
      if (this.f === 'claude') this.liste = (await lit('/v1/models?limit=100')).data.map(m => m.id);
      else if (this.f === 'openai') this.liste = (await lit('/v1/models')).data.map(m => m.id).sort().reverse();
      else if (this.f === 'gemini') this.liste = ((await lit('/v1beta/models?pageSize=200')).models ?? []).map(m => m.name.replace('models/', ''));
      else { try { this.liste = (await lit('/api/tags')).models.map(m => m.name); this.type = 'ollama'; } catch { this.liste = (await lit('/v1/models')).data.map(m => m.id); this.type = 'compatible'; } if (!this.liste.includes(this.modele)) this.r.modeles.local = ['qwen3.6', 'qwen3', 'gemma', 'mistral', 'gpt-oss', 'llama3'].map(p => this.liste.find(m => m.includes(p) && !/coder|embed|base/.test(m))).find(Boolean) ?? this.liste[0] ?? ''; }
      if (F.filtre) this.liste = this.liste.filter(m => F.filtre.test(m)); return this.modele ? fin(true, this.modele) : fin(false, 'Aucun modèle de texte installé');
    } catch (e) { return fin(false, this.f === 'local' ? `Aucune IA locale à ${this.base}` : e.code === 401 || e.code === 403 || (e.code === 400 && /key/i.test(e.message)) ? `Clé ${F.nom} refusée` : `${F.nom} ne répond pas (${typeof e.code === 'number' && e.code > 99 ? e.code : 'réseau'})`); }
  }
  async raison(r) { const t = await r.text(); try { const j = JSON.parse(t); return String(j.error?.message ?? j[0]?.error?.message ?? t).slice(0, 300); } catch { return t.slice(0, 200); } }
  prechauffe() { if (this.prete && this.type === 'ollama' && this.f === 'local') this.demande({ texte: 'Réponds « ok ».', max: 4, priorite: 9 }).catch(() => {}); }

  /* file d'attente : quatre demandes de front en ligne, une seule sur son ordinateur */
  demande(d) { return new Promise((ok, ko) => { this.file.push({ d, ok, ko, n: this.n = (this.n ?? 0) + 1 }); this.file.sort((a, b) => (a.d.priorite ?? 5) - (b.d.priorite ?? 5) || a.n - b.n); this.suivant(); }); }
  suivant() { while (this.file.length && this.enCours < (this.f === 'local' ? 1 : 4)) { const x = this.file.shift(); this.enCours++; this.essaie(x.d).then(x.ok, e => { this.erreur = String(e.message ?? e); x.ko(e); }).finally(() => { this.enCours--; this.suivant(); }); } }
  async essaie(d) { for (let i = 0; ; i++) try { return await this.envoie(d); } catch (e) { const code = e.code ?? 0; if (code === 401 || code === 403) this.etat = { ok: false, texte: 'Clé refusée' }; if (i >= 2 || (code >= 400 && code < 500 && ![408, 409, 429].includes(code)) || /spend|quota|credit/i.test(e.message)) throw e; await attend(Math.min(20000, e.apres ?? 800 * 3 ** i)); } }

  /* schema → objet, sinon texte ; `flux` reçoit le texte au fil de l'eau ; effort : low ou medium */
  async envoie({ systeme, texte, schema, flux, max = 1200, temperature = .75, effort = 'low', delai = 300000 }) {
    const f = this.f, modele = this.modele, s = schema && schemaPour(schema, f); let chemin, corps, h = this.entetes();
    if (f === 'claude') { /* la consigne ne change jamais : elle est gardée en cache par le service */
      const recent = /(opus-5|sonnet-5-[56]|fable-5)/.test(modele), sansEffort = /(haiku-4|sonnet-4-5|opus-4-[015]\b)/.test(modele); chemin = '/v1/messages'; if (recent) h = { ...h, 'anthropic-beta': 'server-side-fallback-2026-07-01' };
      corps = { model: modele, max_tokens: 6000 + max * 2, stream: true, ...(recent && { fallbacks: 'default' }), ...(systeme && { system: [{ type: 'text', text: systeme, cache_control: { type: 'ephemeral' } }] }), output_config: { ...(!sansEffort && { effort }), ...(s && { format: { type: 'json_schema', schema: s } }) }, messages: [{ role: 'user', content: texte }] };
    } else if (f === 'openai') { chemin = '/v1/responses'; corps = { model: modele, instructions: systeme, input: texte, stream: true, store: false, max_output_tokens: 6000 + max * 2, ...(/^(gpt-[5-9]|o\d)/.test(modele) && { reasoning: { effort } }), ...(s && { text: { format: { type: 'json_schema', name: 'reponse', strict: true, schema: s } } }) };
    } else if (f === 'gemini') { chemin = '/v1beta/interactions'; corps = { model: modele, input: texte, system_instruction: systeme, stream: true, store: false, generation_config: { thinking_level: effort, max_output_tokens: 6000 + max * 2 }, ...(s && { response_format: { type: 'text', mime_type: 'application/json', schema: s } }) };
    } else { const messages = [...(systeme ? [{ role: 'system', content: systeme }] : []), { role: 'user', content: texte }], o = this.type === 'ollama'; chemin = o ? '/api/chat' : '/v1/chat/completions'; corps = o ? { model: modele, messages, stream: true, think: false, keep_alive: '30m', ...(s && { format: s }), options: { temperature, num_ctx: 16384, num_predict: max * 2, repeat_penalty: 1.05 } } : { model: modele, messages, stream: true, temperature, max_tokens: max * 2, ...(s && { response_format: { type: 'json_schema', json_schema: { name: 'reponse', schema: s } } }) }; }
    const r = await fetch(this.base + chemin, { method: 'POST', headers: h, body: JSON.stringify(corps), signal: AbortSignal.timeout(delai) }), echec = (m, code) => Object.assign(new Error('IA : ' + m), { code });
    if (!r.ok) throw Object.assign(echec(await this.raison(r), r.status), { apres: +r.headers.get('retry-after') * 1000 || undefined });
    let t = '', fin = ''; const plus = x => { if (x) { t += x; flux?.(t); } }, c = this.conso; c.demandes++;
    for await (const j of evenements(r.body)) {
      if (f === 'claude') { if (j.type === 'content_block_start' && j.content_block?.type === 'fallback') t = ''; else if (j.type === 'content_block_delta' && j.delta?.type === 'text_delta') plus(j.delta.text); else if (j.type === 'message_start') { const u = j.message.usage ?? {}; c.entree += (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0); } else if (j.type === 'message_delta') { fin = j.delta?.stop_reason ?? fin; c.sortie += j.usage?.output_tokens ?? 0; } else if (j.type === 'error') throw echec(j.error?.message ?? 'erreur', j.error?.type === 'overloaded_error' ? 529 : 500); }
      else if (f === 'openai') { if (j.type === 'response.output_text.delta') plus(j.delta); else if (/^response\.(completed|incomplete|failed)$/.test(j.type)) { fin = j.type.slice(9); const u = j.response?.usage; c.entree += u?.input_tokens ?? 0; c.sortie += u?.output_tokens ?? 0; if (fin === 'failed') throw echec(j.response?.error?.message ?? 'échec', 500); } else if (j.type === 'error') throw echec(j.message ?? j.error?.message ?? 'erreur', 500); }
      else if (f === 'gemini') { if (j.event_type === 'step.delta' && j.delta?.type === 'text') plus(j.delta.text); else if (j.event_type === 'interaction.completed') { fin = j.interaction?.status; const u = j.interaction?.usage; c.entree += u?.total_input_tokens ?? 0; c.sortie += (u?.total_output_tokens ?? 0) + (u?.total_thought_tokens ?? 0); } else if (j.event_type === 'error') throw echec(j.error?.message ?? 'erreur', 500); }
      else { if (j.error) throw echec(j.error.message ?? j.error, 500); plus(this.type === 'ollama' ? j.message?.content : j.choices?.[0]?.delta?.content); if (j.done) { c.entree += j.prompt_eval_count ?? 0; c.sortie += j.eval_count ?? 0; } }
    }
    if (/refusal|schema_enforcement_failed|max_tokens|incomplete|failed/.test(fin)) throw echec('réponse écartée (' + fin + ')', 500); if (!t.trim()) throw echec('réponse vide', 500); if (!schema) return t.trim();
    try { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch { throw echec('réponse illisible', 500); }
  }
}
module.exports = { IA, FOURNISSEURS };
