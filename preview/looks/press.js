// The Daily Waffle's darkroom: draws everyone as a press photo, then prints it in dots like a real paper.
// photo("Grant", "shock") gives you HTML. Expressions: flat, smug, shock, laugh, panic, shifty.
const PEOPLE = {
  Sam: { c: "#FFD400", w: 43, jaw: 30, chin: 158, top: 40, ear: 9, brow: 7, nose: 13, hair: "quiff", tone: 25, wear: "tie" },
  Grant: { c: "#19B5F1", w: 45, jaw: 42, chin: 160, top: 34, ear: 14, brow: 8, nose: 17, hair: "bald", tone: 30, wear: "polo", beard: true },
  Uri: { c: "#FF5FA8", w: 42, jaw: 32, chin: 154, top: 44, ear: 8, brow: 5, nose: 14, hair: "curls", tone: 32, wear: "hood", specs: true },
  Ben: { c: "#8BD450", w: 41, jaw: 26, chin: 162, top: 40, ear: 7, brow: 6, nose: 15, hair: "mullet", tone: 24, wear: "shell", tache: true },
  Joel: { c: "#FF7A2F", w: 40, jaw: 40, chin: 166, top: 42, ear: 9, brow: 6, nose: 19, hair: "side", tone: 40, wear: "bow" },
  Doris: { c: "#C9A7FF", w: 40, jaw: 30, chin: 156, top: 46, ear: 6, brow: 3, nose: 12, hair: "beehive", tone: 205, wear: "pearls", specs: true, lips: true },
};
const g8 = v => `rgb(${v},${v},${v})`;

