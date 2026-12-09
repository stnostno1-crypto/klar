'use strict';
{
// ---------- Konstanten ----------
const V = 1, KEY = 'klar.v1';
const TRIGGERS = ['Langeweile', 'Stress', 'Feierabend', 'Freunde', 'Müdigkeit', 'Schlaf', 'Ärger', 'Traurigkeit', 'Einsamkeit', 'Party', 'Gewohnheit'];
const MOOD = ['sehr schlecht', 'schlecht', 'okay', 'gut', 'sehr gut'];
const CRAVE = ['keins', 'leicht', 'mittel', 'stark', 'sehr stark'];
const MILESTONES = [
  [1, 'Der erste Tag ist geschafft.'], [3, 'Drei Tage geschafft.'], [7, 'Eine ganze Woche geschafft.'],
  [14, 'Zwei Wochen geschafft.'], [30, 'Ein Monat. Neue Routinen tragen.'],
  [60, 'Zwei Monate.'], [90, 'Drei Monate, ein großer Meilenstein.'], [180, 'Ein halbes Jahr.'], [365, 'Ein Jahr.']
];
const FIRST_WEEK = [
  ['vorrat', 'Vorräte und Zubehör entsorgt'],
  ['kontakte', 'Kontakte zum Kaufen gelöscht oder stummgeschaltet'],
  ['abende', 'Die nächsten Abende geplant'],
  ['person', 'Einer Vertrauensperson Bescheid gesagt'],
  ['plaene', 'Wenn-Dann-Pläne für schwierige Situationen gemacht'],
  ['backup', 'Erstes Backup gemacht']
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

// ---------- Helfer ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const parts = s => s.split('-').map(Number);
const utc = s => { const [y, m, d] = parts(s); return Date.UTC(y, m - 1, d); };
const days = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const addDays = (s, n) => new Date(utc(s) + n * 864e5).toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => Math.max(0, parseFloat(String(v ?? '').replace(',', '.')) || 0);
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const eur = n => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const fmtDay = s => { const [y, m, d] = parts(s); return new Date(y, m - 1, d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }); };
const fmtAt = iso => new Date(iso).toLocaleString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const telHref = p => 'tel:' + String(p).replace(/[^\d+]/g, '');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

// ---------- Daten ----------
const fresh = () => ({
  v: V, setup: false, quitDate: today(), costPerDay: 0, goal: { label: '', amount: 0 },
  reasons: [], plans: [], contacts: [], entries: [], checklist: {}, lastBackup: null,
  distractions: ['10 Minuten rausgehen', 'Kalt duschen', 'Jemanden anrufen', 'Etwas essen oder trinken', 'Musik an und aufräumen']
});
const migrations = {}; // z. B. 1: d => ({ ...d, v: 2, neuesFeld: [] })
function migrate(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.entries) || !(d.v >= 1) || d.v > V) return null;
  while (d.v < V) d = migrations[d.v](d);
  return { ...fresh(), ...d };
}
function load() { try { return migrate(JSON.parse(localStorage.getItem(KEY))) || fresh(); } catch { return fresh(); } }
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch { toast('Speichern fehlgeschlagen. Bitte ein Backup machen.'); }
}
const byType = t => S.entries.filter(e => e.type === t);

function stats() {
  const t = today(), start = S.quitDate;
  const elapsed = Math.max(0, days(start, t));
  const lapses = [...new Set(byType('lapse').map(e => e.date).filter(d => d >= start))].sort();
  const free = Math.max(0, elapsed - lapses.filter(d => d < t).length);
  const last = lapses.at(-1);
  const streak = Math.max(0, days(last ? addDays(last, 1) : start, t));
  const recent = lapses.filter(d => days(d, t) < 14).length;
  return { t, start, lapsedToday: last === t, elapsed, free, streak, recent, toStart: days(t, start), saved: free * S.costPerDay, cravings: byType('craving').length };
}

