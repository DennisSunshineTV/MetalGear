// Prozedurale Audio-Engine (WebAudio): Effekte, Raumklang, Ambience und generative Musik – ohne Audiodateien.

const rnd = (a, b) => a + Math.random() * (b - a);
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI -> Hz

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.vol = { master: 0.8, music: 0.55, sfx: 0.9, reverb: 0.5, actions: 0.8, ambient: 0.8 };
    this.mood = 'none';
    this.wantMood = 'menu';
    this.danger = 0;
    this.envState = { wet: 0, inside: 0, power: 0, zone: 'ext', cave: false };
    this.loops = new Set();
    this.eventTimer = 4;
    this.tts = false;
    this.voices = [];
    this.voiceMode = 'w';
    this.voiceVol = 1;
    this.voicePick = {}; // gewählte Browserstimme je Modus (Name)
  }

  /* ------------------------------------------------------------ Aufbau */
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    let ctx;
    // Größerer Puffer ('playback'): kein Knacken, wenn ein anderer Tab oder Prozess kurz viel Rechenzeit braucht
    try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return; } }
    this.ctx = ctx;
    this.out = ctx.createDynamicsCompressor();
    this.out.threshold.value = -14;
    this.out.ratio.value = 4;
    this.out.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.connect(this.out);
    this.muffle = ctx.createBiquadFilter();
    this.muffle.type = 'lowpass';
    this.muffle.frequency.value = 16000;
    this.muffle.connect(this.master);
    this.sfxBus = ctx.createGain();
    this.sfxBus.connect(this.muffle);
    this.ambBus = ctx.createGain();
    this.ambBus.connect(this.muffle);
    // Eigener Kanal für Aktionen der Spielerin: Lampe, Lichtimpuls, Scan, Med-Set (Regler „Aktionen“)
    this.actionBus = ctx.createGain();
    this.actionBus.connect(this.muffle);
    // Dauergeräusche der Umgebung (Alarm, Generator, Wasser …) über den Regler „Umgebungsgeräusche“
    this.ambLoopBus = ctx.createGain();
    this.ambLoopBus.connect(this.muffle);
    this.musicBus = ctx.createGain();
    this.musicBus.connect(this.master);
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.makeIR(3.4, 2.6);
    this.revOut = ctx.createGain();
    this.revOut.gain.value = 0.55;
    this.reverb.connect(this.revOut);
    // Eigene Stufe für den Regler „Hall“: revOut wird je nach Umgebung (Höhle, drinnen, draußen) laufend nachgestellt
    this.revUser = ctx.createGain();
    this.revOut.connect(this.revUser);
    this.revUser.connect(this.muffle);
    this.musicRev = ctx.createGain();
    this.musicRev.gain.value = 0.5;
    // Der Hall der Musik hängt am Musikregler (vorher ging er an ihm vorbei, dadurch änderte der Regler kaum etwas)
    this.musicRevVol = ctx.createGain();
    this.musicRev.connect(this.musicRevVol);
    this.musicRevVol.connect(this.reverb);
    // Ein gemeinsames Echo für alle Sonar-Pings. Früher bekam jeder Ping eine eigene Rückkopplungsschleife,
    // die nie abgebaut wurde: der Audio-Thread rechnete mit jeder Minute mehr und kratzte unter Last.
    this.echo = ctx.createDelay(1);
    this.echo.delayTime.value = 0.46;
    this.echo.connect(this.gain(this.echo, 0.42));
    this.echo.connect(this.gain(this.musicBus, 0.6));
    this.white = this.makeNoise(2, 'white');
    this.brown = this.makeNoise(4, 'brown');
    this.applyVolumes();
    this.startAmbience();
    this.startTicker();
    this.nextChordAt = ctx.currentTime + 0.5;
    this.nextPingAt = ctx.currentTime + 4;
    this.nextPulseNote = ctx.currentTime;
    this.chordIdx = 0;
    this.padVoices = [];
    if (window.speechSynthesis) {
      const load = () => { this.voices = window.speechSynthesis.getVoices().filter((v) => /^de/i.test(v.lang)); this.onVoices?.(); };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
  }

  /** Taktgeber der Musik. Läuft in einem Web Worker, weil Browser setInterval in Hintergrund-Tabs stark drosseln
   *  (auf 1× pro Sekunde, später 1× pro Minute) – dann stockte die Musik. Ohne Worker: normales setInterval. */
  startTicker() {
    const fallback = () => {
      if (this.musicTimer) return;
      this.tickWorker?.terminate?.();
      this.tickWorker = null;
      this.musicTimer = setInterval(() => this.musicTick(), 90);
    };
    try {
      const src = 'let id=0;onmessage=(e)=>{clearInterval(id);if(e.data>0)id=setInterval(()=>postMessage(0),e.data);};';
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      const w = new Worker(url);
      w.onmessage = () => this.musicTick();
      w.onerror = fallback;
      w.postMessage(90);
      this.tickWorker = w;
    } catch (e) { fallback(); }
  }

  get t() { return this.ctx ? this.ctx.currentTime : 0; }

  makeNoise(sec, kind) {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }

  makeIR(sec, decay) {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4;
        d[i] = lp * Math.pow(1 - t, decay) * (i < 200 ? i / 200 : 1);
      }
    }
    return buf;
  }

  applyVolumes() {
    if (!this.ctx) return;
    const t = this.t;
    this.master.gain.setTargetAtTime(this.vol.master, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(this.vol.sfx * 0.9, t, 0.05);
    this.ambBus.gain.setTargetAtTime((this.vol.ambient ?? 0.8) * 0.7, t, 0.05);
    this.ambLoopBus.gain.setTargetAtTime((this.vol.ambient ?? 0.8) * 0.9, t, 0.05);
    this.actionBus.gain.setTargetAtTime((this.vol.actions ?? 0.8) * 0.9, t, 0.05);
    this.musicBus.gain.setTargetAtTime(this.vol.music * 0.42, t, 0.05);
    // Beim Standardwert (55 %) klingt der Hall wie bisher
    this.musicRevVol.gain.setTargetAtTime(this.vol.music / 0.55, t, 0.05);
    // Regler „Hall“: 50 % = bisheriger Hall, 0 % = ganz trocken, 100 % = rund dreimal so viel
    this.revUser.gain.setTargetAtTime(Math.pow((this.vol.reverb ?? 0.5) / 0.5, 1.6), t, 0.05);
  }
  setVolumes(v) { Object.assign(this.vol, v); this.applyVolumes(); }

  /* ------------------------------------------------------------ Bausteine */
  chain(pos, vol = 1, rev = 0.2, bus = null) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.value = vol;
    let node = g;
    if (pos) {
      const p = ctx.createPanner();
      p.panningModel = 'equalpower';
      p.distanceModel = 'inverse';
      p.refDistance = 2.2;
      p.maxDistance = 90;
      p.rolloffFactor = 1.35;
      setPannerPos(p, pos);
      g.connect(p);
      g._p = p;
      node = p;
    }
    node.connect(bus || this.curBus || this.sfxBus);
    if (rev > 0) {
      const s = ctx.createGain();
      s.gain.value = rev;
      node.connect(s);
      s.connect(this.reverb);
    }
    return g;
  }
  osc(type, freq, t, dur, dest) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  }
  noise(t, dur, dest, buf = this.white) {
    const s = this.ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.connect(dest);
    s.start(t, Math.random() * (buf.duration - 0.1));
    s.stop(t + dur + 0.05);
    return s;
  }
  filter(type, freq, q = 1, dest) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    if (dest) f.connect(dest);
    return f;
  }
  env(param, t, a, peak, d, end = 0.0001) {
    param.cancelScheduledValues(t);
    param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    param.exponentialRampToValueAtTime(end, t + a + d);
  }
  gain(dest, v = 0) {
    const g = this.ctx.createGain();
    g.gain.value = v;
    g.connect(dest);
    return g;
  }
  distortion(amount, dest) {
    const ws = this.ctx.createWaveShaper();
    const n = 1024, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / n) * 2 - 1; curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x)); }
    ws.curve = curve;
    ws.connect(dest);
    return ws;
  }

  /* ------------------------------------------------------------ Effekte */
  play(name, o = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.t + (o.delay || 0), pos = o.pos || null, v = o.vol ?? 1;
    const fn = SFX[name];
    if (fn) {
      // o.bus === 'action': der Klang läuft über den Regler „Aktionen“ statt über „Effekte“
      this.curBus = o.bus === 'action' ? this.actionBus : null;
      try { fn(this, t, pos, v, o); } catch (e) { /* Audio darf das Spiel nie anhalten */ }
      this.curBus = null;
    }
  }

  footstep(surface, pos) {
    this.play('step_' + surface, { pos, vol: 0.55 });
  }

  /* ------------------------------------------------------------ Schleifen */
  loop(name, pos, vol = 1) {
    if (!this.ctx) return null;
    const make = LOOPS[name];
    if (!make) return null;
    // Der Motor der Drohne gehört zu „Effekte“, alle anderen Schleifen sind Umgebungsgeräusche
    const out = this.chain(pos, 0, name === 'alarm' ? 0.1 : 0.25, name === 'drone' ? null : this.ambLoopBus);
    const stopFns = make(this, out);
    const h = {
      out, pos, target: vol,
      set: (v) => { h.target = v; out.gain.setTargetAtTime(Math.max(0, v), this.t, 0.15); },
      move: (p) => { if (out._panner) setPannerPos(out._panner, p); },
      stop: () => { out.gain.setTargetAtTime(0, this.t, 0.2); setTimeout(() => stopFns.forEach((s) => { try { s.stop(); } catch (e) { /* bereits gestoppt */ } }), 900); this.loops.delete(h); },
    };
    out._panner = pos ? findPanner(out) : null;
    h.set(vol);
    this.loops.add(h);
    return h;
  }

  /* ------------------------------------------------------------ Ambience */
  startAmbience() {
    const ctx = this.ctx, t = this.t;
    const src = ctx.createBufferSource();
    src.buffer = this.brown;
    src.loop = true;
    this.oceanFilter = this.filter('lowpass', 240, 0.7);
    this.oceanGain = this.gain(this.ambBus, 0);
    src.connect(this.oceanFilter);
    this.oceanFilter.connect(this.oceanGain);
    src.start(t);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lg = this.gain(this.oceanFilter.frequency, 90);
    lfo.connect(lg);
    lfo.start(t);
    // Lüftung / Brummen der Station
    this.humGain = this.gain(this.ambBus, 0);
    const hf = this.filter('lowpass', 320, 0.5, this.humGain);
    for (const [f, a] of [[50, 0.5], [100, 0.3], [150, 0.18], [200, 0.08]]) {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const g = this.gain(hf, a);
      o.connect(g);
      o.start(t);
    }
    const air = ctx.createBufferSource();
    air.buffer = this.white;
    air.loop = true;
    const af = this.filter('bandpass', 900, 0.4);
    this.airGain = this.gain(this.ambBus, 0);
    air.connect(af);
    af.connect(this.airGain);
    air.start(t);
  }

  update(dt, listener, env, time) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = this.t;
    if (listener) {
      const l = ctx.listener, p = listener.pos, f = listener.fwd;
      if (l.positionX) {
        l.positionX.setTargetAtTime(p.x, t, 0.02); l.positionY.setTargetAtTime(p.y, t, 0.02); l.positionZ.setTargetAtTime(p.z, t, 0.02);
        l.forwardX.setTargetAtTime(f.x, t, 0.02); l.forwardY.setTargetAtTime(f.y, t, 0.02); l.forwardZ.setTargetAtTime(f.z, t, 0.02);
        l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0;
      } else {
        l.setPosition(p.x, p.y, p.z);
        l.setOrientation(f.x, f.y, f.z, 0, 1, 0);
      }
    }
    this.envState = env;
    const wet = env.wet ? 1 : 0;
    this.muffle.frequency.setTargetAtTime(wet ? 2400 : 15000, t, 0.4);
    this.oceanGain.gain.setTargetAtTime(wet ? 0.5 : 0.12, t, 0.6);
    this.oceanFilter.Q.value = wet ? 0.9 : 0.6;
    const powered = env.power >= 2 ? 1 : env.power >= 1 ? 0.5 : 0.2;
    this.humGain.gain.setTargetAtTime(env.inside ? 0.05 * powered + 0.012 : 0.0, t, 0.8);
    this.airGain.gain.setTargetAtTime(env.inside && env.power >= 2 ? 0.02 : 0.004, t, 1);
    this.revOut.gain.setTargetAtTime(env.cave ? 0.9 : env.inside ? 0.45 : 0.7, t, 0.5);
    // zufällige Umgebungsgeräusche
    this.eventTimer -= dt;
    if (this.eventTimer <= 0) {
      this.eventTimer = rnd(5, 14);
      this.ambientEvent(listener ? listener.pos : null);
    }
    // Stimmung
    const mood = this.wantMood;
    if (mood !== this.mood) this.mood = mood;
    void time;
  }

  ambientEvent(lp) {
    const e = this.envState;
    const near = lp ? { x: lp.x + rnd(-14, 14), y: lp.y + rnd(0, 4), z: lp.z + rnd(-14, 14) } : null;
    const r = Math.random();
    if (e.cave) {
      if (r < 0.45) this.play('drip', { pos: near, vol: 0.6 });
      else if (r < 0.7) this.play('chirp', { pos: near, vol: 0.25 });
      else this.play('creak', { pos: near, vol: 0.4 });
    } else if (!e.inside) {
      if (r < 0.35) this.play('groan', { pos: near, vol: 0.5 });
      else if (r < 0.55) this.play('whale', { vol: 0.35 });
      else this.play('bubble', { pos: near, vol: 0.4 });
    } else {
      if (r < 0.35) this.play('groan', { pos: near, vol: 0.45 });
      else if (r < 0.65) this.play('creak', { pos: near, vol: 0.5 });
      else if (r < 0.85) this.play('clank', { pos: near, vol: 0.4 });
      else this.play('drip', { pos: near, vol: 0.4 });
    }
  }

  /* ------------------------------------------------------------ Musik */
  setMood(m) { this.wantMood = m; }
  setDanger(d) { this.danger = d; }

  musicTick() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime, mood = this.mood;
    const progs = {
      menu: [[50, 57, 64, 65], [46, 53, 62, 69], [45, 53, 60, 64], [43, 55, 62, 65]],
      explore: [[38, 50, 57, 64], [34, 46, 53, 62], [41, 48, 57, 60], [43, 50, 58, 65]],
      deep: [[38, 45, 64], [36, 43, 62], [38, 45, 69], [34, 41, 62]],
      cave: [[34, 41, 49, 60], [32, 39, 51, 58], [34, 41, 48, 61], [29, 41, 48, 56]],
      tension: [[38, 39, 45, 51], [37, 38, 44, 50]],
      finale: [[38, 45, 53, 57, 64], [41, 48, 57, 60, 67], [43, 50, 58, 62, 69], [45, 52, 61, 64, 71]],
    };
    // Alles mit Vorlauf planen (bis 1 s): kommt ein Takt verspätet, entsteht trotzdem keine Lücke
    const AHEAD = 1.0;
    if (mood !== 'none' && t >= this.nextChordAt - AHEAD) {
      const list = progs[mood] || progs.explore;
      const chord = list[this.chordIdx % list.length];
      this.chordIdx++;
      const len = mood === 'tension' ? 6 : mood === 'finale' ? 7 : 11;
      const at = Math.max(this.nextChordAt, t + 0.05);
      this.padChord(chord, at, len, mood);
      this.nextChordAt = at + len - 1.5;
    }
    // Sonar-Ping
    if ((mood === 'deep' || mood === 'menu' || mood === 'explore') && t >= this.nextPingAt - AHEAD) {
      const at = Math.max(this.nextPingAt, t + 0.05);
      this.nextPingAt = at + rnd(9, 16);
      this.sonarPing(at, mood === 'menu' ? 0.18 : 0.12);
    }
    // Spannungsschicht
    if (this.danger > 0.05 && mood !== 'none') {
      if (this.nextPulseNote < t) this.nextPulseNote = t + 0.02;
      while (this.nextPulseNote < t + 0.6) {
        const nt = Math.max(this.nextPulseNote, t);
        this.pulseNote(nt, this.danger);
        this.nextPulseNote = nt + 0.25;
      }
    } else this.nextPulseNote = t;
  }

  padChord(notes, t, len, mood) {
    const ctx = this.ctx;
    const out = this.gain(this.musicBus, 0);
    const send = this.gain(this.musicRev, 0.6);
    out.connect(send);
    const lp = this.filter('lowpass', mood === 'cave' ? 500 : mood === 'finale' ? 1600 : 850, 0.8, out);
    const peak = mood === 'tension' ? 0.07 : 0.055;
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(peak, t + 3.2);
    out.gain.setValueAtTime(peak, t + len - 3);
    out.gain.linearRampToValueAtTime(0.0001, t + len + 1);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09 + Math.random() * 0.05;
    const lg = this.gain(lp.frequency, 260);
    lfo.connect(lg);
    lfo.start(t);
    lfo.stop(t + len + 1.2);
    for (const n of notes) {
      for (const det of [-7, 0, 6]) {
        const o = ctx.createOscillator();
        o.type = n < 45 ? 'sawtooth' : 'triangle';
        o.frequency.value = NOTE(n);
        o.detune.value = det + rnd(-2, 2);
        const g = this.gain(lp, n < 45 ? 0.32 : 0.22);
        o.connect(g);
        o.start(t);
        o.stop(t + len + 1.2);
      }
    }
  }

  sonarPing(t, v) {
    const g = this.gain(this.musicBus, 0);
    g.connect(this.echo);
    const s = this.gain(this.musicRev, 0.8);
    g.connect(s);
    this.env(g.gain, t, 0.005, v, 1.6);
    this.osc('sine', NOTE(81), t, 1.8, g);
    this.osc('sine', NOTE(81) * 2.01, t, 0.6, this.gain(g, 0.15));
  }

  pulseNote(t, d) {
    const g = this.gain(this.musicBus, 0);
    const lp = this.filter('lowpass', 200 + d * 900, 4, g);
    this.env(g.gain, t, 0.01, 0.09 * Math.min(1, d + 0.3), 0.2);
    this.osc('sawtooth', NOTE(38), t, 0.24, lp);
    if (Math.random() < d * 0.5) this.osc('square', NOTE(62 + (Math.random() < 0.5 ? 1 : 0)), t, 0.2, this.gain(lp, 0.15));
  }

  stinger(kind = 'discovery') {
    if (!this.ctx) return;
    const t = this.t;
    const chord = kind === 'danger' ? [50, 51, 57] : kind === 'end' ? [38, 50, 57, 62, 69, 74] : [62, 69, 74, 81];
    const g = this.gain(this.musicBus, 0);
    const s = this.gain(this.musicRev, 0.9);
    g.connect(s);
    this.env(g.gain, t, 0.02, kind === 'end' ? 0.22 : 0.14, kind === 'end' ? 6 : 3);
    chord.forEach((n, i) => {
      this.osc('sine', NOTE(n), t + i * 0.06, 6, g);
      this.osc('sine', NOTE(n) * 3.01, t + i * 0.06, 1.2, this.gain(g, 0.08));
    });
  }

  signalPulse(strength = 0.3, pos = null) {
    if (!this.ctx || this.ctx.state !== 'running' || strength <= 0.01) return;
    const t = this.t;
    const out = this.chain(pos, strength, 0.6, this.ambBus);
    const g = this.gain(out, 0);
    this.env(g.gain, t, 0.04, 0.9, 2.4);
    const o = this.osc('sine', 46, t, 2.6, g);
    o.frequency.exponentialRampToValueAtTime(38, t + 2.4);
    const sh = this.gain(out, 0);
    sh.gain.setValueAtTime(0.0001, t);
    sh.gain.exponentialRampToValueAtTime(0.09, t + 0.8);
    sh.gain.exponentialRampToValueAtTime(0.0001, t + 3.5);
    for (const n of [69, 76, 83]) this.osc('sine', NOTE(n) * (1 + rnd(-0.003, 0.003)), t, 3.6, sh);
  }

  /* ------------------------------------------------------------ Sprache */
  /** Browserstimme für einen Stimmen-Modus: 'ki' = bisherige Stimme, 'w' = Sprecherin, 'm' = Sprecher. */
  voiceFor(mode = this.voiceMode) {
    const vs = this.voices;
    if (!vs.length) return null;
    if (mode === 'pc') {
      // Computerstimme: bewusst eine klassische, nicht-neuronale Systemstimme (klingt nach Maschine)
      const plain = vs.filter((v) => !/natural|neural|online|premium|enhanced|google|multilingual/i.test(v.name));
      return plain.find((v) => voiceGender(v.name) === 'm') || plain[0] || vs[0];
    }
    // Modus w / m = Erzählerstimme; w2, w3 … / m2, m3 … = weitere Stimmen desselben Geschlechts für andere Figuren
    const mm = /^([wm])(\d*)$/.exec(mode || '');
    if (!mm) return vs[0];
    const sex = mm[1], idx = Math.max(1, +mm[2] || 1);
    const picked = idx === 1 && this.voicePick[sex] && vs.find((v) => v.name === this.voicePick[sex]);
    if (picked) return picked;
    const ranked = this.rankVoices(sex);
    if (idx === 1) return ranked[0] || null;
    // Weitere natürliche Stimmen dieses Geschlechts der Reihe nach; gibt es zu wenige, wiederholt sich die Reihe
    // (lieber dieselbe natürliche Stimme als eine blecherne Systemstimme)
    const nat = ranked.filter((v) => voiceGender(v.name) === sex && /natural|neural|online|premium|enhanced|google/i.test(v.name));
    return nat.length ? nat[(idx - 1) % nat.length] : ranked[0] || null;
  }
  /** Alle deutschen Stimmen, die beste für den Modus zuerst. */
  rankVoices(mode) {
    const out = [];
    for (const v of this.voices) {
      const g = voiceGender(v.name);
      let s = 0;
      if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 100; // neuronale Stimmen klingen menschlich
      if (/google/i.test(v.name)) s += 40;
      if (g === mode) s += 60; else if (g) s -= 80;
      if (/^de[-_]DE/i.test(v.lang)) s += 10;
      // Die neuen mehrsprachigen Edge-Stimmen (Seraphina, Florian) betonen am natürlichsten
      if (/multilingual/i.test(v.name) && /natural|online/i.test(v.name)) s += 25;
      if (/seraphina|florian/i.test(v.name)) s += 10;
      if (v === this.voices[0] && this.voices.length > 1) s -= 30; // möglichst nicht dieselbe wie „KI“
      out.push([s, v]);
    }
    return out.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  }
  /** Ist für den Modus eine natürlich klingende (neuronale) Stimme da? */
  voiceNatural(mode) { const v = this.voiceFor(mode); return !!v && /natural|neural|online|premium|enhanced|google/i.test(v.name); }

  speak(text, sp, mode = this.voiceMode, force = false) {
    if ((!this.tts && !force) || !window.speechSynthesis || this.voiceVol <= 0) return;
    try {
      const human = /^[wm]\d*$/.test(mode || '');
      const voice = this.voiceFor(mode);
      const clean = speechText(text, human && this.voiceNatural(mode), !human);
      // Am Stück sprechen, damit Satzmelodie und Übergänge natürlich bleiben. Nur Googles Stimmen brechen
      // lange Äußerungen nach ~15 s ab: dort in große Abschnitte an Satzenden teilen.
      const chunks = [clean];
      if (/google/i.test(voice?.name || '')) this.keepSpeaking();
      for (const t of chunks) {
        if (!t.trim()) continue;
        const u = new SpeechSynthesisUtterance(t.trim());
        u.lang = voice?.lang || 'de-DE';
        if (voice) u.voice = voice;
        if (human) {
          // Natürliche Stimmen nicht verbiegen: Tonhöhe bleibt, Tempo nur leicht nach Figur
          const gNat = this.voiceNatural(mode);
          u.pitch = gNat ? 1 : (mode[0] === 'm' && voiceGender(voice?.name) !== 'm' ? 0.82 : 1);
          // Muss sich eine Figur die Stimme mit der Hauptstimme teilen (z. B. Chrome: nur eine Stimme je Geschlecht),
          // klingt sie durch eine leicht andere Tonlage trotzdem unterscheidbar
          const idx = +(mode.slice(1) || 1);
          if (idx > 1 && voice && voice === this.voiceFor(mode[0])) u.pitch *= [1, 0.9, 1.1, 0.95, 1.05][idx - 1] || 1;
          // Neuronale Stimmen klingen bei ihrem eigenen Tempo am menschlichsten; nur ganz leicht nach Figur
          // Klassische Systemstimmen (z. B. „Stefan“) wirken bei Tempo 1 schleppend und abgehackt: etwas zügiger
          // gesprochen klingen sie deutlich flüssiger. Die Figur färbt das Tempo nur leicht.
          u.rate = gNat ? 1 + ((sp?.rate ?? 1) - 1) * 0.25 : Math.min(1.16, Math.max(1.02, 1.1 + ((sp?.rate ?? 1) - 1) * 0.3));
        } else {
          u.pitch = sp?.pitch ?? 1;
          u.rate = sp?.rate ?? 1;
        }
        // Lautstärke der Stimme kommt NUR vom Regler „Stimme“ (nicht von Effekten oder Gesamtlautstärke)
        u.volume = Math.max(0, Math.min(1, this.voiceVol));
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* kein TTS */ }
  }
  /** Chrome beendet Google-Stimmen nach ~15 s mitten im Satz: ein kurzer pause/resume-Takt verhindert das,
   *  ohne den Text in Stücke zu teilen (Stücke klingen abgehackt). */
  keepSpeaking() {
    if (this.speakKeep) return;
    this.speakKeep = setInterval(() => {
      const ss = window.speechSynthesis;
      if (!ss.speaking) { clearInterval(this.speakKeep); this.speakKeep = null; return; }
      if (!ss.paused) { ss.pause(); ss.resume(); }
    }, 9000);
  }
  stopSpeech() { try { window.speechSynthesis?.cancel(); } catch (e) { /* egal */ } }
}

