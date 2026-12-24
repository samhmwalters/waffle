// The heroes and Waffle City, all drawn in code as flat shapes. No pictures to load.
// hero("Grant", { ex: "smug" }) gives an SVG. The mask is its own group (class "mask"), so it can be ripped off.
// Expressions: flat, smug, shock, laugh.
const INK = "#17101C", CREAM = "#FFF4DA";
const HEROES = {
  Sam: { alias: "Captain Porkies", c: "#FFC01E", d: "#E58A00", l: "#FFDE7A", skin: "#F4B98D", sh: "#D58C62" },
  Grant: { alias: "The Whopper", c: "#2AA5F0", d: "#1467B8", l: "#8AD3FF", skin: "#F0B08A", sh: "#CC8060" },
  Uri: { alias: "Doctor Codswallop", c: "#FF5C9E", d: "#C22768", l: "#FFA9CC", skin: "#C98A5E", sh: "#9F6440" },
  Ben: { alias: "The Mighty Blag", c: "#45BF55", d: "#1F8038", l: "#9BE59B", skin: "#F6C39F", sh: "#D7966F" },
  Joel: { alias: "Pants-on-Fire", c: "#FF7A2B", d: "#C9430C", l: "#FFB681", skin: "#EBAE86", sh: "#C47F58" },
};
const pg = (pts, f, x = "") => `<polygon points="${pts}" fill="${f}" ${x}/>`, pa = (d, f, x = "") => `<path d="${d}" fill="${f}" ${x}/>`;
const ln = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// the badge everyone wears: a little waffle
const badge = (x, y, r, a = CREAM, b = INK) => `<g transform="translate(${x} ${y}) skewX(-8)"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * .32}" fill="${b}"/>${[-1, 1].map(i => [-1, 1].map(j => `<rect x="${i * r * .44 - r * .34}" y="${j * r * .44 - r * .34}" width="${r * .68}" height="${r * .68}" rx="${r * .14}" fill="${a}"/>`).join("")).join("")}</g>`;

