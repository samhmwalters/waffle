// Plays the game's own music faster than real time, silently, and measures it. In the console of any page on the preview server:
//   const c = await import("/preview/sound/make/check.js"); await c.music()
const text = async () => (await fetch("/index.html")).text();
const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer;
export async function load(kind) {
  const s = await text(), d = JSON.parse(s.slice(s.indexOf('id="snds">') + 10, s.indexOf("</script>", s.indexOf('id="snds">'))))[kind], D = new OfflineAudioContext(1, 1, 44100), C = {};
  await Promise.all(Object.entries(d).map(async ([k, [b, secs, g = 1, lead = 0]]) => { const x = await D.decodeAudioData(bytes(b)); C[k] = { x, g, lead, secs }; }));
  return C;
}
export const onset = x => +(x.getChannelData(0).findIndex(v => Math.abs(v) > .12) / x.sampleRate).toFixed(4);
export async function lufs(buf) { // close enough to the real thing for comparing two sounds
  const o = new OfflineAudioContext(buf.numberOfChannels, buf.length, buf.sampleRate), s = o.createBufferSource(), a = o.createBiquadFilter(), h = o.createBiquadFilter(); s.buffer = buf; a.type = "highshelf"; a.frequency.value = 1500; a.gain.value = 4; h.type = "highpass"; h.frequency.value = 38; h.Q.value = -6; s.connect(a); a.connect(h); h.connect(o.destination); s.start();
  const y = await o.startRendering(), n = Math.round(.4 * y.sampleRate), P = []; for (let i = 0; i + n <= y.length; i += n / 4 | 0) { let p = 0; for (let c = 0; c < y.numberOfChannels; c++) { const d = y.getChannelData(c); for (let j = i; j < i + n; j++) p += d[j] * d[j]; } P.push(p * (y.numberOfChannels === 1 ? 2 : 1) / n); }
  const db = p => -.691 + 10 * Math.log10(p + 1e-12), avg = l => l.reduce((x, y2) => x + y2, 0) / Math.max(1, l.length), g1 = P.filter(p => db(p) > -70), r = db(avg(g1)) - 10, g2 = g1.filter(p => db(p) > r); return { all: +db(avg(g2)).toFixed(1), loudest: +db(Math.max(...P)).toFixed(1), quietest: +db(Math.min(...P)).toFixed(1) };
}
export async function render(song, secs, { bar = 0, lvl = 0, C } = {}) {
  C = C || await load("notes"); const s = await text(), i = s.indexOf("const MU = (() => {"), src = `let bus = null; const lag = ${Math.max(0, onset((await load("fx")).tock.x) - .0063)}; ` + s.match(/const out = \(\) => \{ if \(!bus.*\n/)[0] + s.slice(i, s.indexOf("\n})();", i) + 6), ctx = new OfflineAudioContext(2, Math.round(secs * 44100), 44100); let pump = null, notes = 0; const make = ctx.createBufferSource.bind(ctx); ctx.createBufferSource = () => { notes++; return make(); };
  const MU = new Function("actx", "CLIPS", "unpack", "setInterval", "clearInterval", src + "; return MU;")(ctx, C, () => {}, f => { pump = f; return 1; }, () => {});
  MU.play(song, .5, bar); MU.level(lvl); pump(); for (let t = .1; t < secs - .05; t += .1) ctx.suspend(t).then(() => { pump(); ctx.resume(); });
  const y = await ctx.startRendering(); y.notes = notes; return y;
}
export const peak = b => { let m = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) if (Math.abs(v) > m) m = Math.abs(v); return +m.toFixed(2); };
export async function music(list) {
  const C = await load("notes"), out = {};
  for (const [n, secs, o] of list || [["lobby", 54], ["vote", 50], ["writing", 39], ["writing", 20, { lvl: 1 }], ["writing", 20, { lvl: 2 }], ["voting", 52], ["voting", 20, { lvl: 2 }], ["bed0", 17], ["bed1", 17], ["bed2", 17], ["bed3", 17], ["bed4", 17], ["board", 50], ["podium", 46]]) { const y = await render(n, secs, { ...o, C }); out[n + (o && o.lvl ? " faster" + o.lvl : "")] = { ...await lufs(y), peak: peak(y), notesPerSec: +(y.notes / secs).toFixed(1) }; }
  return out;
}
export async function file(u) { const b = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await (await fetch(u)).arrayBuffer()); return { ...await lufs(b), peak: peak(b), secs: +b.duration.toFixed(2) }; }
