// Konten: Registrieren, Einloggen, Rollen (Spieler, Admin, Sysadmin). Alles liegt lokal im Browser; Passwörter werden nie
// im Klartext gespeichert, sondern als PBKDF2-Hash (SHA-256, eigenes Salz je Konto).
// Jedes Konto hat seine eigene Spielstand-Datei (siehe game/saves.js), niemand überschreibt die eines anderen.

import { pbkdf2Sha256 } from './pbkdf2.js';

const KEY = 'abyssal.accounts.v1';
const SESSION = 'abyssal.session.v1';
/** Dieses Konto ist immer Sysadmin; die Rolle kann ihm niemand nehmen. */
export const SYSADMIN = 'dennissunshinetv';
export const ROLES = { user: 'Spieler', admin: 'Admin', sysadmin: 'Sysadmin' };
const ITER = 150000;

function read(key) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function write(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (s) => new Uint8Array(s.match(/../g).map((h) => parseInt(h, 16)));

/** Prüft einen Benutzernamen: 8 bis 16 Zeichen, nur Buchstaben und Ziffern, nicht nur Ziffern. Liefert Fehlertext oder ''. */
export function checkName(n) {
  if (n.length < 8 || n.length > 16) return 'Der Benutzername muss 8 bis 16 Zeichen lang sein.';
  if (!/^[A-Za-z0-9]+$/.test(n)) return 'Erlaubt sind nur Buchstaben (A–Z, a–z) und Ziffern, ohne Leer- und Sonderzeichen.';
  if (/^[0-9]+$/.test(n)) return 'Der Benutzername darf nicht nur aus Ziffern bestehen.';
  return '';
}
export function checkEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? '' : 'Bitte eine gültige E-Mail-Adresse eingeben.'; }
export function checkPassword(p) {
  if (p.length < 8) return 'Das Passwort muss mindestens 8 Zeichen lang sein.';
  if (p.length > 128) return 'Das Passwort ist zu lang.';
  return '';
}

/** PBKDF2-Hash des Passworts. crypto.subtle gibt es nur über https oder localhost; ohne sichere Verbindung
 *  (z. B. http://192.168…) rechnet dieselbe Funktion in reinem JavaScript, mit gleichem Ergebnis. */
async function derive(pw, salt) {
  const bytes = new TextEncoder().encode(pw);
  if (globalThis.crypto?.subtle) {
    try {
      const key = await crypto.subtle.importKey('raw', bytes, 'PBKDF2', false, ['deriveBits']);
      return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, key, 256));
    } catch (e) { /* weiter mit der eigenen Umsetzung */ }
  }
  await new Promise((r) => setTimeout(r, 0)); // Oberfläche (z. B. deaktivierter Knopf) erst zeichnen lassen
  return hex(pbkdf2Sha256(bytes, salt, ITER, 32));
}

/** Zufälliges Salz; getRandomValues gibt es auch ohne sichere Verbindung. */
function randomSalt() {
  const s = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(s);
  else for (let i = 0; i < 16; i++) s[i] = Math.floor(Math.random() * 256);
  return s;
}

export class Accounts {
  constructor() {
    this.db = read(KEY) || { users: {} };
    if (!this.db.users) this.db.users = {};
    // Rollen absichern: nur DennisSunshineTV ist Sysadmin
    for (const [id, u] of Object.entries(this.db.users)) {
      if (id === SYSADMIN) { u.role = 'sysadmin'; u.banned = false; } else if (u.role === 'sysadmin') u.role = 'admin';
    }
    const s = read(SESSION);
    this.cur = s && this.db.users[s.id] && !this.db.users[s.id].banned ? s.id : null;
    this.listeners = new Set();
  }
  save() { return write(KEY, this.db); }
  onChange(fn) { this.listeners.add(fn); }
  emit() { for (const fn of this.listeners) fn(this.current()); }