// ---------- Ansichten ----------
function heute() {
  const s = stats();
  if (s.toStart > 0) return `<h1>Dein Start: ${fmtDay(s.start)}</h1>
    <div class="note">Noch ${plural(s.toStart, 'Tag', 'Tage')}. Nutze die Zeit: Hilfe → „Erste Woche“ vorbereiten und unter Ich deine Wenn-Dann-Pläne anlegen.</div>${reasonsCard()}`;
  const prev = [...MILESTONES].reverse().find(([d]) => d <= s.free);
  const next = MILESTONES.find(([d]) => d > s.free) || [s.free + 365, ''];
  const from = prev ? prev[0] : 0, pct = (s.free - from) / (next[0] - from);
  const C = 2 * Math.PI * 54;
  const needBackup = S.entries.length > 3 && (!S.lastBackup || days(S.lastBackup, s.t) > 14);
  return `
  ${needBackup ? `<div class="banner">Dein letztes Backup ist ${S.lastBackup ? days(S.lastBackup, s.t) + ' Tage alt' : 'noch nicht gemacht'}. <a href="#ich">Jetzt sichern</a></div>` : ''}
  ${s.recent >= 2 ? `<div class="note">Gerade war es öfter schwer. Das ist kein Scheitern. Mit Unterstützung geht es leichter: <a href="https://www.suchtberatung.digital/" target="_blank" rel="noopener">DigiSucht</a> berät kostenlos und anonym online.</div>` : ''}
  <div class="card hero">
    <div><div class="big">${s.free}</div><p><b>${s.free === 1 ? 'konsumfreier Tag' : 'konsumfreie Tage'}</b></p>
      <p class="mut">Tag ${s.elapsed + 1} seit ${fmtDay(s.start)}${prev ? `<br>${esc(prev[1])}` : ''}</p></div>
    <svg class="ring" viewBox="0 0 132 132" role="img" aria-label="Noch ${next[0] - s.free} Tage bis Tag ${next[0]}">
      <circle class="bg" cx="66" cy="66" r="54"/>
      <circle class="fg" cx="66" cy="66" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 66 66)"/>
      <text x="66" y="62">noch ${next[0] - s.free}</text><text x="66" y="82">bis Tag ${next[0]}</text>
    </svg>
  </div>
  <div class="stats">
    <div class="card"><b>${eur(s.saved)}</b><span class="mut">nicht ausgegeben</span></div>
    <div class="card"><b>${s.cravings}</b><span class="mut">Cravings überstanden</span></div>
  </div>
  ${s.streak !== s.free ? `<p class="mut pad">Aktuelle Serie: ${plural(s.streak, 'Tag', 'Tage')}</p>` : ''}
  ${S.goal.amount > 0 ? `<div class="card"><div class="row"><b class="grow">${esc(S.goal.label || 'Sparziel')}</b><span>${eur(Math.min(s.saved, S.goal.amount))} von ${eur(S.goal.amount)}</span></div>
    <div class="track"><div class="bar" data-w="${Math.min(100, s.saved / S.goal.amount * 100)}"></div></div>
    <p class="mut">Überweise das Geld wirklich, dann wird es echt.</p></div>` : ''}
  ${checkinCard(s.t)}
  <div class="note">${s.lapsedToday ? '<b>Heute war ein Ausrutscher.</b> Morgen ist wieder Tag 1. Dein Plan für die nächsten 24 Stunden zählt jetzt.' : `<b>Tag ${s.streak + 1} ohne Konsum.</b> ${withdrawal(s.streak)}`}</div>
  ${reasonsCard()}
  <p class="mut">Dunkle Gedanken oder starke Angst? <a href="#hilfe">Hier gibt es sofort Hilfe.</a></p>`;
}

function withdrawal(d) {
  if (d <= 1) return 'Entzugssymptome beginnen meist 1–2 Tage nach dem letzten Konsum: Reizbarkeit, Unruhe, schlechter Schlaf. Unangenehm, aber sie gehen vorbei.';
  if (d <= 6) return 'Für viele sind die Tage 2 bis 6 die härtesten. Iss regelmäßig, beweg dich, plane die Abende und nutze SOS, wenn es drückt.';
  if (d <= 13) return 'Die akuten Symptome klingen bei vielen jetzt ab. Schlaf und lebhafte Träume brauchen oft länger.';
  if (d <= 27) return 'Schlafprobleme und intensive Träume können noch Wochen dauern. Das ist normal und gehört zur Umstellung.';
  return 'Jetzt geht es weniger um Entzug und mehr um Gewohnheiten. Achte auf deine Auslöser und halte deine Wenn-Dann-Pläne aktuell.';
}

