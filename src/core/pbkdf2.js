// PBKDF2-HMAC-SHA-256 in reinem JavaScript: Ersatz für crypto.subtle, das Browser nur über https oder localhost anbieten.
// Liefert exakt dieselben Bytes wie crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256' }), damit Konten auf
// beiden Wegen gleich funktionieren. Optimiert auf das, was hier gebraucht wird: Innen- und Außenzustand des HMAC
// werden einmal vorberechnet, jede Iteration kostet dann genau zwei SHA-256-Blöcke.

const K = new Int32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const IV = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const W = new Int32Array(64);

/** Ein SHA-256-Block: state (8 Wörter) wird mit den 16 Wörtern aus m ab Stelle o aktualisiert. */
function block(state, m, o) {
  for (let i = 0; i < 16; i++) W[i] = m[o + i];
  for (let i = 16; i < 64; i++) {
    const a = W[i - 15], b = W[i - 2];
    const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
    const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
    W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
  }
  let a = state[0], b = state[1], c = state[2], d = state[3], e = state[4], f = state[5], g = state[6], h = state[7];
  for (let i = 0; i < 64; i++) {
    const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
    const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
    const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
    const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
    h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
  }
  state[0] = (state[0] + a) | 0; state[1] = (state[1] + b) | 0; state[2] = (state[2] + c) | 0; state[3] = (state[3] + d) | 0;
  state[4] = (state[4] + e) | 0; state[5] = (state[5] + f) | 0; state[6] = (state[6] + g) | 0; state[7] = (state[7] + h) | 0;
}

/** SHA-256 über Bytes, Ergebnis als 8 Wörter (ab Zustand init, mit prefixLen schon verarbeiteten Bytes davor). */
function sha256Words(bytes, init = IV, prefixLen = 0) {
  const n = bytes.length, total = prefixLen + n;
  const padded = new Uint8Array(((n + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[n] = 0x80;
  const bits = total * 8, end = padded.length;
  padded[end - 4] = bits >>> 24; padded[end - 3] = bits >>> 16; padded[end - 2] = bits >>> 8; padded[end - 1] = bits;
  padded[end - 5] = Math.floor(bits / 0x100000000);
  const m = new Int32Array(padded.length / 4);
  for (let i = 0; i < m.length; i++) m[i] = (padded[i * 4] << 24) | (padded[i * 4 + 1] << 16) | (padded[i * 4 + 2] << 8) | padded[i * 4 + 3];
  const st = new Int32Array(init);
  for (let o = 0; o < m.length; o += 16) block(st, m, o);
  return st;
}
const wordsToBytes = (w) => { const out = new Uint8Array(w.length * 4); for (let i = 0; i < w.length; i++) { out[i * 4] = w[i] >>> 24; out[i * 4 + 1] = w[i] >>> 16; out[i * 4 + 2] = w[i] >>> 8; out[i * 4 + 3] = w[i]; } return out; };

/** PBKDF2-HMAC-SHA-256: Passwort- und Salz-Bytes → dkLen Bytes. */
export function pbkdf2Sha256(pw, salt, iterations, dkLen = 32) {
  let key = pw;
  if (key.length > 64) key = wordsToBytes(sha256Words(key));
  const ipad = new Uint8Array(64).fill(0x36), opad = new Uint8Array(64).fill(0x5c);
  for (let i = 0; i < key.length; i++) { ipad[i] ^= key[i]; opad[i] ^= key[i]; }
  // Zustände nach dem ersten (Schlüssel-)Block von innerem und äußerem Hash
  const toWords = (b) => { const m = new Int32Array(16); for (let i = 0; i < 16; i++) m[i] = (b[i * 4] << 24) | (b[i * 4 + 1] << 16) | (b[i * 4 + 2] << 8) | b[i * 4 + 3]; return m; };
  const inner0 = new Int32Array(IV), outer0 = new Int32Array(IV);
  block(inner0, toWords(ipad), 0);
  block(outer0, toWords(opad), 0);
  // Ein Block für 32 Byte Nachricht nach 64 Byte Schlüsselblock: Länge 96 Byte = 768 Bit
  const msg = new Int32Array(16);
  msg[8] = 0x80000000 | 0; msg[15] = 768;
  const st = new Int32Array(8);
  const out = new Uint8Array(Math.ceil(dkLen / 32) * 32);
  for (let blk = 1; blk * 32 - 32 < dkLen; blk++) {
    // U1 = HMAC(pw, salt || INT(blk))
    const s = new Uint8Array(salt.length + 4);
    s.set(salt);
    s[salt.length] = blk >>> 24; s[salt.length + 1] = blk >>> 16; s[salt.length + 2] = blk >>> 8; s[salt.length + 3] = blk;
    const ih = sha256Words(s, inner0, 64);
    for (let i = 0; i < 8; i++) msg[i] = ih[i];
    st.set(outer0); block(st, msg, 0);
    const u = new Int32Array(st), t = new Int32Array(st);
    for (let it = 1; it < iterations; it++) {
      for (let i = 0; i < 8; i++) msg[i] = u[i];
      st.set(inner0); block(st, msg, 0);
      for (let i = 0; i < 8; i++) msg[i] = st[i];
      st.set(outer0); block(st, msg, 0);
      for (let i = 0; i < 8; i++) { u[i] = st[i]; t[i] ^= st[i]; }
    }
    out.set(wordsToBytes(t), (blk - 1) * 32);
  }
  return out.slice(0, dkLen);
}
