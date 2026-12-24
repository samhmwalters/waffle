// Makes a QR code with no library. qr("https://...") gives an SVG. Up to about 100 letters, medium error correction
// (still scans with about 15% of it hidden). Keep it dark on light, upright, with the clear border it comes with.
function qr(text, dark = "#17101C", light = "#FFF4DA") {
  const d = [...new TextEncoder().encode(text)], T = [0, [16, 10, 1], [28, 16, 1], [44, 26, 1], [32, 18, 2], [43, 24, 2], [27, 16, 4]]; // per size: data bytes a block, repair bytes a block, blocks
  const v = T.findIndex((t, i) => i && t[0] * t[2] >= d.length + 2); if (v < 1) return "";
  const [K, E, B] = T[v], N = 17 + 4 * v, n = d.length, all = [64 | n >> 4, (n & 15) << 4 | d[0] >> 4];
  for (let i = 0; i < n; i++) all.push((d[i] & 15) << 4 | (d[i + 1] || 0) >> 4);
  for (let p = 0; all.length < K * B; p++) all.push(p % 2 ? 17 : 236);
  // the repair bytes
  const ex = [], lg = []; for (let i = 0, x = 1; i < 255; i++) { ex[i] = x; lg[x] = i; x = x << 1 ^ (x > 127 ? 285 : 0); }
  const mul = (a, b) => a && b ? ex[(lg[a] + lg[b]) % 255] : 0;
  let g = [1]; for (let i = 0; i < E; i++) { const h = [...g, 0]; g.forEach((c, j) => h[j + 1] ^= mul(c, ex[i])); g = h; }
  const bl = Array.from({ length: B }, (_, b) => all.slice(b * K, b * K + K)), ec = bl.map(b => { const r = [...b, ...Array(E).fill(0)]; for (let i = 0; i < K; i++) { const f = r[i]; g.forEach((c, j) => r[i + j] ^= mul(c, f)); } return r.slice(K); });
  const out = []; for (let i = 0; i < K; i++) bl.forEach(b => out.push(b[i])); for (let i = 0; i < E; i++) ec.forEach(b => out.push(b[i]));
  // the fixed parts: three corner squares, the small square, the dotted lines
  const M = Array.from({ length: N }, () => Array(N).fill(0)), F = Array.from({ length: N }, () => Array(N).fill(false)), set = (x, y, b) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = +!!b; F[y][x] = true; } };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const sq = (cx, cy, r, on) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) set(cx + x, cy + y, on(Math.max(Math.abs(x), Math.abs(y)))); };
  [[3, 3], [N - 4, 3], [3, N - 4]].forEach(c => sq(...c, 4, m => m !== 2 && m !== 4)); if (v > 1) sq(N - 7, N - 7, 2, m => m !== 1);
  const format = m => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 1335; const f = (m << 10 | r) ^ 21522, b = i => f >> i & 1; for (let i = 0; i < 6; i++) set(8, i, b(i)); set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, b(i)); for (let i = 0; i < 8; i++) set(N - 1 - i, 8, b(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, b(i)); set(8, N - 8, 1); };
  format(0);
  // the message, zigzagging up and down
  let k = 0; for (let r = N - 1; r > 0; r -= 2) { if (r === 6) r = 5; for (let t = 0; t < N; t++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) === 0 ? N - 1 - t : t; if (!F[y][x] && k < out.length * 8) { M[y][x] = out[k >> 3] >> 7 - (k & 7) & 1; k++; } } }
  // flip squares in one of eight patterns, whichever comes out least clumpy
  const P = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && !P[m](x, y)) M[y][x] ^= 1; };
  const clumps = () => { let s = 0, on = 0; for (let a = 0; a < N; a++) for (const get of [i => M[a][i], i => M[i][a]]) { let run = 0, last = -1; for (let i = 0; i < N; i++) { const c = get(i); if (c === last) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { last = c; run = 1; } } } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { on += M[y][x]; if (x && y && M[y][x] + M[y - 1][x] + M[y][x - 1] + M[y - 1][x - 1] in { 0: 1, 4: 1 }) s += 3; } return s + 10 * (Math.abs(on * 20 / N / N - 10) | 0); };
  let best = 0, low = 1e9; for (let m = 0; m < 8; m++) { flip(m); format(m); const s = clumps(); if (s < low) { low = s; best = m; } flip(m); }
  flip(best); format(best);
  let p = ""; M.forEach((row, y) => { for (let x = 0; x < N; x++) if (row[x]) { let w = 1; while (row[x + w]) w++; p += `M${x} ${y}h${w}v1h-${w}z`; x += w; } });
  return `<svg class="qr" viewBox="-4 -4 ${N + 8} ${N + 8}" shape-rendering="crispEdges" role="img" aria-label="QR code to join the game"><path d="M-4-4h${N + 8}v${N + 8}h-${N + 8}z" fill="${light}"/><path d="${p}" fill="${dark}"/></svg>`;
}