// real eyes, under the mask. x1/x2 are the two eyes, y their height
function eyes(ex, x1, x2, y, r = 1) {
  const one = (x, s) => {
    if (ex === "laugh") return ln(`M${x - 15 * r} ${y + 5}Q${x} ${y - 13 * r} ${x + 15 * r} ${y + 5}`, 7);
    const big = ex === "shock", rx = (big ? 17 : 15) * r, ry = (big ? 18 : ex === "smug" ? 8 : 11) * r, look = ex === "smug" ? 4 : 0;
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff"/><circle cx="${x + look}" cy="${y}" r="${(big ? 4.5 : 6.5) * r}" fill="${INK}"/>` + (ex === "smug" ? pa(`M${x - rx - 2} ${y - ry - 3}h${2 * rx + 4}v${ry + 1}h-${2 * rx + 4}z`, "var(--sk)") + ln(`M${x - rx} ${y - 2}h${2 * rx}`, 4.5) : "");
  };
  const by = y - (ex === "shock" ? 38 : ex === "laugh" ? 26 : 22) * r;
  const brow = (x, s) => { const [inn, out, up] = { smug: s > 0 ? [-3, 1, 8] : [5, -1, 0], shock: [-4, 3, 0], laugh: [0, 4, 0] }[ex] || [3, 0, 0], a = x - s * 19 * r, b = x + s * 19 * r, Y = by - up; return pg(`${a},${Y + inn} ${b},${Y + out} ${b},${Y + out + 7} ${a},${Y + inn + 11}`, "var(--br)"); };
  return one(x1, -1) + one(x2, 1) + brow(x1, -1) + brow(x2, 1);
}
// blank white mask eyes
function slits(ex, x1, x2, y, k = 1) {
  const w = 19 * k, h = (ex === "shock" ? 15 : ex === "smug" ? 7 : 10) * k;
  if (ex === "shock") return [x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="${w * .85}" ry="${h}" fill="#fff" class="glow"/>`).join("");
  const s = (x, m) => pg(`${x - m * w},${y - h * .1} ${x + m * w},${y - h} ${x + m * w * .72},${y + h} ${x - m * w * .5},${y + h * .8}`, "#fff", 'class="glow"');
  return s(x1, -1) + s(x2, 1);
}
function mouth(ex, x, y, k = 1, c = INK) {
  if (ex === "laugh") return pa(`M${x - 34 * k} ${y - 8}Q${x} ${y + 2} ${x + 34 * k} ${y - 8}Q${x + 28 * k} ${y + 28 * k} ${x} ${y + 28 * k}Q${x - 28 * k} ${y + 28 * k} ${x - 34 * k} ${y - 8}Z`, INK) + pa(`M${x - 29 * k} ${y - 6}Q${x} ${y + 3} ${x + 29 * k} ${y - 6}L${x + 25 * k} ${y + 5}Q${x} ${y + 12} ${x - 25 * k} ${y + 5}Z`, "#fff");
  if (ex === "shock") return `<ellipse cx="${x}" cy="${y + 7}" rx="${12 * k}" ry="${17 * k}" fill="${INK}"/>`;
  if (ex === "smug") return ln(`M${x - 24 * k} ${y + 3}Q${x + 6 * k} ${y + 12} ${x + 27 * k} ${y - 9}`, 7 * k, c);
  return ln(`M${x - 20 * k} ${y + 2}H${x + 20 * k}`, 7 * k, c);
}

const DRAW = {
  // big quiff, square jaw, domino mask with ribbons
  Sam: (h, ex) => ({
    back: pg("58,480 82,300 150,262 256,262 322,300 392,480", h.d) + pg("256,262 322,300 392,480 300,480", "#0003"),
    body: pa("M84 480L52 346Q62 306 116 296L164 286L200 330L238 286L286 296Q340 306 348 346L318 480Z", h.c) + pa("M238 286L286 296Q340 306 348 346L318 480H232L212 344Z", h.d) + pg("150,290 200,346 250,290 262,300 200,372 138,300", INK) + badge(200, 402, 27),
    neck: pg("168,246 234,246 240,292 200,334 162,292", h.sh),
    head: pa("M136 126H264L267 212L240 264Q200 284 160 264L133 212Z", h.skin) + pa("M224 126H264L267 212L240 264Q222 273 204 274L236 214Z", h.sh) + pa("M200 180L216 222H192Z", h.sh) + pa("M134 166L122 162Q114 190 128 210L136 208ZM266 166L278 162Q286 190 272 210L264 208Z", h.skin),
    hair: pa("M130 170L122 104Q132 74 178 62L306 26Q322 78 276 112L270 170L256 128L148 130Z", INK) + pa("M166 88Q230 70 288 48Q270 78 176 104Z", "#4A3A58"),
    eyes: [168, 232, 180], mouth: [202, 240, 1], brow: INK,
    mask: pg("268,164 330,140 316,166 344,178 276,186", INK) + pa("M126 158Q166 144 200 160Q234 144 274 158L268 200Q236 214 208 190H192Q164 214 132 200Z", INK), slits: [166, 234, 178, 1.05],
  }),
  // enormous shoulders, tiny bald head, beard, cowl with fins
  Grant: (h, ex) => ({
    back: pg("4,480 44,262 200,214 356,262 396,480", h.d),
    body: pa("M20 480L6 322Q22 250 116 240L200 262L284 240Q378 250 394 322L380 480Z", h.c) + pa("M284 240Q378 250 394 322L380 480H232L250 300Z", h.d) + pg("70,480 92,380 112,480", h.d) + pa("M96 246L200 330L304 246L322 252L200 356L78 252Z", INK) + badge(200, 408, 34),
    neck: pg("158,214 242,214 252,252 200,284 148,252", h.sh),
    head: pa("M142 136Q142 74 200 74Q258 74 258 136V196H142Z", h.skin) + pa("M214 76Q258 82 258 136V196H220L234 150Z", h.sh) + pa("M200 150L214 186H190Z", h.sh) + pa("M142 144L128 138Q118 164 134 184H142ZM258 144L272 138Q282 164 266 184H258Z", h.skin),
    hair: pa("M138 172Q150 196 176 190Q200 180 224 190Q250 196 262 172L268 230L200 292L132 230Z", "#2E1B22") + pa("M224 190Q250 196 262 172L268 230L200 292Z", INK),
    eyes: [174, 226, 146], mouth: [200, 216, .9], mc: CREAM, brow: "#2E1B22",
    mask: pa("M134 176L132 124Q138 64 200 62Q262 64 268 124L266 176L236 170L214 178L200 164L186 178L164 170Z", h.d) + pg("138,150 262,150 262,138 138,138", INK) + pa("M218 64Q262 70 268 124L266 176L236 170L222 175L240 120Z", INK, 'opacity=".45"') + pa("M184 76Q186 26 252 4Q230 40 232 78Z", CREAM) + pa("M216 70Q220 40 252 4Q230 40 232 78Z", "#D9C9A0"), slits: [172, 228, 144, 1],
  }),
  // a cloud of curls and huge goggles
  Uri: (h, ex) => ({
    back: pa("M70 480L104 296H296L330 480Z", h.d),
    body: pa("M92 480L78 350Q92 306 150 300L200 316L250 300Q308 306 322 350L308 480Z", h.c) + pa("M250 300Q308 306 322 350L308 480H226L220 330Z", h.d) + pa("M132 300Q200 350 268 300L284 312Q200 382 116 312Z", CREAM) + badge(200, 412, 27),
    neck: pg("172,256 230,256 236,304 200,330 166,304", h.sh),
    hairBack: [[200, 84, 62], [130, 104, 50], [270, 104, 50], [100, 164, 46], [300, 164, 46], [112, 222, 40], [288, 222, 40], [160, 66, 44], [242, 66, 44]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3B1730"/>`).join("") + [[270, 104, 50], [300, 164, 46], [288, 222, 40]].map(([x, y, r]) => `<circle cx="${x + 8}" cy="${y + 6}" r="${r - 8}" fill="${INK}"/>`).join(""),
    head: pa("M138 156Q138 116 200 116Q262 116 262 156V206Q256 272 200 276Q144 272 138 206Z", h.skin) + pa("M226 118Q262 122 262 156V206Q256 272 206 276Q240 240 236 186Z", h.sh) + pa("M200 184L212 222H190Z", h.sh),
    hair: [[158, 122, 24], [186, 112, 26], [216, 112, 26], [244, 122, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3B1730"/>`).join(""),
    eyes: [172, 230, 184], mouth: [202, 242, .95], brow: "#3B1730",
    mask: pg("96,172 304,172 304,192 96,192", INK) + `<circle cx="168" cy="182" r="38" fill="${CREAM}"/><circle cx="234" cy="182" r="38" fill="${CREAM}"/><circle cx="168" cy="182" r="28" fill="${INK}"/><circle cx="234" cy="182" r="28" fill="${INK}"/>`, slits: [168, 234, 182, .85],
  }),
  // ginger mullet, moustache, wrestler's mask
  Ben: (h, ex) => ({
    back: pa("M132 120L108 262L62 300L120 304L104 336L200 326L296 336L280 304L338 300L292 262L268 120Z", "#D9621E") + pa("M268 120L292 262L338 300L280 304L296 336L232 330Z", "#A33F0D"),
    body: pa("M88 480L66 350Q80 308 138 300H262Q320 308 334 350L312 480Z", h.c) + pa("M262 300Q320 308 334 350L312 480H230V300Z", h.d) + pg("150,298 200,380 250,298 270,302 200,414 130,302", CREAM) + badge(200, 424, 25),
    neck: pg("170,252 230,252 240,300 200,364 160,300", h.sh),
    head: pa("M144 116H256L260 232L232 280H168L140 232Z", h.skin) + pa("M224 116H256L260 232L232 280H206L234 226Z", h.sh) + pa("M200 168L216 214H190Z", h.sh),
    hair: pa("M136 150L130 96L160 104L158 66L188 90L204 52L218 88L250 64L244 104L272 96L264 150L250 122H150Z", "#D9621E") + pa("M218 88L250 64L244 104L272 96L264 150L250 122H222Z", "#A33F0D") + pa("M200 216Q172 210 150 246Q176 240 200 236Q224 240 250 246Q228 210 200 216Z", "#A33F0D"),
    eyes: [172, 228, 172], mouth: [200, 254, .8], brow: "#A33F0D",
    mask: pa("M136 236L132 118Q150 70 200 68Q250 70 268 118L264 236L232 212H168Z", h.d) + pa("M200 68Q250 70 268 118L264 236L232 212H216L238 130Z", INK, 'opacity=".4"') + pg("200,72 218,118 200,164 182,118", CREAM) + pa("M144 152L188 162L186 196L150 192Z", CREAM) + pa("M256 152L212 162L214 196L250 192Z", CREAM) + pa("M150 158L183 166L181 189L155 186Z", INK) + pa("M250 158L217 166L219 189L245 186Z", INK), slits: [168, 232, 175, .72],
  }),
  // the Dasher: all points and speed, winged helmet
  Joel: (h, ex) => ({
    back: pg("150,280 60,330 -10,320 40,372 -20,398 60,420 20,480 330,480 262,280", h.d),
    body: pa("M112 480L98 356L156 300L200 318L244 300L302 356L288 480Z", h.c) + pa("M244 300L302 356L288 480H222L214 330Z", h.d) + pg("108,380 292,340 294,366 110,410", CREAM) + badge(200, 440, 25),
    neck: pg("176,250 226,250 232,304 200,326 170,304", h.sh),
    head: pa("M146 104H256L262 196L212 290Q202 298 192 290L140 196Z", h.skin) + pa("M226 104H256L262 196L212 290Q206 295 200 295L234 200Z", h.sh) + pa("M202 176L220 220H194Z", h.sh),
    hair: pa("M138 172L132 112Q160 72 210 76Q262 80 268 118L262 172L252 128L214 112L150 134Z", INK) + pa("M156 104Q200 80 244 98Q200 98 160 122Z", "#4A3A58"),
    eyes: [172, 232, 176], mouth: [204, 242, .9], brow: INK,
    mask: pa("M130 200L132 112Q152 56 206 56Q262 60 272 112L270 200L236 208L206 184L170 208Z", h.c) + pa("M218 57Q262 64 272 112L270 200L236 208L218 194L242 128Z", h.d) + pg("138,128 40,60 92,118 28,112 88,146 48,158 134,168", CREAM) + pg("266,128 364,60 312,118 376,112 316,146 356,158 270,168", "#E9D7B0"), slits: [172, 232, 172, 1.1],
  }),
};
function hero(n, { ex = "flat", mask = true, cls = "", st = "" } = {}) {
  const h = HEROES[n], p = DRAW[n](h, ex);
  return `<svg class="hero ${cls}" data-who="${n}" viewBox="-30 0 460 480" preserveAspectRatio="xMidYMax meet" style="--sk:${h.skin};--br:${p.brow};${st}" aria-hidden="true">${p.back}${p.hairBack || ""}${p.neck}${p.body}${p.head}${eyes(ex, ...p.eyes)}${p.hair}${mouth(ex, ...p.mouth, p.mc)}${mask ? `<g class="mask">${p.mask}${slits(ex, ...p.slits)}</g>` : ""}</svg>`;
}
// Whoever wrote the answer, before we know: a hood, a cape and two eyes
const mystery = (st = "") => `<svg class="hero" viewBox="0 0 460 480" preserveAspectRatio="xMidYMax meet" style="${st}" aria-hidden="true">${pa("M230 34Q142 70 138 190L72 250L20 480L-10 760H470L440 480L388 250L322 190Q318 70 230 34Z", INK)}${pa("M230 96Q178 118 172 196Q190 250 230 262Q270 250 288 196Q282 118 230 96Z", "#07040A")}<g class="blink">${pg("176,186 220,200 214,220 186,212", "#fff")}${pg("284,186 240,200 246,220 274,212", "#fff")}</g></svg>`;

