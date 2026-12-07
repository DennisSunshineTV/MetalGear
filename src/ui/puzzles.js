// Rätsel-Oberflächen: Tastenfeld (Code), Verteilerkasten (Schaltkreis), Signalrekonstruktion, Ballast, Notstrom, Peilung und Steuerstäbe.
import { mulberry32 } from '../core/engine.js';
import { T } from '../world/grid.js';

const h = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};

function panelShell(root, title, sub, onClose) {
  const wrap = h('div', 'modal');
  const p = h('div', 'panel puzzle');
  const head = h('div', 'panel-head');
  head.innerHTML = `<div><div class="panel-kicker">${sub}</div><div class="panel-title">${title}</div></div>`;
  const x = h('button', 'btn-x', '✕');
  x.title = 'Schließen (Esc)';
  x.addEventListener('click', () => onClose());
  head.appendChild(x);
  p.appendChild(head);
  wrap.appendChild(p);
  root.appendChild(wrap);
  return { wrap, p };
}

/* ================================================================ Tastenfeld */
export function openKeypad(root, o) {
  let entry = '', done = false, closed = false;
  const close = () => { if (closed) return; closed = true; wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, o.title || 'Tastenfeld', 'Zugangskontrolle', close);
  p.classList.add('keypad');
  const disp = h('div', 'kp-display');
  const status = h('div', 'kp-status', 'CODE EINGEBEN');
  const grid = h('div', 'kp-grid');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  for (const k of keys) {
    const b = h('button', 'kp-key' + (k === 'OK' ? ' ok' : k === 'C' ? ' clr' : ''), k);
    b.addEventListener('click', () => press(k));
    grid.appendChild(b);
  }
  const hint = h('div', 'kp-hint', 'Ziffern über Tastatur oder Maus · Enter bestätigt · Esc schließt');
  p.append(disp, status, grid, hint);
  const render = () => {
    disp.innerHTML = Array.from({ length: 4 }, (_, i) => `<span class="${i < entry.length ? 'on' : ''}">${entry[i] || '·'}</span>`).join('');
  };
  render();
  function press(k) {
    if (done) return;
    if (k === 'C') { entry = ''; o.audio?.play('key', { k: 0 }); status.textContent = 'CODE EINGEBEN'; status.className = 'kp-status'; render(); return; }
    if (k === 'OK') { submit(); return; }
    if (entry.length >= 4) return;
    entry += k;
    o.audio?.play('key', { k: +k });
    render();
    if (entry.length === 4) setTimeout(submit, 220);
  }
  function submit() {
    if (done || entry.length < 4) return;
    if (entry === o.code) {
      done = true;
      status.textContent = 'ZUGANG GEWÄHRT';
      status.className = 'kp-status good';
      o.audio?.play('granted');
      setTimeout(() => { o.onSolve?.(); close(); }, 650);
    } else {
      status.textContent = 'FALSCHER CODE';
      status.className = 'kp-status bad';
      o.audio?.play('denied');
      p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
      o.onWrong?.(entry);
      entry = '';
      setTimeout(render, 300);
    }
  }
  return {
    el: wrap,
    close,
    key(e) {
      if (/^(Digit|Numpad)[0-9]$/.test(e.code)) { press(e.code.slice(-1)); return true; }
      if (e.code === 'Backspace') { entry = entry.slice(0, -1); render(); return true; }
      if (e.code === 'Enter' || e.code === 'NumpadEnter') { submit(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Schaltkreis */
// Bitmaske der Anschlüsse: N=1, O=2, S=4, W=8
const N = 1, E = 2, S = 4, W = 8;
const rotCW = (m) => ((m << 1) | (m >> 3)) & 15;
const SOLUTION = [
  [6, 10, 12, 6, 10, 10],
  [5, 7, 3, 9, 6, 10],
  [11, 10, 14, 10, 9, 3],
  [5, 12, 3, 10, 10, 10],
];
const SOURCE_ROW = 2;
const OUTPUTS = [{ row: 0, label: 'Beleuchtung' }, { row: 1, label: 'Lastenlift' }, { row: 3, label: 'Kontrollraum' }];

export function openCircuit(root, o) {
  const rows = SOLUTION.length, cols = SOLUTION[0].length;
  const r = mulberry32(7);
  let grid = SOLUTION.map((row) => row.map((m) => {
    let v = m;
    const turns = 1 + Math.floor(r() * 3);
    for (let i = 0; i < turns; i++) v = rotCW(v);
    return v;
  }));
  let cursor = { r: SOURCE_ROW, c: 0 }, solved = false, closed = false;
  const close = () => { if (closed) return; closed = true; wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Verteilerkasten · Pumpenhalle', 'Hauptleitungen neu schalten', close);
  p.classList.add('circuit');
  const info = h('div', 'pz-info', 'Drehe die Leitungsstücke, bis der Hilfsgenerator alle drei Verbraucher versorgt. Klick oder Leertaste dreht ein Stück.');
  const board = h('div', 'cc-board');
  const left = h('div', 'cc-side left', '<div class="cc-src">HILFS&shy;GENERATOR</div>');
  const mid = h('div', 'cc-grid');
  mid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  const right = h('div', 'cc-side right');
  board.append(left, mid, right);
  const status = h('div', 'pz-status');
  p.append(info, board, status);
  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const b = h('button', 'cc-cell');
    b.addEventListener('click', () => { cursor = { r: y, c: x }; rotate(y, x); });
    mid.appendChild(b);
    cells.push(b);
  }
  // Ausgänge
  for (let y = 0; y < rows; y++) {
    const out = OUTPUTS.find((q) => q.row === y);
    right.appendChild(h('div', 'cc-out' + (out ? '' : ' empty'), out ? `<span class="dot"></span>${out.label}` : ''));
  }
  for (let y = 0; y < rows; y++) left.appendChild(h('div', 'cc-in' + (y === SOURCE_ROW ? ' on' : ''), y === SOURCE_ROW ? '<span class="dot"></span>' : ''));

  function powered() {
    const on = grid.map((row) => row.map(() => false));
    const q = [];
    if (grid[SOURCE_ROW][0] & W) { on[SOURCE_ROW][0] = true; q.push([SOURCE_ROW, 0]); }
    const dirs = [[N, -1, 0, S], [E, 0, 1, W], [S, 1, 0, N], [W, 0, -1, E]];
    while (q.length) {
      const [y, x] = q.pop();
      for (const [d, dy, dx, opp] of dirs) {
        if (!(grid[y][x] & d)) continue;
        const ny = y + dy, nx = x + dx;
        if (ny < 0 || nx < 0 || ny >= rows || nx >= cols) continue;
        if (on[ny][nx] || !(grid[ny][nx] & opp)) continue;
        on[ny][nx] = true;
        q.push([ny, nx]);
      }
    }
    return on;
  }
  function svgFor(m, lit) {
    const c = lit ? '#5ff7e8' : '#4a5a62';
    const w = lit ? 9 : 7;
    let s = `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="8" class="cc-bg"/>`;
    if (m & N) s += `<line x1="50" y1="50" x2="50" y2="0" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    if (m & E) s += `<line x1="50" y1="50" x2="100" y2="50" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    if (m & S) s += `<line x1="50" y1="50" x2="50" y2="100" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    if (m & W) s += `<line x1="50" y1="50" x2="0" y2="50" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    s += `<circle cx="50" cy="50" r="${lit ? 9 : 7}" fill="${c}"/></svg>`;
    return s;
  }
  function render() {
    const on = powered();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const b = cells[y * cols + x];
      b.innerHTML = svgFor(grid[y][x], on[y][x]);
      b.classList.toggle('lit', on[y][x]);
      b.classList.toggle('cur', cursor.r === y && cursor.c === x);
    }
    let count = 0;
    right.querySelectorAll('.cc-out').forEach((el, y) => {
      const out = OUTPUTS.find((q) => q.row === y);
      const ok = !!out && on[y][cols - 1] && (grid[y][cols - 1] & E);
      el.classList.toggle('on', ok);
      if (ok) count++;
    });
    status.textContent = solved ? 'ALLE VERBRAUCHER VERSORGT' : `Versorgt: ${count} / ${OUTPUTS.length}`;
    status.className = 'pz-status' + (solved ? ' good' : '');
    return count;
  }
  function rotate(y, x) {
    if (solved) return;
    grid[y][x] = rotCW(grid[y][x]);
    o.audio?.play('click');
    const n = render();
    if (n === OUTPUTS.length) {
      solved = true;
      render();
      o.audio?.play('granted');
      setTimeout(() => { o.onSolve?.(); close(); }, 1100);
    }
  }
  render();
  return {
    el: wrap,
    close,
    key(e) {
      const m = { ArrowUp: [-1, 0], KeyW: [-1, 0], ArrowDown: [1, 0], KeyS: [1, 0], ArrowLeft: [0, -1], KeyA: [0, -1], ArrowRight: [0, 1], KeyD: [0, 1] }[e.code];
      if (m) {
        cursor = { r: Math.max(0, Math.min(rows - 1, cursor.r + m[0])), c: Math.max(0, Math.min(cols - 1, cursor.c + m[1])) };
        render();
        return true;
      }
      if (e.code === 'Space' || e.code === 'Enter') { rotate(cursor.r, cursor.c); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Signal */
const PRIMES = [2, 3, 5, 7, 11, 13];
const TRACKS = [
  { name: 'Fragment 01 · Logbuch', rel: [0, 2, 5], color: '#5ff7e8' },
  { name: 'Fragment 02 · Energie', rel: [0, 7], color: '#ffc46b' },
  { name: 'Fragment 03 · Personal', rel: [0, 13], color: '#7aa8ff' },
];
const SPAN = 48;

export function openSignal(root, o) {
  const off = [4, 22, 9];
  let sel = 0, solved = false, closed = false, drag = null, raf = 0;
  const close = () => { if (closed) return; closed = true; cancelAnimationFrame(raf); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Signal rekonstruieren', 'Kontrollterminal · Datenkern', close);
  p.classList.add('signal');
  const info = h('div', 'pz-info', 'Verschiebe die drei Fragmente auf der Zeitachse, bis die Impulse eine zusammenhängende Folge ergeben. Fragment 01: „Die Abstände zwischen den Impulsen folgen den Primzahlen.“');
  const cv = h('canvas', 'sg-canvas');
  const ctrl = h('div', 'sg-ctrl');
  const gaps = h('div', 'sg-gaps');
  const status = h('div', 'pz-status');
  p.append(info, cv, ctrl, gaps, status);
  TRACKS.forEach((t, i) => {
    const row = h('div', 'sg-row');
    row.innerHTML = `<button class="sg-sel" style="--c:${t.color}">${i + 1}</button><span class="sg-name">${t.name}</span>`;
    const l = h('button', 'sg-btn', '◀'), rr = h('button', 'sg-btn', '▶');
    l.addEventListener('click', () => { sel = i; move(-1); });
    rr.addEventListener('click', () => { sel = i; move(1); });
    row.querySelector('.sg-sel').addEventListener('click', () => { sel = i; draw(); });
    row.append(l, rr);
    ctrl.appendChild(row);
  });
  const pulses = () => TRACKS.flatMap((t, i) => t.rel.map((r) => off[i] + r)).sort((a, b) => a - b);
  const gapList = () => { const ps = pulses(); return ps.slice(1).map((v, i) => v - ps[i]); };
  function check() {
    const g = gapList();
    return g.length === PRIMES.length && g.every((v, i) => v === PRIMES[i]);
  }
  function move(d) {
    if (solved) return;
    const t = TRACKS[sel];
    const max = SPAN - 1 - t.rel[t.rel.length - 1];
    const n = Math.max(0, Math.min(max, off[sel] + d));
    if (n === off[sel]) return;
    off[sel] = n;
    o.audio?.play('beep', { freq: 700 + sel * 220 });
    if (check()) {
      solved = true;
      o.audio?.play('scan_done');
      setTimeout(() => { o.onSolve?.(); close(); }, 1600);
    }
    draw();
  }
  function geom() {
    const wpx = cv.clientWidth || 700, hpx = cv.clientHeight || 260;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(wpx * dpr)) { cv.width = Math.round(wpx * dpr); cv.height = Math.round(hpx * dpr); }
    return { wpx, hpx, dpr, pad: 18, unit: (wpx - 36) / SPAN };
  }
  function draw() {
    const { wpx, hpx, dpr, pad, unit } = geom();
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, wpx, hpx);
    const rowH = (hpx - 30) / 4;
    const t = performance.now() / 1000;
    // Raster
    g.strokeStyle = 'rgba(95,247,232,0.08)';
    for (let i = 0; i <= SPAN; i++) { g.beginPath(); g.moveTo(pad + i * unit, 6); g.lineTo(pad + i * unit, hpx - 20); g.stroke(); }
    TRACKS.forEach((tr, i) => {
      const y = 8 + i * rowH;
      g.fillStyle = i === sel ? 'rgba(95,247,232,0.07)' : 'rgba(255,255,255,0.02)';
      g.fillRect(pad, y, SPAN * unit, rowH - 6);
      g.strokeStyle = tr.color;
      g.globalAlpha = 0.5;
      g.beginPath();
      g.moveTo(pad + off[i] * unit, y + rowH / 2);
      g.lineTo(pad + (off[i] + tr.rel[tr.rel.length - 1]) * unit, y + rowH / 2);
      g.stroke();
      g.globalAlpha = 1;
      for (const r of tr.rel) {
        const x = pad + (off[i] + r) * unit;
        g.fillStyle = tr.color;
        g.fillRect(x - 3, y + 6, 6, rowH - 18);
      }
      if (i === sel) { g.strokeStyle = tr.color; g.lineWidth = 1.5; g.strokeRect(pad + off[i] * unit - 8, y + 2, tr.rel[tr.rel.length - 1] * unit + 16, rowH - 10); g.lineWidth = 1; }
    });
    // Gesamtsignal
    const y = 8 + 3 * rowH;
    g.fillStyle = 'rgba(255,255,255,0.03)';
    g.fillRect(pad, y, SPAN * unit, rowH - 6);
    g.strokeStyle = solved ? '#a8fff6' : '#cfe9ee';
    g.lineWidth = 2;
    g.beginPath();
    const ps = pulses();
    for (let px = 0; px <= SPAN * unit; px += 2) {
      const u = px / unit;
      let v = 0;
      for (const q of ps) v += Math.exp(-((u - q) ** 2) * 6);
      v = Math.min(1.2, v) + Math.sin(px * 0.8 + t * 9) * 0.03;
      const yy = y + rowH - 12 - v * (rowH - 22);
      px ? g.lineTo(pad + px, yy) : g.moveTo(pad + px, yy);
    }
    g.stroke();
    g.lineWidth = 1;
    g.fillStyle = '#7f969c';
    g.font = '12px "JetBrains Mono", monospace';
    g.fillText('0 s', pad, hpx - 6);
    g.fillText('7,3 s', pad + SPAN * unit - 34, hpx - 6);
    // Abstände
    const gl = gapList();
    gaps.innerHTML = '<span class="lbl">Abstände</span>' + gl.map((v, i) => `<span class="gap ${v === PRIMES[i] ? 'ok' : ''}">${v}</span>`).join('');
    status.textContent = solved ? 'SIGNAL REKONSTRUIERT' : 'Taste 1–3 wählt ein Fragment · ← → verschiebt · Ziehen mit der Maus';
    status.className = 'pz-status' + (solved ? ' good' : '');
    ctrl.querySelectorAll('.sg-row').forEach((r, i) => r.classList.toggle('sel', i === sel));
  }
  const loop = () => { draw(); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  cv.addEventListener('pointerdown', (e) => {
    const { hpx, pad, unit } = geom();
    const rect = cv.getBoundingClientRect();
    const y = e.clientY - rect.top, x = e.clientX - rect.left;
    const rowH = (hpx - 30) / 4;
    const i = Math.floor((y - 8) / rowH);
    if (i < 0 || i > 2) return;
    sel = i;
    drag = { x0: x, off0: off[i], pad, unit };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const rect = cv.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const target = drag.off0 + Math.round((x - drag.x0) / drag.unit);
    const d = target - off[sel];
    if (d) move(Math.sign(d) * Math.min(Math.abs(d), 1));
  });
  cv.addEventListener('pointerup', () => { drag = null; });
  return {
    el: wrap,
    close,
    key(e) {
      if (e.code === 'Digit1' || e.code === 'Numpad1') { sel = 0; return true; }
      if (e.code === 'Digit2' || e.code === 'Numpad2') { sel = 1; return true; }
      if (e.code === 'Digit3' || e.code === 'Numpad3') { sel = 2; return true; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { sel = (sel + 2) % 3; return true; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { sel = (sel + 1) % 3; return true; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { move(-1); return true; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { move(1); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Ballastregelung (Kapitel 2) */
// Ventil A: T1 → 2×T2, Ventil B: T2 → T3, Ventil C: T3 → T1. Rückwärts kehrt die Richtung um.
const VALVES = [
  { k: 'A', name: 'Ventil A', d: [-1, 2, 0], keys: ['KeyQ', 'KeyA'] },
  { k: 'B', name: 'Ventil B', d: [0, -1, 1], keys: ['KeyW', 'KeyS'] },
  { k: 'C', name: 'Ventil C', d: [1, 0, -1], keys: ['KeyE', 'KeyD'] },
];
const TANK_MAX = 10, TARGET = 5;

export function openBallast(root, o) {
  const start = (o.start || [6, 4, 3]).slice();
  let tanks = start.slice(), moves = 0, solved = false, closed = false;
  const close = () => { if (closed) return; closed = true; wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Druckausgleich Unterdeck', 'Ballastkontrolle · Handregelung', close);
  p.classList.add('ballast');
  const info = h('div', 'pz-info', 'Bringe alle drei Tanks auf den Sollwert 5. Ein Tank fasst höchstens 10 Einheiten und kann nicht unter 0 fallen.');
  const tankRow = h('div', 'bl-tanks');
  const valveRow = h('div', 'bl-valves');
  const status = h('div', 'pz-status');
  const foot = h('div', 'bl-foot');
  const reset = h('button', 'btn', 'Ventile zurücksetzen (R)');
  reset.addEventListener('click', () => doReset());
  foot.append(reset);
  p.append(info, tankRow, valveRow, status, foot);
  const tankEls = [0, 1, 2].map((i) => {
    const t = h('div', 'bl-tank');
    t.innerHTML = `<div class="bl-glass"><i class="bl-fill"></i><b class="bl-target"></b></div><div class="bl-val"></div><div class="bl-name">T${i + 1}</div>`;
    tankRow.appendChild(t);
    return t;
  });
  VALVES.forEach((v, i) => {
    const row = h('div', 'bl-valve');
    row.innerHTML = `<span class="bl-vk">${v.k}</span><span class="bl-vn">${v.name}<small>${describe(v.d)}</small></span>`;
    const back = h('button', 'sg-btn', '◀'), fwd = h('button', 'sg-btn', '▶');
    back.title = `Rückwärts (${v.keys[1].slice(3)})`; fwd.title = `Vorwärts (${v.keys[0].slice(3)})`;
    back.addEventListener('click', () => turn(i, -1));
    fwd.addEventListener('click', () => turn(i, 1));
    row.append(back, fwd);
    valveRow.appendChild(row);
  });
  function describe(d) {
    const from = d.findIndex((x) => x < 0), to = d.map((x, i) => (x > 0 ? i : -1)).filter((x) => x >= 0);
    return ` T${from + 1} → ${to.map((t) => (d[t] > 1 ? `${d[t]}× T${t + 1}` : `T${t + 1}`)).join(', ')}`;
  }
  function render() {
    tanks.forEach((v, i) => {
      const el = tankEls[i];
      el.querySelector('.bl-fill').style.height = (v / TANK_MAX) * 100 + '%';
      el.querySelector('.bl-target').style.bottom = (TARGET / TANK_MAX) * 100 + '%';
      el.querySelector('.bl-val').textContent = v;
      el.classList.toggle('ok', v === TARGET);
    });
    status.textContent = solved ? 'DRUCKAUSGLEICH HERGESTELLT' : `Schaltvorgänge: ${moves}`;
    status.className = 'pz-status' + (solved ? ' good' : '');
  }
  function turn(i, dir) {
    if (solved) return;
    const d = VALVES[i].d, next = tanks.map((v, k) => v + d[k] * dir);
    if (next.some((v) => v < 0 || v > TANK_MAX)) {
      o.audio?.play('denied');
      p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
      status.textContent = next.some((v) => v < 0) ? 'Tank leer: Ventil sperrt.' : 'Tank voll: Überdruckventil sperrt.';
      status.className = 'pz-status bad';
      return;
    }
    tanks = next;
    moves++;
    o.audio?.play('switch', { vol: 0.5 });
    o.audio?.play('beep', { freq: 520 + i * 160 });
    if (tanks.every((v) => v === TARGET)) {
      solved = true;
      o.audio?.play('powerup');
      setTimeout(() => { o.onSolve?.(); close(); }, 1400);
    }
    render();
  }
  function doReset() {
    if (solved) return;
    tanks = start.slice();
    moves = 0;
    o.audio?.play('clunk');
    render();
  }
  render();
  return {
    el: wrap,
    close,
    key(e) {
      for (let i = 0; i < VALVES.length; i++) {
        if (e.code === VALVES[i].keys[0]) { turn(i, 1); return true; }
        if (e.code === VALVES[i].keys[1]) { turn(i, -1); return true; }
      }
      if (e.code === 'KeyR') { doReset(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Notstromverteilung */
export function openPower(root, o) {
  const items = o.items, state = { ...o.state };
  let installed = !!o.installed, applied = false, closed = false, warned = false;
  const close = () => { if (closed) return; closed = true; wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Notstromverteilung', 'Wohnmodul Thetis · Schalttafel', close);
  p.classList.add('power');
  const info = h('div', 'pz-info', 'Verteile den Notstrom auf die Verbraucher. Die Lebenserhaltung muss laufen. Mehr Last als Kapazität löst die Sicherung aus.');
  const meter = h('div', 'pw-meter');
  const list = h('div', 'pw-list');
  const bat = h('div', 'pw-bat');
  const status = h('div', 'pz-status');
  const foot = h('div', 'pw-foot');
  const apply = h('button', 'btn primary', 'Übernehmen (Enter)');
  apply.addEventListener('click', () => doApply());
  foot.append(apply);
  p.append(info, meter, list, bat, status, foot);
  const cap = () => o.base + (installed ? o.bonus : 0);
  const used = () => items.reduce((s, it) => s + (state[it.id] || it.fixed ? it.kw : 0), 0);
  function render() {
    const c = cap(), u = used(), over = u > c, maxCap = o.base + o.bonus;
    meter.innerHTML = `<div class="pw-bar"><i style="width:${Math.min(100, (u / maxCap) * 100)}%"></i><b style="left:${(c / maxCap) * 100}%"></b></div><div class="pw-num ${over ? 'bad' : ''}">${u} / ${c} kW</div>`;
    meter.classList.toggle('over', over);
    list.innerHTML = '';
    items.forEach((it, i) => {
      const on = !!(state[it.id] || it.fixed);
      const row = h('button', 'pw-row' + (on ? ' on' : '') + (it.fixed ? ' fixed' : ''));
      row.innerHTML = `<span class="pw-k">${it.fixed ? '·' : i}</span><span class="pw-n">${it.name}<small>${it.desc}</small></span><span class="pw-kw">${it.kw} kW</span><span class="pw-sw"><i></i></span>`;
      if (!it.fixed) row.addEventListener('click', () => toggle(it.id));
      list.appendChild(row);
    });
    const has = o.hasBattery();
    bat.innerHTML = installed ? '<span class="pw-bi ok">Ersatzbatterie eingesetzt · +3 kW</span>' : has ? '' : '<span class="pw-bi">Batteriefach leer · Ersatzbatterie im Kühlraum</span>';
    if (!installed && has) {
      const b = h('button', 'btn', 'Ersatzbatterie einsetzen (B) · +3 kW');
      b.addEventListener('click', () => insert());
      bat.appendChild(b);
    }
    if (applied) { status.textContent = 'VERTEILUNG AKTIV'; status.className = 'pz-status good'; }
    else if (over) { status.textContent = `Überlast: ${u - c} kW zu viel. Schalte Verbraucher ab.`; status.className = 'pz-status bad'; }
    else { status.textContent = `Frei: ${c - u} kW`; status.className = 'pz-status'; }
    apply.disabled = over || applied;
  }
  function toggle(id) {
    if (applied) return;
    state[id] = !state[id];
    o.audio?.play('switch', { vol: 0.5 });
    if (used() > cap()) {
      o.audio?.play('denied');
      if (!warned) { warned = true; o.onOverload?.(); }
    }
    render();
  }
  function insert() {
    if (installed || !o.onBattery()) return;
    installed = true;
    render();
  }
  function doApply() {
    if (applied || used() > cap()) { o.audio?.play('denied'); return; }
    applied = true;
    o.onApply?.(state);
    render();
    setTimeout(close, 900);
  }
  render();
  return {
    el: wrap,
    close,
    key(e) {
      const m = /^Digit([1-9])$/.exec(e.code);
      if (m && items[+m[1]] && !items[+m[1]].fixed) { toggle(items[+m[1]].id); return true; }
      if (e.code === 'KeyB') { insert(); return true; }
      if (e.code === 'Enter') { doApply(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Peilung */
const ANTENNAS = [
  { n: 'A', x: 135.5, z: 92.5, a0: 200, keys: ['KeyQ', 'KeyA'] },
  { n: 'B', x: 103.5, z: 107.5, a0: 35, keys: ['KeyW', 'KeyS'] },
  { n: 'C', x: 59.5, z: 91.5, a0: 110, keys: ['KeyE', 'KeyD'] },
];
const bearingTo = (a, t) => ((Math.atan2(t.x - a.x, -(t.z - a.z)) * 180) / Math.PI + 360) % 360;
const angDiff = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

export function openRadio(root, o) {
  const grid = o.grid, view = o.view, target = o.target;
  const ang = ANTENNAS.map((a) => a.a0);
  let solved = false, closed = false, raf = 0, t0 = performance.now();
  const close = () => { if (closed) return; closed = true; cancelAnimationFrame(raf); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Peilung · Persönlicher Notsender', 'Funkraum Thetis · drei Rumpfantennen', close);
  p.classList.add('radio');
  const info = h('div', 'pz-info', 'Drehe jede Antenne auf den stärksten Empfang. Wo sich die drei Peilstrahlen kreuzen, liegt der Sender.');
  const cv = h('canvas', 'rd-cv');
  const rows = h('div', 'rd-rows');
  const status = h('div', 'pz-status');
  p.append(info, cv, rows, status);
  const rowEls = ANTENNAS.map((a, i) => {
    const r = h('div', 'rd-row');
    r.innerHTML = `<span class="rd-n">Antenne ${a.n}</span><span class="rd-a"></span><span class="rd-s"><i></i></span><span class="rd-keys">${a.keys[0].slice(3)} / ${a.keys[1].slice(3)}</span>`;
    const l = h('button', 'sg-btn', '◀'), rr = h('button', 'sg-btn', '▶');
    l.addEventListener('click', () => turn(i, -1));
    rr.addEventListener('click', () => turn(i, 1));
    r.append(l, rr);
    rows.appendChild(r);
    return r;
  });
  const strength = (i) => Math.exp(-((angDiff(ang[i], bearingTo(ANTENNAS[i], target)) / 9) ** 2));
  function turn(i, dir) {
    if (solved) return;
    ang[i] = (ang[i] + dir * 5 + 360) % 360;
    o.audio?.play('beep', { freq: 300 + strength(i) * 1400 });
    if (ANTENNAS.every((a, k) => Math.abs(angDiff(ang[k], bearingTo(a, target))) < 3)) {
      solved = true;
      o.audio?.play('granted');
      o.audio?.play('scan_done', { delay: 0.2 });
      setTimeout(() => { o.onSolve?.(); close(); }, 1800);
    }
  }
  function draw(now) {
    if (closed) return;
    raf = requestAnimationFrame(draw);
    const t = (now - t0) / 1000;
    const cw = cv.clientWidth || 560, chh = cv.clientHeight || 300, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr); }
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#020a0c'; c.fillRect(0, 0, cw, chh);
    const vw = view[2] - view[0], vh = view[3] - view[1], s = Math.min(cw / vw, chh / vh);
    const ox = (cw - vw * s) / 2, oz = (chh - vh * s) / 2;
    const X = (x) => ox + (x - view[0]) * s, Z = (z) => oz + (z - view[1]) * s;
    for (let z = view[1]; z < view[3]; z++) for (let x = view[0]; x < view[2]; x++) {
      const ty = grid.get(x, z);
      if (ty === T.VOID) continue;
      c.fillStyle = ty === T.WALL ? '#1d4a4c' : ty === T.GLASS ? '#2a7a80' : ty === T.WATER ? '#0b2a34' : '#0a1d20';
      c.fillRect(X(x), Z(z), s + 0.5, s + 0.5);
    }
    ANTENNAS.forEach((a, i) => {
      const k = strength(i), rad = (ang[i] * Math.PI) / 180, len = 120;
      const ex = a.x + Math.sin(rad) * len, ez = a.z - Math.cos(rad) * len;
      const spread = (4 * Math.PI) / 180;
      c.fillStyle = `rgba(95,247,232,${0.05 + k * 0.16})`;
      c.beginPath();
      c.moveTo(X(a.x), Z(a.z));
      c.lineTo(X(a.x + Math.sin(rad - spread) * len), Z(a.z - Math.cos(rad - spread) * len));
      c.lineTo(X(a.x + Math.sin(rad + spread) * len), Z(a.z - Math.cos(rad + spread) * len));
      c.closePath(); c.fill();
      c.strokeStyle = `rgba(95,247,232,${0.35 + k * 0.6})`; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(X(a.x), Z(a.z)); c.lineTo(X(ex), Z(ez)); c.stroke();
      c.fillStyle = '#ffd27a';
      c.beginPath(); c.arc(X(a.x), Z(a.z), 4, 0, Math.PI * 2); c.fill();
      c.font = 'bold 12px monospace'; c.fillText(a.n, X(a.x) + 6, Z(a.z) - 6);
      const el = rowEls[i];
      el.querySelector('.rd-a').textContent = String(ang[i]).padStart(3, '0') + '°';
      const flick = k * (0.85 + Math.sin(t * 23 + i * 2) * 0.08 + (Math.random() - 0.5) * 0.08);
      el.querySelector('.rd-s i').style.width = Math.max(2, Math.min(100, flick * 100)) + '%';
      el.classList.toggle('ok', k > 0.9);
    });
    if (solved) {
      const pulse = 6 + Math.sin(t * 6) * 3;
      c.strokeStyle = '#ff6a3a'; c.lineWidth = 2;
      c.beginPath(); c.arc(X(target.x), Z(target.z), pulse, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#ff6a3a'; c.font = 'bold 12px sans-serif'; c.fillText('NOTSENDER · HANGAR', X(target.x) + 10, Z(target.z) + 4);
    }
    const q = ANTENNAS.reduce((m, a, i) => Math.min(m, strength(i)), 1);
    status.textContent = solved ? 'PEILUNG ABGESCHLOSSEN' : `Peilqualität: ${Math.round(q * 100)} %`;
    status.className = 'pz-status' + (solved ? ' good' : '');
  }
  raf = requestAnimationFrame(draw);
  return {
    el: wrap,
    close,
    key(e) {
      for (let i = 0; i < ANTENNAS.length; i++) {
        if (e.code === ANTENNAS[i].keys[0]) { turn(i, -1); return true; }
        if (e.code === ANTENNAS[i].keys[1]) { turn(i, 1); return true; }
      }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Steuerstäbe */
// Jeder Stab senkt den Fluss im eigenen Sektor doppelt und in den beiden Nachbarsektoren einfach (Ring aus fünf).
export function openRods(root, o) {
  const n = o.base.length, d = o.base.map((_, i) => o.fixed[i] ?? 0);
  let sel = d.findIndex((_, i) => o.fixed[i] == null), solved = false, closed = false;
  const close = () => { if (closed) return; closed = true; wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Steuerstäbe · Handbetrieb', 'Kernebene · Stabantrieb', close);
  p.classList.add('rods');
  const info = h('div', 'pz-info', 'Fahre die Stäbe ein, bis der Neutronenfluss in jedem Sektor im grünen Band liegt. Ein Stab bremst seinen Sektor stark und die beiden Nachbarn schwach.');
  const meter = h('div', 'rd-load');
  const cols = h('div', 'rd-cols');
  const status = h('div', 'pz-status');
  const foot = h('div', 'rd-foot', '1–5 Stab wählen · W/S oder ↑/↓ fahren · Esc schließt');
  p.append(info, meter, cols, status, foot);
  const flux = () => o.base.map((b, i) => b - 2 * d[i] - d[(i + n - 1) % n] - d[(i + 1) % n]);
  const FMAX = Math.max(...o.base);
  function render() {
    const fl = flux(), sum = fl.reduce((a, b) => a + b, 0);
    const load = Math.round(100 + ((sum - 20) * 150) / 44);
    const ok = fl.map((v) => v >= o.band[0] && v <= o.band[1]);
    meter.innerHTML = `<span>Reaktorlast</span><div class="rd-lbar"><i style="width:${Math.max(0, Math.min(100, (load / 260) * 100))}%"></i><b style="left:${(100 / 260) * 100}%"></b></div><em class="${load > 110 ? 'bad' : 'good'}">${load} %</em>`;
    cols.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const fixed = o.fixed[i] != null;
      const c = h('div', 'rd-col' + (i === sel ? ' sel' : '') + (ok[i] ? ' ok' : '') + (fixed ? ' fixed' : ''));
      const lo = (o.band[0] / FMAX) * 100, hi = (o.band[1] / FMAX) * 100;
      c.innerHTML = `<div class="rd-n">${fixed ? '·' : i + 1}  Stab ${o.names[i]}</div>
        <div class="rd-flux"><s style="bottom:${lo}%;height:${hi - lo}%"></s><i style="height:${Math.max(0, Math.min(100, (fl[i] / FMAX) * 100))}%"></i></div>
        <div class="rd-fv">Fluss ${fl[i]}</div>
        <div class="rd-depth">${Array.from({ length: o.max }, (_, k) => `<i class="${k < d[i] ? 'on' : ''}"></i>`).join('')}</div>
        <div class="rd-dv">${fixed ? 'verkeilt · Stufe ' + d[i] : 'Stufe ' + d[i] + ' / ' + o.max}</div>`;
      if (!fixed) {
        const bt = h('div', 'rd-bt');
        const up = h('button', 'btn', '▲'), dn = h('button', 'btn', '▼');
        up.title = 'Stab ausfahren'; dn.title = 'Stab einfahren';
        up.addEventListener('click', () => { sel = i; move(-1); });
        dn.addEventListener('click', () => { sel = i; move(1); });
        bt.append(up, dn);
        c.appendChild(bt);
        c.addEventListener('click', (e) => { if (e.target === c || !e.target.closest('button')) { sel = i; render(); } });
      }
      cols.appendChild(c);
    }
    const bad = ok.filter((v) => !v).length;
    if (solved) { status.textContent = 'FLUSS STABIL · HANDSTELLUNG GESPEICHERT'; status.className = 'pz-status good'; }
    else { status.textContent = `${bad} von ${n} Sektoren außerhalb des Bandes. Stab C ist mechanisch verkeilt.`; status.className = 'pz-status' + (bad ? ' bad' : ''); }
  }
  function move(dir) {
    if (solved || o.fixed[sel] != null) return;
    const v = d[sel] + dir;
    if (v < 0 || v > o.max) { o.audio?.play('denied'); return; }
    d[sel] = v;
    o.audio?.play('switch', { vol: 0.45 });
    if (flux().every((x) => x >= o.band[0] && x <= o.band[1])) {
      solved = true;
      o.onSolve?.([...d]);
      setTimeout(close, 1400);
    }
    render();
  }
  render();
  return {
    el: wrap,
    close,
    key(e) {
      const m = /^Digit([1-9])$/.exec(e.code);
      if (m && +m[1] <= n) { if (o.fixed[+m[1] - 1] == null) { sel = +m[1] - 1; render(); } else o.audio?.play('denied'); return true; }
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { move(-1); return true; }
      if (e.code === 'KeyS' || e.code === 'ArrowDown') { move(1); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}