function drawPerson(g, p, ex, hat, bare) {
  const X = 100, eyeY = 98, L = X - p.w, R = X + p.w, shape = (fn, fill, line, lw = 2.5) => { g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.lineCap = g.lineJoin = "round"; g.stroke(); } };
  const lin = (a, b, y = 0) => { const q = g.createLinearGradient(L, y, R, y + 30); q.addColorStop(0, g8(a)); q.addColorStop(.45, g8(a - 8)); q.addColorStop(1, g8(b)); return q; };
  const head = c => { c.moveTo(L, eyeY - 8); c.bezierCurveTo(L - 1, p.top - 8, R + 1, p.top - 8, R, eyeY - 8); c.bezierCurveTo(R, eyeY + 34, X + p.jaw, p.chin, X, p.chin); c.bezierCurveTo(X - p.jaw, p.chin, L, eyeY + 34, L, eyeY - 8); };
  if (ex === "paper") { // just the bits left unprinted, so skin comes out paper-white
    const W = "#FBF6E9"; if (p.hair === "beehive") shape(c => { c.moveTo(50, 104); c.bezierCurveTo(38, 40, 62, -14, 100, -14); c.bezierCurveTo(138, -14, 162, 40, 150, 104); }, W);
    [[L - 2, -1], [R + 2, 1]].forEach(([x, s]) => shape(c => c.ellipse(x + s * p.ear * .35, eyeY + 6, p.ear * .8, p.ear * 1.35, s * .15, 0, 7), W)); shape(head, W);
    shape(c => { c.moveTo(80, 140); c.lineTo(78, 166); c.quadraticCurveTo(100, 184, 122, 166); c.lineTo(120, 140); }, W);
    if (p.wear === "tie" || p.wear === "bow" || p.wear === "shell") shape(c => { c.moveTo(74, 160); c.lineTo(68, 172); c.lineTo(100, 200); c.lineTo(132, 172); c.lineTo(126, 160); }, W);
    return;
  }
  // wall, and the hard shadow you get from a flashbulb
  if (!bare) {
  const bg = g.createRadialGradient(80, 70, 10, 100, 100, 150); bg.addColorStop(0, g8(255)); bg.addColorStop(1, g8(205)); g.fillStyle = bg; g.fillRect(-60, -60, 320, 320);
  g.save(); g.translate(17, 11); g.globalAlpha = .33; shape(head, g8(20)); if (p.hair === "beehive") shape(c => c.ellipse(X, 34, 42, 40, 0, 0, 7), g8(20)); shape(c => c.ellipse(X, 215, 84, 58, 0, 0, 7), g8(20)); g.restore();
  }
  // hair behind the head
  const H = g8(p.tone), HL = g8(Math.min(255, p.tone + 55));
  if (p.hair === "mullet") shape(c => { c.moveTo(60, 84); c.bezierCurveTo(50, 116, 58, 142, 50, 156); c.quadraticCurveTo(44, 168, 28, 168); c.quadraticCurveTo(40, 178, 56, 175); c.quadraticCurveTo(50, 184, 42, 187); c.lineTo(158, 187); c.quadraticCurveTo(150, 184, 145, 175); c.quadraticCurveTo(160, 178, 173, 168); c.quadraticCurveTo(156, 168, 150, 156); c.bezierCurveTo(142, 142, 150, 116, 140, 84); }, H);
  if (p.hair === "beehive") shape(c => { c.moveTo(50, 104); c.bezierCurveTo(38, 40, 62, -14, 100, -14); c.bezierCurveTo(138, -14, 162, 40, 150, 104); }, H, g8(120), 2);
  if (p.hair === "curls") [[54, 92, 17], [50, 70, 18], [62, 48, 20], [84, 34, 21], [110, 32, 21], [134, 44, 21], [149, 66, 18], [147, 92, 17]].forEach(([x, y, r]) => shape(c => c.arc(x, y, r, 0, 7), H));
  // shoulders
  const cloth = { tie: 235, polo: 45, hood: 120, shell: 150, bow: 30, pearls: 85 }[p.wear];
  shape(c => { c.moveTo(4, 204); c.bezierCurveTo(8, 176, 44, 168, 70, 162); c.lineTo(130, 162); c.bezierCurveTo(156, 168, 192, 176, 196, 204); }, lin(cloth, Math.max(0, cloth - 70)), g8(15));
  shape(c => { c.moveTo(80, 140); c.lineTo(78, 166); c.quadraticCurveTo(100, 184, 122, 166); c.lineTo(120, 140); }, lin(165, 95));
  if (p.wear === "tie") { shape(c => { c.moveTo(78, 164); c.lineTo(66, 172); c.lineTo(88, 192); c.lineTo(100, 178); c.lineTo(112, 192); c.lineTo(134, 172); c.lineTo(122, 164); c.lineTo(100, 178); c.closePath(); }, g8(250), g8(30)); shape(c => { c.moveTo(94, 178); c.lineTo(106, 178); c.lineTo(112, 204); c.lineTo(86, 204); c.closePath(); }, g8(40)); }
  if (p.wear === "polo") shape(c => { c.moveTo(74, 156); c.lineTo(72, 178); c.quadraticCurveTo(100, 192, 128, 178); c.lineTo(126, 156); }, g8(55), g8(10));
  if (p.wear === "hood") { shape(c => { c.moveTo(66, 160); c.quadraticCurveTo(100, 206, 134, 160); c.lineTo(146, 172); c.quadraticCurveTo(100, 226, 54, 172); c.closePath(); }, g8(95), g8(20)); shape(c => { c.moveTo(88, 184); c.lineTo(86, 204); c.moveTo(112, 184); c.lineTo(114, 204); }, null, g8(245), 4); }
  if (p.wear === "shell") { shape(c => { c.moveTo(20, 184); c.lineTo(100, 200); c.lineTo(180, 184); c.lineTo(188, 204); c.lineTo(12, 204); }, g8(35)); shape(c => { c.moveTo(100, 172); c.lineTo(100, 204); }, null, g8(240), 4); shape(c => { c.moveTo(74, 160); c.lineTo(86, 182); c.lineTo(100, 172); c.lineTo(114, 182); c.lineTo(126, 160); }, g8(215), g8(20)); }
  if (p.wear === "bow") { shape(c => { c.moveTo(76, 164); c.lineTo(100, 204); c.lineTo(124, 164); }, g8(250)); shape(c => { c.moveTo(100, 180); c.lineTo(78, 168); c.lineTo(78, 194); c.closePath(); c.moveTo(100, 180); c.lineTo(122, 168); c.lineTo(122, 194); c.closePath(); }, g8(20), g8(230), 1.5); }
  if (p.wear === "pearls") for (let i = 0; i < 9; i++) shape(c => c.arc(76 + i * 6, 170 + Math.sin(i / 8 * 3.14) * 13, 4.2, 0, 7), g8(255), g8(60), 1.2);
  // ears, then the face with light from the left
  [[L - 2, -1], [R + 2, 1]].forEach(([x, s]) => { shape(c => c.ellipse(x + s * p.ear * .35, eyeY + 6, p.ear * .8, p.ear * 1.35, s * .15, 0, 7), s < 0 ? g8(205) : g8(120), g8(30), 2.2); });
  shape(head, lin(244, 128), g8(18), 3);
  g.save(); g.beginPath(); head(g); g.clip();
  const sh = g.createRadialGradient(80, 84, 20, 96, 100, 78); sh.addColorStop(0, "rgba(255,255,255,.35)"); sh.addColorStop(.6, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.42)"); g.fillStyle = sh; g.fillRect(0, 0, 200, 200);
  if (p.beard) shape(c => { c.moveTo(L - 4, eyeY + 6); c.bezierCurveTo(L + 6, eyeY + 28, 76, eyeY + 24, 84, 126); c.quadraticCurveTo(100, 119, 116, 126); c.bezierCurveTo(124, eyeY + 24, R - 6, eyeY + 28, R + 4, eyeY + 6); c.lineTo(R + 6, 204); c.lineTo(L - 6, 204); }, g8(38));
  g.restore();
  // hair in front
  if (p.hair === "quiff") { shape(c => { c.moveTo(L - 3, 94); c.bezierCurveTo(L - 8, 62, 58, 44, 66, 34); c.bezierCurveTo(78, 6, 132, 4, 150, 24); c.bezierCurveTo(158, 38, 150, 54, R + 3, 94); c.bezierCurveTo(R - 2, 76, R - 8, 66, 128, 60); c.bezierCurveTo(108, 66, 82, 66, 66, 62); c.bezierCurveTo(60, 72, L + 2, 80, L - 3, 94); }, H); shape(c => { c.moveTo(76, 40); c.bezierCurveTo(90, 18, 122, 14, 140, 28); c.moveTo(74, 50); c.bezierCurveTo(92, 32, 118, 28, 138, 40); }, null, HL, 3); }
  if (p.hair === "bald") shape(c => c.ellipse(80, 54, 13, 7, -.5, 0, 7), g8(255));
  if (p.hair === "curls") [[64, 56, 14], [80, 46, 15], [98, 43, 15], [117, 46, 15], [134, 57, 13]].forEach(([x, y, r]) => { shape(c => c.arc(x, y, r, 0, 7), H); shape(c => c.arc(x - 2, y - 2, r * .5, 3.4, 5.4), null, HL, 2.5); });
  if (p.hair === "mullet") { shape(c => { c.moveTo(L - 3, 96); c.bezierCurveTo(L - 9, 66, L - 4, 44, 70, 34); [[72, 20], [84, 30], [90, 14], [101, 27], [110, 13], [117, 29], [130, 20], [131, 34]].forEach(([x, y]) => c.lineTo(x, y)); c.bezierCurveTo(R + 4, 44, R + 9, 66, R + 3, 96); c.lineTo(R - 4, 72); c.lineTo(126, 78); c.lineTo(118, 66); c.lineTo(106, 78); c.lineTo(96, 66); c.lineTo(84, 78); c.lineTo(76, 66); c.lineTo(L + 4, 76); c.closePath(); }, H, g8(20), 2); shape(c => { c.moveTo(74, 48); c.quadraticCurveTo(98, 38, 126, 47); }, null, HL, 3); }
  if (p.hair === "side") { shape(c => { c.moveTo(L - 3, 96); c.bezierCurveTo(L - 10, 44, 76, 26, 104, 28); c.bezierCurveTo(140, 28, R + 10, 54, R + 3, 96); c.bezierCurveTo(R - 2, 76, 132, 62, 82, 54); c.bezierCurveTo(74, 66, L, 72, L - 3, 96); }, H); shape(c => { c.moveTo(84, 46); c.bezierCurveTo(108, 38, 130, 48, 142, 66); }, null, HL, 3); }
  if (p.hair === "beehive") { shape(c => { c.moveTo(L - 2, 92); c.bezierCurveTo(L + 4, 60, 88, 52, 104, 50); c.bezierCurveTo(124, 54, R, 64, R + 2, 92); c.bezierCurveTo(R + 14, 40, 140, 20, 100, 22); c.bezierCurveTo(60, 20, L - 14, 40, L - 2, 92); }, g8(222), g8(110), 2); [[62, 20, 138, 14], [58, 36, 142, 32], [70, 4, 130, 0]].forEach(([a, b, c2, d]) => shape(c => { c.moveTo(a, b + 8); c.quadraticCurveTo(100, b - 12, c2, d + 10); }, null, g8(120), 2)); }
  // eyes
  const D = g8(12), wide = ex === "shock" || ex === "panic", ox = ex === "shifty" ? 5 : ex === "smug" ? 3 : 0;
  [[80, -1], [121, 1]].forEach(([x, s]) => {
    if (ex === "laugh") { shape(c => { c.moveTo(x - 10, eyeY + 2); c.quadraticCurveTo(x, eyeY - 10, x + 10, eyeY + 2); }, null, D, 4.5); shape(c => { c.moveTo(x + s * 14, eyeY + 4); c.lineTo(x + s * 19, eyeY + 1); c.moveTo(x + s * 13, eyeY + 9); c.lineTo(x + s * 18, eyeY + 10); }, null, g8(70), 2); }
    else {
      const ry = wide ? 10.5 : ex === "smug" ? 5 : 6.8, rx = wide ? 11 : 10;
      shape(c => c.ellipse(x, eyeY, rx, ry, 0, 0, 7), g8(255), D, 2.4);
      shape(c => c.arc(x + ox, eyeY + (ex === "smug" ? 0 : .5), wide ? 3.4 : 4.6, 0, 7), D); shape(c => c.arc(x + ox - 1.5, eyeY - 1.5, 1.3, 0, 7), g8(255));
      shape(c => { c.moveTo(x - rx - 1, eyeY - ry * .35); c.quadraticCurveTo(x, eyeY - ry - (wide ? 4 : 2), x + rx + 1, eyeY - ry * .35); }, null, D, 4);
      shape(c => { c.moveTo(x - 8, eyeY + ry + 4); c.quadraticCurveTo(x, eyeY + ry + 7, x + 8, eyeY + ry + 3); }, null, g8(120), 2);
    }
    const by = eyeY - (wide ? 25 : ex === "laugh" ? 19 : 16), up = ex === "smug" && s > 0 ? -9 : 0, tilt = ex === "panic" ? -s * 6 : ex === "shock" ? 0 : s * 2;
    shape(c => { c.moveTo(x - 13, by + up + (s < 0 ? -tilt : tilt * -1) * -.5 + 2); c.quadraticCurveTo(x, by + up - 6, x + 13, by + up + tilt); }, null, p.beard || p.tone < 100 ? D : g8(90), p.brow);
  });
  if (p.specs) { [[80], [121]].forEach(([x]) => shape(c => c.ellipse(x, eyeY + 1, 17, 15, 0, 0, 7), "rgba(255,255,255,.12)", D, 4)); shape(c => { c.moveTo(97, eyeY - 1); c.quadraticCurveTo(100, eyeY - 5, 104, eyeY - 1); c.moveTo(63, eyeY - 2); c.lineTo(L, eyeY - 6); c.moveTo(138, eyeY - 2); c.lineTo(R, eyeY - 6); }, null, D, 4); }
  // nose
  shape(c => { c.moveTo(103, eyeY + 2); c.bezierCurveTo(104, eyeY + 14, 100 + p.nose * .7, eyeY + 18, 100 + p.nose * .55, eyeY + 25); c.quadraticCurveTo(101, eyeY + 31, 93, eyeY + 26); }, null, g8(45), 3);
  shape(c => { c.moveTo(105, eyeY + 4); c.lineTo(103 + p.nose * .75, eyeY + 22); c.lineTo(112 + p.nose * .4, eyeY + 14); c.closePath(); }, "rgba(0,0,0,.16)");
  // mouth
  const my = 141, W = 17;
  if (p.tache) shape(c => { c.moveTo(101, my - 12); c.bezierCurveTo(90, my - 18, 78, my - 8, 74, my + 3); c.bezierCurveTo(86, my - 3, 94, my - 3, 101, my - 5); c.bezierCurveTo(108, my - 3, 116, my - 3, 128, my + 3); c.bezierCurveTo(124, my - 8, 112, my - 18, 101, my - 12); }, g8(50));
  const M = p.beard && ex !== "shock" && ex !== "laugh" ? g8(250) : D, lip = p.lips ? 6 : 4, open = (rx, ry, y = my) => { shape(c => c.ellipse(101, y, rx, ry, 0, 0, 7), D, D, 2); };
  if (ex === "shock") { open(9, 12, my + 1); shape(c => c.ellipse(101, my + 8, 6, 4, 0, 0, 7), g8(120)); }
  else if (ex === "laugh") { shape(c => { c.moveTo(77, my - 6); c.quadraticCurveTo(101, my + 2, 125, my - 6); c.quadraticCurveTo(122, my + 18, 101, my + 18); c.quadraticCurveTo(80, my + 18, 77, my - 6); }, D, D, 3); shape(c => { c.moveTo(81, my - 4); c.quadraticCurveTo(101, my + 3, 121, my - 4); c.lineTo(119, my + 3); c.quadraticCurveTo(101, my + 9, 83, my + 3); c.closePath(); }, g8(255)); shape(c => c.ellipse(101, my + 13, 9, 4, 0, 0, 7), g8(140)); }
  else if (ex === "panic") { shape(c => { c.moveTo(80, my + 4); [[86, -3], [93, 5], [101, -3], [109, 5], [116, -3], [122, 4]].forEach(([x, d]) => c.lineTo(x, my + d)); }, null, M, 5); }
  else if (ex === "smug") shape(c => { c.moveTo(84, my + 3); c.quadraticCurveTo(106, my + 7, 122, my - 8); c.moveTo(119, my - 12); c.quadraticCurveTo(126, my - 8, 125, my - 3); }, null, M, lip);
  else if (ex === "shifty") shape(c => { c.moveTo(86, my + 2); c.quadraticCurveTo(98, my - 3, 116, my + 1); }, null, M, lip);
  else shape(c => { c.moveTo(101 - W, my); c.quadraticCurveTo(101, my + 5, 101 + W, my); }, null, M, lip);
  if (p.lips && ex !== "shock") shape(c => { c.moveTo(94, my + 9); c.quadraticCurveTo(101, my + 12, 108, my + 9); }, null, g8(110), 3);
  if (p.jaw > 38 && !p.beard) shape(c => { c.moveTo(101, p.chin - 13); c.quadraticCurveTo(98, p.chin - 8, 101, p.chin - 5); }, null, g8(70), 2.5);
  if (ex === "panic" || ex === "shock") [[56, 58], [146, 66], [49, 78]].forEach(([x, y]) => shape(c => { c.moveTo(x, y - 9); c.quadraticCurveTo(x + 7, y + 2, x, y + 5); c.quadraticCurveTo(x - 7, y + 2, x, y - 9); }, g8(255), D, 2));
  if (hat) { shape(c => c.ellipse(100, 48, 66, 11, 0, 0, 7), g8(15)); shape(c => { c.moveTo(62, 46); c.lineTo(57, -20); c.lineTo(143, -20); c.lineTo(138, 46); c.quadraticCurveTo(100, 56, 62, 46); }, g8(22)); shape(c => { c.moveTo(61, 33); c.quadraticCurveTo(100, 44, 139, 33); }, null, g8(190), 11); shape(c => { c.moveTo(70, -8); c.lineTo(73, 22); }, null, g8(110), 6); }
}