  /** Das eingeloggte Konto (ohne Hash) oder null. */
  current() { const u = this.cur && this.db.users[this.cur]; return u ? this.pub(this.cur, u) : null; }
  pub(id, u) { return { id, name: u.name, email: u.email, role: u.role, banned: !!u.banned, created: u.created, last: u.last || null, os: u.os || '', browser: u.browser || '', ip: u.ip || '' }; }
  /** Geräteangaben zur Registrierung (Betriebssystem, Browser, IP vom Server) am Konto merken. */
  setMeta(id, meta) {
    const u = this.db.users[id];
    if (!u) return;
    for (const k of ['os', 'browser', 'ip']) if (meta[k]) u[k] = String(meta[k]).slice(0, 80);
    this.save();
  }
  /** Schlüssel der eigenen Spielstand-Datei: je Konto eine, ohne Konto „guest“. */
  owner() { return this.cur ? 'u.' + this.cur : 'guest'; }
  role() { return this.current()?.role || null; }
  isAdmin() { const r = this.role(); return r === 'admin' || r === 'sysadmin'; }
  isSys() { return this.role() === 'sysadmin'; }
  list() { return Object.entries(this.db.users).map(([id, u]) => this.pub(id, u)).sort((a, b) => (a.created || 0) - (b.created || 0)); }

  async register(name, email, pw) {
    name = name.trim(); email = email.trim();
    const err = checkName(name) || checkEmail(email) || checkPassword(pw);
    if (err) throw new Error(err);
    const id = name.toLowerCase();
    if (this.db.users[id]) throw new Error('Dieser Benutzername ist schon vergeben.');
    if (Object.values(this.db.users).some((u) => u.email.toLowerCase() === email.toLowerCase())) throw new Error('Mit dieser E-Mail-Adresse gibt es schon ein Konto.');
    const salt = randomSalt();
    const hash = await derive(pw, salt);
    this.db.users[id] = { name, email, salt: hex(salt), hash, role: id === SYSADMIN ? 'sysadmin' : 'user', banned: false, created: Date.now(), last: Date.now() };
    if (!this.save()) { delete this.db.users[id]; throw new Error('Der Browser-Speicher ist voll oder gesperrt.'); }
    this.cur = id;
    write(SESSION, { id });
    this.emit();
    return this.current();
  }

  /** Einloggen mit Benutzername oder E-Mail-Adresse. */
  async login(nameOrMail, pw) {
    const k = nameOrMail.trim().toLowerCase();
    const id = this.db.users[k] ? k : Object.keys(this.db.users).find((i) => this.db.users[i].email.toLowerCase() === k);
    const u = id && this.db.users[id];
    // Gleiche Rechenzeit auch für unbekannte Namen
    const hash = await derive(pw, u ? unhex(u.salt) : new Uint8Array(16));
    if (!u || hash !== u.hash) throw new Error('Benutzername oder Passwort ist falsch.');
    if (u.banned) throw new Error('Dieses Konto ist gesperrt.');
    u.last = Date.now();
    this.save();
    this.cur = id;
    write(SESSION, { id });
    this.emit();
    return this.current();
  }

  logout() { this.cur = null; try { localStorage.removeItem(SESSION); } catch (e) { /* egal */ } this.emit(); }

  /* ---------------------------------------------------------------- Verwaltung */
  /** Darf das eingeloggte Konto das Konto id verwalten? Admins nur Spieler, der Sysadmin alle außer sich selbst. */
  canManage(id) {
    const t = this.db.users[id];
    if (!t || id === this.cur || id === SYSADMIN) return false;
    if (this.isSys()) return true;
    return this.isAdmin() && t.role === 'user';
  }
  setBanned(id, banned) {
    if (!this.canManage(id)) throw new Error('Dafür fehlen die Rechte.');
    this.db.users[id].banned = !!banned;
    this.save(); this.emit();
  }
  setRole(id, role) {
    if (!this.isSys() || !this.canManage(id) || !['user', 'admin'].includes(role)) throw new Error('Nur der Sysadmin vergibt Rollen.');
    this.db.users[id].role = role;
    this.save(); this.emit();
  }
  remove(id) {
    if (!this.canManage(id)) throw new Error('Dafür fehlen die Rechte.');
    delete this.db.users[id];
    this.save(); this.emit();
  }
}
