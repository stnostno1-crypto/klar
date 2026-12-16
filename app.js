'use strict';
{
// ---------- Konstanten ----------
const V = 1, KEY = 'klar.v1';
const TRIGGERS = ['Zahltag', 'Langeweile', 'Stress', 'Feierabend', 'Freunde', 'Müdigkeit', 'Schlaf', 'Ärger', 'Traurigkeit', 'Einsamkeit', 'Party', 'Gewohnheit'];
const MOOD = ['mies', 'schlecht', 'okay', 'gut', 'super'];
const CRAVE = ['keins', 'leicht', 'mittel', 'stark', 'heftig'];
const SLEEP = ['mies', 'okay', 'gut'];
const MILESTONES = [
  [1, 'Der erste Tag ist geschafft.'], [3, 'Drei Tage. Die härteste Phase liegt für viele jetzt hinter dir.'],
  [7, 'Eine ganze Woche. Das ist echte Stärke.'], [14, 'Zwei Wochen. Dein Körper stellt sich spürbar um.'],
  [30, 'Ein Monat. Neue Routinen tragen dich.'], [60, 'Zwei Monate. Du bist jemand, der das kann.'],
  [90, 'Drei Monate. Ein riesiger Meilenstein.'], [180, 'Ein halbes Jahr. Wahnsinn.'], [365, 'Ein ganzes Jahr. Feier dich.']
];
// Level steigen nur – nichts wird je abgezogen.
const LEVELS = [[0, 'Samen'], [40, 'Keim'], [120, 'Spross'], [250, 'Setzling'], [450, 'Staude'], [750, 'Strauch'], [1150, 'Bäumchen'], [1700, 'Baum'], [2500, 'Hain'], [3600, 'Wald']];
const FIRST_WEEK = [
  ['vorrat', 'Vorräte und Zubehör entsorgt'], ['kontakte', 'Shop-Konto, App und Newsletter gelöscht'],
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
const XP = { day: 20, craving: 25, checkin: 5, plan: 10, reason: 5, check: 10, session: 15, paid: 20, practice: 5 };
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
const isPayday = () => { if (!S.payday) return false; const d = local(today()), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return d.getDate() === Math.min(S.payday, last); };
const nextMilestone = () => S.milestones.filter(m => m.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0];
const perDay = month => num(month) * 12 / 365; // Monatsbetrag → Tagesbetrag (ein Jahr hat 365, nicht 360 Tage)
const eur2 = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n);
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
  name: '', speak: true, lockMin: 5, xpBest: 0, draft: null, evening: null, seenIntro: false, values: [], letters: [], best: {}, gone: [], payday: 0, milestones: [], shop: { week: '', done: [], base: [] }, reasons: [], plans: [], contacts: [], entries: [], checklist: {}, lastBackup: null, seen: [],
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
  const practiceDays = new Set(byType('practice').map(e => e.date)).size;
  const paidDays = new Set(byType('paid').map(e => e.date)).size, paid = byType('paid').reduce((n, e) => n + e.amount, 0);
  const raw = sessions * XP.session + free * XP.day + Object.values(perDay).reduce((a, b) => a + b, 0) * XP.craving + checkins * XP.checkin
    + S.plans.length * XP.plan + Math.min(S.reasons.length, 5) * XP.reason + Object.values(S.checklist).filter(Boolean).length * XP.check + paidDays * XP.paid + practiceDays * XP.practice;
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
    <a class="note block" href="#hilfe">Bis dahin: die <b>Erste Woche</b> vorbereiten →</a>${reasonsCard()}`;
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
    ${(m => m ? `<div class="sub mile">${days(s.t, m.date) ? `${esc(m.label)}: noch ${plural(days(s.t, m.date), 'Tag', 'Tage')}` : `Heute: ${esc(m.label)}. Geschafft!`}</div>` : '')(nextMilestone())}
  </div>
  ${isPayday() ? `<div class="note"><b>Zahltag.</b> ${(p => p ? `Dein Plan: ${esc(p.action)}` : 'Überweis deinen Sparbetrag jetzt, bevor das Geld woanders hingeht.')(S.plans.find(x => x.trigger.toLowerCase() === 'zahltag'))}</div>` : ''}
  ${S.letters.filter(l => l.open <= s.t && !l.read).map(l => `<button class="note block full" data-a="bopen" data-id="${l.id}"><b>✉ Ein Brief von dir ist da.</b> Geschrieben am ${fmtDay(l.date)} →</button>`).join('')}
  ${checkinCard(s.t)}
  <div class="tiles">
    <a class="card tile" href="#verlauf" data-a="stat" data-k="geld"><b class="gold" data-count="${s.saved}" data-eur="1">${eur(s.saved)}</b><span>nicht ausgegeben ›</span></a>
    <a class="card tile" href="#verlauf" data-a="stat" data-k="sos"><b class="gt" data-count="${s.cravings}">${s.cravings}</b><span>Verlangen besiegt ›</span></a>
    <a class="card tile mini" href="#verlauf" data-a="stat" data-k="tage">${ring((s.free - prevD) / (next[0] - prevD))}<div><b>${next[0] - s.free}</b><span>bis Tag ${next[0]} ›</span></div></a>
    <a class="card tile" href="#himmel"><b class="gold">★ ${goodThings().length}</b><span>Sterne am Himmel ›</span></a>
  </div>
  ${progCard()}
  ${foodCard()}
  ${eveningCard()}
  <div class="card"><div class="row"><b class="grow">${s.xp} XP</b><span class="mut">${nl ? `noch ${nl[0] - s.xp} bis ${nl[1]}` : 'Höchstes Level'}</span></div>
    <div class="xp"><div class="bar" data-w="${nl ? (s.xp - lx) / (nl[0] - lx) * 100 : 100}"></div></div></div>
  ${S.goal.amount > 0 ? goalCard(s) : ''}
  ${local(today()).getDay() === 0 ? '<a class="note block" href="#tagebuch"><b>Dein Wochenrückblick ist da.</b> Schau dir an, was diese Woche passiert ist →</a>' : ''}
  <div class="note">${s.lapsedToday ? '<b>Passiert.</b> Morgen startet die nächste Runde. Tage, XP und Pflanze bleiben.' : `<b>Tag ${s.streak + 1}.</b> ${withdrawal(s.streak)}`}</div>
  ${reasonsCard()}
  ${goneCard()}
  <button class="full mb" data-a="widget">Widget-Update kopieren</button><textarea id="wexp" readonly hidden></textarea>
  <p class="mut center">Dunkle Gedanken oder starke Angst? <a href="#hilfe">Hier gibt es sofort Hilfe.</a></p>`;
}

function withdrawal(d) {
  if (d <= 1) return 'Gereizt und unruhig? Das ist der Entzug. Er geht vorbei.';
  if (d <= 6) return 'Die härtesten Tage. Plan die Abende, SOS ist da.';
  if (d <= 13) return 'Das Gröbste klingt ab. Schlaf braucht länger.';
  if (d <= 27) return 'Wilde Träume sind normal. Dein Kopf räumt auf.';
  return 'Kein Entzug mehr, nur noch Gewohnheit. Und die änderst du gerade.';
}
function goalCard(s) {
  const ready = Math.max(0, Math.round(s.saved - s.paid));
  return `<details class="card"${isPayday() ? ' open' : ''}><summary><div class="grow"><div class="row"><b class="grow">${esc(S.goal.label || 'Sparziel')}</b><span class="mut">${eur(Math.min(s.paid, S.goal.amount))} / ${eur(S.goal.amount)}</span></div>
    <div class="track"><div class="bar goldbar" data-w="${Math.min(100, s.paid / S.goal.amount * 100)}"></div></div></div></summary>
    ${ready > 0 ? `<p class="mut">${eur(ready)} nicht ausgegeben und bereit zum Überweisen.</p>` : '<p class="faint">Alles Gesparte ist schon überwiesen. Stark.</p>'}
    <form data-f="paid" class="row"><input name="amount" inputmode="decimal" placeholder="Betrag in €" value="${ready || ''}" class="grow" aria-label="Überwiesener Betrag"><button class="pri">Überwiesen ✓</button></form></details>`;
}
// Jeden Tag ein anderer deiner Gründe
const reasonsCard = () => S.reasons.length ? `<div class="card center"><div class="faint">Dein Warum</div><p class="big">${esc(S.reasons[days(S.quitDate, today()) % S.reasons.length] || S.reasons[0])}</p></div>` : '';
// Was Cannabis schlechter gemacht hat und jetzt weg ist. Bleibt nach dem Hinzufügen offen.
let goneOpen = false;
function goneCard() {
  const g = S.gone, open = goneOpen; goneOpen = false;
  return `<details class="card"${open ? ' open' : ''}><summary><div class="grow"><div class="faint">Was ich nicht vermisse${g.length ? ` · ${g.length}` : ''}</div>
    <b>${g.length ? esc(g[days(S.quitDate, today()) % g.length]) : 'Was ist ohne Gras besser geworden?'}</b></div></summary>
    ${g.length ? `<ul class="list flat">${g.map((x, i) => `<li><span class="grow">${esc(x)}</span><button class="link danger" data-a="rm" data-k="gone" data-i="${i}">Entfernen</button></li>`).join('')}</ul>` : ''}
    <form data-f="add" data-k="gone" class="row"><input name="text" required placeholder="z. B. Rücken- und Nackenschmerzen" autocomplete="off" class="grow"><button class="pri">+</button></form></details>`;
}
function eveningCard() {
  const h = new Date().getHours(); if (h >= DAY_START_H && h < 16) return '';
  const e = S.evening?.date === today() ? S.evening : null;
  if (!e) return `<form class="card" data-f="evening"><h2>Was machst du heute Abend?</h2><div class="chips">${EVENING.map((x, i) =>
    `<input type="checkbox" name="e" value="${i}" id="ev${i}"><label for="ev${i}">${esc(x)}</label>`).join('')}</div><p></p><button class="pri full">Plan steht</button></form>`;
  return `<div class="card"><div class="row"><h2 class="grow">Dein Abend</h2><span class="faint">${e.done.length}/${e.items.length}</span></div>
    <div class="chips">${e.items.map((x, i) => `<button class="chip ${e.done.includes(i) ? 'on' : ''}" data-a="evedone" data-i="${i}">${e.done.includes(i) ? '✓ ' : ''}${esc(x)}</button>`).join('')}</div></div>`;
}

const radios = (name, labels, start = 1, cls = '', colored = false) => `<div class="chips ${cls}">${labels.map((l, i) =>
  `<input type="radio" name="${name}" id="${name}${i}" value="${i + start}"><label for="${name}${i}"${colored ? ` data-h="${hue(i, labels.length)}"` : ''}>${esc(l)}</label>`).join('')}</div>`;

