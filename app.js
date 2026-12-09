'use strict';
{
// ---------- Konstanten ----------
const V = 1, KEY = 'klar.v1';
const TRIGGERS = ['Langeweile', 'Stress', 'Feierabend', 'Freunde', 'Müdigkeit', 'Schlaf', 'Ärger', 'Traurigkeit', 'Einsamkeit', 'Party', 'Gewohnheit'];
const MOOD = ['mies', 'schlecht', 'okay', 'gut', 'super'];
const CRAVE = ['keins', 'leicht', 'mittel', 'stark', 'heftig'];
const MILESTONES = [
  [1, 'Der erste Tag ist geschafft.'], [3, 'Drei Tage. Die härteste Phase liegt für viele jetzt hinter dir.'],
  [7, 'Eine ganze Woche. Das ist echte Stärke.'], [14, 'Zwei Wochen. Dein Körper stellt sich spürbar um.'],
  [30, 'Ein Monat. Neue Routinen tragen dich.'], [60, 'Zwei Monate. Du bist jemand, der das kann.'],
  [90, 'Drei Monate. Ein riesiger Meilenstein.'], [180, 'Ein halbes Jahr. Wahnsinn.'], [365, 'Ein ganzes Jahr. Feier dich.']
];
// Level steigen nur – nichts wird je abgezogen.
const LEVELS = [[0, 'Samen'], [40, 'Keim'], [120, 'Spross'], [250, 'Pflänzchen'], [450, 'Pflanze'], [750, 'Knospe'], [1150, 'Blüte'], [1700, 'Strauch'], [2500, 'Baum'], [3600, 'Wald']];
const FIRST_WEEK = [
  ['vorrat', 'Vorräte und Zubehör entsorgt'], ['kontakte', 'Kontakte zum Kaufen gelöscht oder stummgeschaltet'],
  ['abende', 'Die nächsten Abende geplant'], ['person', 'Einer Vertrauensperson Bescheid gesagt'],
  ['plaene', 'Wenn-Dann-Pläne für schwierige Situationen gemacht'], ['backup', 'Erstes Backup gemacht']
];
const HOTLINES = [
  ['Notruf', '112', 'bei akuter Gefahr'],
  ['TelefonSeelsorge', '116 123', 'kostenlos, rund um die Uhr, auch bei Suizidgedanken'],
  ['TelefonSeelsorge', '0800 111 0 111', 'kostenlos, rund um die Uhr'],
  ['Sucht & Drogen Hotline', '01806 313031', 'täglich 8–24 Uhr, 0,20 € pro Anruf']
];
const LINKS = [
  ['DigiSucht: Suchtberatung online', 'https://www.suchtberatung.digital/', 'kostenlos und anonym, per Chat oder Video'],
  ['drugcom.de mit „Quit the Shit“', 'https://www.drugcom.de/', 'Infos und Ausstiegsprogramm, kostenlos und anonym'],
  ['Caritas Schuldnerberatung online', 'https://www.caritas.de/hilfeundberatung/onlineberatung/schuldnerberatung/', 'kostenlos und anonym']
];
const XP = { day: 20, craving: 25, checkin: 5, plan: 10, reason: 5, check: 10, session: 15, paid: 20 };
const CRAVE_CAP = 3; // XP für höchstens 3 besiegte Verlangen pro Tag

// ---------- Helfer ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const DAY_START_H = 4; // Der App-Tag beginnt um 4:00 Uhr: Was du um 0:30 Uhr machst, zählt noch zum Vortag.
const today = () => ymd(new Date(Date.now() - DAY_START_H * 3600e3));
const parts = s => s.split('-').map(Number);
const utc = s => { const [y, m, d] = parts(s); return Date.UTC(y, m - 1, d); };
const local = s => { const [y, m, d] = parts(s); return new Date(y, m - 1, d); };
const days = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const addDays = (s, n) => new Date(utc(s) + n * 864e5).toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => Math.max(0, parseFloat(String(v ?? '').replace(',', '.')) || 0);
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const eur = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const fmtDay = s => local(s).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtAt = iso => new Date(iso).toLocaleString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const telHref = p => 'tel:' + String(p).replace(/[^\d+]/g, '');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const hue = (i, n) => Math.round(150 - (i / (n - 1)) * 150); // grün → rot
const greet = () => { const h = new Date().getHours(); return (h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : h < 22 ? 'Guten Abend' : 'Gute Nacht') + nm(); };
const nm = (pre = ', ') => S?.name ? pre + esc(S.name) : '';

// ---------- Daten ----------
const fresh = () => ({
  v: V, setup: false, quitDate: today(), costPerDay: 0, goal: { label: '', amount: 0 },
  name: '', speak: true, lockMin: 5, xpBest: 0, draft: null, reasons: [], plans: [], contacts: [], entries: [], checklist: {}, lastBackup: null, seen: [],
  distractions: ['10 Minuten rausgehen', 'Kalt duschen', 'Jemanden anrufen', 'Etwas essen oder trinken', 'Musik an und aufräumen']
});
const migrations = {}; // z. B. 1: d => ({ ...d, v: 2, neuesFeld: [] })
function migrate(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.entries) || !(d.v >= 1) || d.v > V) return null;
  while (d.v < V) d = migrations[d.v](d);
  d = { ...fresh(), ...d };
  const arrays = ['reasons', 'plans', 'contacts', 'entries', 'distractions', 'seen'];
  const ok = arrays.every(k => Array.isArray(d[k])) && isDate(d.quitDate) && d.goal && typeof d.goal === 'object' && d.checklist && typeof d.checklist === 'object'
    && d.entries.every(e => e && typeof e.type === 'string' && typeof e.at === 'string' && isDate(e.date));
  return ok ? d : null;
}
// Daten liegen nur verschlüsselt vor (AES-GCM, Schlüssel per PBKDF2 aus deinem Passwort).
// Das Passwort selbst wird nirgends gespeichert; ein falsches Passwort lässt die Entschlüsselung scheitern.
const EKEY = 'klar.enc', ITER = 600000, te = new TextEncoder(), td = new TextDecoder();
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const envelope = () => { try { return JSON.parse(localStorage.getItem(EKEY)); } catch { return null; } };
async function derive(pw, salt, iterations = ITER) {
  const base = await crypto.subtle.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(k, salt, json) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, te.encode(json));
  localStorage.setItem(EKEY, JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
}
async function unseal(pw, env = envelope()) {
  const salt = ub64(env.salt), k = await derive(pw, salt, env.iter || ITER);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(env.iv) }, k, ub64(env.ct)); // wirft bei falschem Passwort
  const data = migrate(JSON.parse(td.decode(pt)));
  if (!data) throw new Error('unreadable'); // nie still durch leere Daten ersetzen
  return { k, salt, data };
}
let S = null, key = null, salt = null, saving = Promise.resolve();
function save() {
  if (!key) return;
  const k = key, sl = salt, json = JSON.stringify(S);
  saving = saving.then(() => seal(k, sl, json)).catch(() => toast('Speichern fehlgeschlagen. Bitte ein Backup machen.'));
}
async function setPassword(pw, data) {
  salt = crypto.getRandomValues(new Uint8Array(16)); key = await derive(pw, salt); S = data;
  await seal(key, salt, JSON.stringify(S));
  try { localStorage.removeItem(KEY); } catch {} // alte unverschlüsselte Version entfernen
}
function legacy() { try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }
let updateReady = false;
function lock() { if (updateReady) return location.reload(); key = null; salt = null; S = null; for (const o of document.querySelectorAll('.overlay')) o.remove(); render(); }
const byType = t => S.entries.filter(e => e.type === t);

function stats() {
  const t = today(), start = S.quitDate;
  const elapsed = Math.max(0, days(start, t));
  const lapseEntries = byType('lapse').filter(e => e.date >= start);
  const lapses = [...new Set(lapseEntries.map(e => e.date))].sort();
  const free = Math.max(0, elapsed - lapses.filter(d => d < t).length);
  const last = lapses.at(-1);
  const lastAt = lapseEntries.map(e => e.at).sort().at(-1);
  const since = lastAt ? new Date(lastAt).getTime() : local(start).getTime();
  const won = byType('craving').filter(e => e.after), checkins = byType('checkin').length; // nur zu Ende gebrachte SOS zählen
  const perDay = {}; for (const e of won) perDay[e.date] = Math.min(CRAVE_CAP, (perDay[e.date] || 0) + 1);
  const sessions = new Set(byType('session').map(e => e.date + e.part)).size;
  const paidDays = new Set(byType('paid').map(e => e.date)).size, paid = byType('paid').reduce((n, e) => n + e.amount, 0);
  const raw = sessions * XP.session + free * XP.day + Object.values(perDay).reduce((a, b) => a + b, 0) * XP.craving + checkins * XP.checkin
    + S.plans.length * XP.plan + Math.min(S.reasons.length, 5) * XP.reason + Object.values(S.checklist).filter(Boolean).length * XP.check + paidDays * XP.paid;
  const xp = Math.max(raw, S.xpBest || 0); // XP sinken nie: der Höchststand bleibt
  if (xp > (S.xpBest || 0)) { S.xpBest = xp; save(); }
  const li = LEVELS.findLastIndex(([x]) => x <= xp);
  return { t, start, elapsed, free, since, xp, li, cravings: won.length, checkins, paid, lapsedToday: last === t,
    streak: Math.max(0, days(last ? addDays(last, 1) : start, t)),
    recent: lapses.filter(d => days(d, t) < 14).length, toStart: days(t, start), saved: free * S.costPerDay };
}