/* Bekannte Stimmennamen (Windows/Edge, Chrome, macOS, Android) → Geschlecht */
const FEMALE = /katja|amala|seraphina|louisa|tanja|elke|gisela|klarissa|maja|hedda|anna|petra|vicki|marlene|helena|leni|ingrid|sabine|yannick?a|google deutsch|frau|female|weiblich/i;
const MALE = /conrad|killian|florian|kasper|ralf|bernd|christoph|kasimir|georg|stefan|jonas|jan\b|markus|yannick|viktor|martin|hans|mann|male|männlich/i;
export function voiceGender(name = '') {
  if (/\bfemale\b|weiblich/i.test(name)) return 'w';
  if (/\bmale\b|männlich/i.test(name)) return 'm';
  if (MALE.test(name) && !/yannicka/i.test(name)) return 'm';
  if (FEMALE.test(name)) return 'w';
  return null;
}

/** Bereitet Spieltext zum Vorlesen auf: Abkürzungen, Einheiten, Zeichen und Großschrift so, wie ein Mensch sie spricht. */
const ACRONYMS = new Set(['KI', 'DNA', 'RNA', 'CO2', 'SOS', 'ID', 'OK', 'UV', 'LED', 'GPS', 'EKG', 'NX', 'SD', 'PIN']);
export function speechText(text, natural = false, plain = false) {
  let t = String(text).replace(/\[[^\]]+\]/g, ' ');
  // Klassische Systemstimmen sprechen „Not…“ kurz („Nott“): als „Noht“ schreiben, damit es lang klingt
  // (Notversorgung, Notstrom, Notfall …; nicht Notiz, notieren, Noten)
  if (plain) t = t.replace(/\b([Nn])ot(?!i|e\b|en\b|ar\b|ation)(?=[a-zäöüß]|\b)/g, '$1oht');
  const W = [
    [/\bz\.\s?B\./g, 'zum Beispiel'], [/\bd\.\s?h\./g, 'das heißt'], [/\bu\.\s?a\./g, 'unter anderem'], [/\bo\.\s?ä\./g, 'oder ähnlich'],
    [/\busw\./g, 'und so weiter'], [/\bbzw\./g, 'beziehungsweise'], [/\bca\./g, 'circa'], [/\bggf\./g, 'gegebenenfalls'],
    [/\bDr\./g, 'Doktor'], [/\bProf\./g, 'Professor'], [/\bNr\./g, 'Nummer'], [/\bKap\./g, 'Kapitel'], [/\bvgl\./g, 'vergleiche'],
    [/\bmax\./g, 'maximal'], [/\bmin\./g, 'mindestens'], [/\bStd\./g, 'Stunden'], [/\bsek\./gi, 'Sekunden'], [/\bMio\./g, 'Millionen'],
  ];
  for (const [a, b] of W) t = t.replace(a, b);
  // Codes und PINs Ziffer für Ziffer („eins, sieben, null, vier“ statt „eintausendsiebenhundertvier“)
  t = t.replace(/((?:Code|PIN|Kombination)[^.!?\d]{0,32})(\d{3,6})\b/g, (w, pre, d) => pre + d.split('').join(' '));
  t = t
    .replace(/[−–](?=\s?\d)/g, 'minus ')
    .replace(/(\d)\s?°C\b/g, '$1 Grad Celsius').replace(/(\d)\s?°/g, '$1 Grad')
    .replace(/(\d)\s?%/g, '$1 Prozent')
    .replace(/(\d)\s?km\b/g, '$1 Kilometer').replace(/(\d)\s?cm\b/g, '$1 Zentimeter').replace(/(\d)\s?mm\b/g, '$1 Millimeter')
    .replace(/(\d)\s?m\b(?!\w)/g, '$1 Meter').replace(/(\d)\s?kW\b/g, '$1 Kilowatt').replace(/(\d)\s?kg\b/g, '$1 Kilogramm')
    .replace(/(\d)\s?s\b(?!\w)/g, '$1 Sekunden').replace(/(\d)\s?Hz\b/g, '$1 Hertz').replace(/(\d)\s?mSv\b/g, '$1 Millisievert')
    .replace(/(\d),(\d)/g, '$1 Komma $2')
    .replace(/(\d)\s?×\s?(\d)/g, '$1 mal $2').replace(/\s?→\s?/g, ' nach ').replace(/·/g, ',').replace(/&/g, ' und ')
    // Neuronale Stimmen machen aus „…“ und Gedankenstrichen selbst eine natürliche Sprechpause
    .replace(/\.\.\./g, '…').replace(natural ? /(?!)/g : /…/g, ', ').replace(natural ? /\s-\s/g : /\s[—–-]\s/g, natural ? ' – ' : ', ').replace(/[„“”"«»‚‘’*_#]/g, '')
    // GROSSGESCHRIEBENE Wörter wie Namen lesen, nicht buchstabieren (NEREID → Nereid); echte Abkürzungen bleiben
    .replace(/\b([A-ZÄÖÜ]{2})([A-ZÄÖÜß]{2,})\b/g, (w, a, b) => (ACRONYMS.has(w) ? w : a[0] + (a[1] + b).toLowerCase()))
    .replace(/([.!?:,;])\s*\n+/g, '$1 ').replace(/\n+/g, '. ').replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/([,.]){2,}/g, '$1').trim();
  // Kein Einstieg mit Pause („… Gut.“ → „Gut.“), abgebrochene Sätze („du musst—“) enden normal
  t = t.replace(/^[\s,.…–—-]+/, '').replace(/\s*[—–]+\s*$/, '.').replace(/(\w)[—–]+(?=\s|$)/g, '$1,');
  if (!natural) {
    // Ältere Systemstimmen setzen nach jedem Punkt eine lange Pause: ganz kurze Sätze („Gut. Weiter.“) mit dem
    // folgenden verbinden, damit es nicht abgehackt klingt
    t = t.replace(/(^|[.!?]\s)([A-Za-zÄÖÜäöüß-]+(?:\s[A-Za-zÄÖÜäöüß-]+)?)\.\s(?=\S)/g, (w, pre, words) => `${pre}${words}, `);
  }
  return t;
}