// Pflicht: morgens und abends einchecken. Der Abend-Check-in sammelt drei gute Dinge, jedes wird ein Stern.
const partNow = () => { const h = new Date().getHours(); return h >= 16 || h < DAY_START_H ? 'evening' : 'morning'; };
const checkinOf = (t, part) => byType('checkin').find(e => e.date === t && (e.part || 'morning') === part);
function checkinCard(t) {
  const part = partNow(), ev = part === 'evening', c = checkinOf(t, part), m = checkinOf(t, 'morning'), e = checkinOf(t, 'evening');
  const head = `<div class="row"><h2 class="grow">${ev ? 'Abend' : 'Morgen'}-Check-in</h2><span class="chip sm ${m ? 'on' : ''}">Morgen${m ? ' ✓' : ''}</span><span class="chip sm ${e ? 'on' : ''}">Abend${e ? ' ✓' : ''}</span></div>`;
  if (c) return `<div class="card">${head}<div class="row"><p class="mut grow">Stimmung ${MOOD[c.mood - 1]} · Verlangen ${CRAVE[c.craving - 1]}${c.sleep ? ` · Schlaf ${SLEEP[c.sleep - 1]}` : ''}${c.dream ? ' · Kifftraum' : ''}</p><button class="link" data-a="uncheck" data-p="${part}">ändern</button></div>
    ${c.good?.length ? `<a class="note block" href="#himmel">★ ${plural(c.good.length, 'neuer Stern', 'neue Sterne')} an deinem Himmel →</a>` : ''}</div>`;
  return `<form class="card due" data-f="checkin" data-p="${part}">${head}
    <label>Stimmung</label>${radios('mood', MOOD, 1, 'mood', true).replace(/data-h="(\d+)"/g, (x, h) => `data-h="${150 - h}"`)}
    <label>Verlangen</label>${radios('craving', CRAVE, 1, 'mood', true)}
    ${ev ? `<label>Drei gute Dinge heute</label>${['Eins', 'Zwei', 'Drei'].map((ph, i) => `<input name="g${i}" class="mb" placeholder="${ph}" autocomplete="off">`).join('')}<p class="faint">Jedes wird ein Stern an deinem Himmel.</p>
      <label for="cdiff">Was war heute anders, weil ich nüchtern war?</label><input id="cdiff" name="diff" autocomplete="off" placeholder="Ein Satz reicht"><p></p>`
      : `<label>Schlaf letzte Nacht</label><div class="row">${radios('sleep', SLEEP)}<span class="chips"><input type="checkbox" name="dream" id="dr"><label for="dr">Kifftraum</label></span></div><p></p>`}
    <button class="pri full">Speichern · +${XP.checkin} XP</button>
    <p class="mut center pad">Konsumiert? <a href="#ausrutscher">Eintragen</a></p></form>`;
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
  if (st === 'rate') return `<h1>Du schaffst das${nm()}.</h1><p class="mut">Wie stark ist es gerade?</p>${scale('before')}
    <p class="faint center pad">1 = kaum · 10 = extrem</p>${lapseLink}`;
  if (st === 'breathe') return `<h1>Atme mit${nm()}.</h1>
    <div class="orbwrap"><svg viewBox="0 0 270 270" aria-hidden="true"><circle class="bg" cx="135" cy="135" r="128"/><circle class="fg" id="prog" cx="135" cy="135" r="128" stroke-dasharray="804.2" stroke-dashoffset="804.2" transform="rotate(-90 135 135)"/></svg><div class="orb"></div><div class="phase" id="ph">Einatmen</div></div>
    <div class="timer" id="tm">0:00</div><p class="reason" id="rs"></p>
    <div class="card"><div class="row"><span class="grow faint">Deine Welle · zieh mit, wie stark es ist</span><b id="wvv">${sosS.curve?.at(-1) ?? ''}</b></div>
      ${wave(sosS.curve || [], 'wl')}<input type="range" id="wv" min="0" max="10" step="1" value="${sosS.curve?.at(-1) ?? 5}" aria-label="Wie stark gerade"></div>
    <button class="pri full" data-a="step" data-s="trigger">Weiter</button>${lapseLink}`;
  if (st === 'trigger') {
    const all = [...new Set([...TRIGGERS, ...S.plans.map(p => p.trigger)])];
    const sel = sosS.trigger || '';
    const match = S.plans.filter(p => p.trigger.toLowerCase() === sel.toLowerCase());
    const shown = match.length ? match : S.plans;
    return `<h1>Was hat es ausgelöst?</h1>
      <div class="chips mb">${all.map(t => `<button class="chip ${t === sel ? 'on' : ''}" data-a="trig" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      ${shown.length ? `${shown.map(p => `<div class="note"><span class="faint">${match.length ? 'Dein Plan dafür' : 'Dein Plan'}</span><br>Wenn <b>${esc(p.trigger)}</b>, dann ${esc(p.action)}</div>`).join('')}`
        : ''}
      <div class="row mb"><button class="grow" data-a="tool" data-id="film">Film zu Ende</button><button class="grow" data-a="tool" data-id="rad">Craving-Rad</button></div>
      <div class="card"><h2>Jetzt tun</h2>${S.distractions.map(d => `<p>${esc(d)}</p>`).join('')}</div>
      ${S.contacts.length ? `<div class="card"><h2>Anrufen</h2>${S.contacts.map(c => `<a class="tel" href="${telHref(c.phone)}"><span>${esc(c.name)}</span><b>${esc(c.phone)}</b></a>`).join('')}</div>` : ''}
      <button class="pri full" data-a="step" data-s="after">Weiter</button>${lapseLink}`;
  }
  if (st === 'after') return `<h1>Und jetzt?</h1><p class="mut">Wie stark ist das Verlangen jetzt?</p>${scale('after')}`;
  const e = S.entries.find(x => x.id === sosS.id) || {};
  const peak = Math.max(...(e.curve || [e.before]));
  return `<div class="win gt">${e.after < e.before ? `${e.before} → ${e.after}` : 'Stark.'}</div>
    <h1 class="center">${e.after < e.before ? `Welle geritten${nm()}.` : `Hast's ausgesessen${nm()}. Respekt.`}</h1>
    <p class="center"><span class="xpgain">+${XP.craving} XP</span></p>
    ${e.curve?.length > 2 ? `<div class="card">${wave(e.curve)}<p class="faint center">Gipfel ${peak}, jetzt ${e.after}. Jede Welle bricht.</p></div>` : ''}
    <div class="stack"><a class="btn pri full" href="#heute">Fertig</a><button class="full" data-a="step" data-s="breathe">Noch mal atmen</button></div>`;
}

function ausrutscher() {
  return `<h1>Passiert${nm()}. Weiter geht's.</h1>
  <p class="mut">Tage, XP und Pflanze bleiben. Was hilft dir in den nächsten 24 Stunden?</p>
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
  const ck = byType('checkin').filter(e => inWeek(e) && e.sleep), dreams = byType('checkin').filter(e => inWeek(e) && e.dream).length;
  const units = byType('session').filter(inWeek).length, paid = byType('paid').filter(inWeek).reduce((n, e) => n + e.amount, 0);
  return `<details class="card"${local(t).getDay() === 0 ? ' open' : ''}><summary>Letzte 7 Tage</summary><div class="tiles">
    <div class="tile"><b class="gt">${Math.max(0, span - lapseDays)}/${span}</b><span>Tage konsumfrei</span></div>
    <div class="tile"><b class="gt">${won.length}</b><span>Verlangen besiegt${won.length ? ` (Ø ${avg('before')} → ${avg('after')})` : ''}</span></div>
    <div class="tile"><b>${units}</b><span>Programm-Einheiten</span></div>
    <div class="tile"><b class="gold">${eur(paid)}</b><span>überwiesen</span></div></div>
    ${ck.length ? `<p class="mut">Schlaf meist <b>${SLEEP[Math.round(ck.reduce((n, e) => n + e.sleep, 0) / ck.length) - 1]}</b>${dreams ? ` · ${plural(dreams, 'Kifftraum', 'Kiffträume')}` : ''}</p>` : ''}
    ${top ? `<p class="mut">Häufigster Auslöser: <b>${esc(top[0])}</b></p>` : ''}</details>`;
}
function tagebuch() {
  const counts = {};
  for (const e of S.entries) if (e.trigger) counts[e.trigger] = (counts[e.trigger] || 0) + 1;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rated = byType('craving').filter(e => e.after);
  const avg = k => (rated.reduce((n, e) => n + e[k], 0) / rated.length).toFixed(1).replace('.', ',');
  const list = [...S.entries].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 200);
  return `<h1>Tagebuch</h1>
  <div class="row mb"><a class="btn grow" href="#verlauf">Verlauf ›</a><a class="btn grow" href="#himmel">★ Himmel ›</a></div>
  ${weekReview()}
  ${rated.length ? `<div class="card center"><div class="faint">SOS senkt dein Verlangen im Schnitt</div><div class="win gt">${avg('before')} → ${avg('after')}</div></div>` : ''}
  ${top.length ? `<details class="card"><summary>Deine häufigsten Auslöser</summary>${top.map(([t, n]) => `
    <div class="row"><span class="grow">${esc(t)}</span><b>${n}</b></div><div class="track"><div class="bar" data-w="${n / top[0][1] * 100}"></div></div>`).join('')}
    <button class="full" data-a="tool" data-id="kette">Kette knacken: Plan bauen</button></details>` : ''}
  <a class="btn full mb" href="#ausrutscher">Ausrutscher eintragen</a>
  <details class="card"><summary>Verlangen nachtragen</summary>
    <form data-f="craving"><label>Stärke</label>${radios('before', Array.from({ length: 10 }, (_, i) => String(i + 1)))}
    <label>Auslöser</label>${radios('trigger', TRIGGERS, 0)}
    <label for="cn">Notiz</label><textarea id="cn" name="note"></textarea><p></p><button class="pri full">Speichern</button></form>
  </details>
  ${list.length ? `<ul class="list card">${list.map(item).join('')}</ul>` : '<p class="mut pad">Noch keine Einträge. Sie entstehen beim Check-in, bei SOS und bei Ausrutschern.</p>'}`;
}
function item(e) {
  const tag = { craving: ['Verlangen', ''], checkin: ['Check-in', 'check'], lapse: ['Ausrutscher', 'lapse'], session: [e.part === 'morning' ? 'Morgen' : 'Abend', 'check'], paid: ['Überwiesen', ''], practice: ['Übung', 'check'] }[e.type] || [e.type, ''];
  const main = e.type === 'craving' ? `${e.before}${e.after ? ' → ' + e.after : ''} von 10`
    : e.type === 'checkin' ? `Stimmung ${MOOD[e.mood - 1]}, Verlangen ${CRAVE[e.craving - 1]}` : e.type === 'session' ? `${e.name} · Tag ${e.day}` : e.type === 'paid' ? eur(e.amount) : e.type === 'practice' ? e.name : '';
  return `<li><div class="grow"><div class="row"><span class="tag ${tag[1]}">${tag[0]}</span><span class="faint">${fmtAt(e.at)}</span></div>
    <div>${esc(main)}${e.trigger ? ` · ${esc(e.trigger)}` : ''}</div>${e.curve?.length > 2 ? wave(e.curve, '', 'spark') : ''}
    ${e.note ? `<div class="mut">${esc(e.note)}</div>` : ''}${e.plan24 ? `<div class="mut">Plan: ${esc(e.plan24)}</div>` : ''}${e.good ? `<div class="mut">★ ${e.good.map(esc).join(' · ')}</div>` : ''}${e.diff ? `<div class="qa"><div class="faint">Anders, weil nüchtern</div>${esc(e.diff)}</div>` : ''}${(e.answers || []).filter(x => x.a).map(x => `<div class="qa"><div class="faint">${esc(x.q)}</div>${esc(x.a)}</div>`).join('')}</div>
    <button class="link danger" data-a="del" data-id="${esc(e.id)}" data-confirm="Sicher?">Löschen</button></li>`;
}

