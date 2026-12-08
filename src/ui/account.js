// Konto-Oberfläche: Kontoleiste oben rechts (Titel und Pause), Einloggen, Registrieren, die eigene Spielstand-Datei mit
// fünf Plätzen, die Geschichte (Kapitel 1–12) und der Admin-Bereich (Spiel, Story, Benutzer, Spielstände).
import { ROLES, SYSADMIN, checkName, checkEmail, checkPassword } from '../core/accounts.js';
import { loadFile, writeFile, deleteFile, allFiles, snapProgress, fileProgress, latest } from '../game/saves.js';
import { HISTORY, SUMMARY } from '../chapters/history.js';
import { progressOf, bestOf } from '../game/progress.js';
import { DIFFICULTIES } from '../game/help.js';
import { renderSolutions } from './solutions.js';
import { detectDevice, logRegistration, pingServer, listRegistrations, deleteRegistration, getAdminKey, setAdminKey, startPresence } from '../core/reglog.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (root, sel) => root.querySelector(sel);
const when = (t) => (t ? new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–');
const mins = (s) => { const m = Math.floor((s || 0) / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
const pct = (v) => `<span class="pg-pill${v >= 100 ? ' full' : ''}">${v} %</span>`;
/** Panels, bei denen die Kontoleiste sichtbar bleibt. */
const ACCT_PANELS = new Set(['pause', 'slots', 'progress', 'needacct', 'login', 'register', 'admin', 'history', 'settings', 'controls', 'about', 'chapters']);

export function installAccountUI(UI) {
  const P = UI.prototype;

  /* ------------------------------------------------------------ Kontoleiste */
  P.setupAccount = function () {
    const bar = document.createElement('div');
    bar.id = 'acct';
    bar.className = 'acct hidden';
    this.root.appendChild(bar);
    this.el.acct = bar;
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-acct]');
      if (b) this.acctAction(b.dataset.acct);
    });
    this.game.accounts.onChange(() => { this.renderAcct(); this.refreshTitle?.(); });
    // Lebenszeichen an den Server, solange jemand eingeloggt ist (Admin → Benutzer: online/offline)
    startPresence(this.game.accounts);
    this.renderAcct();
  };

  P.renderAcct = function () {
    const a = this.game.accounts, u = a.current(), bar = this.el.acct;
    if (!bar) return;
    bar.innerHTML = u
      ? `<span class="acct-u"><b>${esc(u.name)}</b><em class="role-${u.role}">${esc(ROLES[u.role])}</em></span>${a.isAdmin() ? '<button data-acct="admin" class="acct-admin">Admin</button>' : ''}<button data-acct="logout">Abmelden</button>`
      : '<button data-acct="login">Einloggen</button><button data-acct="register" class="acct-reg">Registrieren</button>';
  };

  /** Sichtbar im Hauptmenü und in Pause/Menüfenstern, nicht im laufenden Spiel. */
  P.updateAcctVisibility = function () {
    const titleOn = this.el.title && !this.el.title.classList.contains('hidden');
    const introOn = this.el.intro && !this.el.intro.classList.contains('hidden');
    const show = !introOn && (titleOn || (this.panel && ACCT_PANELS.has(this.panel.kind)));
    this.el.acct?.classList.toggle('hidden', !show);
    this.root.classList.toggle('acct-on', show);
  };

  P.acctAction = function (a) {
    const back = this.panelBack();
    if (a === 'login') this.openLogin(back);
    else if (a === 'register') this.openRegister(back);
    else if (a === 'admin') this.openAdmin(back);
    else if (a === 'logout') {
      const g = this.game, name = g.accounts.current()?.name;
      const inGame = ['paused', 'ui', 'play'].includes(g.state);
      // Ohne Konto kann man nicht spielen: laufendes Spiel in die eigene Datei sichern, dann ins Hauptmenü
      if (inGame) g.autosave();
      g.accounts.logout();
      if (inGame) {
        this.closePanel(true);
        g.audio.setVolumes({ master: g.settings.master });
        g.toTitle();
      }
      this.notify(`${name} abgemeldet.${inGame ? ' Dein Spiel wurde gespeichert.' : ''}`);
    }
  };

  /** Wohin „Zurück“ führt: ins Pausenmenü, wenn das Spiel läuft, sonst zum Titel. */
  P.panelBack = function () {
    const st = this.game.state;
    return st === 'paused' || st === 'ui' ? () => this.openPause() : () => this.closePanel(true);
  };

  /** Das Fenster eines Formulars: Eingaben, Fehlerzeile, Absenden. */
  P.formPanel = function (kind, title, kicker, fields, submitLabel, onSubmit, back, foot = '') {
    const wrap = this.modal(kind, `
      <div class="panel-head"><div><div class="panel-kicker">${esc(kicker)}</div><div class="panel-title">${esc(title)}</div></div><button class="btn-x" type="button">✕</button></div>
      <form class="acc-form" novalidate>
        ${fields.map((f) => `<label class="acc-f"><span>${esc(f.label)}</span><input name="${f.name}" type="${f.type || 'text'}" autocomplete="${f.ac || 'off'}" maxlength="${f.max || 128}" spellcheck="false" ${f.pattern ? `pattern="${f.pattern}"` : ''}><small class="acc-h">${esc(f.hint || '')}</small></label>`).join('')}
        <div class="acc-err" role="alert"></div>
        <div class="acc-row"><button class="btn back" type="button">Zurück</button><button class="btn primary acc-go" type="submit">${esc(submitLabel)}</button></div>
        ${foot ? `<div class="acc-foot">${foot}</div>` : ''}
      </form>`, false);
    const form = $(wrap, 'form'), err = $(wrap, '.acc-err'), go = $(wrap, '.acc-go');
    const close = () => back();
    wrap.querySelectorAll('.btn-x, .back').forEach((b) => b.addEventListener('click', close));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(fields.map((f) => [f.name, form.elements[f.name].value]));
      err.textContent = '';
      go.disabled = true;
      try { await onSubmit(v, form, err); } catch (x) { err.textContent = x.message || String(x); } finally { go.disabled = false; }
    });
    this.open(kind, wrap, (e) => { if (e.code === 'Escape') { close(); return true; } return false; });
    setTimeout(() => form.elements[fields[0].name]?.focus(), 30);
    return { wrap, form, err };
  };

  P.openLogin = function (back = this.panelBack()) {
    const { wrap } = this.formPanel('login', 'Einloggen', 'Konto', [
      { name: 'name', label: 'Benutzername oder E-Mail', ac: 'username', max: 120 },
      { name: 'pw', label: 'Passwort', type: 'password', ac: 'current-password' },
    ], 'Einloggen', async (v) => {
      const u = await this.game.accounts.login(v.name, v.pw);
      this.notify(`Willkommen zurück, ${u.name}.`, 'item');
      back();
    }, back, 'Noch kein Konto? <button type="button" class="linkbtn" data-sw="1">Registrieren</button>');
    $(wrap, '[data-sw]').addEventListener('click', () => this.openRegister(back));
  };

  P.openRegister = function (back = this.panelBack()) {
    const { wrap, form } = this.formPanel('register', 'Registrieren', 'Neues Konto', [
      { name: 'name', label: 'Benutzername', ac: 'username', max: 16, hint: '8–16 Zeichen, Buchstaben und Ziffern, nicht nur Ziffern' },
      { name: 'email', label: 'E-Mail-Adresse', type: 'email', ac: 'email', max: 120 },
      { name: 'pw', label: 'Passwort', type: 'password', ac: 'new-password', hint: 'mindestens 8 Zeichen' },
      { name: 'pw2', label: 'Passwort wiederholen', type: 'password', ac: 'new-password' },
    ], 'Konto anlegen', async (v) => {
      if (v.pw !== v.pw2) throw new Error('Die Passwörter stimmen nicht überein.');
      const a = this.game.accounts;
      const u = await a.register(v.name, v.email, v.pw);
      // Betriebssystem/Browser am Konto merken und die Registrierung an den Server melden (IP sieht nur der Server).
      // Läuft im Hintergrund: ohne Server oder PHP geht die Registrierung trotzdem.
      detectDevice().then((dev) => {
        a.setMeta(u.id, dev);
        return logRegistration({ name: u.name, email: u.email, ...dev }).then((ip) => { if (ip) a.setMeta(u.id, { ip }); });
      }).catch(() => {});
      this.notify(`Konto ${u.name} angelegt${u.role === 'sysadmin' ? ' · Status: Sysadmin' : ''}. Deine Spielstände liegen ab jetzt in deiner eigenen Datei.`, 'item');
      back();
    }, back, 'Das Konto und deine Spielstand-Datei liegen in diesem Browser. Passwörter werden nur verschlüsselt (gehasht) gespeichert. Bei der Registrierung werden Benutzername, E-Mail-Adresse, IP-Adresse, Betriebssystem und Browser an den Betreiber dieser Seite übermittelt. <button type="button" class="linkbtn" data-sw="1">Schon registriert? Einloggen</button>');
    $(wrap, '[data-sw]').addEventListener('click', () => this.openLogin(back));
    // Sofortige Hinweise beim Tippen
    const live = (name, fn) => form.elements[name].addEventListener('input', (e) => {
      const msg = e.target.value ? fn(e.target.value.trim()) : '';
      const h = e.target.parentElement.querySelector('.acc-h');
      h.textContent = msg || (name === 'name' ? '8–16 Zeichen, Buchstaben und Ziffern, nicht nur Ziffern' : name === 'pw' ? 'mindestens 8 Zeichen' : '');
      h.classList.toggle('bad', !!msg);
    });
    live('name', checkName);
    live('email', checkEmail);
    live('pw', checkPassword);
  };

  /** Ohne Konto kein Spiel: Hinweis mit Registrieren / Einloggen. */
  P.needAccount = function () {
    const back = () => this.closePanel(true);
    const wrap = this.modal('needacct', `
      <div class="panel-head"><div><div class="panel-kicker">Konto</div><div class="panel-title">Konto erforderlich</div></div><button class="btn-x" type="button">✕</button></div>
      <div class="na-text">Du musst dir erst einen Account erstellen um das Spiel spielen zu können.</div>
      <div class="acc-row na-row"><button class="btn back" type="button">Zurück</button><button class="btn" data-n="login" type="button">Einloggen</button><button class="btn primary" data-n="register" type="button">Account erstellen</button></div>`, false);
    wrap.querySelectorAll('.btn-x, .back').forEach((b) => b.addEventListener('click', back));
    wrap.querySelector('[data-n="login"]').addEventListener('click', () => this.openLogin(back));
    wrap.querySelector('[data-n="register"]').addEventListener('click', () => this.openRegister(back));
    this.open('needacct', wrap, (e) => { if (e.code === 'Escape') { back(); return true; } return false; });
  };

  /* ------------------------------------------------------------ Schwierigkeitsgrad */
  /** Vor jedem neuen Spiel: Leicht (mit Tipps und blauer Markierung) oder Mittel. Maus darüber zeigt die Info. */
  P.openDifficulty = function (onPick, sub = 'Neues Spiel') {
    const keys = ['easy', 'normal', 'hard'];
    const sub2 = { easy: 'Mit Tipps und blauer Markierung', normal: 'Der bisherige Schwierigkeitsgrad', hard: 'Ohne Markierungen, alles selbst entdecken' };
    const hint = 'Fahr mit der Maus über einen Schwierigkeitsgrad, um mehr darüber zu erfahren.';
    const wrap = this.modal('difficulty', `
      <div class="panel-head"><div><div class="panel-kicker">${esc(sub)}</div><div class="panel-title">Schwierigkeitsgrad</div></div><button class="btn-x" type="button">✕</button></div>
      <div class="df-opts">${keys.map((k, i) => `<button class="df-opt df-${k}" data-k="${k}" type="button"><b>${i + 1}</b><span class="df-name">${esc(DIFFICULTIES[k].name)}</span><small>${esc(sub2[k])}</small></button>`).join('')}</div>
      <div class="df-info"><div class="df-info-t"></div><div class="df-info-x">${esc(hint)}</div></div>
      <div class="panel-foot">1, 2 oder 3 wählt · Esc: zurück</div>`);
    const it = $(wrap, '.df-info-t'), ix = $(wrap, '.df-info-x'), info = $(wrap, '.df-info');
    const show = (k) => {
      info.classList.toggle('on', !!k);
      info.classList.toggle('easy', k === 'easy');
      info.classList.toggle('hard', k === 'hard');
      it.textContent = k ? DIFFICULTIES[k].name : '';
      ix.textContent = k ? DIFFICULTIES[k].info : hint;
    };
    const pick = (k) => { this.closePanel(true); onPick(k); };
    wrap.querySelectorAll('.df-opt').forEach((b) => {
      b.addEventListener('mouseenter', () => show(b.dataset.k));
      b.addEventListener('focus', () => show(b.dataset.k));
      b.addEventListener('mouseleave', () => show(null));
      b.addEventListener('click', () => pick(b.dataset.k));
    });
    this.open('difficulty', wrap, (e) => {
      const m = /^(Digit|Numpad)([123])$/.exec(e.code);
      if (m) { pick(keys[+m[2] - 1]); return true; }
      return false;
    });
  };

  /* ------------------------------------------------------------ Spielstände */
  /** Die eigene Datei: fünf Plätze. mode = 'save' | 'load'. */
  P.openSlots = function (mode, back = this.panelBack()) {
    const g = this.game, a = g.accounts, owner = a.owner(), u = a.current();
    let ask = null; // offene Rückfrage: { yes }
    const wrap = this.modal('slots', `
      <div class="panel-head"><div><div class="panel-kicker">${u ? `Datei von ${esc(u.name)}` : 'Gast-Datei · ohne Konto'}</div><div class="panel-title">${mode === 'save' ? 'Spiel speichern' : 'Spielstand laden'}</div></div><button class="btn-x" type="button">✕</button></div>
      <div class="sl-total"></div>
      <div class="sl-list"></div>
      ${u ? '' : '<div class="sl-note">Ohne Konto teilen sich alle Gäste dieses Browsers eine Datei. <button type="button" class="linkbtn" data-a="reg">Registrieren</button> oder <button type="button" class="linkbtn" data-a="login">einloggen</button>, dann bekommst du deine eigene.</div>'}
      <div class="panel-foot"><span class="sl-hint">${mode === 'save' ? '1–5 wählt einen Platz · ein belegter Platz wird erst nach Rückfrage überschrieben' : '1–5 lädt einen Platz · A lädt den automatischen Speicherstand'}</span><button class="btn back" type="button">Zurück</button></div>
      <div class="sl-ask hidden" role="dialog" aria-modal="true"><div class="sl-ask-box"><p></p><div class="acc-row"><button class="btn back" data-ask="no" type="button">Nein</button><button class="btn primary" data-ask="yes" type="button">Ja</button></div><small>J / Enter = Ja · N / Esc = Nein</small></div></div>`, false);
    const list = $(wrap, '.sl-list'), askEl = $(wrap, '.sl-ask');
    const openAsk = (text, yes) => { ask = { yes }; $(askEl, 'p').textContent = text; askEl.classList.remove('hidden'); };
    const closeAsk = (ok) => { const q = ask; ask = null; askEl.classList.add('hidden'); if (ok && q) q.yes(); };
    askEl.addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) closeAsk(b.dataset.ask === 'yes'); });
    // Schwierigkeitsgrad eines Spielstands (eigene Zeile) und Autospeichern an/aus (gilt, sobald dieser Stand geladen wird)
    const diffLine = (flags) => `<small class="sl-diff">Schwierigkeitsgrad: <em class="df-${flags?.diff || 'normal'}">${esc(DIFFICULTIES[flags?.diff || 'normal']?.name || 'Mittel')}</em></small>`;
    const autoField = (i, flags) => {
      const on = !flags?.noAuto;
      return `<div class="sl-auto"><span>Autospeichern</span><div class="sl-tg" role="group" aria-label="Autospeichern"><button type="button" data-auto="${i}" data-v="on" class="${on ? 'on' : ''}" aria-pressed="${on}">an</button><button type="button" data-auto="${i}" data-v="off" class="${on ? '' : 'on'}" aria-pressed="${!on}">aus</button></div></div>`;
    };
    // Kopfzeile: Kapitel links, Datum/Uhrzeit und Spielzeit rechts daneben
    const head = (title, t, play) => `<div class="sl-head"><b>${title}</b><span class="sl-when">${when(t)}<br>Spielzeit ${mins(play)}</span></div>`;
    const render = () => {
      const f = loadFile(owner);
      const rows = f.slots.map((s, i) => {
        const k = 's' + i;
        const info = s ? `${head(`Kapitel ${s.chapter} · ${esc(g.story.ROADMAP[s.chapter - 1]?.[0] || '')}`, s.t, s.playTime)}<small>${pct(snapProgress(s.snap).total)} ${esc(s.label || 'Gespeichert')}</small>${diffLine(s.snap?.flags)}${autoField(i, s.snap?.flags)}` : '<b class="sl-empty">Leer</b><small>Noch kein Spielstand</small>';
        const act = mode === 'save'
          ? `<button class="btn sl-go" data-k="${k}" type="button">${s ? 'Überschreiben' : 'Speichern'}</button>`
          : `<button class="btn sl-go" data-k="${k}" type="button" ${s ? '' : 'disabled'}>Laden</button>`;
        const del = s ? `<button class="btn-x sl-del" data-d="${i}" type="button" title="Platz leeren">🗑</button>` : '<span></span>';
        return `<div class="sl-row"><span class="sl-no">${i + 1}</span><span class="sl-i">${info}</span>${act}${del}</div>`;
      });
      if (mode === 'load') {
        // Der automatische Speicherstand steht beim Laden ganz oben
        const au = f.auto;
        rows.unshift(`<div class="sl-row auto"><span class="sl-no">A</span><span class="sl-i">${au ? `${head(`Kapitel ${au.flags?.chapter || 1} · ${esc(g.story.ROADMAP[(au.flags?.chapter || 1) - 1]?.[0] || '')}`, au.t, au.playTime)}<small>${pct(snapProgress(au).total)} Automatisch gespeichert</small>${diffLine(au.flags)}` : '<b class="sl-empty">Automatisch</b><small>Noch nichts gespeichert</small>'}</span><button class="btn sl-go" data-k="auto" type="button" ${au ? '' : 'disabled'}>Laden</button>${au ? '<button class="btn-x sl-del" data-d="auto" type="button" title="Automatischen Spielstand löschen">🗑</button>' : '<span></span>'}</div>`);
      }
      list.innerHTML = rows.join('');
      const tp = fileProgress(f).total;
      $(wrap, '.sl-total').innerHTML = `<span>Spielfortschritt gesamt</span><div class="pg-bar"><i style="width:${tp}%"></i></div><b>${tp} %</b>`;
    };
    const doSave = (i) => {
      const ok = g.saveSlot(i);
      render();
      this.notify(ok ? `Gespeichert auf Platz ${i + 1}.` : 'Speichern fehlgeschlagen: Der Browser-Speicher ist voll oder gesperrt.', ok ? 'item' : 'warn');
    };
    const pick = (k) => {
      const f = loadFile(owner);
      if (k === 'auto') { if (f.auto) this.loadSnap(f.auto); return; }
      const i = +k.slice(1), s = f.slots[i];
      if (mode === 'load') { if (s) this.loadSnap(s.snap); return; }
      if (s) openAsk('Möchtest du den Spielstand wirklich überschreiben?', () => doSave(i));
      else doSave(i);
    };
    const del = (i) => {
      if (i === 'auto') {
        openAsk('Möchtest du den automatischen Spielstand wirklich löschen?', () => {
          const f = loadFile(owner);
          f.auto = null;
          writeFile(owner, f);
          render();
          this.notify('Automatischer Spielstand gelöscht.');
        });
        return;
      }
      openAsk(`Möchtest du den Spielstand auf Platz ${i + 1} wirklich löschen?`, () => {
        const f = loadFile(owner);
        f.slots[i] = null;
        writeFile(owner, f);
        render();
        this.notify(`Platz ${i + 1} geleert.`);
      });
    };
    // Autospeichern an/aus für einen gespeicherten Stand: wird beim Laden dieses Stands wirksam
    const setAuto = (i, on) => {
      const f = loadFile(owner), s = f.slots[i];
      if (!s?.snap) return;
      s.snap.flags = s.snap.flags || {};
      if (on) delete s.snap.flags.noAuto; else s.snap.flags.noAuto = true;
      writeFile(owner, f);
      render();
      this.notify(`Platz ${i + 1}: Autospeichern ${on ? 'an' : 'aus'}.`);
    };
    list.addEventListener('click', (e) => {
      const b = e.target.closest('.sl-go'), d = e.target.closest('.sl-del'), t = e.target.closest('[data-auto]');
      if (t) { if (!t.classList.contains('on')) setAuto(+t.dataset.auto, t.dataset.v === 'on'); }
      else if (b) pick(b.dataset.k);
      else if (d) del(d.dataset.d === 'auto' ? 'auto' : +d.dataset.d);
    });
    wrap.querySelectorAll('.panel-head .btn-x, .panel-foot .back').forEach((b) => b.addEventListener('click', () => back()));
    wrap.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => (b.dataset.a === 'reg' ? this.openRegister(() => this.openSlots(mode, back)) : this.openLogin(() => this.openSlots(mode, back)))));
    render();
    this.open('slots', wrap, (e) => {
      if (ask) {
        if (e.code === 'KeyJ' || e.code === 'Enter' || e.code === 'NumpadEnter') { closeAsk(true); return true; }
        if (e.code === 'KeyN' || e.code === 'Escape') { closeAsk(false); return true; }
        return true;
      }
      const m = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
      if (m) { pick('s' + (+m[1] - 1)); return true; }
      if (e.code === 'KeyA' && mode === 'load') { pick('auto'); return true; }
      if (e.code === 'Escape') { back(); return true; }
      return false;
    });
  };

  /** Spielstand laden: aus dem Titel oder aus der Pause. */
  P.loadSnap = function (snap) {
    const g = this.game, fromTitle = g.state === 'title';
    this.closePanel(true);
    if (fromTitle) { g.loadFromTitle(snap); return; }
    g.apply(snap);
    g.onPanel(false);
    this.notify('Spielstand geladen.');
  };

  /* ------------------------------------------------------------ Fortschritt */
  /** Fortschritt der eigenen Datei: gesamt oben, darunter jedes Kapitel. */
  P.openProgress = function (back = this.panelBack()) {
    const g = this.game, a = g.accounts, u = a.current();
    const f = loadFile(a.owner()), live = ['play', 'paused', 'ui'].includes(g.state);
    const pr = live ? bestOf([fileProgress(f), progressOf(g.flags)]) : fileProgress(f), done = pr.total >= 100;
    // Das Kapitel, in dem man gerade steht, gilt auch bei 0 % als begonnen
    const curCh = live ? g.flags.chapter || 1 : latest(f)?.flags?.chapter || 0;
    const started = (c, i) => c > 0 || i + 1 === curCh;
    const wrap = this.modal('progress', `
      <div class="panel-head"><div><div class="panel-title">Fortschritt</div><div class="pg-sub">Wie weit du im Spiel bist · ${u ? `Datei von ${esc(u.name)}` : 'Gast-Datei (ohne Konto)'}</div></div><button class="btn-x" type="button">✕</button></div>
      <div class="pg-top${done ? ' full' : ''}">
        <div class="pg-big">${pr.total}<small>%</small></div>
        <div class="pg-tx"><b>${done ? 'Spiel komplett beendet' : 'Gesamtfortschritt'}</b><div class="pg-bar big"><i style="width:${pr.total}%"></i></div><small>${pr.chapters.filter((c) => c >= 100).length} von 12 Kapiteln abgeschlossen${done ? ' · alle Kapitel durchgespielt' : ' · bei 100 % ist das Spiel durchgespielt'}</small></div>
      </div>
      <div class="pg-list">${pr.chapters.map((c, i) => `<div class="pg-row${c >= 100 ? ' full' : started(c, i) ? ' part' : ''}"><span class="ch-no">${String(i + 1).padStart(2, '0')}</span><span class="pg-t">${esc(g.story.ROADMAP[i][0])}<small>${c >= 100 ? 'abgeschlossen' : started(c, i) ? 'begonnen' : 'noch nicht gespielt'}</small></span><div class="pg-bar"><i style="width:${c}%"></i></div><b>${c} %</b></div>`).join('')}</div>
      <div class="panel-foot"><span class="sl-hint">Bester Stand aus deinen Spielständen${live ? ' und dem laufenden Spiel' : ''} · je Kapitel nach erreichten Abschnitten</span><button class="btn back" type="button">Zurück</button></div>`, false);
    wrap.querySelectorAll('.btn-x, .back').forEach((b) => b.addEventListener('click', () => back()));
    this.open('progress', wrap, (e) => { if (e.code === 'Escape') { back(); return true; } return false; });
  };

  /* ------------------------------------------------------------ Geschichte */
  P.openHistory = function (back = this.panelBack()) {
    let sel = 0;
    // Kapitel 1–12, darunter „* Zusammenfassung“: die ganze Geschichte in einem Text
    const ENTRIES = [...HISTORY.map((h) => ({ ...h, kicker: `Kapitel ${h.no} · ${h.place}` })), { ...SUMMARY, no: '*', kicker: SUMMARY.place, sum: true }];
    const wrap = this.modal('history', `
      <div class="panel-head"><div><div class="panel-kicker">ABYSSAL: THE LOST SIGNAL</div><div class="panel-title">Die Geschichte</div></div><button class="btn-x" type="button">✕</button></div>
      <div class="hs-body"><div class="hs-list">${ENTRIES.map((h, i) => `<button class="hs-item${h.sum ? ' hs-sum' : ''}" data-i="${i}" type="button"><span class="ch-no">${h.sum ? '*' : String(h.no).padStart(2, '0')}</span><span>${esc(h.title)}<small>${esc(h.sum ? 'Kapitel 1–12' : h.place)}</small></span></button>`).join('')}</div><article class="hs-text"></article></div>
      <div class="panel-foot"><span>Enthält die ganze Handlung · ↑ ↓ blättern · Esc schließt</span><button class="btn back" type="button">Zurück</button></div>`, false);
    const text = $(wrap, '.hs-text'), items = [...wrap.querySelectorAll('.hs-item')];
    const show = (i) => {
      sel = (i + ENTRIES.length) % ENTRIES.length;
      const h = ENTRIES[sel];
      items.forEach((b, k) => b.classList.toggle('sel', k === sel));
      // Absatz (Text), Zwischenüberschrift { h }, Einstieg { lead } oder Liste { list: [[Begriff, Erklärung]] }
      const block = (p) => typeof p === 'string' ? `<p>${esc(p)}</p>`
        : p.h ? `<h3>${esc(p.h)}${p.sub ? ` <small>${esc(p.sub)}</small>` : ''}</h3>`
        : p.lead ? `<p class="hs-lead">${esc(p.lead)}</p>`
        : `<ul class="hs-ul">${p.list.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join('')}</ul>`;
      text.innerHTML = `<div class="hs-k">${esc(h.kicker)}</div><h2>${esc(h.title)}</h2>${h.text.map(block).join('')}`;
      text.scrollTop = 0;
      items[sel].scrollIntoView({ block: 'nearest' });
    };
    items.forEach((b) => b.addEventListener('click', () => show(+b.dataset.i)));
    wrap.querySelectorAll('.btn-x, .back').forEach((b) => b.addEventListener('click', () => back()));
    show(0);
    this.open('history', wrap, (e) => {
      if (e.code === 'ArrowDown' || e.code === 'ArrowRight') { show(sel + 1); return true; }
      if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') { show(sel - 1); return true; }
      if (e.code === 'Escape') { back(); return true; }
      return false;
    });
  };

  /* ------------------------------------------------------------ Admin */
  P.openAdmin = function (back = this.panelBack(), tab = 'game') {
    const g = this.game, a = g.accounts;
    if (!a.isAdmin()) { this.notify('Nur für Admins.', 'warn'); return; }
    const inGame = () => ['paused', 'ui', 'play'].includes(g.state);
    const wrap = this.modal('admin', `
      <div class="panel-head"><div><div class="panel-kicker">${esc(ROLES[a.role()])} · ${esc(a.current().name)}</div><div class="panel-title">Admin-Bereich</div></div><button class="btn-x" type="button">✕</button></div>
      <div class="mgmt-tabs">${[['game', 'Spiel'], ['story', 'Story'], ['users', 'Benutzer'], ['saves', 'Spielstände'], ['solutions', 'Lösungen']].map(([k, l]) => `<button type="button" data-t="${k}">${l}</button>`).join('')}</div>
      <div class="mgmt-body"></div>
      <div class="panel-foot"><span class="mgmt-msg"></span><button class="btn back" type="button">Zurück</button></div>`, false);
    const body = $(wrap, '.mgmt-body'), msg = $(wrap, '.mgmt-msg');
    const say = (t) => { msg.textContent = t; };
    const confirm = { k: null };
    const ask = (k) => { if (confirm.k === k) { confirm.k = null; return true; } confirm.k = k; return false; };

    // Eine Benutzerkarte: Kopfzeile (Name, Rolle, Status, Zeit) und darunter beschriftete Felder, die bei wenig Platz
    // in die nächste Zeile rutschen. Knöpfe rechts. Passt so in jede Fensterbreite, ohne seitliches Scrollen.
    const userCard = (o) => {
      const role = o.role ? `<span class="mgmt-badge role-${o.role}">${esc(ROLES[o.role])}</span>` : '';
      const state = o.banned ? '<span class="mgmt-badge ban">gesperrt</span>' : '';
      const fields = o.fields.map(([k, v]) => `<span class="mgmt-kv"><i>${esc(k)}</i>${esc(v || '–')}</span>`).join('');
      return `<div class="mgmt-u${o.banned ? ' ban' : ''}"${o.title ? ` title="${esc(o.title)}"` : ''}>
        <div class="mgmt-uh"><b>${esc(o.name)}</b>${o.me ? '<em>(du)</em>' : ''}${role}${state}${o.when ? `<span class="mgmt-when">${o.when}</span>` : ''}</div>
        <div class="mgmt-uf">${fields}${o.online == null ? '' : `<span class="mgmt-on ${o.online ? 'on' : 'off'}">${o.online ? 'online' : 'offline'}</span>`}</div>
        ${o.acts ? `<div class="mgmt-act">${o.acts}</div>` : ''}
      </div>`;
    };
    // Registrierungen auf dem Server (api/register-log.php): Status, Admin-Schlüssel, Liste aller Geräte
    const srv = { loaded: false, busy: false, ping: null, list: null, timer: 0 };
    /** Anwesenheit eines Namens vom Server: { online, last } oder null (kein Server, kein Schlüssel, nie online). */
    const pres = (name) => (srv.list?.ok ? srv.list.presence?.[String(name).toLowerCase()] || null : null);
    const renderSrv = () => {
      const el = body.querySelector('.mgmt-srv');
      if (!el) return;
      const p = srv.ping, l = srv.list, key = getAdminKey();
      let status, inner = '';
      if (srv.busy && !p) status = '<span class="mgmt-st">Verbinde mit dem Server …</span>';
      else if (!p || p.offline) status = `<span class="mgmt-st bad">Server nicht erreichbar${p?.error ? ' (' + esc(p.error) + ')' : ''}.</span>`;
      else if (p.noPhp) status = '<span class="mgmt-st bad">PHP läuft auf diesem Server nicht (oder api/register-log.php fehlt). Ohne PHP werden keine Registrierungen gespeichert.</span>';
      else {
        status = `<span class="mgmt-st good">PHP ${esc(p.php || '')} läuft${p.writable ? '' : ' · <b>Datenordner nicht beschreibbar</b> (api/data braucht Schreibrechte)'}${p.keySet ? '' : ' · <b>kein Admin-Schlüssel eingerichtet</b>'}</span>`;
        if (!key || l?.status === 403) {
          inner = `<form class="mgmt-keyf"><label>Admin-Schlüssel<input name="key" type="password" autocomplete="off" spellcheck="false" placeholder="xxxxxx-xxxxxx-xxxxxx-xxxxxx"></label><button class="btn primary" data-srv="savekey" type="submit">Anzeigen</button></form>
            ${l?.status === 403 ? '<p class="mgmt-note bad">Der Schlüssel stimmt nicht.</p>' : '<p class="mgmt-note">Der Schlüssel schützt E-Mail- und IP-Adressen; er wird nur in diesem Browser gemerkt.</p>'}`;
        } else if (l?.ok) {
          const cards = l.entries.map((e) => userCard({
            name: e.name, when: when(e.t), title: e.ua || '', online: !!pres(e.name)?.online,
            acts: `<button class="btn danger" data-srvdel="${esc(e.id)}">${confirm.k === 'srv' + e.id ? 'Wirklich?' : 'Löschen'}</button>`,
            fields: [['E-Mail', e.email], ['IP', e.ip], ['System', e.os], ['Browser', e.browser], ['Zuletzt', pres(e.name)?.last ? when(pres(e.name).last) : '–']],
          })).join('');
          inner = `<div class="mgmt-ulist">${cards || '<p class="mgmt-note">Noch keine Registrierungen.</p>'}</div>`;
        } else if (l) inner = `<p class="mgmt-note bad">${esc(l.error || 'Liste konnte nicht geladen werden.')}</p>`;
      }
      const n = srv.list?.ok ? ` (${srv.list.entries.length})` : '';
      el.innerHTML = `<h3>Registrierungen auf dem Server · alle Geräte${n}</h3><div class="mgmt-srvbar">${status}<span class="mgmt-sp"></span>${p && !p.noPhp && !p.offline && key ? '<button class="btn" data-srv="forget" type="button">Schlüssel vergessen</button>' : ''}<button class="btn" data-srv="reload" type="button">Aktualisieren</button></div>${inner}`;
    };
    const loadSrv = async () => {
      srv.busy = true; renderSrv();
      srv.ping = await pingServer();
      const key = getAdminKey();
      srv.list = srv.ping.ok && key ? await listRegistrations(key) : null;
      srv.busy = false; srv.loaded = true;
      // Ganzen Reiter neu zeichnen: auch die Konten dieses Browsers zeigen dann online/offline vom Server
      if (tab === 'users' && document.body.contains(wrap)) tabs.users(); else renderSrv();
    };
    const tabs = {
      game: () => {
        const play = inGame();
        body.innerHTML = `
          <section><h3>Spielerin</h3><div class="mgmt-grid">
            <label class="tog"><input type="checkbox" data-x="god" ${g.god ? 'checked' : ''}>Unverwundbar (kein Schaden, kein Tod)</label>
            <button class="btn" data-x="heal" ${play ? '' : 'disabled'}>Vitalität, O₂, Akku und Erinnerung auffüllen</button>
            <button class="btn" data-x="goal" ${play && g.mission.state.marker ? '' : 'disabled'}>Zum aktuellen Ziel teleportieren</button>
            <button class="btn" data-x="map" ${play ? '' : 'disabled'}>Karte aller Ebenen aufdecken</button>
          </div></section>
          <section><h3>Gegenstände</h3><div class="mgmt-grid">${['medkit', 'flare', 'keycardB', 'repairtool', 'tracker', 'dosimeter', 'corecard', 'domecard', 'kellercard', 'recorder'].map((id) => `<button class="btn" data-give="${id}" ${play ? '' : 'disabled'}>+ ${esc(g.itemName(id))}</button>`).join('')}</div></section>
          ${a.isSys() ? `<section><h3>Kapitel starten</h3><div class="mgmt-ch">${g.story.ROADMAP.map(([t], i) => `<button class="btn" data-ch="${i + 1}">${i + 1} · ${esc(t)}</button>`).join('')}</div></section>` : ''}
          ${play ? '' : '<p class="mgmt-note">Teleport, Auffüllen, Karte und Gegenstände gehen im laufenden Spiel (über das Pausenmenü).</p>'}`;
        body.onchange = (e) => { if (e.target.dataset.x === 'god') { g.god = e.target.checked; say(g.god ? 'Unverwundbar an.' : 'Unverwundbar aus.'); } };
        body.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b || b.disabled) return;
          if (b.dataset.x === 'heal') { g.adminHeal(); say('Aufgefüllt.'); }
          if (b.dataset.x === 'goal') say(g.adminGoal() ? 'Am Ziel.' : 'Kein Ziel auf dieser Ebene.');
          if (b.dataset.x === 'map') { g.adminRevealMap(); say('Karte aufgedeckt.'); }
          if (b.dataset.give) { g.addItem(b.dataset.give); say(`${g.itemName(b.dataset.give)} erhalten.`); }
          if (b.dataset.ch) { this.closePanel(true); g.ui.hideTitle(); g.adminStartChapter(+b.dataset.ch); }
        };
      },
      story: () => {
        const f = g.flags, T = g.story.TENDENCIES;
        const decs = Object.entries(g.story.DECISIONS);
        const tend = g.story.tendency(f);
        body.innerHTML = `
          <section><h3>Entscheidungen</h3><p class="mgmt-note">Ändert die Entscheidungen im aktuellen Spiel; die Tendenz wird daraus neu berechnet.</p>
          <div class="mgmt-decs">${decs.map(([k, d]) => `<label><span>Kap. ${d.chapter} · ${esc(d.title)}</span><select data-dec="${k}"><option value="">– offen –</option>${d.options.map((o) => `<option value="${o.id}" ${f['dec_' + k] === o.id ? 'selected' : ''}>${esc(o.label)} (${esc(T[o.id]?.name || o.id)})</option>`).join('')}</select></label>`).join('')}</div>
          <div class="mgmt-row"><button class="btn" data-all="truth">Alle: Wahrheit</button><button class="btn" data-all="contain">Alle: Eindämmung</button><button class="btn" data-all="awake">Alle: Erwachen</button><button class="btn" data-all="">Alle offen</button></div>
          <div class="mgmt-tend">Tendenz: <b>${esc(tend ? tend.name : '–')}</b> · ${['truth', 'contain', 'awake'].map((k) => `${esc(T[k].name)} ${f['tend_' + k] || 0}`).join(' · ')}</div></section>
          <section><h3>Enden ansehen</h3><div class="mgmt-row">${Object.entries(g.story.ENDINGS).map(([k, E]) => `<button class="btn" data-end="${k}">${esc(E.title)}</button>`).join('')}</div></section>`;
        body.onchange = (e) => {
          const s = e.target.closest('select[data-dec]');
          if (!s) return;
          g.adminSetDecision(s.dataset.dec, s.value || null);
          tabs.story();
          say('Entscheidung gesetzt.');
        };
        body.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          if (b.dataset.all != null) { for (const [k] of decs) g.adminSetDecision(k, b.dataset.all || null); tabs.story(); say('Alle Entscheidungen gesetzt.'); }
          if (b.dataset.end) { this.closePanel(true); g.adminShowEnding(b.dataset.end); }
        };
      },
      users: () => {
        const me = a.current();
        const cards = a.list().map((u) => {
          const can = a.canManage(u.id);
          const acts = can ? `<button class="btn" data-ban="${u.id}">${u.banned ? 'Entsperren' : 'Sperren'}</button>${a.isSys() ? `<button class="btn" data-role="${u.id}">${u.role === 'admin' ? 'Zum Spieler' : 'Zum Admin'}</button>` : ''}<button class="btn danger" data-del="${u.id}">${confirm.k === 'del' + u.id ? 'Wirklich löschen?' : 'Löschen'}</button>` : u.id === SYSADMIN ? '<small>geschützt</small>' : '';
          return userCard({
            name: u.name, me: u.id === me.id, role: u.role, banned: u.banned, acts,
            fields: [['E-Mail', u.email], ['IP', u.ip], ['System', u.os], ['Browser', u.browser], ['Erstellt', when(u.created)], ['Zuletzt', when(Math.max(u.last || 0, pres(u.name)?.last || 0) || null)]],
            // Mit Server: dessen Status; ohne Server ist nur das eigene, gerade eingeloggte Konto sicher online
            online: pres(u.name) ? pres(u.name).online : srv.list?.ok ? false : u.id === me.id,
          });
        }).join('');
        body.innerHTML = `<section class="mgmt-srv"></section>
          <section><h3>Konten in diesem Browser (${a.list().length})</h3><div class="mgmt-ulist">${cards || '<p class="mgmt-note">Keine Konten.</p>'}</div>
          <p class="mgmt-note">Admins verwalten Spieler; Rollen vergibt nur der Sysadmin. Beim Löschen wird auch die Spielstand-Datei des Kontos entfernt. IP-Adresse und Betriebssystem werden bei der Registrierung erfasst (ältere Konten: –).</p></section>`;
        renderSrv();
        if (!srv.loaded && !srv.busy) loadSrv();
        // Alle 30 Sekunden auffrischen, solange dieser Reiter offen ist und die Liste geladen werden kann
        if (!srv.timer) srv.timer = setInterval(() => {
          if (tab !== 'users' || !document.body.contains(wrap)) { clearInterval(srv.timer); srv.timer = 0; return; }
          if (srv.list?.ok && !srv.busy && !confirm.k) loadSrv();
        }, 30000);
        body.onsubmit = (e) => {
          if (!e.target.closest('.mgmt-keyf')) return;
          e.preventDefault();
          const k = e.target.elements.key.value.trim();
          if (!k) return;
          setAdminKey(k);
          loadSrv();
        };
        body.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          // Server-Liste: nur diesen Abschnitt neu zeichnen
          if (b.dataset.srv === 'reload') { loadSrv(); return; }
          if (b.dataset.srv === 'forget') { setAdminKey(''); srv.list = null; renderSrv(); say('Admin-Schlüssel in diesem Browser vergessen.'); return; }
          if (b.dataset.srv === 'savekey') return; // Absenden über das Formular
          if (b.dataset.srvdel) {
            const id = b.dataset.srvdel;
            if (!ask('srv' + id)) { renderSrv(); return; }
            deleteRegistration(getAdminKey(), id).then((r) => { say(r.ok ? 'Eintrag gelöscht.' : r.error || 'Löschen fehlgeschlagen.'); loadSrv(); });
            return;
          }
          try {
            if (b.dataset.ban) { const u = a.list().find((x) => x.id === b.dataset.ban); a.setBanned(u.id, !u.banned); say(`${u.name} ${u.banned ? 'entsperrt' : 'gesperrt'}.`); }
            if (b.dataset.role) { const u = a.list().find((x) => x.id === b.dataset.role); a.setRole(u.id, u.role === 'admin' ? 'user' : 'admin'); say(`${u.name} ist jetzt ${u.role === 'admin' ? 'Spieler' : 'Admin'}.`); }
            if (b.dataset.del) {
              const id = b.dataset.del;
              if (!ask('del' + id)) { tabs.users(); return; }
              const name = a.list().find((x) => x.id === id)?.name;
              a.remove(id); deleteFile('u.' + id); say(`${name} gelöscht.`);
            }
          } catch (x) { say(x.message); }
          tabs.users();
        };
      },
      saves: () => {
        const users = Object.fromEntries(a.list().map((u) => [u.id, u]));
        const files = allFiles().filter((f) => f.owner === 'guest' || users[f.owner.slice(2)] || f.slots.some(Boolean) || f.auto);
        body.innerHTML = `<section><h3>Spielstand-Dateien in diesem Browser</h3>${files.map((f) => {
          const id = f.owner.slice(2), who = f.owner === 'guest' ? 'Gast-Datei' : users[id]?.name || `${id} (Konto gelöscht)`;
          const cell = (s, i) => `<div class="mgmt-slot">${s ? `<b>${i + 1} · Kap. ${s.chapter}</b><small>${when(s.t)}</small><span><button class="btn" data-load="${f.owner}|${i}" ${inGame() || g.state === 'title' ? '' : 'disabled'}>Laden</button><button class="btn danger" data-rm="${f.owner}|${i}">${confirm.k === 'rm' + f.owner + i ? '?' : 'Leeren'}</button></span>` : `<b>${i + 1}</b><small>leer</small>`}</div>`;
          return `<div class="mgmt-file"><div class="mgmt-fh"><b>${esc(who)}</b><small>${f.updated ? 'geändert ' + when(f.updated) : ''}${f.auto ? ' · automatisch: Kap. ' + (f.auto.flags?.chapter || 1) + ', ' + when(f.auto.t) : ''}</small></div><div class="mgmt-slots">${f.slots.map(cell).join('')}</div></div>`;
        }).join('')}</section>`;
        body.onclick = (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          if (b.dataset.load) { const [o, i] = b.dataset.load.split('|'); const s = loadFile(o).slots[+i]; if (s) this.loadSnap(s.snap); return; }
          if (b.dataset.rm) {
            const [o, i] = b.dataset.rm.split('|');
            if (!ask('rm' + o + i)) { tabs.saves(); return; }
            const f = loadFile(o); f.slots[+i] = null; writeFile(o, f); say('Platz geleert.');
          }
          tabs.saves();
        };
      },
      solutions: () => {
        const st = this.solState || (this.solState = { ch: Math.max(1, Math.min(12, g.flags.chapter || 1)) });
        renderSolutions(body, g.story.ROADMAP, st);
        body.onclick = (e) => {
          const b = e.target.closest('[data-so]');
          if (!b) return;
          st.ch = +b.dataset.so;
          tabs.solutions();
          body.querySelector('.so-main')?.scrollTo(0, 0);
        };
      },
    };
    const show = (t) => {
      tab = t; confirm.k = null; say('');
      wrap.querySelectorAll('.mgmt-tabs button').forEach((b) => b.classList.toggle('sel', b.dataset.t === t));
      body.onclick = body.onchange = body.onsubmit = null;
      tabs[t]();
    };
    wrap.querySelectorAll('.mgmt-tabs button').forEach((b) => b.addEventListener('click', () => show(b.dataset.t)));
    wrap.querySelectorAll('.btn-x, .back').forEach((b) => b.addEventListener('click', () => back()));
    this.open('admin', wrap, (e) => { if (e.code === 'Escape') { back(); return true; } return false; });
    show(tab);
  };

}