// ---------- Bild: Pflanze, die mit dir wächst ----------
function plant(stage) {
  const h = 28 + stage * 16, x0 = 100, y0 = 205, cx = 92, cy = y0 - h / 2, x1 = 104, y1 = y0 - h;
  const pt = t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  const n = stage === 0 ? 0 : Math.min(2 + stage * 2, 18);
  let leaves = '';
  for (let i = 0; i < n; i++) {
    const t = 0.18 + (i / Math.max(1, n - 1)) * 0.74, [x, y] = pt(t), side = i % 2 ? 1 : -1;
    const sc = (0.55 + stage * 0.06) * (1.15 - t * 0.55), rot = side * (38 + (i % 3) * 8) + (side > 0 ? -90 : -90);
    leaves += `<path d="M0 0C10-13 32-13 44 0C32 13 10 13 0 0Z" fill="url(#lf${i % 2})" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${sc.toFixed(2)})"/>`;
  }
  const [tx, ty] = pt(1);
  const flowers = stage >= 6 ? [[tx, ty - 6], ...(stage >= 8 ? [pt(0.62), pt(0.4)].map(([x, y], i) => [x + (i ? -34 : 34) * (stage / 9), y - 8]) : [])]
    .map(([x, y]) => `<g class="bud"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${6 + stage}" fill="url(#fl)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${3 + stage / 3}" fill="#fff8e1"/></g>`).join('') : '';
  const tip = stage < 6 ? `<circle class="bud" cx="${tx.toFixed(1)}" cy="${(ty - 3).toFixed(1)}" r="${stage ? 4 : 7}" fill="#b7ffe6"/>` : '';
  const top = Math.max(0, Math.min(222 - 130, y1 - (stage >= 6 ? 50 : 34)));
  return `<svg class="plant" viewBox="0 ${top.toFixed(0)} 200 ${(222 - top).toFixed(0)}" role="img" aria-label="Deine Pflanze, Stufe ${stage + 1} von 10">
    <defs><linearGradient id="lf0" x1="0" x2="1"><stop offset="0" stop-color="#10b981"/><stop offset="1" stop-color="#6ee7b7"/></linearGradient>
    <linearGradient id="lf1" x1="0" x2="1"><stop offset="0" stop-color="#0891b2"/><stop offset="1" stop-color="#5eead4"/></linearGradient>
    <radialGradient id="fl"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#fb923c"/></radialGradient>
    <radialGradient id="soil"><stop offset="0" stop-color="#34d399" stop-opacity=".55"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="100" cy="208" rx="70" ry="12" fill="url(#soil)"/>
    <g class="sway">${stage ? `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke="#34d399" stroke-width="${3 + stage * 0.45}" fill="none" stroke-linecap="round"/>` : '<ellipse cx="100" cy="200" rx="11" ry="8" fill="#a16207"/>'}${leaves}${flowers}${tip}</g>
  </svg>`;
}
const ring = (pct, r = 22) => { const C = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle class="bg" cx="28" cy="28" r="${r}"/><circle class="fg" cx="28" cy="28" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct)).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`; };

// ---------- Ansichten ----------
function heute() {
  const s = stats();
  if (s.toStart > 0) return `<div class="top"><h1>${greet()}</h1></div>
    <div class="card hero">${plant(0)}<div class="mega gt">${s.toStart}</div><div class="sub">${s.toStart === 1 ? 'Tag' : 'Tage'} bis zu deinem Start</div></div>
    <div class="note">Nutze die Zeit: Bereite unter Hilfe die „Erste Woche“ vor und leg unter Ich deine Wenn-Dann-Pläne an.</div>${reasonsCard()}`;
  const next = MILESTONES.find(([d]) => d > s.free) || [s.free + 365];
  const prevD = [...MILESTONES].reverse().find(([d]) => d <= s.free)?.[0] || 0;
  const [lx, lname] = LEVELS[s.li], nl = LEVELS[s.li + 1];
  const needBackup = S.entries.length > 3 && (!S.lastBackup || days(S.lastBackup, s.t) >= 7);
  return `
  <div class="top"><div><h1>${greet()}</h1><div class="faint">${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
    <span class="pill"><i></i>Level ${s.li + 1} · ${lname}</span></div>
  ${needBackup ? `<div class="banner">Dein letztes Backup ist ${S.lastBackup ? days(S.lastBackup, s.t) + ' Tage alt' : 'noch nicht gemacht'}. <a href="#ich">Jetzt sichern</a></div>` : ''}
  ${s.recent >= 2 ? `<div class="note">Gerade war es öfter schwer. Das ist kein Scheitern. Mit Unterstützung geht es leichter: <a href="https://www.suchtberatung.digital/" target="_blank" rel="noopener">DigiSucht</a> berät kostenlos und anonym online.</div>` : ''}
  <div class="card hero">
    ${plant(s.li)}
    <div class="mega gt" data-count="${s.free}">${s.free}</div>
    <div class="sub">${s.free === 1 ? 'konsumfreier Tag' : 'konsumfreie Tage'}</div>
    <div class="ticker">Aktuelle Runde <b id="tick">–</b></div>
  </div>
  ${progCard()}
  <div class="card"><div class="row"><b class="grow">${s.xp} XP</b><span class="mut">${nl ? `noch ${nl[0] - s.xp} bis ${nl[1]}` : 'Höchstes Level'}</span></div>
    <div class="xp"><div class="bar" data-w="${nl ? (s.xp - lx) / (nl[0] - lx) * 100 : 100}"></div></div>
    <div class="faint">XP gibt es für konsumfreie Tage, besiegtes Verlangen, Programm-Einheiten, Check-ins und Pläne. Sie gehen nie verloren.</div></div>
  <div class="tiles">
    <div class="card tile"><b class="gold" data-count="${s.saved}" data-eur="1">${eur(s.saved)}</b><span>nicht ausgegeben</span></div>
    <div class="card tile"><b class="gt" data-count="${s.cravings}">${s.cravings}</b><span>Verlangen besiegt</span></div>
    <div class="card tile mini">${ring((s.free - prevD) / (next[0] - prevD))}<div><b>${next[0] - s.free}</b><span>bis Tag ${next[0]}</span></div></div>
    <div class="card tile"><b>${s.checkins}</b><span>Check-ins</span></div>
  </div>
  ${S.goal.amount > 0 ? goalCard(s) : ''}
  ${local(today()).getDay() === 0 ? '<a class="note block" href="#tagebuch"><b>Dein Wochenrückblick ist da.</b> Schau dir an, was diese Woche passiert ist →</a>' : ''}
  ${checkinCard(s.t)}
  <div class="note">${s.lapsedToday ? '<b>Heute war ein Ausrutscher.</b> Morgen ist wieder Tag 1 deiner nächsten Runde. Deine Tage, XP und deine Pflanze bleiben.' : `<b>Tag ${s.streak + 1} ohne Konsum.</b> ${withdrawal(s.streak)}`}</div>
  ${reasonsCard()}
  <p class="mut center">Dunkle Gedanken oder starke Angst? <a href="#hilfe">Hier gibt es sofort Hilfe.</a></p>`;
}

function withdrawal(d) {
  if (d <= 1) return 'Entzugssymptome beginnen meist 1–2 Tage nach dem letzten Konsum: Reizbarkeit, Unruhe, schlechter Schlaf. Unangenehm, aber sie gehen vorbei.';
  if (d <= 6) return 'Für viele sind die Tage 2 bis 6 die härtesten. Iss regelmäßig, beweg dich, plane die Abende und nutze SOS, wenn es drückt.';
  if (d <= 13) return 'Die akuten Symptome klingen bei vielen jetzt ab. Schlaf und lebhafte Träume brauchen oft länger.';
  if (d <= 27) return 'Schlafprobleme und intensive Träume können noch Wochen dauern. Das ist normal und gehört zur Umstellung.';
  return 'Jetzt geht es weniger um Entzug und mehr um Gewohnheiten. Achte auf deine Auslöser und halte deine Wenn-Dann-Pläne aktuell.';
}
function goalCard(s) {
  const ready = Math.max(0, Math.round(s.saved - s.paid));
  return `<div class="card"><div class="row"><b class="grow">${esc(S.goal.label || 'Sparziel')}</b><span class="mut">${eur(Math.min(s.paid, S.goal.amount))} / ${eur(S.goal.amount)} überwiesen</span></div>
    <div class="track"><div class="bar goldbar" data-w="${Math.min(100, s.paid / S.goal.amount * 100)}"></div></div>
    ${ready > 0 ? `<p class="mut">${eur(ready)} nicht ausgegeben und bereit zum Überweisen.</p>` : '<p class="faint">Alles Gesparte ist schon überwiesen. Stark.</p>'}
    <form data-f="paid" class="row"><input name="amount" inputmode="decimal" placeholder="Betrag in €" value="${ready || ''}" class="grow" aria-label="Überwiesener Betrag"><button class="pri">Überwiesen ✓</button></form>
    <p class="faint">Echte Überweisungen zählen: +${XP.paid} XP pro Tag mit Überweisung.</p></div>`;
}
const reasonsCard = () => S.reasons.length ? `<div class="card"><h2>Warum ich aufhöre</h2><ul>${S.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : '';

const radios = (name, labels, start = 1, cls = '', colored = false) => `<div class="chips ${cls}">${labels.map((l, i) =>
  `<input type="radio" name="${name}" id="${name}${i}" value="${i + start}"><label for="${name}${i}"${colored ? ` data-h="${hue(i, labels.length)}"` : ''}>${esc(l)}</label>`).join('')}</div>`;

function checkinCard(t) {
  const c = byType('checkin').find(e => e.date === t);
  if (c) return `<div class="card"><div class="row"><b class="grow">Check-in erledigt <span class="gt">+${XP.checkin} XP</span></b><button class="link" data-a="uncheck">ändern</button></div>
    <p class="mut">Stimmung ${MOOD[c.mood - 1]} · Verlangen ${CRAVE[c.craving - 1]}</p></div>`;
  return `<form class="card" data-f="checkin"><h2>Wie geht's dir heute?</h2>
    <label>Stimmung</label>${radios('mood', MOOD, 1, 'mood', true).replace(/data-h="(\d+)"/g, (m, h) => `data-h="${150 - h}"`)}
    <label>Verlangen</label>${radios('craving', CRAVE, 1, 'mood', true)}
    <p></p><button class="pri full">Check-in speichern · +${XP.checkin} XP</button>
    <p class="mut center pad">Konsumiert? <a href="#ausrutscher">Ausrutscher eintragen</a>, ohne Schuld.</p></form>`;
}

// SOS: geführter Ablauf
let sosS = { step: 'rate' };
const scale = a => `<div class="scale">${Array.from({ length: 10 }, (_, i) => `<button class="chip" data-a="${a}" data-n="${i + 1}" data-h="${hue(i, 10)}">${i + 1}</button>`).join('')}</div>`;
const lapseLink = '<p class="center pad"><a href="#ausrutscher" data-a="soslapse">Ich habe konsumiert</a></p>';
// Deine eigenen Antworten aus dem Programm, die im SOS helfen (neueste zuerst, höchstens 4)
function ownWords() {
  const set = new Set(PROGRAM.sosPrompts);
  return byType('session').flatMap(e => (e.answers || []).filter(x => set.has(x.q) && x.a)).map(x => x.a).reverse().slice(0, 4);
}
function sos() {
  const st = sosS.step;
  if (st === 'rate') return `<h1>Du schaffst das${nm()}.</h1><p class="mut">Wie stark ist das Verlangen gerade? Ein Tipp genügt.</p>${scale('before')}
    <p class="faint center pad">1 = kaum · 10 = extrem</p>${lapseLink}`;
  if (st === 'breathe') return `<h1>Du musst jetzt nichts entscheiden.</h1>
    <p class="mut">Atme mit dem Orb. Verlangen kommt in Wellen und flaut wieder ab, auch ohne Konsum. Bleib ein paar Minuten.</p>
    <div class="orbwrap"><svg viewBox="0 0 270 270" aria-hidden="true"><circle class="bg" cx="135" cy="135" r="128"/><circle class="fg" id="prog" cx="135" cy="135" r="128" stroke-dasharray="804.2" stroke-dashoffset="804.2" transform="rotate(-90 135 135)"/></svg><div class="orb"></div><div class="phase" id="ph">Einatmen</div></div>
    <div class="timer" id="tm">0:00</div><p class="reason" id="rs"></p>
    <button class="pri full" data-a="step" data-s="trigger">Weiter</button>${lapseLink}`;
  if (st === 'trigger') {
    const all = [...new Set([...TRIGGERS, ...S.plans.map(p => p.trigger)])];
    const sel = sosS.trigger || '';
    const match = S.plans.filter(p => p.trigger.toLowerCase() === sel.toLowerCase());
    const shown = match.length ? match : S.plans;
    return `<h1>Was hat es ausgelöst?</h1>
      <div class="chips mb">${all.map(t => `<button class="chip ${t === sel ? 'on' : ''}" data-a="trig" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      ${shown.length ? `${shown.map(p => `<div class="note"><span class="faint">${match.length ? 'Dein Plan dafür' : 'Dein Plan'}</span><br>Wenn <b>${esc(p.trigger)}</b>, dann ${esc(p.action)}</div>`).join('')}`
        : '<p class="mut pad">Noch keine Wenn-Dann-Pläne. Leg unter Ich welche an, dann erscheinen sie hier.</p>'}
      <div class="card"><h2>Jetzt tun</h2>${S.distractions.map(d => `<p>${esc(d)}</p>`).join('')}</div>
      ${S.contacts.length ? `<div class="card"><h2>Anrufen</h2>${S.contacts.map(c => `<a class="tel" href="${telHref(c.phone)}"><span>${esc(c.name)}</span><b>${esc(c.phone)}</b></a>`).join('')}</div>` : ''}
      <button class="pri full" data-a="step" data-s="after">Weiter</button>${lapseLink}`;
  }
  if (st === 'after') return `<h1>Und jetzt?</h1><p class="mut">Wie stark ist das Verlangen jetzt?</p>${scale('after')}`;
  const e = S.entries.find(x => x.id === sosS.id) || {};
  return `<div class="win gt">${e.after < e.before ? `${e.before} → ${e.after}` : 'Stark.'}</div>
    <h1 class="center">${e.after < e.before ? `Welle geritten${nm()}. Geschafft.` : `Du hast nicht konsumiert${nm()}. Das zählt.`}</h1>
    <p class="center"><span class="xpgain">+${XP.craving} XP</span></p>
    <p class="mut center">Jedes überstandene Verlangen macht das nächste leichter. Ist gespeichert.</p>
    <div class="stack"><a class="btn pri full" href="#heute">Fertig</a><button class="full" data-a="step" data-s="breathe">Noch mal atmen</button></div>`;
}

function ausrutscher() {
  return `<h1>${S.name ? esc(S.name) + ', ein' : 'Ein'} Ausrutscher ist ein Lernmoment, kein Neustart bei null.</h1>
  <p class="mut">Deine konsumfreien Tage, XP und deine Pflanze bleiben. Schau nach vorn: Was hilft dir in den nächsten 24 Stunden?</p>
  <form class="card" data-f="lapse">
    <label for="ld">Wann?</label><input type="date" id="ld" name="date" value="${today()}" max="${today()}">
    <label>Auslöser</label>${radios('trigger', TRIGGERS, 0)}
    <label for="ln">Was war los?</label><textarea id="ln" name="note"></textarea>
    <label for="lp">Mein Plan für die nächsten 24 Stunden</label><textarea id="lp" name="plan24" placeholder="z. B. Abend mit Sport, früh ins Bett, Reste wegwerfen"></textarea>
    <label class="check"><input type="checkbox" name="cleared"> Reste und Zubehör entsorgt</label>
    <label for="la">Wenn das wieder passiert, dann …</label><input id="la" name="action" placeholder="neuer Wenn-Dann-Plan (optional)">
    <p></p><button class="pri full">Speichern und weitermachen</button>
  </form>`;
}

function weekReview() {
  const t = today(), from = addDays(t, -6), inWeek = e => e.date >= from && e.date <= t;
  const lapseDays = new Set(byType('lapse').filter(inWeek).map(e => e.date)).size;
  const span = Math.min(7, Math.max(0, days(S.quitDate, t) + 1));
  const won = byType('craving').filter(e => inWeek(e) && e.after);
  const avg = k => won.length ? (won.reduce((n, e) => n + e[k], 0) / won.length).toFixed(1).replace('.', ',') : '–';
  const trig = {}; for (const e of S.entries) if (inWeek(e) && e.trigger) trig[e.trigger] = (trig[e.trigger] || 0) + 1;
  const top = Object.entries(trig).sort((a, b) => b[1] - a[1])[0];
  const units = byType('session').filter(inWeek).length, paid = byType('paid').filter(inWeek).reduce((n, e) => n + e.amount, 0);
  return `<div class="card"><h2>Letzte 7 Tage</h2><div class="tiles">
    <div class="tile"><b class="gt">${Math.max(0, span - lapseDays)}/${span}</b><span>Tage konsumfrei</span></div>
    <div class="tile"><b class="gt">${won.length}</b><span>Verlangen besiegt${won.length ? ` (Ø ${avg('before')} → ${avg('after')})` : ''}</span></div>
    <div class="tile"><b>${units}</b><span>Programm-Einheiten</span></div>
    <div class="tile"><b class="gold">${eur(paid)}</b><span>überwiesen</span></div></div>
    ${top ? `<p class="mut">Häufigster Auslöser: <b>${esc(top[0])}</b>. Hast du dafür einen Wenn-Dann-Plan?</p>` : ''}</div>`;
}
function tagebuch() {
  const counts = {};
  for (const e of S.entries) if (e.trigger) counts[e.trigger] = (counts[e.trigger] || 0) + 1;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rated = byType('craving').filter(e => e.after);
  const avg = k => (rated.reduce((n, e) => n + e[k], 0) / rated.length).toFixed(1).replace('.', ',');
  const list = [...S.entries].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 200);
  return `<h1>Tagebuch</h1>
  ${weekReview()}
  ${rated.length ? `<div class="card center"><div class="faint">SOS senkt dein Verlangen im Schnitt</div><div class="win gt">${avg('before')} → ${avg('after')}</div></div>` : ''}
  ${top.length ? `<div class="card"><h2>Deine häufigsten Auslöser</h2>${top.map(([t, n]) => `
    <div class="row"><span class="grow">${esc(t)}</span><b>${n}</b></div><div class="track"><div class="bar" data-w="${n / top[0][1] * 100}"></div></div>`).join('')}
    <p class="faint">Für deine Top-Auslöser lohnt sich ein Wenn-Dann-Plan unter Ich.</p></div>` : ''}
  <a class="btn full mb" href="#ausrutscher">Ausrutscher eintragen</a>
  <details class="card"><summary>Verlangen nachtragen</summary>
    <form data-f="craving"><label>Stärke</label>${radios('before', Array.from({ length: 10 }, (_, i) => String(i + 1)))}
    <label>Auslöser</label>${radios('trigger', TRIGGERS, 0)}
    <label for="cn">Notiz</label><textarea id="cn" name="note"></textarea><p class="faint">XP gibt es für Verlangen, die du mit SOS durchstehst.</p><button class="pri full">Speichern</button></form>
  </details>
  ${list.length ? `<ul class="list card">${list.map(item).join('')}</ul>` : '<p class="mut pad">Noch keine Einträge. Sie entstehen beim Check-in, bei SOS und bei Ausrutschern.</p>'}`;
}
function item(e) {
  const tag = { craving: ['Verlangen', ''], checkin: ['Check-in', 'check'], lapse: ['Ausrutscher', 'lapse'], session: [e.part === 'morning' ? 'Morgen' : 'Abend', 'check'], paid: ['Überwiesen', ''] }[e.type];
  const main = e.type === 'craving' ? `${e.before}${e.after ? ' → ' + e.after : ''} von 10`
    : e.type === 'checkin' ? `Stimmung ${MOOD[e.mood - 1]}, Verlangen ${CRAVE[e.craving - 1]}` : e.type === 'session' ? `${e.name} · Tag ${e.day}` : e.type === 'paid' ? eur(e.amount) : '';
  return `<li><div class="grow"><div class="row"><span class="tag ${tag[1]}">${tag[0]}</span><span class="faint">${fmtAt(e.at)}</span></div>
    <div>${esc(main)}${e.trigger ? ` · ${esc(e.trigger)}` : ''}</div>
    ${e.note ? `<div class="mut">${esc(e.note)}</div>` : ''}${e.plan24 ? `<div class="mut">Plan: ${esc(e.plan24)}</div>` : ''}${(e.answers || []).filter(x => x.a).map(x => `<div class="qa"><div class="faint">${esc(x.q)}</div>${esc(x.a)}</div>`).join('')}</div>
    <button class="link danger" data-a="del" data-id="${esc(e.id)}" data-confirm="Sicher?">Löschen</button></li>`;
}

function hilfe() {
  return `<h1>Hilfe</h1>
  <div class="card"><h2>Sofort erreichbar</h2>
    ${HOTLINES.map(([n, p, d]) => `<a class="tel" href="${telHref(p)}"><span>${esc(n)}<br><span class="faint">${esc(d)}</span></span><b>${esc(p)}</b></a>`).join('')}
    ${S.contacts.map(c => `<a class="tel" href="${telHref(c.phone)}"><span>${esc(c.name)}</span><b>${esc(c.phone)}</b></a>`).join('')}
  </div>
  <div class="card"><h2>Online</h2>${LINKS.map(([n, u, d]) => `<p><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a><br><span class="faint">${esc(d)}</span></p>`).join('')}</div>
  <div class="card"><h2>Wann du ärztliche Hilfe holen solltest</h2><ul>
    <li>Gedanken, dir etwas anzutun: sofort 116 123 oder 112.</li>
    <li>Starke Angst, Panik, Verfolgungsgefühle oder Halluzinationen.</li>
    <li>Tiefe Niedergeschlagenheit, die nicht besser wird.</li>
    <li>Beschwerden, die nach 3 bis 4 Wochen nicht nachlassen.</li>
    <li>Wenn du auch Alkohol, Beruhigungsmittel oder andere Substanzen nimmst: nicht ohne ärztlichen Rat abrupt absetzen.</li></ul>
    <p class="faint">Hausarztpraxis oder Suchtberatungsstelle sind gute erste Adressen. Klar ersetzt keine Beratung oder Behandlung.</p></div>
  <div class="card"><h2>Erste Woche <span class="gt">+${XP.check} XP je Punkt</span></h2>${FIRST_WEEK.map(([k, l]) => `<label class="check"><input type="checkbox" data-ck="${k}" ${S.checklist[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</div>
  <div class="card"><h2>Entzug: was normal ist</h2>
    <p>Etwa jede oder jeder Zweite, die regelmäßig konsumiert haben, bemerkt Entzugssymptome: Reizbarkeit, Unruhe, Angst, gedrückte Stimmung, Schlafprobleme, intensive Träume, weniger Appetit.</p>
    <p>Sie beginnen meist 1 bis 2 Tage nach dem letzten Konsum, sind um Tag 2 bis 6 am stärksten und klingen oft in 1 bis 2 Wochen ab, bei starkem Konsum auch erst nach 3 Wochen oder später. Schlaf und Träume brauchen oft am längsten.</p>
    <p class="faint">Unangenehm, aber ein Zeichen, dass dein Körper sich umstellt.</p></div>
  <div class="card"><h2>Besser schlafen</h2><ul>
    <li>Feste Aufsteh- und Schlafenszeit, auch am Wochenende.</li>
    <li>Eine Stunde vor dem Schlafen Bildschirm aus.</li>
    <li>Ab Mittag kein Koffein, tagsüber bewegen, am besten draußen.</li>
    <li>Länger als 20 Minuten wach? Aufstehen, etwas Ruhiges tun, wieder hinlegen.</li>
    <li>Lebhafte Träume sind typisch und gehen vorbei.</li></ul>
    <p class="faint">Schlechter Schlaf ist ein häufiger Grund für Rückfälle. Nimm ihn ernst.</p></div>`;
}

const listEd = (k, title, rows, form) => `<div class="card"><h2>${title}</h2>
  ${rows.length ? `<ul class="list">${rows.map((r, i) => `<li><span class="grow">${r}</span><button class="link danger" data-a="rm" data-k="${k}" data-i="${i}">Entfernen</button></li>`).join('')}</ul>` : ''}
  <form data-f="add" data-k="${k}">${form}<p></p><button class="full">Hinzufügen</button></form></div>`;

function ich() {
  return `<h1>${S.name ? esc(S.name) : 'Ich'}</h1>
  ${listEd('reasons', 'Warum ich aufhöre', S.reasons.map(esc), '<input name="text" required placeholder="z. B. Wieder klar im Kopf sein">')}
  ${listEd('plans', `Wenn-Dann-Pläne <span class="gt">+${XP.plan} XP</span>`, S.plans.map(p => `Wenn <b>${esc(p.trigger)}</b>, dann ${esc(p.action)}`),
    `<label for="pt">Wenn …</label><input id="pt" name="trigger" list="trg" required placeholder="z. B. Feierabend">
     <datalist id="trg">${TRIGGERS.map(t => `<option value="${esc(t)}">`).join('')}</datalist>
     <label for="pa">dann …</label><input id="pa" name="action" required placeholder="z. B. gehe ich direkt eine Runde laufen">`)}
  ${listEd('contacts', 'Menschen, die ich anrufen kann', S.contacts.map(c => `${esc(c.name)} <span class="faint">${esc(c.phone)}</span>`),
    '<label for="cn2">Name</label><input id="cn2" name="name" required><label for="cp">Telefon</label><input id="cp" name="phone" type="tel" required>')}
  ${listEd('distractions', 'Was mir in akuten Momenten hilft', S.distractions.map(esc), '<input name="text" required placeholder="z. B. Liegestütze bis zur Erschöpfung">')}
  <form class="card" data-f="settings"><h2>Einstellungen</h2>
    <label for="snm">Dein Name</label><input id="snm" name="name" value="${esc(S.name)}" autocomplete="given-name">
    <label for="sq">Aufhör-Datum</label><input type="date" id="sq" name="quitDate" value="${S.quitDate}" required>
    <label for="sc">Ausgaben pro Tag vorher (€)</label><input id="sc" name="costPerDay" inputmode="decimal" value="${String(S.costPerDay).replace('.', ',')}">
    <label for="sg">Sparziel, z. B. Schulden abbauen</label><input id="sg" name="goalLabel" value="${esc(S.goal.label)}" placeholder="z. B. Ratenkredit">
    <label for="sa">Betrag (€)</label><input id="sa" name="goalAmount" inputmode="decimal" value="${S.goal.amount || ''}">
    <label>Automatisch sperren nach</label>${radios('lockMin', ['2 Min', '5 Min', '15 Min', '60 Min'], 0).replace(/value="(\d)"/g, (m, i) => `value="${[2, 5, 15, 60][i]}"${[2, 5, 15, 60][i] === S.lockMin ? ' checked' : ''}`)}
    <p></p><button class="pri full">Speichern</button></form>
  <div class="card"><h2>Backup</h2>
    <p class="mut">Deine Daten liegen nur auf diesem Gerät. Löschst du die App vom Home-Bildschirm, sind sie weg. Letztes Backup: ${S.lastBackup ? fmtDay(S.lastBackup) : 'noch keins'}.</p>
    <p class="faint">Das Backup ist mit deinem aktuellen Passwort verschlüsselt. Zum Wiederherstellen brauchst du das Passwort, das beim Sichern galt.</p>
    <button class="pri full" data-a="export">Backup sichern</button>
    <textarea id="exp" readonly hidden></textarea>
    ${importUi()}
    ${localStorage.getItem(PREV) ? '<p></p><button class="full" data-a="undoRestore" data-confirm="Aktuelle Daten verwerfen? Nochmal tippen">Letzte Wiederherstellung rückgängig</button>' : ''}
  </div>
  <div class="card"><h2>Erinnerungen</h2>
    <p class="mut">Ohne Server kann Klar keine Mitteilungen schicken. Das iPhone übernimmt das zuverlässig:</p>
    <ol><li>Öffne die App <b>Erinnerungen</b> und lege „Klar: Morgen-Einheit“ an.</li>
    <li>Tippe auf ⓘ → Datum und Uhrzeit, z. B. 07:30 → Wiederholen: <b>Täglich</b>.</li>
    <li>Dasselbe für „Klar: Abend-Einheit“, z. B. 21:30.</li></ol>
    <p class="faint">Noch direkter: In der App <b>Kurzbefehle</b> unter Automation → Neue Automation → Tageszeit → „App öffnen“ → Klar wählen, falls Klar dort in der Liste steht.</p></div>
  <form class="card" data-f="changePw"><input type="text" name="u" value="Klar" autocomplete="username" class="haptic" tabindex="-1" aria-hidden="true"><h2>Passwort</h2>
    <p class="mut">Deine Daten sind mit deinem Passwort verschlüsselt. Die App sperrt sich bei jedem Start und nach der eingestellten Zeit im Hintergrund. Tipp: Lass das iPhone das Passwort im Schlüsselbund sichern, dann entsperrst du mit Face ID.</p>
    <label for="op">Aktuelles Passwort</label><input type="password" id="op" name="old" autocomplete="current-password" required>
    <label for="np">Neues Passwort</label><input type="password" id="np" name="pw" autocomplete="new-password" minlength="8" required>
    <label for="np2">Neues Passwort wiederholen</label><input type="password" id="np2" name="pw2" autocomplete="new-password" minlength="8" required>
    <p></p><button class="full">Passwort ändern</button><p></p><button class="full" type="button" data-a="lock">Jetzt sperren</button></form>
  <div class="card"><h2>Alles löschen</h2><p class="mut">Entfernt alle Einträge und Einstellungen von diesem Gerät.</p>
    <button class="full danger" data-a="wipe" data-confirm="Wirklich alles löschen? Nochmal tippen">Alle Daten löschen</button></div>
  <p class="faint center pad">Klar · keine Daten verlassen dein Gerät.</p>`;
}
const importUi = () => restorePending ? `<form data-f="restorePw"><label for="rpw">Passwort des Backups</label><input type="password" id="rpw" name="pw" autocomplete="current-password" required><p></p><button class="pri full">Backup entschlüsseln</button></form>`
  : `<label for="imp">Backup wiederherstellen (ersetzt die aktuellen Daten, eine Sicherheitskopie bleibt)</label><input type="file" id="imp" accept=".json,application/json,text/plain">
  <details><summary>Oder Backup-Text einfügen</summary><form data-f="importText"><textarea name="json" required></textarea><p></p><button class="full">Wiederherstellen</button></form></details>`;

function start() {
  return `<div class="card hero">${plant(0)}<h1 class="gt">Willkommen bei Klar</h1>
    <p class="mut">Hier wächst etwas mit dir: Jeder konsumfreie Tag, jedes besiegte Verlangen lässt deine Pflanze wachsen. Nichts davon geht verloren.</p></div>
  ${standalone() ? '' : `<div class="banner">Zuerst auf den Home-Bildschirm: Teilen-Symbol → „Zum Home-Bildschirm“. Dann die App von dort öffnen und hier einrichten. Safari-Tab und App speichern getrennt.</div>`}
  <form class="card" data-f="setup">
    <label for="onm">Wie heißt du?</label><input id="onm" name="name" autocomplete="given-name" required>
    <label for="oq">Ab wann bist du konsumfrei?</label><input type="date" id="oq" name="quitDate" value="${today()}" required>
    <label for="oc">Wie viel hast du ungefähr pro Tag ausgegeben (€)?</label><input id="oc" name="costPerDay" inputmode="decimal" placeholder="z. B. 10">
    <label for="or1">Warum hörst du auf? In deinen Worten.</label>
    <input id="or1" name="r1" placeholder="Grund 1"><p></p><input name="r2" placeholder="Grund 2 (optional)"><p></p><input name="r3" placeholder="Grund 3 (optional)">
    <label for="og">Wofür soll das gesparte Geld sein? (optional)</label><input id="og" name="goalLabel" placeholder="z. B. Schulden abbauen">
    <label for="oa">Betrag (€, optional)</label><input id="oa" name="goalAmount" inputmode="decimal">
    <p></p><button class="pri full">Los geht's</button></form>
  <div class="card">${importUi()}</div>`;
}

function lockView() {
  return `<div class="card hero"><div class="lockorb" aria-hidden="true"></div><h1 class="gt">Willkommen zurück</h1>
    <p class="mut">Klar ist gesperrt.</p></div>
  <form class="card" data-f="unlock"><input type="text" name="u" value="Klar" autocomplete="username" class="haptic" tabindex="-1" aria-hidden="true"><label for="upw">Passwort</label><input type="password" id="upw" name="pw" autocomplete="current-password" required>
    <p></p><button class="pri full">Entsperren</button></form>
  <details class="card"><summary>Passwort vergessen?</summary>
    <p class="mut">Ohne Passwort lassen sich deine Daten nicht entschlüsseln, auch nicht von mir. Du kannst die App zurücksetzen und danach dein letztes Backup wiederherstellen.</p>
    <button class="full danger" data-a="wipe" data-confirm="Wirklich alles löschen? Nochmal tippen">App zurücksetzen</button></details>`;
}
function newPwView() {
  const old = legacy();
  return `<div class="card hero"><div class="lockorb" aria-hidden="true"></div><h1 class="gt">${old ? 'Schütze deine Daten' : 'Willkommen bei Klar'}</h1>
    <p class="mut">Leg ein Passwort fest. Damit wird alles auf diesem Gerät verschlüsselt, und die App fragt bei jedem Öffnen danach.</p></div>
  ${!old && !standalone() ? `<div class="banner">Zuerst auf den Home-Bildschirm: Teilen-Symbol → „Zum Home-Bildschirm“. Dann die App von dort öffnen und hier einrichten. Safari-Tab und App speichern getrennt.</div>` : ''}
  <form class="card" data-f="newPw"><input type="text" name="u" value="Klar" autocomplete="username" class="haptic" tabindex="-1" aria-hidden="true">
    <label for="pw1">Passwort (mindestens 8 Zeichen)</label><input type="password" id="pw1" name="pw" autocomplete="new-password" minlength="8" required>
    <label for="pw2">Passwort wiederholen</label><input type="password" id="pw2" name="pw2" autocomplete="new-password" minlength="8" required>
    <p class="faint">Wichtig: Vergisst du das Passwort, sind die Daten weg. Mach regelmäßig ein Backup. Das iPhone kann das Passwort im Schlüsselbund speichern.</p>
    <button class="pri full">${old ? 'Verschlüsseln und weiter' : 'Account anlegen'}</button></form>`;
}
function nameView() {
  return `<div class="card hero">${plant(0)}<h1 class="gt">Wie heißt du?</h1><p class="mut">Damit Klar dich persönlich ansprechen kann.</p></div>
  <form class="card" data-f="name"><label for="nm1">Dein Name</label><input id="nm1" name="name" autocomplete="given-name" required><p></p><button class="pri full">Weiter</button></form>`;
}

// ---------- 90-Tage-Programm ----------
const progDay = () => Math.max(1, days(S.quitDate, today()) + 1); // folgt dem Startdatum, Ausrutscher setzen nichts zurück
// Tag → [Woche, Fragen-Index]. Tag 85–90 bleiben in Woche 12, danach: Woche 13 („Dranbleiben“), dann Wochen 3–12 im Wechsel.
function slot(day) {
  if (day <= 84) return [Math.ceil(day / 7), (day - 1) % 7];
  if (day <= 90) return [12, day - 85];
  const c = Math.floor((day - 91) / 7) % 11; return [c === 0 ? 13 : c + 2, (day - 91) % 7];
}
const weekOf = day => slot(day)[0];
const phaseOf = w => PROGRAM.phases.find(([a, b]) => w >= a && w <= b)[2];
const doneToday = part => byType('session').some(e => e.date === today() && e.part === part);
const mins = pr => Math.round(pr.steps.reduce((n, [x]) => n + x, 0) / 60) + 2;
const PC = 2 * Math.PI * 128;
let prog = null, ac = null;
function buildSession(part, short = false) {
  const day = progDay(), [w, d] = slot(day), wk = PROGRAM.weeks[w - 1], pr = wk[part];
  const total = pr.steps.reduce((n, [x]) => n + x, 0), f = short ? Math.min(1, 150 / total) : 1;
  const q = day === 90 && part === 'evening' ? PROGRAM.finalQ : (part === 'morning' ? wk.mq : wk.eq)[d];
  const draft = S.draft?.date === today() && S.draft.part === part ? S.draft.answers : {};
  return { part, day, w, short, name: pr.name, i: 0, left: 0, paused: false, spoken: false, answers: { ...draft },
    steps: [{ k: 'intro' }, ...pr.steps.map(([sec, cue]) => ({ k: 't', sec: Math.max(10, Math.round(sec * f)), cue })),
      { k: 'q', q }, ...(short ? [] : [{ k: 'q', q: part === 'morning' ? PROGRAM.morningQ : PROGRAM.eveningQ }]), { k: 'done' }] };
}
const intention = () => byType('session').filter(e => e.date === today() && e.part === 'morning').flatMap(e => e.answers).find(x => x.q === PROGRAM.morningQ && x.a)?.a;
let draftT = 0;
function keepDraft(v) {
  prog.answers[prog.i] = v;
  clearTimeout(draftT); draftT = setTimeout(() => { if (!prog || !S) return; S.draft = { date: today(), part: prog.part, answers: prog.answers }; save(); }, 700);
}
function progCard() {
  const day = progDay(), w = weekOf(day), wk = PROGRAM.weeks[w - 1], m = doneToday('morning'), e = doneToday('evening');
  const h = new Date().getHours(), open = h >= 16 || h < DAY_START_H ? !e : !m;
  return `<a class="card prog" href="#programm"><div class="faint">Dein Programm · ${day > 90 ? `Tag ${day}` : `Tag ${day} von 90`}</div>
    <h2>Woche ${w}: ${esc(wk.title)}</h2>
    <div class="row"><span class="chip ${m ? 'on' : ''}">Morgen${m ? ' ✓' : ''}</span><span class="chip ${e ? 'on' : ''}">Abend${e ? ' ✓' : ''}</span><span class="grow"></span>${open ? '<b class="gt">Jetzt starten →</b>' : ''}</div></a>`;
}
function programm() {
  if (prog) return player();
  const day = progDay(), w = weekOf(day), wk = PROGRAM.weeks[w - 1];
  const card = (part, label) => { const pr = wk[part], done = doneToday(part);
    return `<div class="card"><div class="row"><div class="grow"><div class="faint">${label} · ca. ${mins(pr)} Min</div><h2>${esc(pr.name)}</h2></div>${done ? '<span class="tag">erledigt</span>' : ''}</div>
      <div class="row"><button class="${done ? '' : 'pri '}grow" data-a="pstart" data-p="${part}">${done ? 'Noch einmal' : 'Starten'} · +${XP.session} XP</button><button data-a="pstart" data-p="${part}" data-short="1">Kurz · 3 Min</button></div></div>`; };
  return `<h1>Dein Programm${nm()}</h1>
  <div class="card"><div class="row"><b class="grow">${day > 90 ? `Tag ${day} · Vertiefung` : `Tag ${day} von 90`}</b><span class="pill"><i></i>${phaseOf(w)}</span></div>
    <div class="track"><div class="bar" data-w="${Math.min(100, day / 90 * 100)}"></div></div>
    <h2>Woche ${w}: ${esc(wk.title)}</h2><p class="mut">${esc(wk.why)}</p></div>
  ${day > 90 ? '<div class="note"><b>90 Tage geschafft.</b> Das Programm läuft als Vertiefung weiter: zuerst „Dranbleiben“, dann wiederholen sich die Wochen 3 bis 12.</div>' : ''}
  ${card('morning', 'Morgen')}${card('evening', 'Abend')}
  <p class="faint pad">Verpasst? Kein Problem. Das Programm folgt deinem Startdatum, nicht deiner Serie. Mach einfach mit der heutigen Einheit weiter.</p>
  <div class="card"><h2>Die 12 Wochen</h2><ul class="list weeks">${PROGRAM.weeks.slice(0, 12).map((x, i) => `<li class="${i + 1 === w ? 'cur' : i + 1 < w ? 'past' : ''}"><span class="wn">${i + 1}</span><span class="grow">${esc(x.title)}<br><span class="faint">${esc(x.morning.name)} · ${esc(x.evening.name)}</span></span></li>`).join('')}</ul></div>
  <details class="card"><summary>Worauf das Programm beruht</summary>
    <p class="mut">Achtsamkeitsbasierte Rückfallprävention (MBRP), kognitive Verhaltenstherapie und Motivationsarbeit, wie sie Cochrane und das deutsche CANDIS-Programm für Cannabis empfehlen, ergänzt um ACT, Selbstmitgefühl, Verhaltensaktivierung und Schlaftraining.</p>
    ${PROGRAM.sources.map(([t, u]) => `<p><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></p>`).join('')}</details>`;
}
function player() {
  const p = prog, st = p.steps[p.i], n = p.steps.length;
  const head = `<div class="row mb"><button class="link" data-a="pexit">${st.k === 'done' ? '' : 'Beenden'}</button><div class="grow"><div class="xp"><div class="bar" data-w="${p.i / (n - 1) * 100}"></div></div></div><button class="link" data-a="pvoice">${S.speak ? 'Vorlesen an' : 'Vorlesen aus'}</button></div>`;
  const it = p.part === 'evening' && intention();
  if (st.k === 'intro') return head + `<div class="faint">Tag ${p.day} · Woche ${p.w} · ${p.part === 'morning' ? 'Morgen' : 'Abend'}</div><h1>${esc(p.name)}</h1>
    ${it ? `<div class="note"><span class="faint">Deine Absicht heute Morgen</span><br>${esc(it)}</div>` : ''}<p class="mut">${esc(PROGRAM.weeks[p.w - 1].why)}</p><p class="mut">Die Anleitung läuft von selbst weiter und wird vorgelesen, ein sanfter Gong markiert jeden Schritt. So kannst du die Augen schließen.${p.short ? ' Kurzversion: etwa 3 Minuten, eine Frage.' : ''}</p>
    <button class="pri full" data-a="pnext">Los geht's</button>`;
  if (st.k === 't') return head + `<div class="orbwrap"><svg viewBox="0 0 270 270" aria-hidden="true"><circle class="bg" cx="135" cy="135" r="128"/><circle class="fg" id="prog" cx="135" cy="135" r="128" stroke-dasharray="${PC.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 135 135)"/></svg><div class="orb"></div><div class="phase" id="pl"></div></div>
    <p class="reason cue">${esc(st.cue)}</p>
    <div class="row"><button class="grow" data-a="ppause" id="pp">${p.paused ? 'Weiter' : 'Pause'}</button><button class="grow" data-a="pnext">Überspringen</button></div>`;
  if (st.k === 'q') return head + `<form data-f="panswer"><div class="faint">Tagebuch</div><h1>${esc(st.q)}</h1>
    <textarea name="a" rows="6" placeholder="Schreib, was kommt." data-draft="1">${esc(p.answers[p.i] || '')}</textarea>
    <p class="faint">Optional. Wird sofort verschlüsselt zwischengespeichert und landet am Ende in deinem Tagebuch.</p><button class="pri full">Weiter</button></form>`;
  return `<div class="win gt">+${XP.session} XP</div><h1 class="center">Stark${nm()}. ${p.part === 'morning' ? 'Dein Tag kann kommen.' : 'Gute Nacht.'}</h1>
    <p class="mut center">Einheit ${esc(p.name)} geschafft. Deine Antworten findest du im Tagebuch.</p><a class="btn pri full" href="#heute" data-a="pexit">Fertig</a>`;
}
function say(text) {
  if (!S.speak || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().find(x => x.lang.startsWith('de'));
  u.lang = 'de-DE'; u.rate = 0.92; if (v) u.voice = v; speechSynthesis.speak(u);
}
function chime() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // Gong auch im Stumm-Modus (iOS)
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(528, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 2.3);
  } catch {}
}
function advance() {
  prog.i++; prog.left = 0; prog.spoken = false;
  if (prog.steps[prog.i].k === 'done') {
    const p = prog;
    S.entries.push({ id: uid(), type: 'session', at: nowIso(), date: today(), part: p.part, day: p.day, w: p.w, name: p.name,
      answers: p.steps.map((x, i) => x.k === 'q' ? { q: x.q, a: (p.answers[i] || '').trim() } : null).filter(Boolean) });
    clearTimeout(draftT); S.draft = null; save(); render(); confetti(); chime(); return;
  }
  render();
}
function runStep() {
  const st = prog.steps[prog.i]; if (!prog.left) prog.left = st.sec * 1000;
  let last = Date.now();
  const upd = () => {
    const now = Date.now(); if (!prog.paused) prog.left -= now - last; last = now;
    const pl = $('#pl'); if (!pl) return;
    const sec = Math.max(0, Math.ceil(prog.left / 1000));
    pl.textContent = `${Math.floor(sec / 60)}:${pad(sec % 60)}`;
    $('#prog').setAttribute('stroke-dashoffset', (PC * (1 - Math.max(0, prog.left) / (st.sec * 1000))).toFixed(1));
    if (prog.left <= 0) { clearInterval(tick); chime(); advance(); }
  };
  upd(); tick = setInterval(upd, 250);
  if (!prog.spoken) { prog.spoken = true; say(st.cue); }
  navigator.wakeLock?.request('screen').then(l => { wake = l; }, () => {});
}

// ---------- Belohnungen ----------
function haptic() { try { $('#hpl').click(); } catch {} navigator.vibrate?.(12); }
function confetti() {
  if (calm()) return;
  const c = document.createElement('canvas'), dpr = devicePixelRatio || 1; c.className = 'fx'; document.body.append(c);
  const W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr, g = c.getContext('2d');
  const cols = ['#34d399', '#22d3ee', '#fbbf24', '#fb923c', '#f0fdfa'];
  const P = Array.from({ length: 140 }, () => ({ x: W / 2, y: H * 0.42, vx: (Math.random() - 0.5) * W * 0.035, vy: -(Math.random() * 0.03 + 0.006) * H, r: (Math.random() * 4 + 3) * dpr, c: cols[Math.random() * 5 | 0], a: Math.random() * 6 }));
  let f = 0;
  (function step() {
    g.clearRect(0, 0, W, H);
    for (const p of P) { p.vy += H * 0.0009; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.a += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); }
    if (++f < 120) requestAnimationFrame(step); else c.remove();
  })();
}
function celebrate() {
  const s = stats(), keys = [...MILESTONES.filter(([d]) => d <= s.free).map(([d]) => 'm' + d), ...LEVELS.slice(1, s.li + 1).map((_, i) => 'l' + (i + 1))];
  const fresh = keys.filter(k => !S.seen.includes(k));
  if (!fresh.length) return;
  S.seen = [...S.seen, ...fresh]; save();
  const m = fresh.filter(k => k[0] === 'm').map(k => MILESTONES.find(([d]) => 'm' + d === k)).at(-1);
  const o = document.createElement('div'); o.className = 'overlay';
  o.innerHTML = m ? `<div class="card"><div class="faint">Meilenstein</div><div class="mega gt">${m[0]}</div><h2>${m[0] === 1 ? 'Tag' : 'Tage'} konsumfrei${nm()}</h2><p class="mut">${esc(m[1])}</p><button class="pri full" data-a="close">Weiter</button></div>`
    : `<div class="card">${plant(s.li)}<div class="faint">Level ${s.li + 1}</div><h1 class="gt">${LEVELS[s.li][1]}</h1><p class="mut">Deine Pflanze ist gewachsen. Das hast du dir verdient${nm()}.</p><button class="pri full" data-a="close">Weiter</button></div>`;
  document.body.append(o); confetti(); haptic();
}
function countUp() {
  if (calm()) return;
  for (const el of document.querySelectorAll('[data-count]')) {
    const to = +el.dataset.count, isEur = el.dataset.eur, t0 = performance.now();
    if (!to) continue;
    (function f(t) { const k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - (1 - k) ** 3)); el.textContent = isEur ? eur(v) : v; if (k < 1) requestAnimationFrame(f); })(t0);
  }
}

// ---------- Aktionen ----------
const nowIso = () => new Date().toISOString();
const go = h => { if (location.hash === h) render(); else location.hash = h; };
const actions = {
  before(d) { const e = { id: uid(), type: 'craving', at: nowIso(), date: today(), before: +d.n, after: null, trigger: '' }; S.entries.push(e); save(); sosS = { step: 'breathe', id: e.id }; render(); },
  step(d) { sosS.step = d.s; if (d.s === 'breathe') sosS.t0 = 0; render(); },
  trig(d) { sosS.trigger = d.v; const e = S.entries.find(x => x.id === sosS.id); if (e) { e.trigger = d.v; save(); } render(); },
  after(d) { const e = S.entries.find(x => x.id === sosS.id); if (e) { e.after = +d.n; save(); } sosS.step = 'done'; render(); confetti(); },
  uncheck() { S.entries = S.entries.filter(e => !(e.type === 'checkin' && e.date === today())); save(); render(); },
  del(d) { S.entries = S.entries.filter(e => e.id !== d.id); save(); render(); },
  rm(d) { S[d.k].splice(+d.i, 1); save(); render(); },
  close(d, el) { el.closest('.overlay').remove(); celebrate(); },
  wipe() { try { localStorage.removeItem(KEY); localStorage.removeItem(EKEY); } catch {} key = null; salt = null; S = null; go('#heute'); },
  lock() { lock(); },
  pstart(d) { prog = buildSession(d.p, !!d.short); chime(); go('#programm'); },
  soslapse() { S.entries = S.entries.filter(e => !(e.id === sosS.id && !e.after)); save(); sosS = { step: 'rate' }; go('#ausrutscher'); },
  undoRestore() { const p = localStorage.getItem(PREV); if (!p) return; localStorage.setItem(EKEY, p); localStorage.removeItem(PREV); toast('Vorherige Daten zurückgeholt. Bitte entsperren.'); lock(); },
  pnext() { advance(); },
  pexit(d, el) { window.speechSynthesis?.cancel(); prog = null; const h = el.getAttribute('href'); if (h) go(h); else render(); },
  ppause(d, el) { prog.paused = !prog.paused; el.textContent = prog.paused ? 'Weiter' : 'Pause'; if (prog.paused) window.speechSynthesis?.cancel(); },
  pvoice() { S.speak = !S.speak; save(); if (!S.speak) window.speechSynthesis?.cancel(); else if (prog) prog.spoken = false; render(); },
  export() {
    // Das Backup ist der bereits verschlüsselte Datensatz (synchron verfügbar, damit Teilen im Tipp bleibt).
    const json = JSON.stringify({ klar: 'backup', ...envelope() }), name = `klar-backup-${today()}.json`;
    let file = null; try { file = new File([json], name, { type: 'application/json' }); } catch {}
    if (file && navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file] }).then(() => backedUp(true), err => { if (err.name !== 'AbortError') copyFallback(json); });
    } else copyFallback(json);
  }
};
function backedUp(rerender) { S.lastBackup = today(); S.checklist.backup = true; save(); if (rerender) render(); }
function copyFallback(json) {
  const ta = $('#exp'); ta.hidden = false; ta.value = json;
  const manual = () => { ta.select(); toast('Text markiert. Bitte kopieren und in Notizen oder Dateien sichern.'); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(json).then(() => { toast('Backup kopiert. In Notizen oder Dateien einfügen.'); backedUp(false); }, manual);
  else manual();
}
const PREV = 'klar.enc.prev';
let restorePending = null;
function restore(text) {
  let o = null; try { o = JSON.parse(text); } catch {}
  if (o?.ct && o.salt && o.iv) { restorePending = o; render(); return toast('Gib das Passwort ein, das beim Sichern galt.'); }
  const d = o && migrate(o);
  if (!d) return toast('Das ist kein gültiges Klar-Backup.');
  applyRestore(d);
}
function applyRestore(d) {
  const cur = localStorage.getItem(EKEY); if (cur && S?.setup) localStorage.setItem(PREV, cur); // Sicherheitskopie
  restorePending = null; S = d; save(); toast('Backup wiederhergestellt.'); go('#heute');
}
const forms = {
  checkin(v) {
    if (!v.mood || !v.craving) return toast('Bitte Stimmung und Verlangen wählen.');
    S.entries.push({ id: uid(), type: 'checkin', at: nowIso(), date: today(), mood: +v.mood, craving: +v.craving }); save(); toast(`+${XP.checkin} XP · Danke fürs Einchecken`); render();
  },
  lapse(v) {
    const date = isDate(v.date) && v.date <= today() ? v.date : today();
    const trigger = TRIGGERS[v.trigger] || '';
    S.entries.push({ id: uid(), type: 'lapse', at: date === today() ? nowIso() : new Date(`${date}T12:00`).toISOString(), date, trigger, note: v.note.trim(), plan24: v.plan24.trim(), cleared: !!v.cleared });
    if (v.action.trim()) S.plans.push({ id: uid(), trigger: trigger || 'es wieder passiert', action: v.action.trim() });
    save(); toast('Gespeichert. Weiter geht\'s.'); go('#heute');
  },
  craving(v) {
    if (!v.before) return toast('Bitte die Stärke wählen.');
    S.entries.push({ id: uid(), type: 'craving', at: nowIso(), date: today(), before: +v.before, after: null, trigger: TRIGGERS[v.trigger] || '', note: v.note.trim() });
    save(); toast(`+${XP.craving} XP · Gespeichert`); render();
  },
  add(v, f) {
    const k = f.dataset.k;
    S[k].push(k === 'plans' ? { id: uid(), trigger: v.trigger.trim(), action: v.action.trim() }
      : k === 'contacts' ? { id: uid(), name: v.name.trim(), phone: v.phone.trim() } : v.text.trim());
    save(); if (k === 'plans') toast(`+${XP.plan} XP · Plan gespeichert`); render();
  },
  settings(v) {
    S.name = v.name.trim(); if (v.lockMin) S.lockMin = +v.lockMin;
    if (isDate(v.quitDate)) S.quitDate = v.quitDate;
    S.costPerDay = num(v.costPerDay); S.goal = { label: v.goalLabel.trim(), amount: num(v.goalAmount) };
    save(); toast('Gespeichert.'); render();
  },
  setup(v) {
    S.name = v.name.trim();
    S.quitDate = isDate(v.quitDate) ? v.quitDate : today(); S.costPerDay = num(v.costPerDay);
    S.reasons = [v.r1, v.r2, v.r3].map(r => r.trim()).filter(Boolean);
    S.goal = { label: v.goalLabel.trim(), amount: num(v.goalAmount) }; S.setup = true;
    save(); go('#heute');
  },
  importText(v) { restore(v.json); },
  panswer(v) { prog.answers[prog.i] = v.a; advance(); },
  async restorePw(v, f) {
    f.querySelector('button').disabled = true;
    try { applyRestore((await unseal(v.pw, restorePending)).data); }
    catch { f.querySelector('button').disabled = false; f.reset(); toast('Falsches Passwort für dieses Backup.'); }
  },
  paid(v) {
    const amount = num(v.amount); if (!amount) return toast('Bitte einen Betrag eingeben.');
    const first = !byType('paid').some(e => e.date === today());
    S.entries.push({ id: uid(), type: 'paid', at: nowIso(), date: today(), amount }); save();
    toast(`${eur(amount)} überwiesen${first ? ` · +${XP.paid} XP` : ''}. Echt stark.`); confetti(); render();
  },
  async unlock(v, f) {
    const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Entsperre …';
    try { const o = await unseal(v.pw); key = o.k; salt = o.salt; S = o.data; haptic(); render(); }
    catch (e) { b.disabled = false; b.textContent = 'Entsperren'; f.reset(); toast(e.message === 'unreadable' ? 'Daten nicht lesbar. Bitte App aktualisieren oder Backup einspielen.' : 'Falsches Passwort.'); }
  },
  async newPw(v, f) {
    if (v.pw !== v.pw2) return toast('Die Passwörter stimmen nicht überein.');
    f.querySelector('button').disabled = true;
    await setPassword(v.pw, legacy() || fresh()); render();
  },
  async changePw(v, f) {
    if (v.pw !== v.pw2) return toast('Die neuen Passwörter stimmen nicht überein.');
    try { await unseal(v.old); } catch { return toast('Aktuelles Passwort ist falsch.'); }
    const data = S; key = null; // keine Speicherungen mit dem alten Schlüssel mehr, während der neue entsteht
    await saving; await setPassword(v.pw, data); f.reset(); toast('Passwort geändert.');
  },
  name(v) { S.name = v.name.trim(); save(); go('#heute'); }
};

// ---------- Rendering ----------
const views = { heute, sos, tagebuch, hilfe, ich, ausrutscher, programm };
let cur = '', tick = 0, wake = null, day = today(), reloaded = false;
function render() {
  clearInterval(tick); wake?.release().catch(() => {}); wake = null;
  let r = location.hash.slice(1) || 'heute';
  if (!key) r = envelope() ? 'lock' : 'newpw';
  else if (!S.setup) r = 'start'; else if (!S.name) r = 'name'; else if (!views[r]) r = 'heute';
  if (r === 'sos' && cur !== 'sos' && cur !== 'lock') sosS = { step: 'rate' }; // nach dem Entsperren geht SOS dort weiter, wo du warst
  if (r !== 'programm' && prog) { prog.paused = true; window.speechSynthesis?.cancel(); }
  const changed = r !== cur || r === 'sos' || r === 'programm'; cur = r; day = today();
  document.body.classList.toggle('nonav', !views[r]);
  const v = $('#view');
  v.classList.toggle('enter', changed);
  v.innerHTML = ({ start, lock: lockView, newpw: newPwView, name: nameView }[r] || views[r])();
  for (const el of v.querySelectorAll('[data-h]')) el.style.setProperty('--h', el.dataset.h);
  requestAnimationFrame(() => { for (const b of v.querySelectorAll('[data-w]')) b.style.width = Math.max(2, Math.min(100, +b.dataset.w)) + '%'; });
  for (const a of document.querySelectorAll('.tabs a')) a.classList.toggle('on', a.dataset.tab === (r === 'programm' ? 'heute' : r));
  if (changed) scrollTo(0, 0);
  if (r === 'heute') { if (changed) countUp(); live(); celebrate(); }
  if (r === 'sos' && sosS.step === 'breathe') breathe();
  if (r === 'programm' && prog?.steps[prog.i].k === 't') runStep();
}
function live() {
  const s = stats(), el = $('#tick'); if (!el) return;
  const upd = () => {
    const t = Math.max(0, Math.floor((Date.now() - s.since) / 1000)), d = Math.floor(t / 86400);
    el.textContent = `${d ? d + ' T ' : ''}${pad(Math.floor(t % 86400 / 3600))}:${pad(Math.floor(t % 3600 / 60))}:${pad(t % 60)}`;
  };
  upd(); tick = setInterval(upd, 1000);
}
function breathe() {
  const lines = [...S.reasons, ...ownWords(), 'Verlangen kommt in Wellen und geht wieder.', 'Du musst jetzt nichts entscheiden.'];
  sosS.t0 ||= Date.now();
  const upd = () => {
    const s = Math.floor((Date.now() - sosS.t0) / 1000), tm = $('#tm'); if (!tm) return;
    tm.textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
    $('#ph').textContent = s % 10 < 4 ? 'Einatmen' : 'Ausatmen';
    $('#rs').textContent = lines[Math.floor(s / 8) % lines.length];
    $('#prog').setAttribute('stroke-dashoffset', (804.2 * (1 - Math.min(1, s / 300))).toFixed(1));
  };
  upd(); tick = setInterval(upd, 1000);
  navigator.wakeLock?.request('screen').then(l => { wake = l; }, () => {});
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3000); }

