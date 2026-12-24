// The heroes and Waffle City, all drawn in code as flat shapes. No pictures to load.
// hero("Grant", { ex: "smug" }) or hero("whopper") gives an SVG. The mask is its own group (class "mask"), so it can be ripped off.
// Expressions: flat, smug, shock, laugh.
const INK = "#17101C", CREAM = "#FFF4DA";
// Twelve characters. c = costume, d = its dark side, p = their panel colour. Keep d and p different, or half the costume vanishes into the panel.
const HEROES = {
  porkies: { alias: "Captain Porkies", line: "Told one at breakfast", c: "#FFC01E", d: "#B86200", p: "#E58A00", skin: "#F4B98D", sh: "#D58C62" },
  whopper: { alias: "The Whopper", line: "Goes big, never goes home", c: "#2AA5F0", d: "#0F4F8E", p: "#1467B8", skin: "#F0B08A", sh: "#CC8060" },
  codswallop: { alias: "Doctor Codswallop", line: "Not a real doctor", c: "#FF5C9E", d: "#932050", p: "#C22768", skin: "#C98A5E", sh: "#9F6440" },
  blag: { alias: "The Mighty Blag", line: "Definitely on the guest list", c: "#45BF55", d: "#18622B", p: "#1F8038", skin: "#F6C39F", sh: "#D7966F" },
  pants: { alias: "Pants-on-Fire", line: "Liar, liar", c: "#FF7A2B", d: "#99320A", p: "#C9430C", skin: "#EBAE86", sh: "#C47F58" },
  malarkey: { alias: "Madam Malarkey", line: "Sees your future, makes it up", c: "#9F63F2", d: "#6430B4", p: "#43208A", skin: "#F1BE9C", sh: "#CF9271" },
  balderdash: { alias: "Baron Balderdash", line: "Owns a castle. Doesn't", c: "#9DB0C6", d: "#445368", p: "#5A6E88", skin: "#F3BFA2", sh: "#D39377" },
  flannel: { alias: "The Flannel", line: "Soft, slippery, slightly damp", c: "#D5F6E8", d: "#307E69", p: "#3FA68A", skin: "#8F5B3C", sh: "#6B3F28" },
  direction: { alias: "Miss Direction", line: "Look over there", c: "#CBE22F", d: "#84A30C", p: "#566D05", skin: "#F8CFB3", sh: "#D9A283" },
  rot: { alias: "Tommy Rot", line: "Wasn't there, didn't do it", c: "#64588A", d: "#2B2342", p: "#3B3158", skin: "#E9B896", sh: "#C48D6B" },
  nan: { alias: "Nan the Wiser", line: "Butter wouldn't melt", c: "#DDA56B", d: "#6A4124", p: "#8C5630", skin: "#F3C7AB", sh: "#D49E80" },
  poppycock: { alias: "The Poppycock", line: "Crows about everything", c: "#F23A31", d: "#A6141B", p: "#6E0C1B", skin: "#D9A074", sh: "#B07A50" },
};
// who's playing as whom. Anyone not in here gets given a free one
const CHAR = { Sam: "porkies", Grant: "whopper", Uri: "codswallop", Ben: "blag", Joel: "pants" };
const who = n => HEROES[CHAR[n] || n], panel = n => who(n).p;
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
  porkies: (h, ex) => ({
    back: pg("58,480 82,300 150,262 256,262 322,300 392,480", h.d) + pg("256,262 322,300 392,480 300,480", "#0003"),
    body: pa("M84 480L52 346Q62 306 116 296L164 286L200 330L238 286L286 296Q340 306 348 346L318 480Z", h.c) + pa("M238 286L286 296Q340 306 348 346L318 480H232L212 344Z", h.d) + pg("150,290 200,346 250,290 262,300 200,372 138,300", INK) + badge(200, 402, 27),
    neck: pg("168,246 234,246 240,292 200,334 162,292", h.sh),
    head: pa("M136 126H264L267 212L240 264Q200 284 160 264L133 212Z", h.skin) + pa("M224 126H264L267 212L240 264Q222 273 204 274L236 214Z", h.sh) + pa("M200 180L216 222H192Z", h.sh) + pa("M134 166L122 162Q114 190 128 210L136 208ZM266 166L278 162Q286 190 272 210L264 208Z", h.skin),
    hair: pa("M130 170L122 104Q132 74 178 62L306 26Q322 78 276 112L270 170L256 128L148 130Z", INK) + pa("M166 88Q230 70 288 48Q270 78 176 104Z", "#4A3A58"),
    eyes: [168, 232, 180], mouth: [202, 240, 1], brow: INK,
    mask: pg("268,164 330,140 316,166 344,178 276,186", INK) + pa("M126 158Q166 144 200 160Q234 144 274 158L268 200Q236 214 208 190H192Q164 214 132 200Z", INK), slits: [166, 234, 178, 1.05],
  }),
  // enormous shoulders, tiny bald head, beard, cowl with fins
  whopper: (h, ex) => ({
    back: pg("4,480 44,262 200,214 356,262 396,480", h.d),
    body: pa("M20 480L6 322Q22 250 116 240L200 262L284 240Q378 250 394 322L380 480Z", h.c) + pa("M284 240Q378 250 394 322L380 480H232L250 300Z", h.d) + pg("70,480 92,380 112,480", h.d) + pa("M96 246L200 330L304 246L322 252L200 356L78 252Z", INK) + badge(200, 408, 34),
    neck: pg("158,214 242,214 252,252 200,284 148,252", h.sh),
    head: pa("M142 136Q142 74 200 74Q258 74 258 136V196H142Z", h.skin) + pa("M214 76Q258 82 258 136V196H220L234 150Z", h.sh) + pa("M200 150L214 186H190Z", h.sh) + pa("M142 144L128 138Q118 164 134 184H142ZM258 144L272 138Q282 164 266 184H258Z", h.skin),
    hair: pa("M138 172Q150 196 176 190Q200 180 224 190Q250 196 262 172L268 230L200 292L132 230Z", "#2E1B22") + pa("M224 190Q250 196 262 172L268 230L200 292Z", INK),
    eyes: [174, 226, 146], mouth: [200, 216, .9], mc: CREAM, brow: "#2E1B22",
    mask: pa("M134 176L132 124Q138 64 200 62Q262 64 268 124L266 176L236 170L214 178L200 164L186 178L164 170Z", h.d) + pg("138,150 262,150 262,138 138,138", INK) + pa("M218 64Q262 70 268 124L266 176L236 170L222 175L240 120Z", INK, 'opacity=".45"') + pa("M184 76Q186 26 252 4Q230 40 232 78Z", CREAM) + pa("M216 70Q220 40 252 4Q230 40 232 78Z", "#D9C9A0"), slits: [172, 228, 144, 1],
  }),
  // a cloud of curls and huge goggles
  codswallop: (h, ex) => ({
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
  blag: (h, ex) => ({
    back: pa("M132 120L108 262L62 300L120 304L104 336L200 326L296 336L280 304L338 300L292 262L268 120Z", "#D9621E") + pa("M268 120L292 262L338 300L280 304L296 336L232 330Z", "#A33F0D"),
    body: pa("M88 480L66 350Q80 308 138 300H262Q320 308 334 350L312 480Z", h.c) + pa("M262 300Q320 308 334 350L312 480H230V300Z", h.d) + pg("150,298 200,380 250,298 270,302 200,414 130,302", CREAM) + badge(200, 424, 25),
    neck: pg("170,252 230,252 240,300 200,364 160,300", h.sh),
    head: pa("M144 116H256L260 232L232 280H168L140 232Z", h.skin) + pa("M224 116H256L260 232L232 280H206L234 226Z", h.sh) + pa("M200 168L216 214H190Z", h.sh),
    hair: pa("M136 150L130 96L160 104L158 66L188 90L204 52L218 88L250 64L244 104L272 96L264 150L250 122H150Z", "#D9621E") + pa("M218 88L250 64L244 104L272 96L264 150L250 122H222Z", "#A33F0D") + pa("M200 216Q172 210 150 246Q176 240 200 236Q224 240 250 246Q228 210 200 216Z", "#A33F0D"),
    eyes: [172, 228, 172], mouth: [200, 254, .8], brow: "#A33F0D",
    mask: pa("M136 236L132 118Q150 70 200 68Q250 70 268 118L264 236L232 212H168Z", h.d) + pa("M200 68Q250 70 268 118L264 236L232 212H216L238 130Z", INK, 'opacity=".4"') + pg("200,72 218,118 200,164 182,118", CREAM) + pa("M144 152L188 162L186 196L150 192Z", CREAM) + pa("M256 152L212 162L214 196L250 192Z", CREAM) + pa("M150 158L183 166L181 189L155 186Z", INK) + pa("M250 158L217 166L219 189L245 186Z", INK), slits: [168, 232, 175, .72],
  }),
  // the Dasher: all points and speed, winged helmet
  pants: (h, ex) => ({
    back: pg("150,280 60,330 -10,320 40,372 -20,398 60,420 20,480 330,480 262,280", h.d),
    body: pa("M112 480L98 356L156 300L200 318L244 300L302 356L288 480Z", h.c) + pa("M244 300L302 356L288 480H222L214 330Z", h.d) + pg("108,380 292,340 294,366 110,410", CREAM) + badge(200, 440, 25),
    neck: pg("176,250 226,250 232,304 200,326 170,304", h.sh),
    head: pa("M146 104H256L262 196L212 290Q202 298 192 290L140 196Z", h.skin) + pa("M226 104H256L262 196L212 290Q206 295 200 295L234 200Z", h.sh) + pa("M202 176L220 220H194Z", h.sh),
    hair: pa("M138 172L132 112Q160 72 210 76Q262 80 268 118L262 172L252 128L214 112L150 134Z", INK) + pa("M156 104Q200 80 244 98Q200 98 160 122Z", "#4A3A58"),
    eyes: [172, 232, 176], mouth: [204, 242, .9], brow: INK,
    mask: pa("M130 200L132 112Q152 56 206 56Q262 60 272 112L270 200L236 208L206 184L170 208Z", h.c) + pa("M218 57Q262 64 272 112L270 200L236 208L218 194L242 128Z", h.d) + pg("138,128 40,60 92,118 28,112 88,146 48,158 134,168", CREAM) + pg("266,128 364,60 312,118 376,112 316,146 356,158 270,168", "#E9D7B0"), slits: [172, 232, 172, 1.1],
  }),
  // a beehive, and a masquerade mask on a stick
  malarkey: (h, ex) => ({
    back: pg("76,480 100,300 150,254 250,254 300,300 324,480", h.d) + pa("M128 316L84 190L168 266ZM272 316L316 190L232 266Z", h.d),
    body: pa("M100 480L88 350Q104 306 160 298H240Q296 306 312 350L300 480Z", h.c) + pa("M240 298Q296 306 312 350L300 480H226V298Z", h.d) + [[150, 306], [164, 326], [181, 340], [200, 345], [219, 340], [236, 326], [250, 306]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${CREAM}"/>`).join("") + badge(200, 414, 27),
    neck: pg("174,250 226,250 232,300 200,328 168,300", h.sh),
    hairBack: pa("M136 206Q104 128 142 74Q156 6 204 4Q254 6 262 76Q296 128 264 206Z", "#F1EAF8") + pa("M212 4Q254 6 262 76Q296 128 264 206H232Q272 110 212 4Z", "#BFAEDB") + ln("M144 72Q200 44 256 74M130 118Q196 84 268 116", 7, "#BFAEDB"),
    head: pa("M146 140H254V214Q248 270 200 278Q152 270 146 214Z", h.skin) + pa("M222 140H254V214Q248 270 206 278Q238 240 232 186Z", h.sh) + pa("M200 178L213 216H190Z", h.sh),
    hair: pa("M136 172Q138 108 200 104Q262 108 264 172Q236 130 200 132Q164 130 136 172Z", "#F1EAF8") + pa("M200 104Q262 108 264 172Q236 130 212 132Z", "#BFAEDB"),
    eyes: [172, 230, 184], mouth: [201, 242, .85], mc: "#A3154B", brow: "#8A78A8",
    mask: ln("M284 190L346 330", 11, "#FFC01E") + pa("M262 172Q344 150 330 52Q306 100 286 104Q300 74 288 40Q252 90 244 164Z", "#FF5C9E") + pa("M118 166Q160 148 200 170Q240 148 282 166Q292 208 252 214Q222 214 200 194Q178 214 148 214Q108 208 118 166Z", "#FFC01E") + pa("M130 172Q162 158 200 180Q238 158 270 172Q276 200 250 205Q224 205 200 183Q176 205 150 205Q124 200 130 172Z", INK), slits: [165, 235, 187, .92],
  }),
  // top hat, monocle, walrus moustache
  balderdash: (h, ex) => ({
    back: pg("50,480 92,310 76,206 166,272 234,272 324,206 308,310 350,480", INK) + pg("98,300 88,226 166,284 150,320", "#C9372F") + pg("302,300 312,226 234,284 250,320", "#8E1F22"),
    body: pa("M96 480L84 356Q98 310 152 302H248Q302 310 316 356L304 480Z", h.c) + pa("M248 302Q302 310 316 356L304 480H226V302Z", h.d) + pg("162,300 238,300 214,404 186,404", CREAM) + pg("160,300 200,322 240,300 240,346 200,326 160,346", "#C9372F") + badge(200, 430, 25),
    neck: pg("172,252 228,252 234,304 200,320 166,304", h.sh),
    head: pa("M142 130H258V212Q252 268 200 276Q148 268 142 212Z", h.skin) + pa("M224 130H258V212Q252 268 208 276Q240 236 234 180Z", h.sh) + pa("M200 168Q226 208 212 222H186Z", h.sh) + pa("M142 166L128 162Q120 188 134 208H142ZM258 166L272 162Q280 188 266 208H258Z", h.skin),
    hair: pa("M152 122L140 2H264L250 122Z", INK) + pg("164,14 184,14 188,88 172,88", "#4A3A58") + pg("150,92 254,92 251,122 153,122", "#C9372F") + pa("M100 116H302Q306 140 280 140H122Q96 140 100 116Z", INK) + pa("M200 216Q162 202 130 236Q112 254 92 236Q98 284 148 274Q184 266 200 244Q216 266 252 274Q302 284 308 236Q288 254 270 236Q238 202 200 216Z", "#F6F2EA") + pa("M200 216V244Q216 266 252 274Q302 284 308 236Q288 254 270 236Q238 202 200 216Z", "#CFC8BA"),
    eyes: [170, 230, 180], mouth: [200, 260, .6], brow: "#CFC8BA",
    mask: pa("M124 158Q166 146 200 162Q234 146 276 158L270 200Q238 212 210 192H190Q162 212 130 200Z", INK) + `<circle cx="236" cy="180" r="31" fill="none" stroke="#FFC01E" stroke-width="9"/>` + ln("M262 198Q292 250 268 318", 5, "#FFC01E"), slits: [164, 236, 180, .95],
  }),
  // straight out of the bath: a towel, a face mask and cucumber
  flannel: (h, ex) => ({
    back: pa("M78 480L66 356Q80 306 150 298H250Q320 306 334 356L322 480Z", "#A9DCC9"),
    body: pa("M92 480L78 356Q92 308 150 300H250Q308 308 322 356L308 480Z", h.c) + pa("M250 300Q308 308 322 356L308 480H226V300Z", "#A9DCC9") + pg("160,298 200,352 240,298", h.sh) + pg("150,296 200,384 250,296 278,306 212,450 188,450 122,306", "#fff") + pg("250,296 278,306 212,450 200,450 200,384", "#D9EDE5") + badge(200, 440, 25),
    neck: pg("174,252 226,252 232,304 200,332 168,304", h.sh),
    head: pa("M144 136H256V212Q250 270 200 278Q150 270 144 212Z", h.skin) + pa("M224 136H256V212Q250 270 206 278Q238 240 232 186Z", h.sh) + pa("M200 176L215 218H188Z", h.sh),
    hair: pa("M182 42Q150 -4 204 2Q252 0 236 40Z", "#fff") + pa("M130 164Q102 76 160 46Q206 18 254 44Q302 76 270 164Q240 122 200 124Q160 122 130 164Z", "#fff") + pa("M170 42Q246 62 262 152L270 164Q302 76 254 44Q210 20 170 42Z", "#C4E6DA") + ln("M140 96Q180 62 234 78", 6, "#C4E6DA"),
    eyes: [172, 230, 184], mouth: [201, 244, .9], brow: "#2E1B22",
    mask: pa("M140 150Q200 124 260 150V212Q254 274 200 284Q146 274 140 212Z", "#7CCB8E") + pa("M226 136Q246 140 260 150V212Q254 274 206 284Q240 240 234 186Z", "#54A76C") + `<ellipse cx="201" cy="248" rx="32" ry="17" fill="${h.skin}"/>` + ln("M184 246Q204 258 220 242", 7) + [168, 234].map(x => `<circle cx="${x}" cy="184" r="33" fill="#1F7A35"/><circle cx="${x}" cy="184" r="27" fill="#DDF5B4"/><circle cx="${x}" cy="184" r="19" fill="${INK}"/>`).join(""), slits: [168, 234, 184, .72],
  }),
  // a sharp bob, and a visor pointing the wrong way
  direction: (h, ex) => ({
    back: pg("104,480 92,322 150,284 250,284 308,322 392,400 300,480", h.d),
    body: pa("M108 480L96 352Q112 308 160 300H240Q288 308 304 352L292 480Z", h.c) + pa("M240 300Q288 308 304 352L292 480H226V300Z", h.d) + pg("158,298 200,346 242,298 256,304 200,372 144,304", INK) + pg("232,392 256,392 280,416 256,440 232,440 256,416", INK) + badge(200, 416, 25),
    neck: pg("176,254 224,254 230,302 200,334 170,302", h.sh),
    hairBack: pa("M118 262Q96 74 200 66Q304 74 282 262L236 250H164Z", INK),
    head: pa("M148 130H252V206Q246 262 200 280Q154 262 148 206Z", h.skin) + pa("M222 130H252V206Q246 262 204 280Q236 240 230 186Z", h.sh) + pa("M200 178L213 216H190Z", h.sh),
    hair: pa("M138 168V116Q156 80 200 80Q244 80 262 116V168L200 158Z", INK) + pa("M156 104Q198 82 240 102Q198 100 160 126Z", "#4A3A58") + pg("118,150 150,150 154,240 126,262", INK) + pg("282,150 250,150 246,240 274,262", INK),
    eyes: [173, 229, 190], mouth: [201, 244, .82], mc: "#B3222E", brow: INK,
    mask: pg("104,162 268,162 268,134 350,188 268,242 268,214 104,214 128,188", h.c) + pg("268,188 350,188 268,242 268,214 104,214 128,188", h.d) + pg("146,176 262,176 262,200 146,200", INK), slits: [178, 234, 188, .8],
  }),
  // mohawk and a ripped mask
  rot: (h, ex) => ({
    back: pg("52,480 70,352 24,336 78,318 48,276 116,298 284,298 352,276 322,318 376,336 330,352 348,480", INK),
    body: pa("M92 480L80 356Q94 310 150 302H250Q306 310 320 356L308 480Z", h.c) + pa("M250 302Q306 310 320 356L308 480H226V302Z", "#433868") + pg("156,300 244,300 228,480 172,480", CREAM) + pg("156,300 116,316 150,400 180,340", INK) + pg("244,300 284,316 250,400 220,340", INK) + [[104, 344], [122, 334], [278, 334], [296, 344]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#FFC01E"/>`).join("") + badge(200, 416, 25),
    neck: pg("172,252 228,252 236,304 200,336 164,304", h.sh),
    hairBack: pa("M168 128L128 54L170 66L154 6L194 38L212 -8L224 40L262 16L248 64L280 62L236 128Z", "#C04CFF") + pa("M212 -8L224 40L262 16L248 64L280 62L236 128H210Z", "#7F1FC0"),
    head: pa("M142 144Q144 88 200 86Q256 88 258 144V214L232 270Q200 284 168 270L142 214Z", h.skin) + pa("M222 90Q256 96 258 144V214L232 270Q218 277 204 278L236 200Z", h.sh) + pa("M142 150Q144 88 200 86Q256 88 258 150Q236 116 200 116Q164 116 142 150Z", "#7B5B4C") + pa("M200 178L216 220H190Z", h.sh) + pa("M142 166L128 160Q118 186 132 210H142ZM258 166L272 160Q282 186 268 210H258Z", h.skin) + `<circle cx="128" cy="216" r="8" fill="none" stroke="#FFC01E" stroke-width="5"/>`,
    hair: "", eyes: [170, 230, 180], mouth: [202, 246, .95], brow: "#4A2B52",
    mask: pg("112,152 290,144 274,178 288,206 246,212 226,196 212,216 196,194 178,216 158,196 128,214 126,180", "#C04CFF") + pg("290,144 274,178 288,206 246,212 226,196 212,216 204,204 220,147", "#7F1FC0") + pg("138,164 190,170 186,192 146,192", INK) + pg("262,162 212,170 216,192 256,190", INK), slits: [165, 236, 180, .72],
  }),
  // a home-made balaclava with a bobble
  nan: (h, ex) => ({
    back: pa("M62 480L82 348Q104 298 170 292H230Q296 298 318 348L338 480Z", h.d),
    body: pa("M96 480L84 356Q100 310 156 302H244Q300 310 316 356L304 480Z", h.c) + pa("M244 302Q300 310 316 356L304 480H226V302Z", "#B57C45") + pg("164,300 236,300 200,388", CREAM) + [[152, 312], [166, 330], [182, 342], [200, 346], [218, 342], [234, 330], [248, 312]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join("") + badge(200, 420, 26),
    neck: pg("174,254 226,254 232,304 200,330 168,304", h.sh),
    hairBack: [[136, 190, 28], [264, 190, 28], [142, 226, 22], [258, 226, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#DCD6E6"/>`).join(""),
    head: pa("M146 140Q146 96 200 96Q254 96 254 140V210Q250 270 200 278Q150 270 146 210Z", h.skin) + pa("M222 98Q254 104 254 140V210Q250 270 206 278Q238 240 232 186Z", h.sh) + pa("M200 180L213 218H188Z", h.sh) + `<circle cx="162" cy="226" r="13" fill="#F09A8C"/>`,
    hair: [[150, 134, 26], [166, 104, 27], [200, 90, 30], [234, 104, 27], [250, 134, 26]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F2EEF8"/>`).join("") + [170, 232].map(x => `<circle cx="${x}" cy="186" r="26" fill="none" stroke="#FFC01E" stroke-width="7"/>`).join("") + ln("M196 184H206", 7, "#FFC01E"),
    eyes: [170, 232, 188], mouth: [201, 246, .8], brow: "#BDB4CC",
    mask: `<circle cx="200" cy="36" r="31" fill="${CREAM}"/>` + pa("M114 236Q98 62 200 56Q302 62 286 236Q268 308 200 314Q132 308 114 236Z", "#C9372F") + pa("M224 58Q300 72 286 236Q268 308 204 314Q262 200 224 58Z", "#8E1F22") + ln("M118 142L138 120L158 142L178 120L200 142L222 120L242 142L262 120L282 142", 9, CREAM) + `<ellipse cx="201" cy="250" rx="34" ry="19" fill="${h.skin}"/>` + ln("M184 247Q204 260 219 243", 7) + pa("M150 162H252Q268 162 268 186Q268 210 252 210H150Q134 210 134 186Q134 162 150 162Z", INK) + [168, 234].map(x => `<circle cx="${x}" cy="186" r="28" fill="none" stroke="#FFC01E" stroke-width="7"/>`).join(""), slits: [168, 234, 186, .8],
  }),
  // a cockerel, obviously
  poppycock: (h, ex) => ({
    back: pg("96,480 44,424 82,406 28,356 80,344 48,288 130,304 270,304 352,288 320,344 372,356 318,406 356,424 304,480", h.d),
    body: pa("M102 480L90 356Q106 310 158 302H242Q294 310 310 356L298 480Z", h.c) + pa("M242 302Q294 310 310 356L298 480H226V302Z", h.d) + pg("136,300 264,300 252,356 234,336 220,374 200,344 180,374 166,336 148,356", CREAM) + badge(200, 422, 26),
    neck: pg("174,252 226,252 232,302 200,326 168,302", h.sh),
    head: pa("M146 130H254V210L232 268Q200 284 168 268L146 210Z", h.skin) + pa("M224 130H254V210L232 268Q216 276 204 277L236 200Z", h.sh) + pa("M200 176L215 218H188Z", h.sh),
    hair: pa("M136 172Q126 92 200 84Q274 92 264 172L252 134L228 146L214 128L192 146L172 130L148 142Z", "#2E1B22") + pa("M180 272Q200 262 220 272L200 296Z", "#2E1B22"),
    eyes: [172, 230, 182], mouth: [201, 246, .85], brow: "#2E1B22",
    mask: pa("M144 88Q122 30 164 42Q162 -6 202 14Q236 -8 242 38Q282 26 258 88Q230 62 200 62Q170 62 144 88Z", "#F23A31") + pa("M208 16Q236 -8 242 38Q282 26 258 88Q236 66 212 62Z", "#A6141B") + pa("M122 214Q108 72 200 64Q292 72 278 214L240 222L222 196H178L160 222Z", CREAM) + pa("M222 66Q290 80 278 214L240 222L222 196H206Q256 140 222 66Z", "#DCCBA2") + pg("176,178 224,178 200,238", "#FFC01E") + pg("200,178 224,178 200,238", "#E58A00") + `<ellipse cx="160" cy="160" rx="27" ry="23" fill="${INK}"/><ellipse cx="240" cy="160" rx="27" ry="23" fill="${INK}"/>`, slits: [160, 240, 160, .85],
  }),
};
function hero(n, { ex = "flat", mask = true, cls = "", st = "" } = {}) {
  const h = who(n), p = DRAW[CHAR[n] || n](h, ex);
  return `<svg class="hero ${cls}" data-who="${n}" viewBox="-30 0 460 480" preserveAspectRatio="xMidYMax meet" style="--sk:${h.skin};--br:${p.brow};${st}" aria-hidden="true">${p.back}${p.hairBack || ""}${p.neck}${p.body}${p.head}${eyes(ex, ...p.eyes)}${p.hair}${mouth(ex, ...p.mouth, p.mc)}${mask ? `<g class="mask">${p.mask}${slits(ex, ...p.slits)}</g>` : ""}</svg>`;
}
// Whoever wrote the answer, before we know: a hood, a cape and two eyes
const mystery = (st = "") => `<svg class="hero" viewBox="0 0 460 480" preserveAspectRatio="xMidYMax meet" style="${st}" aria-hidden="true">${pa("M230 34Q142 70 138 190L72 250L20 480L-10 760H470L440 480L388 250L322 190Q318 70 230 34Z", INK)}${pa("M230 96Q178 118 172 196Q190 250 230 262Q270 250 288 196Q282 118 230 96Z", "#07040A")}<g class="blink">${pg("176,186 220,200 214,220 186,212", "#fff")}${pg("284,186 240,200 246,220 274,212", "#fff")}</g></svg>`;
// the same figure, but the cloak has a hem, so it can be lifted off someone
const cloak = (st = "") => `<svg class="hero" viewBox="0 0 460 480" preserveAspectRatio="xMidYMax meet" style="${st}" aria-hidden="true">${pa("M230 34Q142 70 138 190L72 250L20 480L2 552Q34 522 74 550T150 548T230 552T310 548T386 552T458 548L440 480L388 250L322 190Q318 70 230 34Z", INK)}${pa("M230 96Q178 118 172 196Q190 250 230 262Q270 250 288 196Q282 118 230 96Z", "#07040A")}<g class="blink">${pg("176,186 220,200 214,220 186,212", "#fff")}${pg("284,186 240,200 246,220 274,212", "#fff")}</g></svg>`;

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

// The six categories, each with its colour and a picture
const lets = (x, y, t, z, f) => `<text x="${x}" y="${y}" font-family="Shrikhand" font-size="${z}" text-anchor="middle" fill="${f}">${t}</text>`;
const CAT = {
  Words: { c: "#F2401F", art: pa("M-92 -58Q-46 -78 0 -52V66Q-46 42 -92 60Z", CREAM) + pa("M92 -58Q46 -78 0 -52V66Q46 42 92 60Z", "#E0CFA4") + pa("M-100 -50V76Q-46 56 0 82Q46 56 100 76V-50L92 -58V60Q46 42 0 66Q-46 42 -92 60V-58Z", INK) + ln("M-74 -34Q-46 -44 -20 -34M-74 -8Q-46 -18 -20 -8M-74 18Q-46 8 -34 12M20 -34Q46 -44 74 -34M20 -8Q46 -18 74 -8M20 18Q34 10 48 12", 8) },
  Acronyms: { c: "#1D74E8", art: [[-64, 14, -9, "W", CREAM], [0, -20, 4, "T", "#FFC01E"], [64, 16, -5, "H", CREAM]].map(([x, y, a, t, f]) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-32" y="-40" width="72" height="88" rx="9" fill="${INK}"/><rect x="-37" y="-46" width="72" height="88" rx="9" fill="${f}"/>${lets(-2, 22, t, 62, INK)}</g>`).join("") },
  Dates: { c: "#0FA958", art: `<g transform="rotate(-6)"><rect x="-66" y="-62" width="148" height="152" rx="12" fill="${INK}"/><rect x="-76" y="-72" width="148" height="152" rx="12" fill="${CREAM}"/><path d="M-76 -28V-60Q-76 -72 -64 -72H60Q72 -72 72 -60V-28Z" fill="#F2401F"/>${ln("M-40 -88V-54M36 -88V-54", 13)}${lets(-2, 60, "13", 92, INK)}</g>` },
  Movies: { c: "#8B45F0", art: `<rect x="-80" y="-18" width="164" height="104" rx="8" fill="${INK}"/><rect x="-88" y="-26" width="164" height="104" rx="8" fill="${CREAM}"/>${ln("M-68 6H56M-68 32H56M-68 58H4", 8)}<g transform="rotate(-14 -88 -32)"><rect x="-88" y="-62" width="170" height="32" fill="${INK}"/>${[0, 1, 2, 3].map(i => pg(`${-76 + i * 42},-30 ${-58 + i * 42},-62 ${-37 + i * 42},-62 ${-55 + i * 42},-30`, CREAM)).join("")}</g>` },
  People: { c: "#F08A00", art: pa("M-84 92Q-80 30 -28 24H28Q80 30 84 92Z", INK) + pa("M-46 -30Q-46 -84 0 -84Q46 -84 46 -30Q46 34 0 40Q-46 34 -46 -30Z", CREAM) + pa("M8 -84Q46 -80 46 -30Q46 34 4 40Q28 0 8 -84Z", "#E0CFA4") + lets(-2, 12, "?", 84, INK) },
  Random: { c: "#0B8F96", art: pg("0,-90 82,-48 0,-6 -82,-48", CREAM) + pg("-82,-48 0,-6 0,90 -82,46", "#FFC01E") + pg("82,-48 0,-6 0,90 82,46", "#E58A00") + [[0, -48, 15, 8]].concat([[-58, 0, 9, 12], [-24, 50, 9, 12], [22, 10, 9, 12], [42, 24, 9, 12], [62, 34, 9, 12]].filter((_, i) => i !== 3)).map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${INK}"/>`).join("") },
};
const icon = (c, st = "") => `<svg class="ic" viewBox="-104 -104 208 208" style="${st}" aria-hidden="true">${CAT[c].art}</svg>`;