function setPannerPos(p, pos) {
  if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y, pos.z);
}
function findPanner(g) {
  // chain(): Gain -> Panner. Den Panner finden wir über die gespeicherte Referenz.
  return g._p || null;
}

/* ================================================================ Rezepte */
const SFX = {
  step_metal(a, t, pos, v) {
    const g = a.chain(pos, v * 0.5, 0.15);
    const bp = a.filter('bandpass', rnd(2000, 2800), 1.2, g);
    const ng = a.gain(bp, 0);
    a.env(ng.gain, t, 0.002, 0.7, 0.06);
    a.noise(t, 0.1, ng);
    const pg = a.gain(g, 0);
    a.env(pg.gain, t, 0.002, 0.12, 0.16);
    const f = rnd(520, 760);
    a.osc('sine', f, t, 0.2, pg);
    a.osc('sine', f * 1.47, t, 0.15, pg);
  },
  step_grate(a, t, pos, v) {
    for (let i = 0; i < 2; i++) {
      const g = a.chain(pos, v * 0.45, 0.15);
      const bp = a.filter('bandpass', rnd(3000, 4200), 2, g);
      const ng = a.gain(bp, 0);
      a.env(ng.gain, t + i * 0.025, 0.002, 0.8, 0.05);
      a.noise(t + i * 0.025, 0.08, ng);
    }
    const pg = a.chain(pos, v * 0.08, 0.1);
    a.env(pg.gain, t, 0.002, 1, 0.25);
    a.osc('square', rnd(300, 380), t, 0.3, a.filter('bandpass', 900, 6, pg));
  },
  step_tile(a, t, pos, v) {
    const g = a.chain(pos, v * 0.4, 0.15);
    const hp = a.filter('highpass', 2500, 0.8, g);
    const ng = a.gain(hp, 0);
    a.env(ng.gain, t, 0.001, 0.8, 0.035);
    a.noise(t, 0.06, ng);
    const pg = a.gain(g, 0);
    a.env(pg.gain, t, 0.001, 0.1, 0.06);
    a.osc('sine', rnd(1100, 1400), t, 0.08, pg);
  },
  step_soft(a, t, pos, v) {
    const g = a.chain(pos, v * 0.35, 0.05);
    const lp = a.filter('lowpass', 900, 0.7, g);
    const ng = a.gain(lp, 0);
    a.env(ng.gain, t, 0.004, 0.8, 0.08);
    a.noise(t, 0.12, ng);
  },
  step_sand(a, t, pos, v) {
    const g = a.chain(pos, v * 0.5, 0.1);
    const lp = a.filter('lowpass', rnd(450, 650), 0.8, g);
    const ng = a.gain(lp, 0);
    a.env(ng.gain, t, 0.01, 0.9, 0.14);
    a.noise(t, 0.2, ng);
  },
  step_rock(a, t, pos, v) {
    const g = a.chain(pos, v * 0.5, 0.25);
    const bp = a.filter('bandpass', rnd(900, 1400), 1.4, g);
    const ng = a.gain(bp, 0);
    a.env(ng.gain, t, 0.002, 0.8, 0.07);
    a.noise(t, 0.1, ng);
    const tg = a.gain(g, 0);
    a.env(tg.gain, t, 0.002, 0.4, 0.1);
    a.osc('sine', rnd(80, 110), t, 0.12, tg);
  },
  step_water(a, t, pos, v) {
    const g = a.chain(pos, v * 0.6, 0.2);
    const bp = a.filter('bandpass', 1400, 1.5, g);
    bp.frequency.setValueAtTime(rnd(1600, 2200), t);
    bp.frequency.exponentialRampToValueAtTime(400, t + 0.25);
    const ng = a.gain(bp, 0);
    a.env(ng.gain, t, 0.01, 0.9, 0.25);
    a.noise(t, 0.3, ng);
  },
  land(a, t, pos, v) {
    const g = a.chain(pos, v * 0.7, 0.2);
    const o = a.osc('sine', 120, t, 0.25, g);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.2);
    a.env(g.gain, t, 0.003, v * 0.7, 0.22);
    const ng = a.gain(a.filter('lowpass', 700, 0.7, g), 0);
    a.env(ng.gain, t, 0.003, 0.6, 0.12);
    a.noise(t, 0.15, ng);
  },
  pickup(a, t, pos, v) {
    const g = a.chain(null, v * 0.25, 0.4);
    [[84, 0], [91, 0.09], [96, 0.18]].forEach(([n, d]) => {
      const og = a.gain(g, 0);
      a.env(og.gain, t + d, 0.005, 0.8, 0.9);
      a.osc('sine', NOTE(n), t + d, 1, og);
      a.osc('sine', NOTE(n) * 2.76, t + d, 0.4, a.gain(og, 0.12));
    });
  },
  door_open(a, t, pos, v) {
    const g = a.chain(pos, v * 0.5, 0.2);
    const bp = a.filter('bandpass', 400, 0.9, g);
    bp.frequency.setValueAtTime(350, t);
    bp.frequency.exponentialRampToValueAtTime(1500, t + 0.55);
    const ng = a.gain(bp, 0);
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.8, t + 0.2);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    a.noise(t, 0.75, ng);
    const sg = a.gain(a.filter('lowpass', 700, 1, g), 0);
    a.env(sg.gain, t, 0.05, 0.12, 0.5);
    const o = a.osc('sawtooth', 160, t, 0.6, sg);
    o.frequency.linearRampToValueAtTime(260, t + 0.5);
    SFX.clunk(a, t + 0.62, pos, v * 0.6);
  },
  door_close(a, t, pos, v) {
    const g = a.chain(pos, v * 0.45, 0.2);
    const bp = a.filter('bandpass', 1200, 0.9, g);
    bp.frequency.setValueAtTime(1300, t);
    bp.frequency.exponentialRampToValueAtTime(380, t + 0.5);
    const ng = a.gain(bp, 0);
    a.env(ng.gain, t, 0.15, 0.6, 0.4);
    a.noise(t, 0.6, ng);
    SFX.clunk(a, t + 0.52, pos, v * 0.8);
  },
  clunk(a, t, pos, v) {
    const g = a.chain(pos, v * 0.8, 0.3);
    a.env(g.gain, t, 0.002, v * 0.8, 0.3);
    const o = a.osc('sine', 140, t, 0.32, g);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.25);
    const ng = a.gain(a.filter('bandpass', 600, 1, g), 0);
    a.env(ng.gain, t, 0.002, 0.7, 0.08);
    a.noise(t, 0.1, ng);
  },
  locked(a, t, pos, v) {
    for (let i = 0; i < 2; i++) {
      const g = a.chain(pos, 0, 0.1);
      a.env(g.gain, t + i * 0.16, 0.005, v * 0.18, 0.12);
      a.osc('square', 110, t + i * 0.16, 0.14, a.filter('lowpass', 800, 1, g));
    }
  },
  beep(a, t, pos, v, o) {
    const g = a.chain(pos, 0, 0.15);
    a.env(g.gain, t, 0.003, v * 0.16, 0.07);
    a.osc('sine', o.freq || 1250, t, 0.09, g);
  },
  key(a, t, pos, v, o) {
    const g = a.chain(null, 0, 0.05);
    a.env(g.gain, t, 0.003, v * 0.14, 0.1);
    const k = o.k ?? Math.floor(Math.random() * 10);
    a.osc('sine', [941, 697, 697, 697, 770, 770, 770, 852, 852, 852][k], t, 0.12, g);
    a.osc('sine', [1336, 1209, 1336, 1477, 1209, 1336, 1477, 1209, 1336, 1477][k], t, 0.12, g);
  },
  granted(a, t, pos, v) {
    [[880, 0], [1320, 0.12]].forEach(([f, d]) => {
      const g = a.chain(pos, 0, 0.2);
      a.env(g.gain, t + d, 0.004, v * 0.18, 0.2);
      a.osc('sine', f, t + d, 0.25, g);
    });
  },
  denied(a, t, pos, v) {
    [[440, 0], [311, 0.14]].forEach(([f, d]) => {
      const g = a.chain(pos, 0, 0.1);
      a.env(g.gain, t + d, 0.004, v * 0.16, 0.2);
      a.osc('square', f, t + d, 0.25, a.filter('lowpass', 1400, 1, g));
    });
  },
  type(a, t, pos, v) {
    const g = a.chain(null, 0, 0);
    a.env(g.gain, t, 0.001, v * 0.08, 0.015);
    a.noise(t, 0.03, a.filter('highpass', 3500, 1, g));
  },
  ui(a, t, pos, v) {
    const g = a.chain(null, 0, 0.05);
    a.env(g.gain, t, 0.002, v * 0.07, 0.05);
    a.osc('sine', 1900, t, 0.06, g);
  },
  airlock(a, t, pos, v) {
    SFX.clunk(a, t, pos, v);
    const g = a.chain(pos, v * 0.5, 0.3);
    const hp = a.filter('highpass', 2500, 0.7, g);
    const hg = a.gain(hp, 0);
    hg.gain.setValueAtTime(0.0001, t + 0.3);
    hg.gain.exponentialRampToValueAtTime(0.5, t + 1.2);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + 5.2);
    a.noise(t + 0.3, 5, hg);
    const bp = a.filter('bandpass', 500, 3, g);
    const lfo = a.ctx.createOscillator();
    lfo.frequency.value = 7;
    const lg = a.gain(bp.frequency, 260);
    lfo.connect(lg);
    lfo.start(t);
    lfo.stop(t + 5.5);
    const wg = a.gain(bp, 0);
    wg.gain.setValueAtTime(0.0001, t + 0.5);
    wg.gain.exponentialRampToValueAtTime(0.9, t + 1.5);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 5.4);
    a.noise(t + 0.5, 5, wg, a.brown);
    SFX.clunk(a, t + 5.3, pos, v);
  },
  powerup(a, t, pos, v) {
    const g = a.chain(null, v * 0.35, 0.5);
    const lp = a.filter('lowpass', 300, 2, g);
    lp.frequency.setValueAtTime(120, t);
    lp.frequency.exponentialRampToValueAtTime(2400, t + 2.2);
    const o = a.osc('sawtooth', 40, t, 2.6, lp);
    o.frequency.exponentialRampToValueAtTime(110, t + 2.2);
    const wg = a.gain(g, 0);
    wg.gain.setValueAtTime(0.0001, t);
    wg.gain.exponentialRampToValueAtTime(0.2, t + 2);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    const w = a.osc('sine', 200, t, 2.6, wg);
    w.frequency.exponentialRampToValueAtTime(2200, t + 2.2);
    SFX.clunk(a, t + 2.25, null, v * 1.2);
  },
  switch(a, t, pos, v) {
    SFX.clunk(a, t, pos, v * 1.1);
    const g = a.chain(pos, 0, 0.2);
    a.env(g.gain, t, 0.002, v * 0.3, 0.06);
    a.noise(t, 0.08, a.filter('bandpass', 2600, 2, g));
  },
  shock(a, t, pos, v) {
    const g = a.chain(pos, v * 0.6, 0.25);
    const d = a.distortion(60, g);
    const ng = a.gain(d, 0);
    a.env(ng.gain, t, 0.002, 0.9, 0.35);
    a.noise(t, 0.4, ng);
    const og = a.gain(d, 0);
    a.env(og.gain, t, 0.002, 0.5, 0.3);
    a.osc('sawtooth', 62, t, 0.4, og);
  },
  arc_warn(a, t, pos, v) {
    for (let i = 0; i < 7; i++) {
      const g = a.chain(pos, 0, 0.1);
      const tt = t + i * rnd(0.05, 0.11);
      a.env(g.gain, tt, 0.001, v * rnd(0.1, 0.3), 0.02);
      a.noise(tt, 0.03, a.filter('highpass', 2000, 1, g));
    }
  },
  arc(a, t, pos, v) {
    const g = a.chain(pos, v * 0.7, 0.3);
    const d = a.distortion(80, g);
    const og = a.gain(d, 0);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.6, t + 0.02);
    og.gain.setValueAtTime(0.6, t + 0.75);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    a.osc('sawtooth', 60, t, 1, og);
    a.osc('square', 120.5, t, 1, a.gain(og, 0.4));
    const ng = a.gain(a.filter('highpass', 1500, 1, g), 0);
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    a.noise(t, 1, ng);
  },
  hurt(a, t, pos, v) {
    const g = a.chain(null, 0, 0.1);
    a.env(g.gain, t, 0.003, v * 0.5, 0.25);
    const o = a.osc('sine', 90, t, 0.3, g);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    const ng = a.gain(a.filter('lowpass', 500, 1, g), 0);
    a.env(ng.gain, t, 0.002, 0.6, 0.15);
    a.noise(t, 0.2, ng);
  },
  heartbeat(a, t, pos, v) {
    [0, 0.28].forEach((d, i) => {
      const g = a.chain(null, 0, 0);
      a.env(g.gain, t + d, 0.01, v * (i ? 0.3 : 0.45), 0.18);
      a.osc('sine', 52, t + d, 0.22, g);
    });
  },
  o2warn(a, t, pos, v) {
    [0, 0.18].forEach((d) => {
      const g = a.chain(null, 0, 0);
      a.env(g.gain, t + d, 0.004, v * 0.12, 0.1);
      a.osc('sine', 1046, t + d, 0.12, g);
    });
  },
  click(a, t, pos, v) {
    const g = a.chain(null, 0, 0.05);
    a.env(g.gain, t, 0.001, v * 0.2, 0.03);
    a.noise(t, 0.04, a.filter('bandpass', 3000, 2, g));
  },
  flash(a, t, pos, v) {
    const g = a.chain(null, v * 0.4, 0.3);
    const wg = a.gain(g, 0);
    wg.gain.setValueAtTime(0.0001, t);
    wg.gain.exponentialRampToValueAtTime(0.25, t + 0.22);
    wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    const w = a.osc('sine', 500, t, 0.3, wg);
    w.frequency.exponentialRampToValueAtTime(3200, t + 0.24);
    const bg = a.gain(g, 0);
    a.env(bg.gain, t + 0.25, 0.003, 0.8, 0.5);
    a.noise(t + 0.25, 0.6, a.filter('lowpass', 2500, 0.7, bg));
    const og = a.gain(g, 0);
    a.env(og.gain, t + 0.25, 0.003, 0.6, 0.4);
    const o = a.osc('sine', 110, t + 0.25, 0.5, og);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.6);
  },
  scan(a, t, pos, v) {
    const g = a.chain(null, 0, 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v * 0.12, t + 0.1);
    g.gain.setValueAtTime(v * 0.12, t + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    const o = a.osc('sine', 700, t, 1, g);
    o.frequency.exponentialRampToValueAtTime(2300, t + 0.9);
    const trem = a.ctx.createOscillator();
    trem.frequency.value = 18;
    const tg = a.gain(g.gain, v * 0.05);
    trem.connect(tg);
    trem.start(t);
    trem.stop(t + 1);
  },
  scan_done(a, t, pos, v) {
    [[1568, 0], [2093, 0.09]].forEach(([f, d]) => {
      const g = a.chain(null, 0, 0.3);
      a.env(g.gain, t + d, 0.003, v * 0.13, 0.15);
      a.osc('sine', f, t + d, 0.2, g);
    });
  },
  radio_on(a, t, pos, v) {
    const g = a.chain(null, 0, 0.05);
    a.env(g.gain, t, 0.004, v * 0.16, 0.22);
    a.noise(t, 0.3, a.filter('bandpass', 2200, 0.8, g));
    const bg = a.chain(null, 0, 0.05);
    a.env(bg.gain, t + 0.2, 0.003, v * 0.08, 0.06);
    a.osc('sine', 1800, t + 0.2, 0.08, bg);
  },
  radio_off(a, t, pos, v) {
    const g = a.chain(null, 0, 0.05);
    a.env(g.gain, t, 0.003, v * 0.1, 0.12);
    a.noise(t, 0.16, a.filter('bandpass', 1800, 0.8, g));
  },
  drone_alert(a, t, pos, v) {
    const g = a.chain(pos, 0, 0.2);
    a.env(g.gain, t, 0.005, v * 0.35, 0.4);
    const o = a.osc('square', 500, t, 0.45, a.filter('lowpass', 2000, 2, g));
    o.frequency.exponentialRampToValueAtTime(1400, t + 0.35);
  },
  zap(a, t, pos, v) {
    const g = a.chain(pos, v * 0.6, 0.2);
    const d = a.distortion(70, g);
    const ng = a.gain(d, 0);
    a.env(ng.gain, t, 0.001, 0.8, 0.22);
    a.noise(t, 0.25, ng);
    const og = a.gain(d, 0);
    a.env(og.gain, t, 0.001, 0.5, 0.2);
    a.osc('square', 230, t, 0.25, og);
  },
  chirp(a, t, pos, v) {
    const g = a.chain(pos, 0, 0.7);
    a.env(g.gain, t, 0.15, v * 0.22, 1.1);
    const bp = a.filter('bandpass', 1200, 4, g);
    const o = a.osc('sine', rnd(500, 700), t, 1.4, bp);
    o.frequency.exponentialRampToValueAtTime(rnd(1200, 1600), t + 0.45);
    o.frequency.exponentialRampToValueAtTime(rnd(700, 900), t + 1.2);
    const vib = a.ctx.createOscillator();
    vib.frequency.value = 9;
    const vg = a.gain(o.frequency, 30);
    vib.connect(vg);
    vib.start(t);
    vib.stop(t + 1.4);
  },
  sting(a, t, pos, v) {
    const g = a.chain(pos, v * 0.6, 0.3);
    const ng = a.gain(a.filter('bandpass', 700, 1, g), 0);
    a.env(ng.gain, t, 0.003, 0.8, 0.2);
    a.noise(t, 0.25, ng);
    const sg = a.gain(g, 0);
    a.env(sg.gain, t, 0.01, 0.2, 0.4);
    const o = a.osc('sawtooth', 1800, t, 0.45, a.filter('bandpass', 2400, 5, sg));
    o.frequency.exponentialRampToValueAtTime(900, t + 0.4);
  },
  /** Kristallton (o.freq in Hz oder o.note als MIDI-Nummer). */
  chime(a, t, pos, v, o = {}) {
    const f = o.freq || NOTE(o.note ?? 69);
    const g = a.chain(pos, v * 0.5, 0.8);
    for (const [k, amp, dur] of [[1, 0.5, 2.2], [2.76, 0.18, 1.1], [5.4, 0.08, 0.6], [0.5, 0.12, 1.8]]) {
      const pg = a.gain(g, 0);
      a.env(pg.gain, t, 0.004, amp, dur);
      a.osc('sine', f * k, t, dur + 0.1, pg);
    }
  },
  shatter(a, t, pos, v) {
    const g = a.chain(pos, v * 0.7, 0.6);
    const ng = a.gain(a.filter('highpass', 2500, 0.7, g), 0);
    a.env(ng.gain, t, 0.002, 0.9, 0.9);
    a.noise(t, 1.0, ng);
    for (let i = 0; i < 9; i++) {
      const tt = t + i * 0.05 + rnd(0, 0.12), pg = a.gain(g, 0);
      a.env(pg.gain, tt, 0.002, 0.12, 0.5);
      a.osc('sine', rnd(1800, 5200), tt, 0.6, pg);
    }
    const lg = a.gain(a.filter('lowpass', 220, 1, g), 0);
    a.env(lg.gain, t, 0.01, 0.6, 1.2);
    a.noise(t, 1.3, lg);
  },
  flare(a, t, pos, v) {
    const g = a.chain(pos, v * 0.5, 0.3);
    const pg = a.gain(a.filter('bandpass', 3200, 1.2, g), 0);
    a.env(pg.gain, t, 0.005, 0.7, 0.18);
    a.noise(t, 0.2, pg);
    const hg = a.gain(a.filter('bandpass', 1400, 0.6, g), 0);
    hg.gain.setValueAtTime(0.0001, t + 0.05);
    hg.gain.exponentialRampToValueAtTime(0.35, t + 0.15);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    a.noise(t + 0.05, 1.6, hg);
  },
  lift(a, t, pos, v) {
    SFX.clunk(a, t, pos, v);
    const g = a.chain(null, v * 0.4, 0.3);
    const lp = a.filter('lowpass', 220, 1, g);
    const ng = a.gain(lp, 0);
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.9, t + 0.8);
    ng.gain.setValueAtTime(0.9, t + 6.2);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 7);
    a.noise(t, 7.1, ng, a.brown);
    const og = a.gain(g, 0);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.12, t + 1);
    og.gain.setValueAtTime(0.12, t + 6.2);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 7);
    a.osc('sawtooth', 75, t, 7.1, a.filter('lowpass', 400, 1, og));
    SFX.clunk(a, t + 7, pos, v * 1.2);
  },
  groan(a, t, pos, v) {
    const g = a.chain(pos, 0, 0.8);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v * 0.3, t + 1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
    const bp = a.filter('bandpass', 220, 9, g);
    bp.frequency.setValueAtTime(rnd(180, 260), t);
    bp.frequency.exponentialRampToValueAtTime(rnd(90, 130), t + 3.4);
    const o = a.osc('sawtooth', rnd(48, 66), t, 3.7, bp);
    o.frequency.linearRampToValueAtTime(rnd(40, 55), t + 3.5);
  },
  creak(a, t, pos, v) {
    const g = a.chain(pos, 0, 0.5);
    const bp = a.filter('bandpass', 900, 12, g);
    for (let i = 0; i < 6; i++) bp.frequency.setValueAtTime(rnd(500, 1500), t + i * 0.09);
    a.env(g.gain, t, 0.05, v * 0.35, 0.6);
    a.osc('sawtooth', rnd(70, 110), t, 0.7, bp);
  },
  clank(a, t, pos, v) {
    const g = a.chain(pos, 0, 0.9);
    a.env(g.gain, t, 0.002, v * 0.3, 1.2);
    const f = rnd(180, 320);
    for (const k of [1, 2.32, 3.97, 5.4]) a.osc('sine', f * k, t, 1.3, a.gain(g, 0.3 / k));
  },
  drip(a, t, pos, v) {
    const g = a.chain(pos, 0, 0.7);
    a.env(g.gain, t, 0.001, v * 0.25, 0.08);
    const o = a.osc('sine', rnd(1500, 2200), t, 0.1, g);
    o.frequency.exponentialRampToValueAtTime(rnd(700, 900), t + 0.06);
  },
  bubble(a, t, pos, v) {
    for (let i = 0; i < 5; i++) {
      const tt = t + i * rnd(0.05, 0.14);
      const g = a.chain(pos, 0, 0.4);
      a.env(g.gain, tt, 0.002, v * 0.12, 0.05);
      const o = a.osc('sine', rnd(300, 500), tt, 0.07, g);
      o.frequency.exponentialRampToValueAtTime(rnd(800, 1200), tt + 0.05);
    }
  },
  /** Summen der Besatzung: immer dieselben sieben Töne. */
  croon(a, t, pos, v, o = {}) {
    const g = a.chain(pos, 0, 0.7);
    const k = o.pitch || 1, step = 0.46, mel = [57, 60, 62, 57, 64, 62, 60];
    const end = t + mel.length * step + 0.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v * 0.2, t + 0.3);
    g.gain.setValueAtTime(v * 0.2, end - 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    const lp = a.filter('lowpass', 750 * k, 0.9, g);
    const formant = a.filter('bandpass', 480 * k, 2.5, a.gain(g, 0.6));
    const o1 = a.osc('sawtooth', NOTE(mel[0]) * k * 0.5, t, end - t, lp);
    const o2 = a.osc('sawtooth', NOTE(mel[0]) * k * 0.5, t, end - t, formant);
    mel.forEach((n, i) => {
      const f = NOTE(n) * k * 0.5;
      o1.frequency.setTargetAtTime(f, t + i * step, 0.035);
      o2.frequency.setTargetAtTime(f * 1.004, t + i * step, 0.035);
    });
    const vib = a.ctx.createOscillator();
    vib.frequency.value = 5.2;
    vib.connect(a.gain(o1.frequency, 1.6));
    vib.start(t);
    vib.stop(end);
  },
  /** Scharfes Einatmen (Besatzung bemerkt Sera). */
  gasp(a, t, pos, v) {
    const g = a.chain(pos, 0, 0.5);
    a.env(g.gain, t, 0.07, v * 0.55, 0.65);
    const bp = a.filter('bandpass', 900, 1.6, g);
    bp.frequency.setValueAtTime(800, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.55);
    a.noise(t, 0.8, bp);
    const o = a.osc('sawtooth', rnd(120, 160), t, 0.7, a.gain(a.filter('lowpass', 600, 1, g), 0.25));
    o.frequency.exponentialRampToValueAtTime(rnd(70, 90), t + 0.65);
  },
  whale(a, t, pos, v) {
    const g = a.chain(pos, 0, 1);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v * 0.35, t + 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.8);
    const lp = a.filter('lowpass', 420, 1, g);
    const o = a.osc('sine', rnd(85, 110), t, 5, lp);
    o.frequency.exponentialRampToValueAtTime(rnd(48, 62), t + 4.5);
    const o2 = a.osc('triangle', rnd(170, 200), t, 5, a.gain(lp, 0.3));
    o2.frequency.exponentialRampToValueAtTime(rnd(90, 120), t + 4.5);
    const vib = a.ctx.createOscillator();
    vib.frequency.value = 4.5;
    const vg = a.gain(o.frequency, 4);
    vib.connect(vg);
    vib.start(t);
    vib.stop(t + 5);
  },
  rumble(a, t, pos, v) {
    const g = a.chain(null, 0, 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v * 0.7, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
    a.noise(t, 4.1, a.filter('lowpass', 120, 1, g), a.brown);
    a.osc('sine', 32, t, 4.1, a.gain(g, 0.6));
  },
  /** Geflüster eines Echos: Rauschen durch wandernde Formantfilter, in Silben zerhackt. */
  whisper(a, t, pos, v) {
    const g = a.chain(pos, 1, 0.8);
    const n = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const s = t + i * rnd(0.11, 0.2), d = rnd(0.08, 0.18);
      const sg = a.gain(g, 0);
      a.env(sg.gain, s, 0.02, v * rnd(0.25, 0.45), d);
      const bp = a.filter('bandpass', rnd(900, 2600), 6, sg);
      bp.frequency.setValueAtTime(bp.frequency.value, s);
      bp.frequency.exponentialRampToValueAtTime(rnd(700, 3000), s + d);
      a.noise(s, d + 0.05, bp);
    }
  },
  /** Digitaler Störimpuls, wenn ein Echo zerfällt oder Sera berührt. */
  glitch(a, t, pos, v) {
    const g = a.chain(pos, v * 0.5, 0.3);
    for (let i = 0; i < 6; i++) {
      const s = t + i * 0.045 + Math.random() * 0.02;
      const sg = a.gain(g, 0);
      a.env(sg.gain, s, 0.002, rnd(0.3, 0.7), 0.04);
      if (i % 2) a.noise(s, 0.06, a.filter('highpass', 2500, 0.7, sg));
      else a.osc('square', rnd(180, 1400), s, 0.05, sg);
    }
  },
};