document.addEventListener('click', e => {
  if (e.target.closest('.haptic')) return;
  const tab = e.target.closest('.tabs a');
  if (tab) { haptic(); if (tab.dataset.tab === cur) { e.preventDefault(); if (cur === 'sos') sosS = { step: 'rate' }; render(); } return; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  e.preventDefault(); haptic();
  if (el.dataset.confirm && !el.dataset.armed) {
    const txt = el.textContent; el.dataset.armed = '1'; el.textContent = el.dataset.confirm;
    setTimeout(() => { delete el.dataset.armed; el.textContent = txt; }, 4000); return;
  }
  actions[el.dataset.a]?.(el.dataset, el);
});
document.addEventListener('submit', e => {
  const f = e.target, fn = forms[f.dataset.f]; if (!fn) return;
  e.preventDefault(); haptic(); fn(Object.fromEntries(new FormData(f)), f);
});
document.addEventListener('input', e => { if (e.target.dataset.draft && prog) keepDraft(e.target.value); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.type === 'radio') haptic();
  if (t.dataset.draft && prog) keepDraft(t.value);
  if (t.dataset.ck) { S.checklist[t.dataset.ck] = t.checked; save(); haptic(); if (t.checked) toast(`+${XP.check} XP`); }
  if (t.id === 'imp' && t.files[0]) t.files[0].text().then(restore);
});
addEventListener('hashchange', render);
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (key && Date.now() - hiddenAt > (S.lockMin || 5) * 60000) lock();
  else if (key && today() !== day) render();
});

if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js').catch(() => {});
  // Neue Version: nie mitten in der Nutzung neu laden. Gesperrt sofort, sonst beim nächsten Sperren.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloaded) return; reloaded = true; if (!key) location.reload(); else updateReady = true; });
}
navigator.storage?.persist?.().catch(() => {});
render();
}
