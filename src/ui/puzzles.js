// Rätsel-Oberflächen: Tastenfeld (Code), Verteilerkasten (Schaltkreis), Signalrekonstruktion, Ballast, Notstrom, Peilung, Steuerstäbe, Kristallorgel, Spektralanalysator, Pumpensteuerung, Ventilmatrix, Wärmetauscher, Ringtor und Tonschloss.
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

/* ================================================================ Kristallorgel */
// Die Membran spielt einen immer längeren Ausschnitt des Liedes vor; Sera spielt ihn auf vier Kristallröhren nach.
export function openResonance(root, o) {
  const song = o.song, n = o.tones.length, ROUNDS = [3, 5, song.length];
  const freq = (m) => 880 * Math.pow(2, (m - 69) / 12);
  let round = 0, pos = 0, listening = false, solved = false, closed = false;
  const timers = [];
  const later = (ms, fn) => { const id = setTimeout(() => { if (!closed) fn(); }, ms); timers.push(id); };
  const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, o.title || 'Kristallorgel', o.sub || 'Kristallmembran · Resonanz', close);
  p.classList.add('reson');
  const info = h('div', 'pz-info', o.info || 'Die Membran spielt dir Töne vor. Spiele sie auf den vier Röhren nach. Jede Runde wird die Folge länger.');
  const hint = o.hint ? h('div', 'rs-hint', (o.hintLabel || 'Oharas Lied') + ': ' + song.map((i) => o.names[i]).join(' · ')) : null;
  const dots = h('div', 'rs-dots');
  const bars = h('div', 'rs-bars');
  const status = h('div', 'pz-status');
  const foot = h('div', 'rd-foot', o.instrument ? '1–4 Ton singen · Leertaste: noch einmal vorspielen · Esc schließt' : '1–4 Röhre anschlagen · Leertaste: noch einmal vorspielen · Esc schließt');
  p.append(info);
  if (hint) p.append(hint);
  p.append(dots, bars, status, foot);
  const barEls = o.tones.map((_, i) => {
    const b = h('button', 'rs-bar c' + i, `<i></i><span>${i + 1}</span><em>${o.names[i]}</em>`);
    b.style.setProperty('--hgt', 60 + (n - 1 - i) * 14 + '%');
    b.addEventListener('click', () => press(i));
    bars.appendChild(b);
    return b;
  });
  function light(i, ms = 380) {
    const b = barEls[i];
    b.classList.add('on');
    later(ms, () => b.classList.remove('on'));
    o.audio?.play('chime', { freq: freq(o.tones[i]), vol: 0.9 });
  }
  function renderDots() {
    const len = ROUNDS[round];
    dots.innerHTML = Array.from({ length: song.length }, (_, k) => `<i class="${k >= len ? 'off' : k < pos ? 'ok' : ''}"></i>`).join('');
  }
  function playback() {
    listening = false;
    pos = 0;
    renderDots();
    status.textContent = 'Die Membran spielt …';
    status.className = 'pz-status';
    const len = ROUNDS[round];
    for (let k = 0; k < len; k++) later(700 + k * 560, () => light(song[k]));
    later(700 + len * 560 + 150, () => { listening = true; status.textContent = `Runde ${round + 1} von ${ROUNDS.length}: Spiele die ${len} Töne nach.`; });
  }
  function press(i) {
    if (solved || closed) return;
    light(i, 240);
    if (!listening) return;
    if (song[pos] !== i) {
      listening = false;
      o.audio?.play('sting', { vol: 0.5 });
      status.textContent = 'Falsch. Die Membran stößt den Ton zurück.';
      status.className = 'pz-status bad';
      o.onFail?.();
      later(1300, playback);
      return;
    }
    pos++;
    renderDots();
    if (pos < ROUNDS[round]) return;
    listening = false;
    round++;
    if (round >= ROUNDS.length) {
      solved = true;
      status.textContent = o.done || 'RESONANZ · DIE MEMBRAN SCHWINGT MIT';
      status.className = 'pz-status good';
      later(500, () => o.audio?.play('granted'));
      later(900, () => o.onSolve?.());
      later(1700, close);
      return;
    }
    status.textContent = 'Richtig. Die Membran antwortet.';
    status.className = 'pz-status good';
    later(1100, playback);
  }
  playback();
  return {
    el: wrap,
    close,
    key(e) {
      const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (m && +m[1] <= n) { press(+m[1] - 1); return true; }
      if ((e.code === 'Space' || e.code === 'Enter') && listening) { playback(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Spektralanalysator */
/** Drei Regler trennen eine Sendung vom Signal. Je näher an der Zielstellung, desto klarer Wellenform und Text. */
export function openSpectrum(root, o) {
  const target = o.target, n = target.length, MAX = 9;
  const vals = (o.start || [2, 7, 8]).slice(0, n);
  let sel = 0, solved = false, closed = false, t = 0;
  const timers = [];
  const later = (ms, fn) => { const id = setTimeout(() => { if (!closed) fn(); }, ms); timers.push(id); };
  const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); clearInterval(iv); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Spektralanalysator', 'Signalanalyse · Kanal 9', close);
  p.classList.add('spectrum');
  const info = h('div', 'pz-info', 'Zwei Sendungen liegen auf Kanal 9 übereinander. Stelle die Regler so ein, dass die Wellenform glatt wird und die Nachricht lesbar.');
  const cv = h('canvas', 'sp-wave');
  cv.width = 560; cv.height = 120;
  const meter = h('div', 'sp-meter', '<i></i><span></span>');
  const knobs = h('div', 'sp-knobs');
  const msg = h('pre', 'sp-msg');
  const status = h('div', 'pz-status');
  const foot = h('div', 'rd-foot', '1–3 oder ↑ ↓ Regler wählen · ← → einstellen · Esc schließt');
  p.append(info, cv, meter, knobs, msg, status, foot);
  const rnd = mulberry32(9);
  const noiseTab = Array.from({ length: 512 }, () => rnd() * 2 - 1);
  const knobEls = vals.map((_, i) => {
    const k = h('div', 'sp-knob', `<div class="sp-name">${i + 1} · ${o.names[i]}</div><div class="sp-row"><button class="sp-dn">−</button><div class="sp-scale">${'<b></b>'.repeat(MAX + 1)}</div><button class="sp-up">+</button></div>`);
    k.querySelector('.sp-dn').addEventListener('click', () => { sel = i; adjust(-1); });
    k.querySelector('.sp-up').addEventListener('click', () => { sel = i; adjust(1); });
    k.addEventListener('mousedown', () => { sel = i; render(); });
    knobs.appendChild(k);
    return k;
  });
  const part = (i) => 0.25 + 0.75 * Math.max(0, 1 - Math.abs(vals[i] - target[i]) / 5);
  const clarity = () => vals.reduce((a, _, i) => a * part(i), 1);
  function garble(text, c) {
    const r = mulberry32(Math.floor(t * 6) + 1), keep = Math.pow(c, 1.6);
    return [...text].map((ch) => (ch === '\n' || ch === ' ' || r() < keep ? ch : '#%&@*+=/'[Math.floor(r() * 8)])).join('');
  }
  function render() {
    const c = solved ? 1 : clarity();
    knobEls.forEach((k, i) => {
      k.classList.toggle('sel', i === sel);
      k.querySelectorAll('.sp-scale b').forEach((b, j) => b.classList.toggle('on', j === vals[i]));
      k.querySelector('.sp-name').innerHTML = `${i + 1} · ${o.names[i]} <em>${vals[i]}${o.units ? ' ' + o.units[i] : ''}</em>`;
    });
    meter.querySelector('i').style.width = Math.round(c * 100) + '%';
    meter.querySelector('span').textContent = 'Klarheit ' + Math.round(c * 100) + ' %';
    msg.textContent = garble(o.message, c);
  }
  function draw() {
    t += 0.05;
    const x = cv.getContext('2d'), c = solved ? 1 : clarity(), W = cv.width, H = cv.height;
    x.clearRect(0, 0, W, H);
    x.strokeStyle = 'rgba(111, 244, 255, 0.12)';
    for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, (H * i) / 6); x.lineTo(W, (H * i) / 6); x.stroke(); }
    x.lineWidth = 2;
    x.strokeStyle = c > 0.99 ? '#6cff9a' : '#6ff4ff';
    x.beginPath();
    for (let i = 0; i < W; i += 2) {
      const u = i / W;
      const voice = Math.sin(u * 38 + t * 3) * Math.sin(u * 5 - t) * 0.8;
      const ns = noiseTab[(i + Math.floor(t * 97)) & 511] * 0.9 + Math.sin(u * (60 + vals[0] * 9) + t * 7) * 0.35;
      const y = H / 2 - (voice * c + ns * (1 - c)) * H * 0.4;
      if (i === 0) x.moveTo(i, y); else x.lineTo(i, y);
    }
    x.stroke();
    if (!solved && Math.floor(t * 20) % 4 === 0) msg.textContent = garble(o.message, c);
  }
  function adjust(d) {
    if (solved) return;
    vals[sel] = Math.max(0, Math.min(MAX, vals[sel] + d));
    const c = clarity();
    o.audio?.play('beep', { freq: 300 + c * 1400, vol: 0.4 });
    render();
    if (vals.every((v, i) => v === target[i])) {
      solved = true;
      render();
      status.textContent = 'TRÄGER GETRENNT · KENNUNG E. HALE · QUELLE: MERIDIAN';
      status.className = 'pz-status good';
      later(400, () => o.audio?.play('granted'));
      later(900, () => o.onSolve?.());
      later(4200, close);
    } else {
      status.textContent = c > 0.6 ? 'Die Sendung wird deutlicher …' : 'Rauschen überlagert den Träger.';
      status.className = 'pz-status';
    }
  }
  const iv = setInterval(draw, 50);
  render();
  draw();
  return {
    el: wrap,
    close,
    key(e) {
      const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (m && +m[1] <= n) { sel = +m[1] - 1; render(); return true; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { sel = (sel + n - 1) % n; render(); return true; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { sel = (sel + 1) % n; render(); return true; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { adjust(-1); return true; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { adjust(1); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Nährlösung umpumpen */
/** Drei Behälter, kein Abfluss: Eine Pumpe läuft, bis die Quelle leer oder das Ziel voll ist. Ziel: genau o.goal im ersten Behälter. */
export function openNutrient(root, o) {
  const caps = o.caps, n = caps.length;
  let vol = o.start.slice(), from = -1, moves = 0, solved = false, closed = false;
  const timers = [];
  const later = (ms, fn) => { const id = setTimeout(() => { if (!closed) fn(); }, ms); timers.push(id); };
  const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Pumpensteuerung', 'Synthesehalle · Tank 1', close);
  p.classList.add('nutrient');
  const info = h('div', 'pz-info', `Der Tank muss auf genau <b>${o.goal} Einheiten</b> sinken. Dann liegt der Kopf frei, und der Körper bleibt in der Lösung. Es gibt keinen Abfluss: Die Lösung lässt sich nur zwischen den Behältern umpumpen. Eine Pumpe läuft immer, bis die Quelle leer oder das Ziel voll ist.`);
  const row = h('div', 'nu-row');
  const status = h('div', 'pz-status', 'Quelle wählen.');
  const foot = h('div', 'rd-foot', '1–3: erst Quelle, dann Ziel · R: zurücksetzen · Esc schließt');
  const reset = h('button', 'btn nu-reset', 'Zurücksetzen');
  reset.addEventListener('click', () => doReset());
  p.append(info, row, status, reset, foot);
  const els = caps.map((cap, i) => {
    const e = h('div', 'nu-vessel' + (i === 0 ? ' main' : ''), `<div class="nu-name">${i + 1} · ${o.names[i]}</div><div class="nu-glass" style="height:${40 + cap * 22}px">${'<s></s>'.repeat(cap)}<i></i>${i === 0 ? `<u style="bottom:${(o.goal / cap) * 100}%"></u>` : ''}</div><div class="nu-val"></div>`);
    e.addEventListener('click', () => pick(i));
    row.appendChild(e);
    return e;
  });
  function render() {
    els.forEach((e, i) => {
      e.classList.toggle('sel', i === from);
      e.querySelector('i').style.height = (vol[i] / caps[i]) * 100 + '%';
      e.querySelector('.nu-val').textContent = `${vol[i]} / ${caps[i]}`;
    });
    if (!solved) status.textContent = from < 0 ? `Quelle wählen. Pumpvorgänge: ${moves}` : `${o.names[from]} → Ziel wählen.`;
  }
  function pick(i) {
    if (solved) return;
    if (from < 0) {
      if (vol[i] === 0) { o.audio?.play('denied'); status.textContent = `${o.names[i]} ist leer.`; return; }
      from = i; o.audio?.play('click'); render(); return;
    }
    if (i === from) { from = -1; render(); return; }
    const amt = Math.min(vol[from], caps[i] - vol[i]);
    if (amt === 0) { o.audio?.play('denied'); status.textContent = `${o.names[i]} ist voll.`; from = -1; return; }
    vol[from] -= amt; vol[i] += amt; moves++;
    const a = from; from = -1;
    o.audio?.play('bubble', { vol: 0.6 });
    els.forEach((e) => e.classList.remove('flow'));
    els[a].classList.add('flow'); els[i].classList.add('flow');
    later(450, () => els.forEach((e) => e.classList.remove('flow')));
    render();
    status.textContent = `${o.names[a]} → ${o.names[i]}: ${amt} ${amt === 1 ? 'Einheit' : 'Einheiten'} · Pumpvorgänge: ${moves}`;
    if (vol[0] === o.goal) {
      solved = true;
      status.textContent = `TANK: ${o.goal} EINHEITEN · KOPF FREI · ATEMREFLEX VORHANDEN`;
      status.className = 'pz-status good';
      later(300, () => o.audio?.play('granted'));
      later(900, () => o.onSolve?.());
      later(3800, close);
    }
  }
  function doReset() {
    if (solved) return;
    vol = o.start.slice(); from = -1; moves = 0;
    o.audio?.play('click');
    render();
  }
  render();
  return {
    el: wrap,
    close,
    key(e) {
      const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (m && +m[1] <= n) { pick(+m[1] - 1); return true; }
      if (e.code === 'KeyR') { doReset(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Ventilmatrix (Kapitel 8) */
/** 3 × 3 gekoppelte Ventile: Drehen schaltet das Ventil und seine direkten Nachbarn um. Ziel: alle offen. */
export function openValves(root, o) {
  let st = o.start.slice(), turns = 0, solved = false, closed = false;
  const timers = [];
  const later = (ms, fn) => { const id = setTimeout(() => { if (!closed) fn(); }, ms); timers.push(id); };
  const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Ventilmatrix', 'Lenzanlage · Stollen 12', close);
  p.classList.add('valves');
  const info = h('div', 'pz-info', 'Die Pumpen bauen erst Saugdruck auf, wenn <b>alle neun Ventile offen</b> stehen. Jedes Handrad schaltet sein eigenes Ventil <b>und die direkt angrenzenden</b> um: oben, unten, links, rechts.');
  const grid = h('div', 'va-grid');
  const status = h('div', 'pz-status', '');
  const reset = h('button', 'btn nu-reset', 'Grundstellung');
  reset.addEventListener('click', () => doReset());
  const foot = h('div', 'rd-foot', '1–9: Handrad drehen (zeilenweise) · R: Grundstellung · Esc schließt');
  p.append(info, grid, status, reset, foot);
  const els = st.map((_, i) => {
    const e = h('div', 'va-cell', `<div class="va-wheel"><i></i><i></i></div><div class="va-no">${i + 1}</div><div class="va-name">${o.names[i]}</div>`);
    e.addEventListener('click', () => turn(i));
    grid.appendChild(e);
    return e;
  });
  const flip = (i) => { st[i] = st[i] ? 0 : 1; };
  function render() {
    els.forEach((e, i) => e.classList.toggle('open', !!st[i]));
    const n = st.filter(Boolean).length;
    if (!solved) status.textContent = `Offen: ${n} von 9 · Drehungen: ${turns}`;
  }
  function turn(i) {
    if (solved) return;
    const r = Math.floor(i / 3), c = i % 3;
    flip(i);
    if (r > 0) flip(i - 3);
    if (r < 2) flip(i + 3);
    if (c > 0) flip(i - 1);
    if (c < 2) flip(i + 1);
    turns++;
    o.audio?.play('switch', { vol: 0.7 });
    els[i].classList.remove('spin'); void els[i].offsetWidth; els[i].classList.add('spin');
    render();
    if (st.every(Boolean)) {
      solved = true;
      status.textContent = 'ALLE VENTILE OFFEN · SAUGDRUCK AUFGEBAUT · PUMPEN LAUFEN';
      status.className = 'pz-status good';
      later(300, () => o.audio?.play('granted'));
      later(900, () => o.onSolve?.());
      later(3200, close);
    }
  }
  function doReset() {
    if (solved) return;
    st = o.start.slice(); turns = 0;
    o.audio?.play('click');
    render();
  }
  render();
  return {
    el: wrap,
    close,
    key(e) {
      const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (m) { turn(+m[1] - 1); return true; }
      if (e.code === 'KeyR') { doReset(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Wärmetauscher (Kapitel 9) */
/** Verteilerplatte: Drehkupplungen so stellen, dass vom Zulauf (links) bis zum Tauscher (rechts) ein Weg entsteht. */
const HT_N = 1, HT_E = 2, HT_S = 4, HT_W = 8;
const htRot = (m) => ((m << 1) | (m >> 3)) & 15;
/** Lösungsmasken und Startdrehungen (Zeilen × Spalten). */
const HT_TILES = [
  [[3, 1], [5, 0], [7, 2], [12, 1], [10, 0]],
  [[10, 1], [12, 2], [11, 1], [6, 2], [12, 1]],
  [[6, 3], [3, 1], [10, 1], [9, 3], [3, 2]],
  [[10, 1], [14, 2], [9, 1], [5, 0], [12, 3]],
];
export const HEAT_PUZZLE = { rows: 4, cols: 5, inlet: 1, outlet: 2 };

export function openHeat(root, o) {
  const R = HEAT_PUZZLE.rows, C = HEAT_PUZZLE.cols;
  const start = () => HT_TILES.map((row) => row.map(([m, k]) => { let x = m; for (let i = 0; i < k; i++) x = htRot(x); return x; }));
  let st = start(), turns = 0, solved = false, closed = false, cur = [HEAT_PUZZLE.inlet, 0];
  const timers = [];
  const later = (ms, fn) => { const id = setTimeout(() => { if (!closed) fn(); }, ms); timers.push(id); };
  const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Verteilerplatte', 'Wärmetauscher · Tiefenlager T-3', close);
  p.classList.add('heat');
  const info = h('div', 'pz-info', 'Heißes Wasser vom <b>Schlot</b> (links) muss bis zum <b>Tauscher</b> (rechts) fließen. Ein Klick dreht eine Kupplung im Uhrzeigersinn, ein Rechtsklick zurück. Orange zeigt, wie weit das Wasser schon kommt.');
  const box = h('div', 'ht-wrap');
  const left = h('div', 'ht-side'), right = h('div', 'ht-side r'), grid = h('div', 'ht-grid');
  for (let r = 0; r < R; r++) {
    left.appendChild(h('div', 'ht-port' + (r === HEAT_PUZZLE.inlet ? ' in' : ''), r === HEAT_PUZZLE.inlet ? 'Schlot 3 ▶' : ''));
    right.appendChild(h('div', 'ht-port' + (r === HEAT_PUZZLE.outlet ? ' out' : ''), r === HEAT_PUZZLE.outlet ? '▶ Tauscher' : ''));
  }
  box.append(left, grid, right);
  const status = h('div', 'pz-status', '');
  const reset = h('button', 'btn nu-reset', 'Grundstellung');
  reset.addEventListener('click', () => doReset());
  const foot = h('div', 'rd-foot', 'Pfeiltasten: Kupplung wählen · Leertaste: drehen · R: Grundstellung · Esc schließt');
  p.append(info, box, status, reset, foot);
  const els = [];
  for (let r = 0; r < R; r++) {
    els.push([]);
    for (let c = 0; c < C; c++) {
      const e = h('button', 'ht-cell');
      e.dataset.r = r; e.dataset.c = c;
      e.addEventListener('click', () => turn(r, c, 1));
      e.addEventListener('contextmenu', (ev) => { ev.preventDefault(); turn(r, c, 3); });
      grid.appendChild(e);
      els[r].push(e);
    }
  }
  /** Felder, die vom Zulauf aus erreicht werden; reached = Tauscher angeschlossen. */
  function flow() {
    const seen = new Set();
    let reached = false;
    const q = [];
    if (st[HEAT_PUZZLE.inlet][0] & HT_W) { q.push([HEAT_PUZZLE.inlet, 0]); seen.add(HEAT_PUZZLE.inlet * C); }
    const dirs = [[HT_N, -1, 0, HT_S], [HT_E, 0, 1, HT_W], [HT_S, 1, 0, HT_N], [HT_W, 0, -1, HT_E]];
    while (q.length) {
      const [r, c] = q.shift(), m = st[r][c];
      if (r === HEAT_PUZZLE.outlet && c === C - 1 && m & HT_E) reached = true;
      for (const [bit, dr, dc, back] of dirs) {
        if (!(m & bit)) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= R || nc >= C || seen.has(nr * C + nc) || !(st[nr][nc] & back)) continue;
        seen.add(nr * C + nc);
        q.push([nr, nc]);
      }
    }
    return { seen, reached };
  }
  const svg = (m) => {
    const L = [];
    if (m & HT_N) L.push('<line x1="50" y1="50" x2="50" y2="0"/>');
    if (m & HT_E) L.push('<line x1="50" y1="50" x2="100" y2="50"/>');
    if (m & HT_S) L.push('<line x1="50" y1="50" x2="50" y2="100"/>');
    if (m & HT_W) L.push('<line x1="50" y1="50" x2="0" y2="50"/>');
    return `<svg viewBox="0 0 100 100">${L.join('')}<circle cx="50" cy="50" r="13"/></svg>`;
  };
  function render() {
    const { seen, reached } = flow();
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const e = els[r][c];
      e.innerHTML = svg(st[r][c]);
      e.classList.toggle('flow', seen.has(r * C + c));
      e.classList.toggle('cur', r === cur[0] && c === cur[1]);
    }
    left.children[HEAT_PUZZLE.inlet].classList.toggle('on', seen.size > 0);
    right.children[HEAT_PUZZLE.outlet].classList.toggle('on', reached);
    if (!solved) status.textContent = `Durchfluss: ${seen.size} von ${R * C} Kupplungen · Drehungen: ${turns}`;
    return reached;
  }
  function turn(r, c, k) {
    if (solved) return;
    cur = [r, c];
    for (let i = 0; i < k; i++) st[r][c] = htRot(st[r][c]);
    turns++;
    o.audio?.play('switch', { vol: 0.6 });
    if (render()) {
      solved = true;
      status.textContent = 'TAUSCHER ANGESCHLOSSEN · VORLAUF 61 °C · WÄRME FLIESST';
      status.className = 'pz-status good';
      later(300, () => o.audio?.play('granted'));
      later(900, () => o.onSolve?.());
      later(3200, close);
    }
  }
  function doReset() {
    if (solved) return;
    st = start(); turns = 0;
    o.audio?.play('click');
    render();
  }
  render();
  return {
    el: wrap,
    close,
    /** Für Tests: Drehungen bis zur Lösung (Zeile, Spalte, Anzahl). */
    solution: () => HT_TILES.flatMap((row, r) => row.map(([, k], c) => [r, c, (4 - k) % 4])).filter(([r, c]) => [[1, 0], [1, 1], [2, 1], [2, 2], [2, 3], [1, 3], [1, 4], [2, 4]].some(([a, b]) => a === r && b === c)),
    key(e) {
      const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.code];
      if (mv) { cur = [Math.max(0, Math.min(R - 1, cur[0] + mv[0])), Math.max(0, Math.min(C - 1, cur[1] + mv[1]))]; render(); return true; }
      if (e.code === 'Space' || e.code === 'Enter') { turn(cur[0], cur[1], 1); return true; }
      if (e.code === 'KeyR') { doReset(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Ringtor */
/** Drei ineinanderliegende Ringe (außen, Mitte, innen), je acht Stellungen. Jeder Druckpunkt dreht zwei Ringe um eine Achtel. */
export const RINGS_PUZZLE = { start: [3, 5, 6], moves: [[0, 1], [1, 2], [0, 2]] };
const RG_NAMES = ['außen', 'Mitte', 'innen'];
const RG_LABELS = ['I', 'II', 'III'];

export function openRings(root, o) {
  let st = RINGS_PUZZLE.start.slice(), turns = 0, solved = false, closed = false;
  const angle = [0, 0, 0];
  const timers = [];
  const later = (ms, fn) => { const id = setTimeout(() => { if (!closed) fn(); }, ms); timers.push(id); };
  const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Die Ringe', 'Ringtor · Hohlraum unter dem Schlund', close);
  p.classList.add('rings');
  const info = h('div', 'pz-info', 'Drei Ringe, in jedem ein Zeichen. Jeder <b>Druckpunkt</b> dreht zwei Ringe um eine Achtel im Uhrzeigersinn, ein Rechtsklick dreht zurück. Stehen alle drei Zeichen oben an der Kerbe, öffnet sich das Tor.');
  const R = [104, 76, 48];
  const glyph = [
    '<path d="M130 18 l9 14 h-18 z" class="rg-g"/>',
    '<path d="M130 44 l8 10 -8 10 -8 -10 z" class="rg-g"/>',
    '<circle cx="130" cy="82" r="7" class="rg-g"/><circle cx="130" cy="82" r="2.5" class="rg-c"/>',
  ];
  let rings = '';
  for (let i = 0; i < 3; i++) {
    let ticks = '';
    for (let k = 1; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, x = 130 + Math.sin(a) * R[i], y = 130 - Math.cos(a) * R[i];
      ticks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" class="rg-t"/>`;
    }
    rings += `<g class="rg-ring" data-i="${i}"><circle cx="130" cy="130" r="${R[i]}" class="rg-band"/>${ticks}${glyph[i]}</g>`;
  }
  const art = h('div', 'rg-art', `<svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="124" class="rg-rim"/>${rings}<circle cx="130" cy="130" r="20" class="rg-core"/><path d="M123 0 h14 l-7 11 z" class="rg-notch"/></svg>`);
  const btns = h('div', 'rg-btns');
  const bEls = RINGS_PUZZLE.moves.map((m, i) => {
    const b = h('button', 'btn rg-btn', `<b>${RG_LABELS[i]}</b><span>${RG_NAMES[m[0]]} + ${RG_NAMES[m[1]]}</span>`);
    b.dataset.i = i;
    b.addEventListener('click', () => press(i, 1));
    b.addEventListener('contextmenu', (ev) => { ev.preventDefault(); press(i, -1); });
    btns.appendChild(b);
    return b;
  });
  const status = h('div', 'pz-status', '');
  const reset = h('button', 'btn nu-reset', 'Grundstellung');
  reset.addEventListener('click', () => doReset());
  const foot = h('div', 'rd-foot', '1 · 2 · 3: Druckpunkt · Umschalt + Zahl: zurück · R: Grundstellung · Esc schließt');
  p.append(info, art, btns, status, reset, foot);
  const gEls = [...art.querySelectorAll('.rg-ring')];
  function render() {
    gEls.forEach((g, i) => {
      g.style.transform = `rotate(${angle[i] * 45}deg)`;
      g.classList.toggle('up', st[i] === 0);
    });
    const up = st.filter((v) => v === 0).length;
    if (!solved) status.textContent = `Zeichen an der Kerbe: ${up} von 3 · Berührungen: ${turns}`;
    return up === 3;
  }
  function press(i, dir) {
    if (solved) return;
    for (const r of RINGS_PUZZLE.moves[i]) { st[r] = (st[r] + dir + 8) % 8; angle[r] += dir; }
    turns++;
    bEls[i].classList.add('hit');
    later(180, () => bEls[i].classList.remove('hit'));
    o.audio?.play('chime', { vol: 0.35 });
    if (render()) {
      solved = true;
      status.textContent = 'ALLE ZEICHEN OBEN · DIE MEMBRAN GIBT NACH';
      status.className = 'pz-status good';
      art.classList.add('open');
      later(300, () => o.audio?.play('granted'));
      later(900, () => o.onSolve?.());
      later(3200, close);
    }
  }
  function doReset() {
    if (solved) return;
    for (let i = 0; i < 3; i++) { let d = (RINGS_PUZZLE.start[i] - st[i] + 8) % 8; if (d > 4) d -= 8; angle[i] += d; }
    st = RINGS_PUZZLE.start.slice(); turns = 0;
    o.audio?.play('click');
    render();
  }
  for (let i = 0; i < 3; i++) angle[i] = st[i];
  render();
  return {
    el: wrap,
    close,
    /** Für Tests: Druckpunkt (0–2) und Anzahl Berührungen bis zur Lösung. */
    solution: () => [[0, 3], [2, 2]],
    key(e) {
      const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code];
      if (n != null) { press(n, e.shiftKey ? -1 : 1); return true; }
      if (e.code === 'KeyR') { doReset(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Tonschloss der Winde */
/** Vier Töne aus sechs. Nach jeder Eingabe: ● richtiger Ton an richtiger Stelle, ○ richtiger Ton an falscher Stelle. */
export const CIPHER_PUZZLE = { tones: ['A', 'C', 'D', 'E', 'F', 'G'], freq: [440, 523, 587, 659, 698, 784], code: [0, 1, 2, 0] };

/** Bewertung einer Eingabe gegen den Code: [genau, verschoben]. */
export function cipherScore(guess, code = CIPHER_PUZZLE.code) {
  let exact = 0;
  const restG = [], restC = [];
  guess.forEach((t, i) => { if (t === code[i]) exact++; else { restG.push(t); restC.push(code[i]); } });
  let near = 0;
  for (const t of restG) { const k = restC.indexOf(t); if (k >= 0) { near++; restC.splice(k, 1); } }
  return [exact, near];
}

export function openCipher(root, o) {
  const P = CIPHER_PUZZLE;
  let entry = [], solved = false, closed = false;
  const history = [];
  const timers = [];
  const later = (ms, fn) => { const id = setTimeout(() => { if (!closed) fn(); }, ms); timers.push(id); };
  const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); wrap.remove(); o.onClose?.(); };
  const { wrap, p } = panelShell(root, 'Windensperre', 'Tonschloss · ARGUS · TR-1', close);
  p.classList.add('cipher');
  const info = h('div', 'pz-info', 'Die Sperre hört auf <b>vier Töne</b> aus sechs. Nach jeder Eingabe zeigt sie: <b>●</b> richtiger Ton an der richtigen Stelle, <b>○</b> richtiger Ton an einer anderen Stelle.');
  const slots = h('div', 'cp-slots');
  const slotEls = [0, 1, 2, 3].map(() => { const s = h('div', 'cp-slot', ''); slots.appendChild(s); return s; });
  const keys = h('div', 'cp-keys');
  const keyEls = P.tones.map((t, i) => {
    const b = h('button', 'btn cp-key', `<b>${t}</b><span>${i + 1}</span>`);
    b.dataset.i = i;
    b.addEventListener('click', () => add(i));
    keys.appendChild(b);
    return b;
  });
  const row = h('div', 'cp-row');
  const del = h('button', 'btn', 'Löschen');
  const ok = h('button', 'btn primary cp-ok', 'Prüfen');
  del.addEventListener('click', () => back());
  ok.addEventListener('click', () => submit());
  row.append(del, ok);
  const hist = h('div', 'cp-hist');
  const status = h('div', 'pz-status', '');
  const foot = h('div', 'rd-foot', '1 – 6: Ton · Rücktaste: löschen · Eingabe: prüfen · Esc schließt');
  p.append(info, slots, keys, row, hist, status, foot);

  function render() {
    slotEls.forEach((s, i) => { s.textContent = entry[i] != null ? P.tones[entry[i]] : ''; s.classList.toggle('filled', entry[i] != null); });
    ok.disabled = entry.length !== 4 || solved;
    hist.innerHTML = history.slice(-7).map(([g, [e, n]]) => `<div class="cp-h"><span class="cp-g">${g.map((t) => P.tones[t]).join(' ')}</span><span class="cp-f">${'●'.repeat(e)}${'○'.repeat(n)}${'·'.repeat(4 - e - n)}</span></div>`).join('');
    if (!solved) status.textContent = history.length ? `Versuche: ${history.length}` : 'Noch keine Eingabe.';
  }
  function add(i) {
    if (solved || entry.length >= 4) return;
    entry.push(i);
    keyEls[i].classList.add('hit');
    later(160, () => keyEls[i].classList.remove('hit'));
    o.audio?.play('beep', { freq: P.freq[i], vol: 0.5 });
    render();
  }
  function back() { if (solved || !entry.length) return; entry.pop(); o.audio?.play('click'); render(); }
  function submit() {
    if (solved || entry.length !== 4) return;
    const sc = cipherScore(entry);
    history.push([entry.slice(), sc]);
    entry = [];
    if (sc[0] === 4) {
      solved = true;
      render();
      status.textContent = 'SPERRE GREIFT · WINDE STEHT';
      status.className = 'pz-status good';
      p.classList.add('done');
      later(300, () => o.audio?.play('granted'));
      later(900, () => o.onSolve?.());
      later(3000, close);
      return;
    }
    o.audio?.play('denied');
    render();
  }
  render();
  return {
    el: wrap,
    close,
    /** Für Tests: der Code als Tastenfolge (Indizes 0–5). */
    solution: () => P.code.slice(),
    key(e) {
      const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5 }[e.code];
      if (n != null) { add(n); return true; }
      if (e.code === 'Backspace') { back(); return true; }
      if (e.code === 'Enter' || e.code === 'NumpadEnter') { submit(); return true; }
      if (e.code === 'Escape') { close(); return true; }
      return false;
    },
  };
}

/* ================================================================ Lösungspläne (Admin · Lösungen) */
/** Wie oft ein Feld (Linksklick = 90° im Uhrzeigersinn) gedreht werden muss, bis es der Lösung entspricht. */
const turnsTo = (from, to, rot) => { let v = from; for (let n = 0; n < 4; n++) { if (v === to) return n; v = rot(v); } return 0; };
/** Felder, die von der Quelle (linker Rand, Zeile row) aus über passende Anschlüsse erreicht werden. */
function reach(grid, row) {
  const R = grid.length, C = grid[0].length, seen = new Set(), q = [];
  if (grid[row][0] & W) { q.push([row, 0]); seen.add(row * C); }
  const dirs = [[N, -1, 0, S], [E, 0, 1, W], [S, 1, 0, N], [W, 0, -1, E]];
  while (q.length) {
    const [r, c] = q.shift(), m = grid[r][c];
    for (const [bit, dr, dc, back] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (!(m & bit) || nr < 0 || nc < 0 || nr >= R || nc >= C || seen.has(nr * C + nc) || !(grid[nr][nc] & back)) continue;
      seen.add(nr * C + nc); q.push([nr, nc]);
    }
  }
  return seen;
}
/** Verteilerkasten (Kapitel 1): Zielbild, Startbild (wie im Spiel) und Klicks je Feld. */
export function circuitPlan() {
  const r = mulberry32(7);
  const start = SOLUTION.map((row) => row.map((m) => { let v = m; const t = 1 + Math.floor(r() * 3); for (let i = 0; i < t; i++) v = rotCW(v); return v; }));
  const on = reach(SOLUTION, SOURCE_ROW), C = SOLUTION[0].length;
  return {
    sol: SOLUTION, source: SOURCE_ROW, outputs: OUTPUTS.map((o) => ({ ...o })),
    clicks: SOLUTION.map((row, y) => row.map((m, x) => turnsTo(start[y][x], m, rotCW))),
    on: SOLUTION.map((row, y) => row.map((_, x) => on.has(y * C + x))),
  };
}
/** Wärmetauscher (Kapitel 9): Zielbild, Klicks je Feld, Felder auf dem Weg des Wassers. */
export function heatPlan() {
  const sol = HT_TILES.map((row) => row.map(([m]) => m));
  const on = reach(sol, HEAT_PUZZLE.inlet), C = HEAT_PUZZLE.cols;
  return {
    sol, source: HEAT_PUZZLE.inlet, outputs: [{ row: HEAT_PUZZLE.outlet, label: 'Tauscher' }],
    clicks: HT_TILES.map((row) => row.map(([m, k]) => turnsTo(((x) => { for (let i = 0; i < k; i++) x = htRot(x); return x; })(m), m, htRot))),
    on: sol.map((row, y) => row.map((_, x) => on.has(y * C + x))),
  };
}
/** Signal (Kapitel 1): Impulse der drei Fragmente in der Lösung (Fragment 01 bleibt bei 4). */
export function signalPlan() {
  const offs = [4, 14, 32];
  return { span: SPAN, start: [4, 22, 9], offs, tracks: TRACKS.map((t, i) => ({ name: t.name, color: t.color, pulses: t.rel.map((v) => v + offs[i]) })) };
}