function hilfe() {
  return `<h1>Hilfe</h1>
  <div class="card"><h2>Sofort erreichbar</h2>
    ${HOTLINES.map(([n, p, d]) => `<a class="tel" href="${telHref(p)}"><span>${esc(n)}<br><span class="faint">${esc(d)}</span></span><b>${esc(p)}</b></a>`).join('')}
    ${S.contacts.map(c => `<a class="tel" href="${telHref(c.phone)}"><span>${esc(c.name)}</span><b>${esc(c.phone)}</b></a>`).join('')}
  </div>
  <div class="card"><h2>Online</h2>${LINKS.map(([n, u, d]) => `<p><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a><br><span class="faint">${esc(d)}</span></p>`).join('')}</div>
  <details class="card"><summary>Wann du ärztliche Hilfe holen solltest</summary><ul>
    <li>Gedanken, dir etwas anzutun: sofort 116 123 oder 112.</li>
    <li>Starke Angst, Panik, Verfolgungsgefühle oder Halluzinationen.</li>
    <li>Tiefe Niedergeschlagenheit, die nicht besser wird.</li>
    <li>Beschwerden, die nach 3 bis 4 Wochen nicht nachlassen.</li>
    <li>Wenn du auch Alkohol, Beruhigungsmittel oder andere Substanzen nimmst: nicht ohne ärztlichen Rat abrupt absetzen.</li></ul>
    <p class="faint">Hausarztpraxis oder Suchtberatungsstelle sind gute erste Adressen. Klar ersetzt keine Beratung oder Behandlung.</p></details>
  <details class="card"><summary>Erste Woche <span class="faint">&nbsp;${FIRST_WEEK.filter(([k]) => S.checklist[k]).length}/${FIRST_WEEK.length}</span></summary>${FIRST_WEEK.map(([k, l]) => `<label class="check"><input type="checkbox" data-ck="${k}" ${S.checklist[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</details>
  <details class="card"><summary>Entzug: was normal ist</summary>
    <p>Etwa jede oder jeder Zweite, die regelmäßig konsumiert haben, bemerkt Entzugssymptome: Reizbarkeit, Unruhe, Angst, gedrückte Stimmung, Schlafprobleme, intensive Träume, weniger Appetit.</p>
    <p>Sie beginnen meist 1 bis 2 Tage nach dem letzten Konsum, sind um Tag 2 bis 6 am stärksten und klingen oft in 1 bis 2 Wochen ab, bei starkem Konsum auch erst nach 3 Wochen oder später. Schlaf und Träume brauchen oft am längsten.</p>
    <p class="faint">Unangenehm, aber ein Zeichen, dass dein Körper sich umstellt.</p></details>
  <details class="card"><summary>Besser schlafen</summary><ul>
    <li>Feste Aufsteh- und Schlafenszeit, auch am Wochenende.</li>
    <li>Eine Stunde vor dem Schlafen Bildschirm aus.</li>
    <li>Ab Mittag kein Koffein, tagsüber bewegen, am besten draußen.</li>
    <li>Länger als 20 Minuten wach? Aufstehen, etwas Ruhiges tun, wieder hinlegen.</li>
    <li>Lebhafte Träume sind typisch und gehen vorbei.</li></ul>
    <p class="faint">Schlechter Schlaf ist ein häufiger Grund für Rückfälle. Probier den Schlafmodus unter Üben.</p></details>`;
}

const listEd = (k, title, rows, form) => `<details class="card"><summary>${title}&nbsp;<span class="faint">${rows.length}</span></summary>
  ${rows.length ? `<ul class="list">${rows.map((r, i) => `<li><span class="grow">${r}</span><button class="link danger" data-a="rm" data-k="${k}" data-i="${i}">Entfernen</button></li>`).join('')}</ul>` : ''}
  <form data-f="add" data-k="${k}">${form}<p></p><button class="full">Hinzufügen</button></form></details>`;

function ich() {
  return `<h1>${S.name ? esc(S.name) : 'Ich'}</h1>
  ${listEd('reasons', 'Warum ich aufhöre', S.reasons.map(esc), '<input name="text" required placeholder="z. B. Wieder klar im Kopf sein">')}
  ${listEd('plans', `Wenn-Dann-Pläne <span class="gt">+${XP.plan} XP</span>`, S.plans.map(p => `Wenn <b>${esc(p.trigger)}</b>, dann ${esc(p.action)}`),
    `<label for="pt">Wenn …</label><input id="pt" name="trigger" list="trg" required placeholder="z. B. Feierabend">
     <datalist id="trg">${TRIGGERS.map(t => `<option value="${esc(t)}">`).join('')}</datalist>
     <label for="pa">dann …</label><input id="pa" name="action" required placeholder="z. B. gehe ich direkt eine Runde laufen">`)}
  ${listEd('milestones', 'Etappenziele', S.milestones.map(m => `${m.date < today() ? '✓ ' : ''}${esc(m.label)} <span class="faint">${fmtDay(m.date)}</span>`),
    '<label for="ml">Was?</label><input id="ml" name="label" required placeholder="z. B. Weihnachten"><label for="md">Wann?</label><input id="md" name="date" type="date" required>')}
  ${listEd('contacts', 'Menschen, die ich anrufen kann', S.contacts.map(c => `${esc(c.name)} <span class="faint">${esc(c.phone)}</span>`),
    '<label for="cn2">Name</label><input id="cn2" name="name" required><label for="cp">Telefon</label><input id="cp" name="phone" type="tel" required>')}
  ${listEd('distractions', 'Was mir in akuten Momenten hilft', S.distractions.map(esc), '<input name="text" required placeholder="z. B. Liegestütze bis zur Erschöpfung">')}
  <details class="card"><summary>Einstellungen</summary><form data-f="settings">
    <label for="snm">Dein Name</label><input id="snm" name="name" value="${esc(S.name)}" autocomplete="given-name">
    <label for="sq">Aufhör-Datum</label><input type="date" id="sq" name="quitDate" value="${S.quitDate}" required>
    <label for="sc">Ausgaben pro Monat vorher (€)</label><input id="sc" name="costMonth" inputmode="decimal" value="${S.costPerDay ? Math.round(S.costPerDay * 365 / 12) : ''}">
    <p class="faint">Das sind ${eur2(S.costPerDay)} pro Tag.</p>
    <label for="spd">Zahltag (Tag im Monat)</label><input id="spd" name="payday" inputmode="numeric" placeholder="z. B. 1" value="${S.payday || ''}">
    <label for="sg">Sparziel, z. B. Schulden abbauen</label><input id="sg" name="goalLabel" value="${esc(S.goal.label)}" placeholder="z. B. Ratenkredit">
    <label for="sa">Betrag (€)</label><input id="sa" name="goalAmount" inputmode="decimal" value="${S.goal.amount || ''}">
    <label>Automatisch sperren nach</label>${radios('lockMin', ['2 Min', '5 Min', '15 Min', '60 Min'], 0).replace(/value="(\d)"/g, (m, i) => `value="${[2, 5, 15, 60][i]}"${[2, 5, 15, 60][i] === S.lockMin ? ' checked' : ''}`)}
    <p></p><button class="pri full">Speichern</button></form></details>
  <details class="card"${S.lastBackup && days(S.lastBackup, today()) < 7 ? '' : ' open'}><summary>Backup</summary>
    <p class="mut">Deine Daten liegen nur auf diesem Gerät. Löschst du die App vom Home-Bildschirm, sind sie weg. Letztes Backup: ${S.lastBackup ? fmtDay(S.lastBackup) : 'noch keins'}.</p>
    <p class="faint">Das Backup ist mit deinem aktuellen Passwort verschlüsselt. Zum Wiederherstellen brauchst du das Passwort, das beim Sichern galt.</p>
    <button class="pri full" data-a="export">Backup sichern</button>
    <textarea id="exp" readonly hidden></textarea>
    ${importUi()}
    ${localStorage.getItem(PREV) ? '<p></p><button class="full" data-a="undoRestore" data-confirm="Aktuelle Daten verwerfen? Nochmal tippen">Letzte Wiederherstellung rückgängig</button>' : ''}
  </details>
  <details class="card"><summary>Erinnerungen</summary>
    <p class="mut">Ohne Server kann Klar keine Mitteilungen schicken. Das iPhone übernimmt das zuverlässig:</p>
    <ol><li>Öffne die App <b>Erinnerungen</b> und lege „Klar: Morgen-Check-in“ an.</li>
    <li>Tippe auf ⓘ → Datum und Uhrzeit, z. B. 07:30 → Wiederholen: <b>Täglich</b>.</li>
    <li>Dasselbe für „Klar: Abend-Check-in“, z. B. 21:30.</li></ol>
    <p class="faint">Noch direkter: In der App <b>Kurzbefehle</b> unter Automation → Neue Automation → Tageszeit → „App öffnen“ → Klar wählen, falls Klar dort in der Liste steht.</p></details>
  <details class="card"><summary>Passwort</summary><form data-f="changePw"><input type="text" name="u" value="Klar" autocomplete="username" class="haptic" tabindex="-1" aria-hidden="true">
    <p class="mut">Deine Daten sind mit deinem Passwort verschlüsselt. Die App sperrt sich bei jedem Start und nach der eingestellten Zeit im Hintergrund. Tipp: Lass das iPhone das Passwort im Schlüsselbund sichern, dann entsperrst du mit Face ID.</p>
    <label for="op">Aktuelles Passwort</label><input type="password" id="op" name="old" autocomplete="current-password" required>
    <label for="np">Neues Passwort</label><input type="password" id="np" name="pw" autocomplete="new-password" minlength="8" required>
    <label for="np2">Neues Passwort wiederholen</label><input type="password" id="np2" name="pw2" autocomplete="new-password" minlength="8" required>
    <p></p><button class="full">Passwort ändern</button><p></p><button class="full" type="button" data-a="lock">Jetzt sperren</button></form></details>
  <details class="card"><summary>Alles löschen</summary><p class="mut">Entfernt alle Einträge und Einstellungen von diesem Gerät.</p>
    <button class="full danger" data-a="wipe" data-confirm="Wirklich alles löschen? Nochmal tippen">Alle Daten löschen</button></details>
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
    <label for="oc">Wie viel hast du ungefähr pro Monat ausgegeben (€)?</label><input id="oc" name="costMonth" inputmode="decimal" placeholder="z. B. 300">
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
      { k: 'q', q }, ...(short || part === 'evening' ? [] : [{ k: 'q', q: PROGRAM.morningQ }]), { k: 'done' }] };
}
const intention = () => byType('session').filter(e => e.date === today() && e.part === 'morning').flatMap(e => e.answers).find(x => x.q === PROGRAM.morningQ && x.a)?.a;
let draftT = 0;
function keepDraft(v) {
  prog.answers[prog.i] = v;
  clearTimeout(draftT); draftT = setTimeout(() => { if (!prog || !S) return; S.draft = { date: today(), part: prog.part, answers: prog.answers }; save(); }, 700);
}
function progCard() {
  const part = partNow(), pr = PROGRAM.weeks[weekOf(progDay()) - 1][part], done = doneToday(part);
  return `<a class="card prog slim" href="#programm"><div class="grow"><div class="faint">Optional · ${part === 'morning' ? 'Morgen' : 'Abend'}-Meditation · ${mins(pr)} Min</div><b>${esc(pr.name)}</b></div><span class="play">${done ? '✓' : '▶'}</span></a>`;
}
// Gute Dinge: aus dem Abend-Check-in (früher aus der Abend-Meditation), in zeitlicher Reihenfolge
const goodThings = () => S.entries.filter(e => e.type === 'checkin' || e.type === 'session').sort((a, b) => a.at.localeCompare(b.at))
  .flatMap(e => e.good || (e.answers || []).filter(x => x.q === PROGRAM.eveningQ && x.a).flatMap(x => x.a.split('\n').filter(Boolean)));