// Any picture in, printer's dots out. (It'd work on a real photo too.)
function dots(src, cell = 5.6, ink = [20, 17, 15]) {
  const S = src.width, a = src.getContext("2d").getImageData(0, 0, S, S), d = a.data, k = Math.PI * 2 / cell, c = Math.cos(.7) * k, s = Math.sin(.7) * k;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, l = Math.pow((d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, 1.15);
    const t = .5 + (Math.cos(x * c + y * s) + Math.cos(y * c - x * s)) * .23;
    d[i] = ink[0]; d[i + 1] = ink[1]; d[i + 2] = ink[2]; d[i + 3] = Math.max(0, Math.min(1, (t - l) * 4 + .5)) * 255;
  }
  src.getContext("2d").putImageData(a, 0, 0);
  return src;
}
const shots = {};
// big: true prints at twice the size for front pages. cut: true scissors them out with a white edge, no background.
function shot(n, ex = "flat", { big = false, cut = false } = {}) {
  const key = [n, ex, big, cut].join();
  if (shots[key]) return shots[key];
  const S = big ? 860 : 420, hat = n === "Joel", small = hat || n === "Doris", paint = c => c.getContext("2d", { willReadFrequently: true });
  const blank = () => { const c = document.createElement("canvas"); c.width = c.height = S; return c; };
  const plate = (e, dx = 0, dy = 0, bare = false) => { const c = blank(), g = paint(c); g.translate(dx * S / 420, dy * S / 420); g.scale(S / 200, S / 200); if (small) { g.translate(18, 34); g.scale(.83, .83); } if (cut) { g.translate(8, 10); g.scale(.92, .95); } drawPerson(g, PEOPLE[n], e, hat, bare); g.setTransform(1, 0, 0, 1, 0, 0); return c; };
  const cell = 5.6 * S / 420, skin = plate("paper", -5, 3); // the white's a touch out of line, like cheap printing
  const out = blank(), g = paint(out);
  if (cut) {
    const body = plate(ex, 0, 0, true), tint = c => { const t = blank(), q = paint(t); q.drawImage(body, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = c; q.fillRect(0, 0, S, S); return t; };
    const edge = tint("#FBF6E9"), flat = tint(PEOPLE[n].c), w = S * .016;
    for (let i = 0; i < 24; i++) g.drawImage(edge, Math.cos(i * .2618) * w, Math.sin(i * .2618) * w);
    g.drawImage(flat, 0, 0); g.drawImage(skin, 0, 0);
    const white = blank(), q = paint(white); q.fillStyle = "#fff"; q.fillRect(0, 0, S, S); q.drawImage(body, 0, 0); g.drawImage(dots(white, cell), 0, 0);
  } else { g.drawImage(skin, 0, 0); g.drawImage(dots(plate(ex), cell), 0, 0); }
  return shots[key] = out.toDataURL();
}
// bar: true puts the black censor strip over the eyes. The picture fills whatever box you give it, and the strip stays on the eyes.
const photo = (n, ex = "flat", { bar = true, st = "", cls = "", ...how } = {}) => `<span class="photo ${how.cut ? "cutout" : ""} ${cls}" data-who="${n}" style="--c:${PEOPLE[n].c};${st}"><span class="sq ${n === "Joel" || n === "Doris" ? "low" : ""}"><img src="${shot(n, ex, how)}" alt="" draggable="false">${bar ? `<i class="bar"></i>` : ""}</span></span>`;
const setFace = (el, ex) => { const i = el && el.querySelector("img"); if (i) i.src = shot(el.dataset.who, ex); };

// Paper grain, creases and worn ink, made once and used as background pictures
function grain() {
  const make = (S, fn) => { const c = document.createElement("canvas"); c.width = c.height = S; fn(c.getContext("2d"), S); return `url(${c.toDataURL()})`; }, R = Math.random;
  const paper = make(480, (g, S) => { for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${R() < .5 ? "70,50,20" : "255,255,255"},${R() * .1})`; g.fillRect(R() * S, R() * S, 1 + R() * 1.6, 1 + R() * 1.6); } g.lineWidth = .7; for (let i = 0; i < 170; i++) { g.strokeStyle = `rgba(90,65,30,${.04 + R() * .09})`; const x = R() * S, y = R() * S; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + R() * 14 - 7, y + R() * 14 - 7, x + R() * 24 - 12, y + R() * 24 - 12); g.stroke(); } });
  const worn = make(600, (g, S) => { for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(244,239,226,${.25 + R() * .6})`; const r = R() * R() * 2.1; g.beginPath(); g.arc(R() * S, R() * S, r, 0, 7); g.fill(); } });
  document.documentElement.style.setProperty("--grain", paper); document.documentElement.style.setProperty("--worn", worn);
}