function reasonsCard() {
  return S.reasons.length ? `<div class="card"><h2>Warum ich aufhöre</h2><ul>${S.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : '';
}

const radios = (name, labels, start = 1) => `<div class="chips">${labels.map((l, i) =>
  `<input type="radio" name="${name}" id="${name}${i}" value="${i + start}"><label for="${name}${i}">${esc(l)}</label>`).join('')}</div>`;

function checkinCard(t) {
  const c = byType('checkin').find(e => e.date === t);
  if (c) return `<div class="card"><div class="row"><b class="grow">Check-in erledigt</b><button class="link" data-a="uncheck">ändern</button></div>
    <p class="mut">Stimmung ${MOOD[c.mood - 1]} · Verlangen ${CRAVE[c.craving - 1]}</p></div>`;
  return `<form class="card" data-f="checkin"><h2>Wie geht's dir heute?</h2>
    <label>Stimmung</label>${radios('mood', MOOD)}
    <label>Verlangen</label>${radios('craving', CRAVE)}
    <p></p><button class="pri full">Check-in speichern</button>
    <p class="mut pad">Konsumiert? <a href="#ausrutscher">Ausrutscher eintragen</a>, ohne Schuld.</p></form>`;
}

// SOS: geführter Ablauf
let sosS = { step: 'rate' };
const scale = a => `<div class="scale">${Array.from({ length: 10 }, (_, i) => `<button class="chip" data-a="${a}" data-n="${i + 1}">${i + 1}</button>`).join('')}</div>`;
const lapseLink = '<p class="pad"><a href="#ausrutscher">Ich habe konsumiert</a></p>';
function sos() {
  const st = sosS.step;
  if (st === 'rate') return `<h1>Du schaffst das.</h1><p>Wie stark ist das Verlangen gerade?</p>${scale('before')}
    <p class="mut">1 = kaum, 10 = extrem</p>${lapseLink}`;
  if (st === 'breathe') return `<h1>Du musst jetzt nichts entscheiden.</h1>
    <p class="mut">Atme mit dem Kreis: ein, wenn er wächst, aus, wenn er kleiner wird. Verlangen kommt in Wellen und flaut wieder ab, auch ohne Konsum.</p>
    <div class="breath" aria-hidden="true"><div></div></div><div class="timer" id="tm">0:00</div>
    <p class="reason" id="rs"></p>
    <button class="pri full" data-a="step" data-s="trigger">Weiter</button>${lapseLink}`;
  if (st === 'trigger') {
    const all = [...new Set([...TRIGGERS, ...S.plans.map(p => p.trigger)])];
    const sel = sosS.trigger || '';
    const match = S.plans.filter(p => p.trigger.toLowerCase() === sel.toLowerCase());
    const shown = match.length ? match : S.plans;
    return `<h1>Was hat es ausgelöst?</h1>
      <div class="chips">${all.map(t => `<button class="chip ${t === sel ? 'on' : ''}" data-a="trig" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      ${shown.length ? `<h2>${match.length ? 'Dein Plan dafür' : 'Deine Pläne'}</h2>${shown.map(p => `<div class="note">Wenn <b>${esc(p.trigger)}</b>, dann ${esc(p.action)}</div>`).join('')}`
        : '<p class="mut pad">Noch keine Wenn-Dann-Pläne. Leg unter Ich welche an, sie erscheinen dann hier.</p>'}
      <h2>Jetzt tun</h2><div class="card">${S.distractions.map(d => `<p>${esc(d)}</p>`).join('')}</div>
      ${S.contacts.length ? `<h2>Anrufen</h2><div class="card">${S.contacts.map(c => `<a class="tel" href="${telHref(c.phone)}"><span>${esc(c.name)}</span><b>${esc(c.phone)}</b></a>`).join('')}</div>` : ''}
      <button class="pri full" data-a="step" data-s="after">Weiter</button>${lapseLink}`;
  }
  if (st === 'after') return `<h1>Und jetzt?</h1><p>Wie stark ist das Verlangen jetzt?</p>${scale('after')}`;
  const e = S.entries.find(x => x.id === sosS.id) || {};
  return `<h1>${e.after < e.before ? `Von ${e.before} auf ${e.after}. Geschafft.` : 'Du hast nicht konsumiert. Das zählt.'}</h1>
    <p>Jedes überstandene Verlangen macht das nächste leichter. Ist gespeichert.</p>
    <div class="stack"><a class="btn pri full" href="#heute">Fertig</a><button class="full" data-a="step" data-s="breathe">Noch mal atmen</button></div>`;
}

function ausrutscher() {
  return `<h1>Ein Ausrutscher ist ein Lernmoment, kein Neustart bei null.</h1>
  <p class="mut">Deine konsumfreien Tage bleiben dir. Schau nach vorn: Was hilft dir in den nächsten 24 Stunden?</p>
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

function tagebuch() {
  const counts = {};
  for (const e of S.entries) if (e.trigger) counts[e.trigger] = (counts[e.trigger] || 0) + 1;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rated = byType('craving').filter(e => e.after);
  const avg = k => (rated.reduce((n, e) => n + e[k], 0) / rated.length).toFixed(1).replace('.', ',');
  const list = [...S.entries].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 200);
  return `<h1>Tagebuch</h1>
  ${top.length ? `<div class="card"><h2>Deine häufigsten Auslöser</h2>${top.map(([t, n]) => `
    <div class="row"><span class="grow">${esc(t)}</span><span>${n}</span></div><div class="bar" data-w="${n / top[0][1] * 100}"></div><p></p>`).join('')}
    ${rated.length ? `<p class="mut">SOS senkt dein Verlangen im Schnitt von ${avg('before')} auf ${avg('after')}.</p>` : ''}</div>` : ''}
  <a class="btn full mb" href="#ausrutscher">Ausrutscher eintragen</a>
  <details class="card"><summary>Verlangen nachtragen</summary>
    <form data-f="craving"><label>Stärke (1–10)</label>${radios('before', Array.from({ length: 10 }, (_, i) => String(i + 1)))}
    <label>Auslöser</label>${radios('trigger', TRIGGERS, 0)}
    <label for="cn">Notiz</label><textarea id="cn" name="note"></textarea><p></p><button class="pri full">Speichern</button></form>
  </details>
  ${list.length ? `<ul class="list card">${list.map(item).join('')}</ul>` : '<p class="mut pad">Noch keine Einträge. Sie entstehen beim Check-in, bei SOS und bei Ausrutschern.</p>'}`;
}
function item(e) {
  const tag = { craving: ['Verlangen', ''], checkin: ['Check-in', ''], lapse: ['Ausrutscher', 'lapse'] }[e.type];
  const main = e.type === 'craving' ? `${e.before}${e.after ? ' → ' + e.after : ''} von 10`
    : e.type === 'checkin' ? `Stimmung ${MOOD[e.mood - 1]}, Verlangen ${CRAVE[e.craving - 1]}` : '';
  return `<li><div class="grow"><div class="row"><span class="tag ${tag[1]}">${tag[0]}</span><span class="mut">${fmtAt(e.at)}</span></div>
    <div>${esc(main)}${e.trigger ? ` · ${esc(e.trigger)}` : ''}</div>
    ${e.note ? `<div class="mut">${esc(e.note)}</div>` : ''}${e.plan24 ? `<div class="mut">Plan: ${esc(e.plan24)}</div>` : ''}</div>
    <button class="link danger" data-a="del" data-id="${esc(e.id)}" data-confirm="Sicher?">Löschen</button></li>`;
}

function hilfe() {
  return `<h1>Hilfe</h1>
  <div class="card"><h2>Sofort erreichbar</h2>
    ${HOTLINES.map(([n, p, d]) => `<a class="tel" href="${telHref(p)}"><span>${esc(n)}<br><span class="mut">${esc(d)}</span></span><b>${esc(p)}</b></a>`).join('')}
    ${S.contacts.map(c => `<a class="tel" href="${telHref(c.phone)}"><span>${esc(c.name)}</span><b>${esc(c.phone)}</b></a>`).join('')}
  </div>
  <div class="card"><h2>Online</h2>${LINKS.map(([n, u, d]) => `<p><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a><br><span class="mut">${esc(d)}</span></p>`).join('')}</div>
  <div class="card"><h2>Wann du ärztliche Hilfe holen solltest</h2><ul>
    <li>Gedanken, dir etwas anzutun: sofort 116 123 oder 112.</li>
    <li>Starke Angst, Panik, Verfolgungsgefühle oder Halluzinationen.</li>
    <li>Tiefe Niedergeschlagenheit, die nicht besser wird.</li>
    <li>Beschwerden, die nach 3 bis 4 Wochen nicht nachlassen.</li>
    <li>Wenn du auch Alkohol, Beruhigungsmittel oder andere Substanzen nimmst: nicht ohne ärztlichen Rat abrupt absetzen.</li></ul>
    <p class="mut">Hausarztpraxis oder Suchtberatungsstelle sind gute erste Adressen. Klar ersetzt keine Beratung oder Behandlung.</p></div>
  <div class="card"><h2>Erste Woche</h2>${FIRST_WEEK.map(([k, l]) => `<label class="check"><input type="checkbox" data-ck="${k}" ${S.checklist[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</div>
  <div class="card"><h2>Entzug: was normal ist</h2>
    <p>Etwa jede oder jeder Zweite, die regelmäßig konsumiert haben, bemerkt Entzugssymptome: Reizbarkeit, Unruhe, Angst, gedrückte Stimmung, Schlafprobleme, intensive Träume, weniger Appetit.</p>
    <p>Sie beginnen meist 1 bis 2 Tage nach dem letzten Konsum, sind um Tag 2 bis 6 am stärksten und klingen oft in 1 bis 2 Wochen ab, bei starkem Konsum auch erst nach 3 Wochen oder später. Schlaf und Träume brauchen oft am längsten.</p>
    <p class="mut">Unangenehm, aber ein Zeichen, dass dein Körper sich umstellt.</p></div>
  <div class="card"><h2>Besser schlafen</h2><ul>
    <li>Feste Aufsteh- und Schlafenszeit, auch am Wochenende.</li>
    <li>Eine Stunde vor dem Schlafen Bildschirm aus.</li>
    <li>Ab Mittag kein Koffein, tagsüber bewegen, am besten draußen.</li>
    <li>Länger als 20 Minuten wach? Aufstehen, etwas Ruhiges tun, wieder hinlegen.</li>
    <li>Lebhafte Träume sind typisch und gehen vorbei.</li></ul>
    <p class="mut">Schlechter Schlaf ist ein häufiger Grund für Rückfälle. Nimm ihn ernst.</p></div>`;
}

const listEd = (k, title, rows, form) => `<div class="card"><h2>${title}</h2>
  ${rows.length ? `<ul class="list">${rows.map((r, i) => `<li><span class="grow">${r}</span><button class="link danger" data-a="rm" data-k="${k}" data-i="${i}">Entfernen</button></li>`).join('')}</ul>` : ''}
  <form data-f="add" data-k="${k}">${form}<p></p><button class="full">Hinzufügen</button></form></div>`;

function ich() {
  return `<h1>Ich</h1>
  ${listEd('reasons', 'Warum ich aufhöre', S.reasons.map(esc), '<input name="text" required placeholder="z. B. Wieder klar im Kopf sein">')}
  ${listEd('plans', 'Wenn-Dann-Pläne', S.plans.map(p => `Wenn <b>${esc(p.trigger)}</b>, dann ${esc(p.action)}`),
    `<label for="pt">Wenn …</label><input id="pt" name="trigger" list="trg" required placeholder="z. B. Feierabend">
     <datalist id="trg">${TRIGGERS.map(t => `<option value="${esc(t)}">`).join('')}</datalist>
     <label for="pa">dann …</label><input id="pa" name="action" required placeholder="z. B. gehe ich direkt eine Runde laufen">`)}
  ${listEd('contacts', 'Menschen, die ich anrufen kann', S.contacts.map(c => `${esc(c.name)} <span class="mut">${esc(c.phone)}</span>`),
    '<label for="cn2">Name</label><input id="cn2" name="name" required><label for="cp">Telefon</label><input id="cp" name="phone" type="tel" required>')}
  ${listEd('distractions', 'Was mir in akuten Momenten hilft', S.distractions.map(esc), '<input name="text" required placeholder="z. B. Liegestütze bis zur Erschöpfung">')}
  <form class="card" data-f="settings"><h2>Einstellungen</h2>
    <label for="sq">Aufhör-Datum</label><input type="date" id="sq" name="quitDate" value="${S.quitDate}" required>
    <label for="sc">Ausgaben pro Tag vorher (€)</label><input id="sc" name="costPerDay" inputmode="decimal" value="${String(S.costPerDay).replace('.', ',')}">
    <label for="sg">Sparziel, z. B. Schulden abbauen</label><input id="sg" name="goalLabel" value="${esc(S.goal.label)}" placeholder="z. B. Ratenkredit">
    <label for="sa">Betrag (€)</label><input id="sa" name="goalAmount" inputmode="decimal" value="${S.goal.amount || ''}">
    <p></p><button class="pri full">Speichern</button></form>
  <div class="card"><h2>Backup</h2>
    <p class="mut">Deine Daten liegen nur auf diesem Gerät. Löschst du die App vom Home-Bildschirm, sind sie weg. Letztes Backup: ${S.lastBackup ? fmtDay(S.lastBackup) : 'noch keins'}.</p>
    <button class="pri full" data-a="export">Backup sichern</button>
    <textarea id="exp" readonly hidden></textarea>
    ${importUi()}
  </div>
  <div class="card"><h2>Alles löschen</h2><p class="mut">Entfernt alle Einträge und Einstellungen von diesem Gerät.</p>
    <button class="full danger" data-a="wipe" data-confirm="Wirklich alles löschen? Nochmal tippen">Alle Daten löschen</button></div>
  <p class="mut pad">Klar · Version ${V} · keine Daten verlassen dein Gerät.</p>`;
}
const importUi = () => `<label for="imp">Backup wiederherstellen (ersetzt die aktuellen Daten)</label><input type="file" id="imp" accept=".json,application/json,text/plain">
  <details><summary>Oder Backup-Text einfügen</summary><form data-f="importText"><textarea name="json" required></textarea><p></p><button class="full">Wiederherstellen</button></form></details>`;

function start() {
  return `<h1>Willkommen bei Klar</h1>
  <p>Deine Begleitung beim Aufhören mit Cannabis. Alles bleibt auf deinem Handy, nichts wird hochgeladen.</p>
  ${standalone() ? '' : `<div class="banner">Zuerst auf den Home-Bildschirm: Teilen-Symbol → „Zum Home-Bildschirm“. Dann die App von dort öffnen und hier einrichten. Safari-Tab und App speichern getrennt.</div>`}
  <form class="card" data-f="setup">
    <label for="oq">Ab wann bist du konsumfrei?</label><input type="date" id="oq" name="quitDate" value="${today()}" required>
    <label for="oc">Wie viel hast du ungefähr pro Tag ausgegeben (€)?</label><input id="oc" name="costPerDay" inputmode="decimal" placeholder="z. B. 10">
    <label for="or1">Warum hörst du auf? Schreib es in deinen Worten.</label>
    <input id="or1" name="r1" placeholder="Grund 1"><p></p><input name="r2" placeholder="Grund 2 (optional)"><p></p><input name="r3" placeholder="Grund 3 (optional)">
    <label for="og">Wofür soll das gesparte Geld sein? (optional)</label><input id="og" name="goalLabel" placeholder="z. B. Schulden abbauen">
    <label for="oa">Betrag (€, optional)</label><input id="oa" name="goalAmount" inputmode="decimal">
    <p></p><button class="pri full">Los geht's</button></form>
  <div class="card">${importUi()}</div>`;
}

// ---------- Aktionen ----------
const nowIso = () => new Date().toISOString();
const go = h => { if (location.hash === h) render(); else location.hash = h; };
const actions = {
  before(d) { const e = { id: uid(), type: 'craving', at: nowIso(), date: today(), before: +d.n, after: null, trigger: '' }; S.entries.push(e); save(); sosS = { step: 'breathe', id: e.id }; render(); },
  step(d) { sosS.step = d.s; if (d.s === 'breathe') sosS.t0 = 0; render(); },
  trig(d) { sosS.trigger = d.v; const e = S.entries.find(x => x.id === sosS.id); if (e) { e.trigger = d.v; save(); } render(); },
  after(d) { const e = S.entries.find(x => x.id === sosS.id); if (e) { e.after = +d.n; save(); } sosS.step = 'done'; render(); },
  uncheck() { S.entries = S.entries.filter(e => !(e.type === 'checkin' && e.date === today())); save(); render(); },
  del(d) { S.entries = S.entries.filter(e => e.id !== d.id); save(); render(); },
  rm(d) { S[d.k].splice(+d.i, 1); save(); render(); },
  wipe() { try { localStorage.removeItem(KEY); } catch {} S = fresh(); go('#heute'); },
  export() {
    const json = JSON.stringify(S), name = `klar-backup-${today()}.json`;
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
function restore(text) {
  let d = null; try { d = migrate(JSON.parse(text)); } catch {}
  if (!d) return toast('Das ist kein gültiges Klar-Backup.');
  S = d; save(); toast('Backup wiederhergestellt.'); go('#heute');
}
const forms = {
  checkin(v) {
    if (!v.mood || !v.craving) return toast('Bitte Stimmung und Verlangen wählen.');
    S.entries.push({ id: uid(), type: 'checkin', at: nowIso(), date: today(), mood: +v.mood, craving: +v.craving }); save(); render();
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
    save(); toast('Gespeichert.'); render();
  },
  add(v, f) {
    const k = f.dataset.k;
    S[k].push(k === 'plans' ? { id: uid(), trigger: v.trigger.trim(), action: v.action.trim() }
      : k === 'contacts' ? { id: uid(), name: v.name.trim(), phone: v.phone.trim() } : v.text.trim());
    save(); render();
  },
  settings(v) {
    if (isDate(v.quitDate)) S.quitDate = v.quitDate;
    S.costPerDay = num(v.costPerDay); S.goal = { label: v.goalLabel.trim(), amount: num(v.goalAmount) };
    save(); toast('Gespeichert.'); render();
  },
  setup(v) {
    S.quitDate = isDate(v.quitDate) ? v.quitDate : today(); S.costPerDay = num(v.costPerDay);
    S.reasons = [v.r1, v.r2, v.r3].map(r => r.trim()).filter(Boolean);
    S.goal = { label: v.goalLabel.trim(), amount: num(v.goalAmount) }; S.setup = true;
    save(); go('#heute');
  },
  importText(v) { restore(v.json); }
};

// ---------- Rendering ----------
const views = { heute, sos, tagebuch, hilfe, ich, ausrutscher };
let cur = '', tick = 0, wake = null, day = today(), reloaded = false;
function render() {
  clearInterval(tick); wake?.release().catch(() => {}); wake = null;
  let r = location.hash.slice(1) || 'heute';
  if (!S.setup) r = 'start'; else if (!views[r]) r = 'heute';
  if (r === 'sos' && cur !== 'sos') sosS = { step: 'rate' };
  const changed = r !== cur; cur = r; day = today();
  document.body.classList.toggle('nonav', r === 'start');
  $('#view').innerHTML = (r === 'start' ? start : views[r])();
  for (const b of document.querySelectorAll('[data-w]')) b.style.width = b.dataset.w + '%';
  for (const a of document.querySelectorAll('.tabs a')) a.classList.toggle('on', a.dataset.tab === r);
  if (changed) scrollTo(0, 0);
  if (r === 'sos' && sosS.step === 'breathe') breathe();
}
function breathe() {
  const lines = [...S.reasons, 'Verlangen kommt in Wellen und geht wieder.', 'Du musst jetzt nichts entscheiden.'];
  sosS.t0 ||= Date.now();
  const upd = () => {
    const s = Math.floor((Date.now() - sosS.t0) / 1000), tm = $('#tm'), rs = $('#rs');
    if (!tm) return;
    tm.textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
    rs.textContent = lines[Math.floor(s / 8) % lines.length];
  };
  upd(); tick = setInterval(upd, 1000);
  navigator.wakeLock?.request('screen').then(l => { wake = l; }, () => {});
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3500); }

document.addEventListener('click', e => {
  const tab = e.target.closest('.tabs a');
  if (tab && tab.dataset.tab === cur) { e.preventDefault(); if (cur === 'sos') sosS = { step: 'rate' }; render(); return; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  e.preventDefault();
  if (el.dataset.confirm && !el.dataset.armed) {
    const txt = el.textContent; el.dataset.armed = '1'; el.textContent = el.dataset.confirm;
    setTimeout(() => { delete el.dataset.armed; el.textContent = txt; }, 4000); return;
  }
  actions[el.dataset.a]?.(el.dataset, el);
});
document.addEventListener('submit', e => {
  const f = e.target, fn = forms[f.dataset.f]; if (!fn) return;
  e.preventDefault(); fn(Object.fromEntries(new FormData(f)), f);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ck) { S.checklist[t.dataset.ck] = t.checked; save(); }
  if (t.id === 'imp' && t.files[0]) t.files[0].text().then(restore);
});
addEventListener('hashchange', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== day) render(); });

if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
}
navigator.storage?.persist?.().catch(() => {});
render();
}