const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }; // fester Zufall pro Stern
function sky() {
  const g = goodThings(); if (!g.length) return '';
  return `<div class="card sky"><div class="row"><h2 class="grow">Dein Himmel</h2><span class="faint">${plural(g.length, 'gutes Ding', 'gute Dinge')}</span></div>
    <svg viewBox="0 0 300 140" aria-hidden="true">${g.map((t, i) => `<circle cx="${(rnd(i) * 288 + 6).toFixed(1)}" cy="${(rnd(i + .5) * 128 + 6).toFixed(1)}" r="${(1.3 + rnd(i + .3) * 1.9).toFixed(1)}" data-a="star" data-i="${i}" class="${i >= g.length - 3 ? 'new' : ''}"/>`).join('')}</svg>
    <p class="mut center" id="star">${esc(g[days(S.quitDate, today()) % g.length])}</p><p class="faint center">Tipp auf einen Stern.</p></div>`;
}
function programm() {
  if (prog) return player();
  const day = progDay(), w = weekOf(day), wk = PROGRAM.weeks[w - 1];
  const card = (part, label) => { const pr = wk[part], done = doneToday(part);
    return `<div class="card"><div class="row"><div class="grow"><div class="faint">${label} · ca. ${mins(pr)} Min</div><h2>${esc(pr.name)}</h2></div>${done ? '<span class="tag">erledigt</span>' : ''}</div>
      <div class="row"><button class="${done ? '' : 'pri '}grow" data-a="pstart" data-p="${part}">${done ? 'Noch einmal' : 'Starten'} · +${XP.session} XP</button><button data-a="pstart" data-p="${part}" data-short="1">Kurz · 3 Min</button></div></div>`; };
  return `<h1>Dein Programm${nm()}</h1>
  <div class="card"><div class="row"><b class="grow">${day > 90 ? `Tag ${day} · Vertiefung` : `Tag ${day} von 90`}</b><span class="pill"><i></i>${phaseOf(w)}</span></div>
    <div class="path">${PROGRAM.weeks.slice(0, 12).map((x, i) => `<span class="${i + 1 === w ? 'cur' : i + 1 < w ? 'past' : ''}" title="${esc(x.title)}">${i + 1}</span>`).join('')}</div>
    <h2>Woche ${w}: ${esc(wk.title)}</h2>
    <details><summary>Warum diese Woche?</summary><p class="mut">${esc(wk.why)}</p></details></div>
  ${card('morning', 'Morgen')}${card('evening', 'Abend')}
  <details class="card"><summary>Worauf das Programm beruht</summary>
    <p class="mut">Achtsamkeitsbasierte Rückfallprävention (MBRP), kognitive Verhaltenstherapie und Motivationsarbeit, wie sie Cochrane und das deutsche CANDIS-Programm für Cannabis empfehlen, ergänzt um ACT, Selbstmitgefühl, Verhaltensaktivierung und Schlaftraining.</p>
    ${PROGRAM.sources.map(([t, u]) => `<p><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></p>`).join('')}</details>`;
}
// Übung aus der Bibliothek: dieselbe Abspiel-Logik, ohne Tagebuchfragen
function buildLib(x) {
  const steps = x.shuffle ? [[20, 'Leg dich hin. Zu jedem Wort stellst du dir ein Bild vor. Ohne Zusammenhang, ohne Mühe.'],
    ...[...SHUFFLE].sort(() => Math.random() - .5).slice(0, 24).map(w => [18, w])] : x.steps;
  return { kind: 'lib', part: 'lib', name: x.name, i: 0, left: 0, paused: false, spoken: false, answers: {},
    steps: [...steps.map(([sec, cue]) => ({ k: 't', sec, cue })), { k: 'done' }] };
}
const vals = f => [...f.querySelectorAll('[data-draft]')].map(x => x.value).join('\n');
function player() {
  const p = prog, st = p.steps[p.i], n = p.steps.length;
  const head = `<div class="row mb"><button class="link" data-a="pexit">${st.k === 'done' ? '' : 'Beenden'}</button><div class="grow"><div class="xp"><div class="bar" data-w="${p.i / (n - 1) * 100}"></div></div></div><button class="link" data-a="pvoice">${S.speak ? 'Vorlesen an' : 'Vorlesen aus'}</button></div>`;
  const it = p.part === 'evening' && intention();
  if (st.k === 'intro') return head + `<div class="faint">Tag ${p.day} · Woche ${p.w} · ${p.part === 'morning' ? 'Morgen' : 'Abend'}${p.short ? ' · Kurz' : ''}</div><h1>${esc(p.name)}</h1>
    ${it ? `<div class="note"><span class="faint">Deine Absicht heute Morgen</span><br>${esc(it)}</div>` : ''}
    ${S.seenIntro ? '' : '<p class="mut">Läuft von selbst und wird vorgelesen. Ein Gong markiert jeden Schritt, Augen zu ist erlaubt.</p>'}
    <details class="mb"><summary>Warum diese Übung?</summary><p class="mut">${esc(PROGRAM.weeks[p.w - 1].why)}</p></details>
    <button class="pri full" data-a="pnext">Los geht's</button>`;
  if (st.k === 't') return head + `<div class="orbwrap"><svg viewBox="0 0 270 270" aria-hidden="true"><circle class="bg" cx="135" cy="135" r="128"/><circle class="fg" id="prog" cx="135" cy="135" r="128" stroke-dasharray="${PC.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 135 135)"/></svg><div class="orb"></div><div class="phase" id="pl"></div></div>
    <p class="reason cue">${esc(st.cue)}</p>
    <div class="row"><button class="grow" data-a="ppause" id="pp">${p.paused ? 'Weiter' : 'Pause'}</button><button class="grow" data-a="pnext">Überspringen</button></div>`;
  if (st.k === 'q') {
    const val = p.answers[p.i] || '', open = st.open || val;
    return head + `<form data-f="panswer"><div class="faint">Tagebuch</div><h1>${esc(st.q)}</h1>
    ${open ? `<textarea name="a" rows="5" placeholder="Schreib, was kommt." data-draft="1">${esc(val)}</textarea><p></p>` : '<button type="button" class="full mb" data-a="pwrite">✎ Antwort schreiben</button>'}
    <button class="pri full">Weiter</button></form>`;
  }
  if (p.kind === 'lib') return `<div class="win gt">✓</div><h1 class="center">${esc(p.name)}. Gut gemacht${nm()}.</h1>
    <a class="btn pri full" href="#ueben" data-a="pexit">Fertig</a>`;
  return `<div class="win gt">+${XP.session} XP</div><h1 class="center">Stark${nm()}. ${p.part === 'morning' ? 'Dein Tag kann kommen.' : 'Gute Nacht.'}</h1>
    <a class="btn pri full" href="#heute" data-a="pexit">Fertig</a>`;
}
function say(text, rate = 0.92) {
  if (!S.speak || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().find(x => x.lang.startsWith('de'));
  u.lang = 'de-DE'; u.rate = rate; if (v) u.voice = v; speechSynthesis.speak(u);
}
// ---------- Klang ----------
function audio() {
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // auch im Stumm-Modus hörbar (iOS)
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(f0, f1, dur, vol = 0.18, att = 0.03) {
  try {
    const a = audio(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch {}
}
const chime = () => tone(528, 528, 2.2);
let noise = null;
function noiseOn() { // braunes Rauschen, leise im Hintergrund
  try {
    const a = audio(), n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = a.createBufferSource(), g = a.createGain(); src.buffer = buf; src.loop = true; g.gain.value = 0.35;
    src.connect(g).connect(a.destination); src.start(); noise = src;
  } catch {}
}
function noiseOff() { try { noise?.stop(); } catch {} noise = null; }
const logPractice = name => { S.entries.push({ id: uid(), type: 'practice', at: nowIso(), date: today(), name }); save(); };
function advance() {
  prog.i++; prog.left = 0; prog.spoken = false;
  if (prog.steps[prog.i].k === 'done') {
    const p = prog;
    if (p.kind === 'lib') logPractice(p.name);
    else S.entries.push({ id: uid(), type: 'session', at: nowIso(), date: today(), part: p.part, day: p.day, w: p.w, name: p.name,
      answers: p.steps.map((x, i) => x.k === 'q' ? { q: x.q, a: (p.answers[i] || '').split('\n').map(l => l.trim()).filter(Boolean).join('\n') } : null).filter(Boolean) });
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


// ---------- Verlauf und Himmel ----------
let statK = 'tage', chartData = null;
const STATS = [['tage', 'Tage'], ['geld', 'Geld'], ['sos', 'Verlangen'], ['stimmung', 'Stimmung'], ['schlaf', 'Schlaf']];
const avgOf = a => a.length ? a.reduce((n, x) => n + x, 0) / a.length : null;
const dm = d => local(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
// Tageswerte seit dem Startdatum (höchstens die letzten 120 Tage)
function series(k) {
  const t = today(), n = Math.max(1, days(S.quitDate, t) + 1), lapse = new Set(byType('lapse').map(e => e.date));
  const dates = Array.from({ length: n }, (_, i) => addDays(S.quitDate, i)).filter(d => d <= t).slice(-120);
  const per = (type, f) => dates.map(d => [d, f(S.entries.filter(e => e.type === type && e.date === d))]);
  if (k === 'tage' || k === 'geld') { let c = days(S.quitDate, dates[0]) - [...lapse].filter(d => d < dates[0] && d >= S.quitDate).length;
    return dates.map(d => { if (d < t && !lapse.has(d)) c++; return [d, k === 'tage' ? c : c * S.costPerDay]; }); }
  if (k === 'sos') return per('craving', a => a.filter(e => e.after).length);
  if (k === 'stimmung') return per('checkin', a => avgOf(a.map(e => e.mood)));
  return per('checkin', a => avgOf(a.filter(e => e.sleep).map(e => e.sleep)));
}
function chart(pts, { bar = false, min = 0, max, fmt = String, ticks }) {
  const W = 320, H = 170, l = 34, r = 8, tp = 10, b = 22, n = pts.length;
  max ??= Math.max(1, ...pts.map(([, v]) => v ?? 0)); ticks ??= [min, (min + max) / 2, max];
  const x = i => bar ? l + (i + 0.5) * (W - l - r) / n : l + (n > 1 ? i / (n - 1) : 0.5) * (W - l - r), y = v => tp + (1 - (v - min) / (max - min || 1)) * (H - tp - b);
  const grid = ticks.map(v => `<line x1="${l}" x2="${W - r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${l - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${fmt(v)}</text>`).join('');
  let marks = '';
  if (bar) { const bw = Math.max(2, (W - l - r) / n - 2);
    marks = pts.map(([, v], i) => v ? `<rect x="${(x(i) - bw / 2).toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(min) - y(v)).toFixed(1)}" rx="${Math.min(4, bw / 2)}"/>` : '').join('');
  } else {
    const segs = []; let cur = [];
    pts.forEach(([, v], i) => { if (v == null) { if (cur.length) segs.push(cur); cur = []; } else cur.push(`${x(i).toFixed(1)},${y(v).toFixed(1)}`); });
    if (cur.length) segs.push(cur);
    const sparse = pts.filter(([, v]) => v != null).length < 40;
    marks = segs.map(sg => `<polyline points="${sg.join(' ')}"/>`).join('') + (sparse ? pts.map(([, v], i) => v == null ? '' : `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5"/>`).join('') : '');
  }
  chartData = { pts, fmt, x, y, W, l, r };
  return `<svg class="chart${bar ? ' bars' : ''}" id="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf">${grid}
    <text x="${l}" y="${H - 4}">${dm(pts[0][0])}</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${dm(pts[n - 1][0])}</text>${marks}
    <line id="cx" class="cx" x1="0" x2="0" y1="${tp}" y2="${H - b}" visibility="hidden"/><circle id="cd" class="cd" r="5" visibility="hidden"/></svg>`;
}
// Antippen oder Ziehen zeigt den Wert des Tages
function readChart(e) {
  const svg = $('#chart'); if (!svg || !chartData) return;
  const { pts, fmt, x, y, W } = chartData, b = svg.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * W;
  let i = 0; pts.forEach((p, j) => { if (Math.abs(x(j) - px) < Math.abs(x(i) - px)) i = j; });
  const [d, v] = pts[i], cx = $('#cx'), cd = $('#cd');
  for (const a of ['x1', 'x2']) cx.setAttribute(a, x(i).toFixed(1)); cx.setAttribute('visibility', 'visible');
  if (v != null) { cd.setAttribute('cx', x(i).toFixed(1)); cd.setAttribute('cy', y(v).toFixed(1)); cd.setAttribute('visibility', 'visible'); } else cd.setAttribute('visibility', 'hidden');
  $('#ro').textContent = `${fmtDay(d)} · ${v == null ? 'kein Eintrag' : fmt(v)}`;
}
function verlauf() {
  const s = stats(), pts = series(statK), vals = pts.map(([, v]) => v).filter(v => v != null), last7 = avgOf(pts.slice(-7).map(([, v]) => v).filter(v => v != null));
  const one = v => v.toFixed(1).replace('.', ',');
  const cfg = {
    tage: [`${s.free}`, 'konsumfreie Tage', { fmt: v => String(Math.round(v)) }],
    geld: [eur(s.saved), `nicht ausgegeben · ${eur(s.paid)} überwiesen`, { fmt: v => eur(v) }],
    sos: [`${s.cravings}`, 'Verlangen mit SOS besiegt', { bar: true, fmt: v => String(Math.round(v)) }],
    stimmung: [last7 ? MOOD[Math.round(last7) - 1] : '–', 'Stimmung, Schnitt der letzten 7 Tage', { min: 1, max: 5, ticks: [1, 3, 5], fmt: v => Number.isInteger(v) ? MOOD[v - 1] : one(v) }],
    schlaf: [last7 ? SLEEP[Math.round(last7) - 1] : '–', 'Schlaf, Schnitt der letzten 7 Tage', { min: 1, max: 3, ticks: [1, 2, 3], fmt: v => Number.isInteger(v) ? SLEEP[v - 1] : one(v) }]
  }[statK];
  return `<div class="row"><a class="link" href="#heute">← Heute</a></div><h1>Verlauf</h1>
  <div class="chips mb">${STATS.map(([k, l]) => `<button class="chip ${k === statK ? 'on' : ''}" data-a="stat" data-k="${k}">${l}</button>`).join('')}</div>
  <div class="card"><div class="mega-s gt">${cfg[0]}</div><div class="mut">${cfg[1]}</div>
    ${vals.length ? `${chart(pts, cfg[2])}<p class="faint center" id="ro">Tipp oder zieh übers Diagramm</p>` : '<p class="mut pad">Noch keine Daten. Sie entstehen mit deinen Check-ins.</p>'}</div>
  ${timeline(s.streak)}`;
}
// Was als Nächstes besser wird: grobe Richtwerte, gemessen an der aktuellen Runde
const BENEFITS = [[14, 'Woche 1–2', 'Die akuten Entzugszeichen klingen ab'], [28, 'Woche 2–4', 'Schlaf und Träume normalisieren sich'],
  [90, 'Monat 1–3', 'Konzentration, Gedächtnis und Antrieb kommen zurück'], [365, 'Monat 6–12', 'Stimmung und Alltag werden stabiler']];
function timeline(d) {
  const cur = BENEFITS.findIndex(([end]) => d < end);
  return `<div class="card"><h2>Was als Nächstes besser wird</h2><ul class="list flat tl">${BENEFITS.map(([end, when, what], i) => {
    const st = cur < 0 || i < cur ? 'done' : i === cur ? 'now' : '';
    return `<li class="${st}"><span class="dot">${st === 'done' ? '✓' : ''}</span><span class="grow"><span class="faint">${when}${st === 'now' ? ` · Tag ${d + 1}` : ''}</span><br>${what}</span></li>`; }).join('')}</ul>
    <p class="faint">Richtwerte. Bei jedem etwas anders, aber die Richtung stimmt.</p></div>`;
}
function himmel() {
  const g = goodThings();
  return `<div class="row"><a class="link" href="#heute">← Heute</a></div><h1>Dein Himmel</h1>
  ${g.length ? sky() : '<div class="card sky"><svg viewBox="0 0 300 140" aria-hidden="true"></svg><p class="mut center pad">Noch leer. Jeden Abend im Check-in werden drei gute Dinge zu Sternen.</p></div>'}`;
}

// ---------- Essen: kleiner Bereich für den Ernährungsplan ----------
const MEALS = ['Frühstück', 'Mittag', 'Abend', 'Snack'], WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const wdOf = d => (local(d).getDay() + 6) % 7; // Mo = 0
const monday = d => addDays(d, -wdOf(d));
const foodWeek = d => Math.abs(Math.floor(days(FOOD.startA, monday(d)) / 7)) % 2 ? 'B' : 'A';
const shopMonday = () => { const t = today(); return wdOf(t) >= 5 ? addDays(monday(t), 7) : monday(t); }; // ab Samstag: Einkauf für die kommende Woche
let foodView = null;
function foodCard() {
  const t = today(), wd = wdOf(t), h = new Date().getHours(), i = h >= DAY_START_H && h < 10 ? 0 : h >= DAY_START_H && h < 15 ? 1 : 2;
  return `<a class="card prog slim" href="#essen"><div class="grow"><div class="faint">Essen · ${MEALS[i]}${wd === 5 ? ' · Einkauf Aldi' : wd === 2 ? ' · Nachkauf Rewe' : ''}</div><b>${esc(FOOD.weeks[foodWeek(t)].days[wd][i])}</b></div><span class="play">›</span></a>`;
}
function essen() {
  const t = today(), now = foodWeek(t), wk = foodView || now, W = FOOD.weeks[wk], wd = wdOf(t), cur = wk === now;
  const sm = shopMonday(), sw = foodWeek(sm), done = S.shop.week === sm ? S.shop.done : [], list = FOOD.shop[sw];
  const item = (x, i, k, on) => `<label class="check"><input type="checkbox" data-shop="${k}" value="${i}"${on ? ' checked' : ''}><span class="grow">${esc(x[0])}</span><span class="faint">${esc(x[1])}</span></label>`;
  return `<div class="row"><a class="link" href="#heute">← Heute</a></div><h1>Essen</h1>
  <div class="chips mb">${['A', 'B'].map(k => `<button class="chip ${k === wk ? 'on' : ''}" data-a="fweek" data-v="${k}">Woche ${k}${k === now ? ' · jetzt' : ''}</button>`).join('')}</div>
  ${cur ? `<div class="card"><h2>Heute, ${WD[wd]}</h2>${W.days[wd].map((m, i) => `<div class="meal"><span class="faint">${MEALS[i]}</span>${esc(m)}</div>`).join('')}</div>` : ''}
  <details class="card"${cur ? '' : ' open'}><summary>Woche ${wk}: ${esc(W.title)}</summary>${W.days.map((r, i) => `<div class="day${cur && i === wd ? ' cur' : ''}"><b>${WD[i]}</b>${r.map((m, j) => `<div><span class="faint">${MEALS[j]}:</span> ${esc(m)}</div>`).join('')}</div>`).join('')}</details>
  <details class="card"${wd === 2 || wd >= 5 ? ' open' : ''}><summary>Einkauf für Woche ${sw}&nbsp;<span class="faint" id="shopn">${list.length - done.length} offen</span></summary>
    ${['Aldi', 'Rewe'].map(st => `<div class="faint pad">${st === 'Aldi' ? 'Aldi, Samstag' : 'Rewe, Mittwoch'}</div>${list.map((x, i) => x[2] === st ? item(x, i, 'w', done.includes(i)) : '').join('')}`).join('')}
    ${done.length ? '<button class="link" data-a="shopreset">Alle Haken entfernen</button>' : ''}</details>
  <details class="card"><summary>Grundvorrat</summary><p class="faint">Einmal kaufen, danach nur nachkaufen, was leer ist.</p>${FOOD.base.map((x, i) => item(x, i, 'b', S.shop.base.includes(i))).join('')}</details>
  <details class="card"><summary>Rezepte</summary>${FOOD.recipes.map(([n, st]) => `<details class="sub"><summary>${esc(n)}</summary><ol>${st.split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>`).join('')}</details>
  <details class="card"><summary>Die Regeln</summary><ul>${FOOD.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></details>`;
}
function shopTick(el) {
  const i = +el.value, sm = shopMonday();
  if (el.dataset.shop === 'b') S.shop.base = el.checked ? [...S.shop.base, i] : S.shop.base.filter(x => x !== i);
  else {
    if (S.shop.week !== sm) S.shop = { ...S.shop, week: sm, done: [] }; // neue Woche, neue Liste
    S.shop.done = el.checked ? [...S.shop.done, i] : S.shop.done.filter(x => x !== i);
    const left = FOOD.shop[foodWeek(sm)].length - S.shop.done.length; $('#shopn').textContent = `${left} offen`; if (!left) confetti();
  }
  save(); haptic();
}

// ---------- Üben: Werkzeuge und Meditationen ----------
let mood = '', tool = null, curTool = null;
const wave = (c, id = '', cls = 'wave') => `<svg class="${cls}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polyline ${id ? `id="${id}" ` : ''}points="${wavePts(c)}"/></svg>`;
const wavePts = c => c.map((v, i) => `${(c.length > 1 ? i / (c.length - 1) * 100 : 0).toFixed(1)},${(38 - v * 3.6).toFixed(1)}`).join(' ');
const opt = (k, list) => list.map(([v, l]) => `<button class="chip ${tool[k] === v ? 'on' : ''}" data-a="tset" data-k="${k}" data-v="${v}">${l}</button>`).join('');
const pacerInit = () => ({ pat: 'seufzer', min: 3, tone: true, noise: false });
function pacerView() {
  const t = tool, [pname, , hint] = PACE[t.pat];
  if (t.run) return `<h1 class="center">${pname}</h1><div class="orbwrap"><div class="orb paced" id="po"></div><div class="phase" id="ph"></div></div>
    <div class="timer" id="tm"></div><p></p><button class="full" data-a="pstop">Stopp</button>`;
  if (t.done) return `<div class="win gt">${t.breaths}</div><h1 class="center">Atemzüge. Ruhiger?</h1>
    <div class="stack">${t.sleep ? '<button class="pri full" data-a="plib" data-id="shuffle">Weiter mit Kognitivem Shuffeln</button>' : ''}<button class="full" data-a="pgo">Noch mal</button></div>`;
  return `<h1>${t.sleep ? 'Schlafmodus' : 'Atem-Pacer'}</h1>
    <div class="chips">${opt('pat', Object.entries(PACE).map(([k, [n]]) => [k, n]))}</div><p class="faint pad">${hint}</p>
    <div class="chips">${opt('min', [[1, '1 Min'], [3, '3 Min'], [5, '5 Min'], [10, '10 Min']])}</div><p></p>
    <div class="chips">${['tone', 'noise'].map((k, i) => `<button class="chip ${t[k] ? 'on' : ''}" data-a="ttog" data-k="${k}">${['Ton', 'Rauschen'][i]}</button>`).join('')}</div><p></p>
    <button class="pri full" data-a="pgo">Start</button>`;
}
function runPacer() {
  const pat = PACE[tool.pat][1], end = tool.t0 + tool.min * 60e3, orb = $('#po'), ph = $('#ph'), tm = $('#tm');
  const SC = { Ein: 1.45, Nachatmen: 1.6, Aus: 0.8 };
  let i = -1, next = 0;
  const upd = () => {
    const now = Date.now(); if (!$('#po')) return;
    if (now >= end) { clearInterval(tick); noiseOff(); tool.run = false; tool.done = true; logPractice(`Atem ${PACE[tool.pat][0]}`); chime(); render(); return; }
    const s = Math.ceil((end - now) / 1000); tm.textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
    if (now < next) return;
    i = (i + 1) % pat.length; const [lab, sec] = pat[i]; next = now + sec * 1000; ph.textContent = lab;
    if (i === 0) tool.breaths++;
    if (SC[lab]) { orb.style.transition = `transform ${sec}s ease-in-out`; orb.style.transform = `scale(${SC[lab]})`; }
    if (tool.tone && lab !== 'Halten') tone(lab === 'Aus' ? 330 : 220, lab === 'Aus' ? 196 : 330, sec, 0.06, sec * 0.4);
  };
  upd(); tick = setInterval(upd, 100);
  navigator.wakeLock?.request('screen').then(l => { wake = l; }, () => {});
}
function filmCards() {
  const s = stats(), time = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  return [`${time} Uhr. Der Gedanke: nur heute.`, `Du schreibst jemandem. Du fährst los.${S.costPerDay ? ` ${eur(S.costPerDay)} weg.` : ''}`,
    'Der erste Zug. Zwanzig Minuten fühlt es sich an wie früher.', 'Dann: Couch, Handy, Snacks. Der Abend ist weg.',
    'Morgen früh: schwerer Kopf. Und der Gedanke: Jetzt ist es eh egal.',
    s.streak ? `Deine Runde von ${plural(s.streak, 'Tag', 'Tagen')} ist vorbei.` : 'Und morgen geht alles wieder von vorn los.',
    ...(S.gone.length ? [`Und das käme zurück: ${esc(S.gone[0])}`] : []),
    ...(S.reasons.length ? [`Und das rückt wieder weiter weg: ${esc(S.reasons[0])}`] : [])];
}
const TOOLS = {
  pacer: { icon: '◯', name: 'Atem-Pacer', sub: 'Atmen im Takt', tags: TAGS.map(([k]) => k), init: pacerInit, view: pacerView },
  schlaf: { icon: '☾', name: 'Schlafmodus', sub: 'Dunkel, 4-7-8, Rauschen', tags: ['schlaf'], init: () => ({ ...pacerInit(), pat: 'schlaf', min: 5, noise: true, sleep: true }), view: pacerView },
  rad: { icon: '✦', name: 'Craving-Rad', sub: 'Dreh, tu es, fertig', tags: ['verlangen', 'langeweile'], init: () => ({ left: 3, pick: '' }),
    view: () => `<h1>Craving-Rad</h1><div class="slot" id="slot">${esc(tool.pick || '?')}</div>
      ${tool.spin ? '' : `<div class="stack">${tool.pick ? '<button class="pri full" data-a="rdone">Mach ich</button>' : ''}${tool.left ? `<button class="full${tool.pick ? '' : ' pri'}" data-a="spin">${tool.pick ? `Neu drehen · noch ${tool.left}` : 'Drehen'}</button>` : ''}</div>`}` },
  film: { icon: '▶', name: 'Film zu Ende', sub: 'Was nach dem ersten Zug kommt', tags: ['verlangen'], init: () => ({ i: 0 }),
    view() {
      const c = filmCards();
      if (tool.i < c.length) return `<div class="faint">Spul den Film zu Ende · ${tool.i + 1}/${c.length}</div><button class="card film full" data-a="fnext"><span class="big">${c[tool.i]}</span><span class="faint">Tippen</span></button>`;
      return `<h1>Oder du spulst zurück.</h1><div class="win gt">Tag ${stats().streak + 1}</div><p class="center mut">Morgen wachst du klar auf.</p>
        <div class="stack"><a class="btn pri full" href="#sos">Zum SOS</a><button class="full" data-a="tclose">Zurück</button></div>`;
    } },
  nein: { icon: '✋', name: 'Nein-Training', sub: 'Absagen üben, bevor es zählt', tags: ['verlangen'], init: () => ({ sc: -1, r: 0, pick: null, hist: [] }),
    view() {
      const t = tool; if (t.sc < 0) return `<h1>Nein-Training</h1><div class="stack">${NEIN.map((x, i) => `<button class="full" data-a="nsc" data-i="${i}">${esc(x.t)}</button>`).join('')}</div>`;
      const sc = NEIN[t.sc], chat = t.hist.map(([m, a]) => `<div class="msg">${esc(m)}</div><div class="msg me">${esc(a)}</div>`).join('');
      if (t.r >= sc.rounds.length) { const pts = t.hist.reduce((n, h) => n + h[2], 0);
        return `<h1>${esc(sc.t)}</h1>${chat}<div class="win gt">${pts}/6</div><p class="center mut">${pts >= 5 ? 'Klar und stark.' : pts >= 3 ? 'Solide. Beim nächsten Mal noch kürzer.' : 'Üb es noch mal. Es wird leichter.'}</p>
          <div class="stack"><button class="pri full" data-a="nsc" data-i="${t.sc}">Noch mal</button><button class="full" data-a="tool" data-id="nein">Andere Szene</button></div>`; }
      const rd = sc.rounds[t.r];
      return `<div class="faint">${esc(sc.who)}</div>${chat}<div class="msg">${esc(rd.m)}</div>
        ${t.pick ? `<div class="msg me">${esc(t.pick[0])}</div><div class="note fb${t.pick[1]}">${esc(t.pick[2])}</div><button class="pri full" data-a="nnext">Weiter</button>`
          : `<div class="stack">${rd.o.map((o, i) => ({ o, i })).sort((a, b) => rnd(t.sc * 9 + t.r * 3 + a.i) - rnd(t.sc * 9 + t.r * 3 + b.i)).map(({ o, i }) => `<button class="full opt" data-a="nopt" data-i="${i}">${esc(o[0])}</button>`).join('')}</div>`}`;
    } },
  kette: { icon: '⛓', name: 'Kette knacken', sub: 'Vom Auslöser zum eigenen Plan', tags: ['verlangen'], init: () => ({ pick: [], weak: -1 }),
    view() {
      const t = tool, i = t.pick.length;
      if (i < CHAIN.length) return `<div class="path">${CHAIN.map((c, j) => `<span class="${j < i ? 'past' : j === i ? 'cur' : ''}">${j + 1}</span>`).join('')}</div>
        <div class="faint">${CHAIN[i].k}</div><h1>${CHAIN[i].q}</h1><div class="chips">${CHAIN[i].o.map(o => `<button class="chip" data-a="kpick" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      if (t.weak < 0) return `<h1>Wo reißt du die Kette?</h1><div class="chain">${CHAIN.map((c, j) => c.fix
        ? `<button class="full" data-a="kweak" data-i="${j}"><span class="faint">${c.k}</span> ${esc(t.pick[j])}</button>` : `<div class="end"><span class="faint">${c.k}</span> ${esc(t.pick[j])}</div>`).join('')}</div>`;
      return `<div class="faint">${CHAIN[t.weak].k}: ${esc(t.pick[t.weak])}</div><h1>Was machst du stattdessen?</h1>
        <div class="stack">${CHAIN[t.weak].fix.map(f => `<button class="full" data-a="kfix" data-v="${esc(f)}">${esc(f)}</button>`).join('')}</div>
        <form data-f="kfix" class="row"><input name="v" placeholder="Eigene Idee" required class="grow"><button class="pri">OK</button></form>`;
    } },
  fluss: { icon: '≈', name: 'Gedanken-Fluss', sub: 'Gedanken aufs Blatt, wegtreiben lassen', tags: ['angst', 'verlangen', 'schlaf'], init: () => ({ n: 0 }),
    view: () => `<h1>Gedanken-Fluss</h1><div class="river" id="river"></div>
      <form data-f="leaf" class="row"><input name="t" placeholder="Welcher Gedanke ist laut?" autocomplete="off" required class="grow"><button class="pri">Aufs Blatt</button></form>
      <p class="faint center pad" id="lc">${tool.n ? `${tool.n} losgelassen` : 'Du musst ihn nicht wegmachen. Nur zuschauen.'}</p>` },
  zaehlen: { icon: '10', name: 'Atemzählen', sub: 'Tippen bei jedem Ausatmen', tags: ['angst', 'schlaf', 'wut'], init: () => ({ n: 0, rounds: 0 }),
    view: () => `<h1>Atemzählen</h1><p class="faint">Bei jedem Ausatmen tippen. Bei 10 von vorn.</p>
      <button class="counter" data-a="zcount" id="zc">${tool.n || 'Tipp'}</button><p class="center mut" id="zr">${plural(tool.rounds, 'Runde', 'Runden')}</p>
      <button class="link full" data-a="zlost">Verzählt? Einfach von vorn.</button>` },
  plopp: { icon: '●', name: 'Plopp', sub: 'Hände beschäftigen', tags: ['langeweile', 'wut', 'angst'], init: () => ({ n: 0 }),
    view: () => `<div class="row"><h1 class="grow">Plopp</h1><b class="gt" id="pn">${tool.n || ''}</b></div><div class="bubbles">${Array.from({ length: 30 }, (_, i) => `<button class="bubble" data-a="plop" data-i="${i}" aria-label="Blase"></button>`).join('')}</div>` },
  sand: { icon: '∿', name: 'Zen-Sand', sub: 'Mit dem Finger malen, es verweht', tags: ['angst', 'langeweile', 'wut', 'verlangen'], init: () => ({}),
    view: () => '<h1>Zen-Sand</h1><canvas class="sand" id="sand"></canvas><p class="faint center pad">Mal, was du willst. Nichts bleibt.</p>' },
  halten: { icon: '◉', name: 'Halten-Atmen', sub: 'Drücken heißt ein, loslassen aus', tags: ['angst', 'verlangen', 'wut', 'schlaf'], init: () => ({ n: 0 }),
    view: () => `<h1>Halten-Atmen</h1><p class="faint">Finger drauf: einatmen. Loslassen: langsam aus.</p>
      <div class="orbwrap"><div class="orb paced hold" id="hold"></div><div class="phase" id="ph">Halten</div></div><p class="center mut" id="hn">${plural(tool.n, 'Atemzug', 'Atemzüge')}</p>` },
  muster: { icon: '▦', name: 'Muster', sub: 'Merken verdrängt Craving-Bilder', tags: ['verlangen', 'langeweile'], init: () => ({ lvl: 1, set: [], hit: [], phase: 'start' }),
    view() {
      const t = tool, size = t.lvl < 6 ? 4 : 5;
      if (t.phase === 'start') return `<h1>Muster</h1><p class="mut">Felder leuchten kurz auf. Tipp sie danach aus dem Kopf an.</p><p class="faint">Bildhafte Aufgaben belegen genau den Teil des Kopfes, in dem Verlangen seine Bilder malt.</p>
        ${S.best.muster ? `<p class="faint">Rekord: Level ${S.best.muster}</p>` : ''}<button class="pri full" data-a="mgo">Start</button>`;
      return `<div class="row"><h1 class="grow">Level ${t.lvl}</h1><span class="faint" id="mc">${t.phase === 'show' ? 'Merken …' : t.phase === 'play' ? `${t.hit.length}/${t.set.length}` : `Rekord ${S.best.muster}`}</span></div>
        <div class="grid g${size}">${Array.from({ length: size * size }, (_, i) => `<button class="cell ${t.phase === 'show' && t.set.includes(i) ? 'lit' : ''}${t.hit.includes(i) ? ' ok' : ''}${t.phase === 'over' && t.set.includes(i) && !t.hit.includes(i) ? ' miss' : ''}" data-a="mtap" data-i="${i}" aria-label="Feld"></button>`).join('')}</div>
        ${t.phase === 'over' ? '<p></p><button class="pri full" data-a="mgo">Noch mal</button>' : ''}`;
    } },
  jagd: { icon: '#', name: 'Zahlenjagd', sub: '1 bis 25 so schnell du kannst', tags: ['verlangen', 'langeweile', 'angst'], init: () => ({ grid: [...Array(25)].map((_, i) => i + 1).sort(() => Math.random() - .5), next: 1, t0: 0 }),
    view() {
      const t = tool;
      if (t.next > 25) { const sec = ((t.t1 - t.t0) / 1000).toFixed(1).replace('.', ',');
        return `<div class="win gt">${sec} s</div><h1 class="center">${t.rec ? 'Neuer Rekord!' : `Rekord: ${String(S.best.jagd).replace('.', ',')} s`}</h1><button class="pri full" data-a="tool" data-id="jagd">Noch mal</button>`; }
      return `<div class="row"><h1 class="grow">Finde <span class="gt" id="jn">${t.next}</span></h1><span class="faint" id="jt">0,0 s</span></div>
        <div class="grid g5">${t.grid.map(n => `<button class="cell num" data-a="jtap" data-n="${n}">${n}</button>`).join('')}</div>`;
    } },
  werte: { icon: '♥', name: 'Wertekarten', sub: 'Was dir wirklich wichtig ist', tags: ['verlangen', 'einsam'], init: () => ({ i: S.values.length ? -1 : 0, yes: [], pick: [] }),
    view() {
      const t = tool;
      if (t.i < 0) return `<h1>Deine Werte</h1><div class="stack">${S.values.map(v => `<div class="card center big">${esc(v)}</div>`).join('')}</div>
        <p class="faint center pad">Sie erscheinen im SOS, wenn du atmest.</p><button class="full" data-a="wnew">Neu sortieren</button>`;
      if (t.i < VALUES.length) return `<div class="faint">${t.i + 1}/${VALUES.length}</div><div class="card film center"><span class="big">${VALUES[t.i]}</span></div>
        <div class="row"><button class="grow" data-a="wcard" data-v="0">Geht so</button><button class="pri grow" data-a="wcard" data-v="1">Wichtig</button></div>`;
      return `<h1>Deine Top 3</h1><div class="chips">${t.yes.map(v => `<button class="chip ${t.pick.includes(v) ? 'on' : ''}" data-a="wpick" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div><p></p>
        <button class="pri full" data-a="wsave" ${t.pick.length ? '' : 'disabled'}>Speichern</button>`;
    } },
  quiz: { icon: '?', name: 'Mythos oder Fakt', sub: '12 Fragen zum Aufhören', tags: ['verlangen', 'schlaf'], init: () => ({ order: QUIZ.map((_, i) => i).sort(() => Math.random() - .5), i: 0, ans: null, pts: 0 }),
    view() {
      const t = tool;
      if (t.i >= QUIZ.length) return `<div class="win gt">${t.pts}/${QUIZ.length}</div><h1 class="center">${t.pts >= 10 ? 'Du kennst dich aus.' : 'Jetzt weißt du mehr.'}</h1><button class="pri full" data-a="tool" data-id="quiz">Noch mal</button>`;
      const [q, ok, why] = QUIZ[t.order[t.i]];
      return `<div class="faint">${t.i + 1}/${QUIZ.length}</div><div class="card film"><span class="big">${q}</span></div>
        ${t.ans === null ? '<div class="row"><button class="grow" data-a="qans" data-v="1">Stimmt</button><button class="grow" data-a="qans" data-v="0">Mythos</button></div>'
          : `<div class="note ${t.ans === ok ? '' : 'fb0'}"><b>${t.ans === ok ? '✓ Richtig:' : '✗ Daneben:'} ${ok ? 'stimmt.' : 'Mythos.'}</b><br>${why}</div><button class="pri full" data-a="qnext">Weiter</button>`}`;
    } },
  brief: { icon: '✉', name: 'Brief an dich', sub: 'Öffnet sich erst in Wochen', tags: ['einsam', 'verlangen'], init: () => ({ open: '' }),
    view() {
      const l = S.letters.find(x => x.id === tool.open);
      if (l) return `<div class="faint">Geschrieben am ${fmtDay(l.date)}</div><h1>Von dir, für dich</h1><div class="card letter">${esc(l.text)}</div>`;
      return `<h1>Brief an dein Zukunfts-Ich</h1>
        <form data-f="brief"><textarea name="text" rows="7" required placeholder="Was soll dein Ich in ein paar Wochen von dir hören?"></textarea>
        <label>Öffnen in</label>${radios('wk', ['2 Wochen', '1 Monat', '3 Monate'], 0)}<p></p><button class="pri full">Versiegeln</button></form>
        ${S.letters.length ? `<div class="card"><ul class="list">${S.letters.map(x => `<li><span class="grow">${x.open <= today() ? `<button class="link" data-a="bopen" data-id="${x.id}">Brief vom ${fmtDay(x.date)} lesen</button>` : `Versiegelt bis ${fmtDay(x.open)}`}</span></li>`).join('')}</ul></div>` : ''}`;
    } }
};
const GROUPS = [['Akut', ['pacer', 'halten', 'rad', 'film', 'fluss', 'schlaf']], ['Spielen', ['plopp', 'sand', 'muster', 'jagd', 'zaehlen']], ['Für dich', ['nein', 'kette', 'werte', 'quiz', 'brief']]];
function newRound() { const t = tool, n = (t.lvl < 6 ? 16 : 25), set = new Set(); while (set.size < Math.min(n - 2, t.lvl + 2)) set.add(Math.floor(Math.random() * n));
  Object.assign(t, { set: [...set], hit: [], phase: 'show' }); render();
  setTimeout(() => { if (tool === t && t.phase === 'show') { t.phase = 'play'; render(); } }, 1200 + t.lvl * 150); }
function runSand() {
  const c = $('#sand'), x = c.getContext('2d'), r = c.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  c.width = r.width * dpr; c.height = r.height * dpr; x.scale(dpr, dpr); x.lineCap = 'round'; x.lineJoin = 'round';
  let last = null, hue = 160;
  const pos = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); last = pos(e); };
  c.onpointermove = e => { if (!last) return; const p = pos(e); hue = (hue + 1.5) % 360;
    x.strokeStyle = `hsl(${hue} 80% 65%)`; x.lineWidth = 6; x.shadowColor = x.strokeStyle; x.shadowBlur = 12;
    x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); last = p; };
  c.onpointerup = c.onpointercancel = () => { last = null; };
  const fade = () => { if (!c.isConnected) return; x.shadowBlur = 0; x.fillStyle = 'rgba(6,8,11,.015)'; x.fillRect(0, 0, r.width, r.height); requestAnimationFrame(fade); };
  fade();
}
let holdT = 0;
function hold(down) {
  const o = $('#hold'); if (!o) return;
  if (down) { haptic(); holdT = Date.now(); o.style.transition = 'transform 6s ease-out'; o.style.transform = 'scale(1.6)'; $('#ph').textContent = 'Ein'; return; }
  if (!holdT) return;
  const sec = (Date.now() - holdT) / 1000; holdT = 0;
  o.style.transition = `transform ${Math.max(3, sec * 1.5).toFixed(1)}s ease-in-out`; o.style.transform = 'scale(.8)'; $('#ph').textContent = 'Aus';
  if (sec > 1.5) { tool.n++; $('#hn').textContent = plural(tool.n, 'Atemzug', 'Atemzüge'); }
}
function ueben() {
  if (tool) return `<div class="row"><button class="link" data-a="tclose">← Üben</button></div>${TOOLS[tool.id].view()}`;
  const fit = x => !mood || x.tags.includes(mood);
  return `<h1>Üben</h1>
  <div class="chips mb">${TAGS.map(([k, l]) => `<button class="chip ${k === mood ? 'on' : ''}" data-a="mood" data-v="${k}">${l}</button>`).join('')}</div>
  ${GROUPS.map(([g, ids]) => { const list = ids.filter(id => fit(TOOLS[id])); return list.length ? `<h2 class="pad">${g}</h2><div class="tools">${list.map(id => { const t = TOOLS[id];
    return `<button class="card tool" data-a="tool" data-id="${id}"><span class="ti">${t.icon}</span><b>${t.name}</b><span class="faint">${t.sub}</span></button>`; }).join('')}</div>` : ''; }).join('')}
  <h2 class="pad">Meditationen</h2>
  <div class="card lib">${LIB.filter(fit).map(x => `<button class="lrow" data-a="plib" data-id="${x.id}"><span class="grow"><b>${esc(x.name)}</b><br><span class="faint">${esc(x.sub)}</span></span><span class="faint">${x.steps ? Math.round(x.steps.reduce((n, [t]) => n + t, 0) / 60) : x.shuffle ? 8 : 5} Min</span><span class="play">▶</span></button>`).join('')}</div>
  <a class="note block" href="#hilfe"><b>Hilfe und Notfallnummern</b> →</a>`;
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
  before(d) { const e = { id: uid(), type: 'craving', at: nowIso(), date: today(), before: +d.n, after: null, trigger: '' }; S.entries.push(e); save(); sosS = { step: 'breathe', id: e.id, curve: [+d.n] }; render(); },
  step(d) { const wv = $('#wv'); if (wv) sosS.curve.push(+wv.value); sosS.step = d.s; if (d.s === 'breathe') sosS.t0 = 0; render(); },
  trig(d) { sosS.trigger = d.v; const e = S.entries.find(x => x.id === sosS.id); if (e) { e.trigger = d.v; save(); } render(); },
  after(d) { const e = S.entries.find(x => x.id === sosS.id); if (e) { e.after = +d.n; e.curve = [...(sosS.curve || [e.before]), +d.n]; save(); } sosS.step = 'done'; render(); confetti(); },
  uncheck(d) { S.entries = S.entries.filter(e => !(e.type === 'checkin' && e.date === today() && (e.part || 'morning') === d.p)); save(); render(); },
  stat(d) { statK = d.k; go('#verlauf'); },
  widget() { copyText(widgetPrompt(), $('#wexp'), 'Kopiert. In den Widget-Chat der Claude-App einfügen.'); },
  fweek(d) { foodView = d.v === foodWeek(today()) ? null : d.v; render(); },
  shopreset() { S.shop.done = []; save(); render(); },
  del(d) { S.entries = S.entries.filter(e => e.id !== d.id); save(); render(); },
  rm(d) { S[d.k].splice(+d.i, 1); save(); if (d.k === 'gone') goneOpen = true; render(); },
  close(d, el) { el.closest('.overlay').remove(); celebrate(); },
  wipe() { try { localStorage.removeItem(KEY); localStorage.removeItem(EKEY); } catch {} key = null; salt = null; S = null; go('#heute'); },
  lock() { lock(); },
  pstart(d) { prog = buildSession(d.p, !!d.short); chime(); go('#programm'); },
  soslapse() { S.entries = S.entries.filter(e => !(e.id === sosS.id && !e.after)); save(); sosS = { step: 'rate' }; go('#ausrutscher'); },
  undoRestore() { const p = localStorage.getItem(PREV); if (!p) return; localStorage.setItem(EKEY, p); localStorage.removeItem(PREV); toast('Vorherige Daten zurückgeholt. Bitte entsperren.'); lock(); },
  pnext() { if (prog.steps[prog.i].k === 'intro' && !S.seenIntro) { S.seenIntro = true; save(); } advance(); },
  pexit(d, el) { window.speechSynthesis?.cancel(); const h = el.getAttribute('href') || (prog?.kind === 'lib' ? '#ueben' : ''); prog = null; if (h) go(h); else render(); },
  pwrite() { prog.steps[prog.i].open = true; render(); $('#view textarea')?.focus(); },
  star(d, el) { $('#star').textContent = goodThings()[+d.i] || ''; for (const c of el.parentNode.children) c.classList.toggle('on', c === el); },
  evedone(d) { const e = S.evening, i = +d.i; e.done = e.done.includes(i) ? e.done.filter(x => x !== i) : [...e.done, i]; save(); if (e.done.length === e.items.length) confetti(); render(); },
  // Üben
  mood(d) { mood = mood === d.v ? '' : d.v; render(); },
  tool(d) { tool = { id: d.id, ...TOOLS[d.id].init() }; go('#ueben'); },
  tclose() { tool = null; render(); },
  tset(d) { tool[d.k] = d.k === 'min' ? +d.v : d.v; render(); },
  ttog(d) { tool[d.k] = !tool[d.k]; render(); },
  pgo() { Object.assign(tool, { run: true, done: false, t0: Date.now(), breaths: 0 }); audio(); if (tool.noise) noiseOn(); render(); },
  pstop() { tool.run = false; render(); },
  plib(d) {
    const x = LIB.find(l => l.id === d.id);
    if (x.pacer) { tool = { id: 'schlaf', ...TOOLS.schlaf.init() }; return go('#ueben'); }
    prog = buildLib(x); chime(); say(prog.steps[0].cue); prog.spoken = true; go('#programm'); // erster Satz noch im Tipp, sonst schweigt iOS
  },
  spin() {
    tool.left--; tool.spin = true; render();
    const items = [...WHEEL, ...S.distractions], el = $('#slot'); let d = 40;
    const step = () => {
      if (!el.isConnected) return;
      el.textContent = items[Math.floor(Math.random() * items.length)]; tone(700, 500, 0.05, 0.05);
      d *= 1.12; if (d < 420) setTimeout(step, d); else { tool.pick = el.textContent; tool.spin = false; haptic(); render(); }
    };
    step();
  },
  rdone() { logPractice('Craving-Rad: ' + tool.pick); confetti(); toast('Los. Danach geht es dir besser.'); tool = null; render(); },
  fnext() { tool.i++; render(); },
  nsc(d) { tool = { id: 'nein', ...TOOLS.nein.init(), sc: +d.i }; render(); },
  nopt(d) { tool.pick = NEIN[tool.sc].rounds[tool.r].o[+d.i]; if (tool.pick[1] === 2) tone(660, 880, 0.3, 0.08); render(); },
  nnext() {
    const sc = NEIN[tool.sc]; tool.hist.push([sc.rounds[tool.r].m, tool.pick[0], tool.pick[1]]); tool.r++; tool.pick = null;
    if (tool.r >= sc.rounds.length) { logPractice('Nein-Training: ' + sc.t); confetti(); }
    render();
  },
  kpick(d) { tool.pick.push(d.v); render(); },
  kweak(d) { tool.weak = +d.i; render(); },
  kfix(d) { chainPlan(d.v); },
  zcount(d, el) {
    tool.n++; if (tool.n >= 10) { tool.n = 0; tool.rounds++; chime(); } else tone(440, 440, 0.15, 0.04);
    el.textContent = tool.n || '✓'; $('#zr').textContent = plural(tool.rounds, 'Runde', 'Runden');
  },
  zlost() { tool.n = 0; $('#zc').textContent = 'Tipp'; },
  plop(d, el) {
    if (el.classList.contains('pop')) return;
    el.classList.add('pop'); tool.n++; $('#pn').textContent = tool.n;
    const f = 300 + (29 - +d.i) * 22; tone(f * (0.9 + Math.random() * 0.2), f / 3, 0.09, 0.12); // oben hell, unten tief
    if (!document.querySelector('.bubble:not(.pop)')) setTimeout(render, 500);
  },
  leafgo(d, el) { el.classList.add('gone'); },
  mgo() { tool.lvl = 1; newRound(); },
  mtap(d, el) {
    const t = tool, i = +d.i; if (t.phase !== 'play' || t.hit.includes(i)) return;
    if (t.set.includes(i)) {
      t.hit.push(i); el.classList.add('ok'); tone(520 + t.hit.length * 60, 520 + t.hit.length * 60, 0.15, 0.06); $('#mc').textContent = `${t.hit.length}/${t.set.length}`;
      if (t.hit.length === t.set.length) { t.lvl++; t.phase = 'wait'; setTimeout(() => tool === t && newRound(), 500); }
    } else { t.phase = 'over'; S.best.muster = Math.max(S.best.muster || 0, t.lvl); save(); logPractice(`Muster: Level ${t.lvl}`); render(); }
  },
  jtap(d, el) {
    const t = tool;
    if (+d.n !== t.next) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); return; }
    if (t.next === 1) { t.t0 = Date.now(); tick = setInterval(() => { const j = $('#jt'); if (j) j.textContent = ((Date.now() - t.t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100); }
    el.classList.add('ok'); tone(400 + t.next * 20, 400 + t.next * 20, 0.08, 0.05); t.next++;
    if (t.next > 25) { clearInterval(tick); t.t1 = Date.now(); const sec = +((t.t1 - t.t0) / 1000).toFixed(1); t.rec = !S.best.jagd || sec < S.best.jagd;
      if (t.rec) S.best.jagd = sec; save(); logPractice('Zahlenjagd'); confetti(); render(); }
    else $('#jn').textContent = t.next;
  },
  wnew() { tool = { id: 'werte', i: 0, yes: [], pick: [] }; render(); },
  wcard(d) { if (d.v === '1') tool.yes.push(VALUES[tool.i]); tool.i++; if (tool.i === VALUES.length && !tool.yes.length) tool.yes = [...VALUES]; render(); },
  wpick(d) { const p = tool.pick; tool.pick = p.includes(d.v) ? p.filter(x => x !== d.v) : p.length < 3 ? [...p, d.v] : p; render(); },
  wsave() { S.values = tool.pick; save(); confetti(); tool.i = -1; render(); },
  qans(d) { const t = tool; t.ans = d.v === '1'; if (t.ans === QUIZ[t.order[t.i]][1]) { t.pts++; tone(660, 880, 0.3, 0.08); } render(); },
  qnext() { tool.i++; tool.ans = null; if (tool.i >= QUIZ.length) { logPractice('Mythos oder Fakt'); confetti(); } render(); },
  bopen(d) { const l = S.letters.find(x => x.id === d.id); if (!l) return; l.read = true; save(); tool = { id: 'brief', open: l.id }; go('#ueben'); },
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
function chainPlan(action) {
  S.plans.push({ id: uid(), trigger: tool.pick[0], action }); save();
  toast(`+${XP.plan} XP · Plan gespeichert. Er taucht im SOS auf.`); confetti(); tool = null; render();
}
function backedUp(rerender) { S.lastBackup = today(); S.checklist.backup = true; save(); if (rerender) render(); }
// Kopieren mit Rückfall: klappt die Zwischenablage nicht, wird der Text sichtbar markiert
function copyText(text, ta, ok, onOk = () => {}) {
  ta.hidden = false; ta.value = text;
  const manual = () => { ta.select(); toast('Text markiert. Bitte kopieren.'); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => { toast(ok); onOk(); }, manual);
  else manual();
}
const copyFallback = json => copyText(json, $('#exp'), 'Backup kopiert. In Notizen oder Dateien einfügen.', () => backedUp(false));
// Widget: Klar bleibt offline, deshalb kopiert dieser Knopf einen fertigen Auftrag für den Widget-Chat in der Claude-App
function widgetPrompt() {
  const s = stats(), t = today(), ck = byType('checkin').filter(e => e.sleep).sort((a, b) => b.at.localeCompare(a.at))[0];
  const mood = avgOf(byType('checkin').filter(e => days(e.date, t) < 7).map(e => e.mood));
  const ckd = new Set(byType('checkin').map(e => e.date)); let run = 0, d = ckd.has(t) ? t : addDays(t, -1); // heute zählt erst nach dem Check-in
  while (ckd.has(d)) { run++; d = addDays(d, -1); }
  const m = nextMilestone();
  const extras = [['Verlangen besiegt', String(s.cravings)], ['Stimmung (7 Tage)', mood ? MOOD[Math.round(mood) - 1] : '–'], ['Check-in-Serie', plural(run, 'Tag', 'Tage')],
    ['Sterne am Himmel', String(goodThings().length)], ['Level', `${s.li + 1} · ${LEVELS[s.li][1]}`], ...(m ? [[m.label, `noch ${plural(days(t, m.date), 'Tag', 'Tage')}`]] : [])];
  const [xl, xv] = extras[days(S.quitDate, t) % extras.length];
  return `Aktualisiere mein Klar-Widget mit diesen Werten (Stand ${fmtDay(t)}):
- Gespart: ${eur(s.saved)}
- Tage ohne Kiffen: ${s.free}
- Schlaf: ${ck ? `${SLEEP[ck.sleep - 1]} (${fmtDay(ck.date)})` : '–'}
- Extra heute: ${xl}: ${xv}

Falls es das Widget noch nicht gibt, bau es so: Name „Klar“, dunkler Hintergrund (#06080b), Akzent Grün bis Türkis (#34d399 bis #22d3ee), Geld in Bernstein (#fbbf24). Drei feste Felder mit großen Zahlen: Gespart, Tage, Schlaf. Darunter eine kleine Zeile „Extra heute“ mit Bezeichnung und Wert, die sich bei jedem Update ändern kann. Wenig Text. Antippen öffnet https://stnostno1-crypto.github.io/klar/`;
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
  checkin(v, f) {
    if (!v.mood || !v.craving) return toast('Bitte Stimmung und Verlangen wählen.');
    const good = [v.g0, v.g1, v.g2].map(x => (x || '').trim()).filter(Boolean);
    S.entries.push({ id: uid(), type: 'checkin', at: nowIso(), date: today(), part: f.dataset.p, mood: +v.mood, craving: +v.craving,
      ...(v.sleep ? { sleep: +v.sleep } : {}), ...(v.dream ? { dream: true } : {}), ...(good.length ? { good } : {}), ...(v.diff?.trim() ? { diff: v.diff.trim() } : {}) });
    save(); toast(`+${XP.checkin} XP${good.length ? ` · ${plural(good.length, 'neuer Stern', 'neue Sterne')}` : ' · Danke fürs Einchecken'}`); if (good.length) confetti(); render();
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
    if (k === 'milestones') { if (!isDate(v.date)) return toast('Bitte ein Datum wählen.'); S.milestones.push({ id: uid(), label: v.label.trim(), date: v.date }); S.milestones.sort((a, b) => a.date.localeCompare(b.date)); save(); return render(); }
    S[k].push(k === 'plans' ? { id: uid(), trigger: v.trigger.trim(), action: v.action.trim() }
      : k === 'contacts' ? { id: uid(), name: v.name.trim(), phone: v.phone.trim() } : v.text.trim());
    save(); if (k === 'plans') toast(`+${XP.plan} XP · Plan gespeichert`); if (k === 'gone') { goneOpen = true; toast('Notiert. Weg ist weg.'); } render();
  },
  settings(v) {
    S.name = v.name.trim(); if (v.lockMin) S.lockMin = +v.lockMin;
    if (isDate(v.quitDate)) S.quitDate = v.quitDate;
    S.payday = Math.min(31, Math.max(0, Math.round(num(v.payday)))); S.costPerDay = perDay(v.costMonth); S.goal = { label: v.goalLabel.trim(), amount: num(v.goalAmount) };
    save(); toast('Gespeichert.'); render();
  },
  setup(v) {
    S.name = v.name.trim();
    S.quitDate = isDate(v.quitDate) ? v.quitDate : today(); S.costPerDay = perDay(v.costMonth);
    S.reasons = [v.r1, v.r2, v.r3].map(r => r.trim()).filter(Boolean);
    S.goal = { label: v.goalLabel.trim(), amount: num(v.goalAmount) }; S.setup = true;
    save(); go('#heute');
  },
  importText(v) { restore(v.json); },
  panswer(v, f) { if (f.querySelector('[data-draft]')) prog.answers[prog.i] = vals(f); advance(); },
  evening(v, f) {
    const items = [...f.querySelectorAll('input:checked')].map(x => EVENING[x.value]);
    if (!items.length) return toast('Wähl etwas aus.');
    if (items.length > 3) return toast('Höchstens drei, damit es machbar bleibt.');
    S.evening = { date: today(), items, done: [] }; save(); render();
  },
  kfix(v) { if (v.v.trim()) chainPlan(v.v.trim()); },
  brief(v, f) {
    const text = v.text.trim(); if (!text) return;
    S.letters.push({ id: uid(), date: today(), open: addDays(today(), [14, 30, 90][+v.wk || 0]), text, read: false }); save();
    toast('Versiegelt. Er meldet sich, wenn es so weit ist.'); confetti(); f.reset(); render();
  },
  leaf(v, f) {
    const t = v.t.trim(), river = $('#river'); if (!t || !river) return;
    const el = document.createElement('div'); el.className = 'leaf'; el.dataset.a = 'leafgo'; el.textContent = t;
    el.style.top = (6 + Math.random() * 60).toFixed(0) + '%'; el.addEventListener('animationend', () => el.remove());
    river.append(el); tool.n++; $('#lc').textContent = `${tool.n} losgelassen`; say(`Ich habe den Gedanken: ${t}`, 0.8); f.reset();
  },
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
const views = { heute, sos, tagebuch, ueben, hilfe, ich, ausrutscher, programm, verlauf, himmel, essen };
let cur = '', tick = 0, wake = null, day = today(), reloaded = false;
function render() {
  clearInterval(tick); wake?.release().catch(() => {}); wake = null;
  let r = location.hash.slice(1) || 'heute';
  if (!key) r = envelope() ? 'lock' : 'newpw';
  else if (!S.setup) r = 'start'; else if (!S.name) r = 'name'; else if (!views[r]) r = 'heute';
  if (r === 'sos' && cur !== 'sos' && cur !== 'lock') sosS = { step: 'rate' }; // nach dem Entsperren geht SOS dort weiter, wo du warst
  if (r !== 'programm' && prog) { window.speechSynthesis?.cancel(); if (prog.kind === 'lib') prog = null; else prog.paused = true; }
  if (!(r === 'ueben' && tool?.run)) noiseOff();
  const changed = r !== cur || r === 'sos' || r === 'programm' || r === 'verlauf' || (r === 'ueben' && tool?.id !== curTool); cur = r; curTool = tool?.id; day = today();
  document.body.classList.toggle('nonav', !views[r]);
  document.body.classList.toggle('dim', r === 'ueben' && !!tool?.sleep);
  const v = $('#view');
  v.classList.toggle('enter', changed);
  v.innerHTML = ({ start, lock: lockView, newpw: newPwView, name: nameView }[r] || views[r])();
  for (const el of v.querySelectorAll('[data-h]')) el.style.setProperty('--h', el.dataset.h);
  requestAnimationFrame(() => { for (const b of v.querySelectorAll('[data-w]')) b.style.width = Math.max(2, Math.min(100, +b.dataset.w)) + '%'; });
  for (const a of document.querySelectorAll('.tabs a')) a.classList.toggle('on', a.dataset.tab === ({ programm: prog?.kind === 'lib' ? 'ueben' : 'heute', hilfe: 'ueben', verlauf: 'heute', himmel: 'heute', essen: 'heute' }[r] || r));
  if (changed) scrollTo(0, 0);
  if (r === 'heute') { if (changed) countUp(); live(); celebrate(); }
  if (r === 'sos' && sosS.step === 'breathe') breathe();
  if (r === 'programm' && prog?.steps[prog.i].k === 't') runStep();
  if (r === 'ueben' && tool?.run) runPacer();
  if ($('#sand')) runSand();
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
  const lines = [...S.reasons, ...S.gone.map(g => `Vermisst du nicht: ${g}`), ...S.values.map(v => `Dir wichtig: ${v}`), ...ownWords(), 'Verlangen kommt in Wellen und geht wieder.', 'Du musst jetzt nichts entscheiden.'];
  sosS.curve ||= [];
  if (!sosS.t0) { sosS.t0 = Date.now(); sosS.n0 = sosS.curve.length; }
  const upd = () => {
    const s = Math.floor((Date.now() - sosS.t0) / 1000), tm = $('#tm'); if (!tm) return;
    while (sosS.curve.length < sosS.n0 + Math.floor(s / 15)) sosS.curve.push(+$('#wv').value); // alle 15 Sekunden ein Punkt
    drawWave();
    tm.textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
    $('#ph').textContent = s % 10 < 4 ? 'Einatmen' : 'Ausatmen';
    $('#rs').textContent = lines[Math.floor(s / 8) % lines.length];
    $('#prog').setAttribute('stroke-dashoffset', (804.2 * (1 - Math.min(1, s / 300))).toFixed(1));
  };
  upd(); tick = setInterval(upd, 1000);
  navigator.wakeLock?.request('screen').then(l => { wake = l; }, () => {});
}
function drawWave() { const l = $('#wl'), wv = $('#wv'); if (l && wv) l.setAttribute('points', wavePts([...sosS.curve, +wv.value])); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3000); }

document.addEventListener('click', e => {
  if (e.target.closest('.haptic')) return;
  const tab = e.target.closest('.tabs a');
  if (tab) { haptic(); if (tab.dataset.tab === 'ueben') tool = null; if (tab.dataset.tab === cur) { e.preventDefault(); if (cur === 'sos') sosS = { step: 'rate' }; render(); } return; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  e.preventDefault(); haptic();
  if (el.dataset.confirm && !el.dataset.armed) {
    const txt = el.textContent; el.dataset.armed = '1'; el.textContent = el.dataset.confirm;
    setTimeout(() => { delete el.dataset.armed; el.textContent = txt; }, 4000); return;
  }
  actions[el.dataset.a]?.(el.dataset, el);
});
document.addEventListener('pointerdown', e => { if (e.target.closest('#hold')) { e.preventDefault(); hold(true); } if (e.target.closest('#chart')) readChart(e); });
document.addEventListener('pointermove', e => { if (e.buttons && e.target.closest('#chart')) readChart(e); });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => hold(false));
document.addEventListener('submit', e => {
  const f = e.target, fn = forms[f.dataset.f]; if (!fn) return;
  e.preventDefault(); haptic(); fn(Object.fromEntries(new FormData(f)), f);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.draft && prog) keepDraft(vals(t.form));
  if (t.id === 'wv') { $('#wvv').textContent = t.value; drawWave(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.type === 'radio') haptic();
  if (t.dataset.draft && prog) keepDraft(vals(t.form));
  if (t.dataset.shop) shopTick(t);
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