// Waffle City. t = [far, mid, near] colours. Windows are waffles, and there's a toaster, a fork and a syrup tower.
function city(t, w = 1920, h = 620, seed = 7, k = 1, sx = [.6, .36]) {
  let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, base = h;
  const row = (c, lo, hi, wMin, wMax, win) => { let x = -20, o = ""; while (x < w + 20) { const bw = (wMin + R() * (wMax - wMin)) * k, bh = (lo + R() * (hi - lo)) * k, lean = R() < .3 ? 26 * k : 0; o += pg(`${x},${base} ${x},${base - bh + lean} ${x + bw},${base - bh} ${x + bw},${base}`, c); if (win && R() < .75) { const n = Math.floor(bw / (34 * k)), m = Math.floor((bh - 60 * k) / (34 * k)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (R() < .3) o += `<rect x="${x + 14 * k + i * 34 * k}" y="${base - bh + 44 * k + j * 34 * k}" width="${17 * k}" height="${17 * k}" fill="${win}"/>`; } x += bw + (R() < .35 ? 24 * k : 0); } return o; };
  const at = (x, y, g) => `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
  const fork = c => pg("-9,0 9,0 12,-330 -12,-330", c) + pa("M-46 -480V-380Q-46 -330 0 -326Q46 -330 46 -380V-480H30V-392H16V-480H-16V-392H-30V-480Z", c);
  const syrup = c => pa("M-64 0V-190Q-64 -230 -24 -252V-300H24V-252Q64 -230 64 -190V0Z", c) + pg("-34,-300 34,-300 34,-330 -34,-330", c) + pa("M64 -200Q112 -196 108 -140Q104 -96 64 -96V-116Q88 -118 88 -148Q88 -176 64 -178Z", c);
  const toaster = (c, w1) => `<g class="pop">${`<rect x="-86" y="-330" width="74" height="120" rx="16" fill="${w1}"/><rect x="14" y="-316" width="74" height="110" rx="16" fill="${w1}"/>`}</g>` + pa("M-140 0V-170Q-140 -232 -84 -232H84Q140 -232 140 -170V0Z", c) + pg("140,-160 172,-160 172,-138 140,-138", c);
  return `<svg class="city" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${row(t[0], 240, 470, 80, 190)}${at(w * .2, base, fork(t[0]))}${row(t[1], 120, 330, 110, 230, t[0])}${at(w * sx[0], base - 30 * k, syrup(t[2]))}${at(w * sx[1], base - 40 * k, toaster(t[2], t[3] || t[0]))}${row(t[2], 40, 130, 160, 330)}</svg>`;
}
// The sun, the moon and the points: all waffles
const waffle = (c, d, st = "", inner = "") => `<div class="wf" style="${st}"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="98" fill="${d}"/><clipPath id="wfc"><circle r="86"/></clipPath><g clip-path="url(#wfc)" transform="rotate(-14)">${[-2, -1, 0, 1, 2].map(i => [-2, -1, 0, 1, 2].map(j => `<rect x="${i * 40 - 16}" y="${j * 40 - 16}" width="32" height="32" rx="5" fill="${c}"/>`).join("")).join("")}</g></svg>${inner}</div>`;