const LOOPS = {
  hum(a, out) {
    const lp = a.filter('lowpass', 400, 0.7, out);
    return [55, 110, 165].map((f, i) => { const o = a.ctx.createOscillator(); o.frequency.value = f; o.connect(a.gain(lp, 0.4 / (i + 1))); o.start(); return o; });
  },
  generator(a, out) {
    const lp = a.filter('lowpass', 900, 0.8, out);
    const list = [50, 100, 150].map((f, i) => { const o = a.ctx.createOscillator(); o.frequency.value = f; o.connect(a.gain(lp, 0.35 / (i + 1))); o.start(); return o; });
    const w = a.ctx.createOscillator(); w.frequency.value = 410; w.connect(a.gain(out, 0.03)); w.start();
    const n = a.ctx.createBufferSource(); n.buffer = a.brown; n.loop = true; n.connect(a.gain(a.filter('lowpass', 500, 0.7, out), 0.5)); n.start();
    return [...list, w, n];
  },
  drone(a, out) {
    const o = a.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 138;
    const lp = a.filter('lowpass', 700, 2, out);
    const g = a.gain(lp, 0.25);
    o.connect(g); o.start();
    const trem = a.ctx.createOscillator(); trem.frequency.value = 11; trem.connect(a.gain(g.gain, 0.1)); trem.start();
    const n = a.ctx.createBufferSource(); n.buffer = a.white; n.loop = true; n.connect(a.gain(a.filter('bandpass', 1800, 1, out), 0.05)); n.start();
    return [o, trem, n];
  },
  static(a, out) {
    const n = a.ctx.createBufferSource(); n.buffer = a.white; n.loop = true;
    n.connect(a.gain(a.filter('highpass', 3500, 0.7, out), 0.08)); n.start();
    return [n];
  },
  vent(a, out) {
    const n = a.ctx.createBufferSource(); n.buffer = a.brown; n.loop = true;
    n.connect(a.gain(a.filter('lowpass', 180, 0.7, out), 1)); n.start();
    return [n];
  },
  formation(a, out) {
    const list = [];
    for (const [f, g] of [[55, 0.4], [82.4, 0.25], [440.2, 0.02], [659.5, 0.015]]) { const o = a.ctx.createOscillator(); o.frequency.value = f; o.connect(a.gain(out, g)); o.start(); list.push(o); }
    return list;
  },
  alarm(a, out) {
    const o = a.ctx.createOscillator(); o.type = 'square'; o.frequency.value = 700;
    const lfo = a.ctx.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 1.6;
    lfo.connect(a.gain(o.frequency, 160));
    o.connect(a.gain(a.filter('lowpass', 2200, 1, out), 0.1));
    o.start(); lfo.start();
    return [o, lfo];
  },
  water(a, out) {
    const n = a.ctx.createBufferSource(); n.buffer = a.white; n.loop = true;
    n.connect(a.gain(a.filter('bandpass', 700, 0.6, out), 0.12)); n.start();
    return [n];
  },
};
