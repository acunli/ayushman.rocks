/* ayushman.rocks — the name is the site.
   Eight letters, eight pieces of a drum kit, eight rooms. Letters are drawn from their own
   geometry (glyph), the band is in desk() and bar(), and headings inside the rooms are set
   in the same letters (wordOf). */
(() => {
'use strict';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

// The alphabet. Every letter is drawn from bars and quarter-rings, so it can take any
// width, height, weight or waistline without distorting. Returns [kind, a, b, c, d] tuples:
// kind 0 is a bar from (a,b) to (c,d); kinds 1-4 are a quarter-ring at (a,b) with radius c.
const WIDE = { M: 1.42, W: 1.42, I: .4, 1: .8, "'": .4, '!': .42, '.': .42, '/': .7, '"': .9, '+': 1, ' ': .34 };
function glyph(ch, w, h, s, waist, term, mid, rad) {
  const out = [], L = s / 2, R = w - s / 2, T = s / 2, B = h - s / 2, C = w / 2, Y = waist * h, t = term * h;
  const bar = (a, b, c, d) => out.push([0, a, b, c, d]);
  const path = (pts, sq) => {
    const n = pts.length;
    let px = pts[0][0], py = pts[0][1];
    for (let i = 1; i < n; i++) {
      const x = pts[i][0], y = pts[i][1];
      if (i === n - 1) { bar(px, py, x, y); break; }
      const ax = x - pts[i - 1][0], ay = y - pts[i - 1][1], bx = pts[i + 1][0] - x, by = pts[i + 1][1] - y;
      const dx = Math.sign(ax), dy = Math.sign(ay), ex = Math.sign(bx), ey = Math.sign(by);
      const r = sq === i ? 0 : Math.min(rad, (Math.abs(ax) + Math.abs(ay)) * (i === 1 ? 1 : .5), (Math.abs(bx) + Math.abs(by)) * (i === n - 2 ? 1 : .5));
      if (r < 1) { bar(px, py, x + dx * s / 2, y + dy * s / 2); px = x; py = y; continue; }
      const lap = Math.min(4, r * .12);   // bars reach slightly into the curve so no seam shows
      bar(px, py, x - dx * (r - lap), y - dy * (r - lap));
      const cx = x - dx * r + ex * r, cy = y - dy * r + ey * r;
      out.push([1 + (x > cx ? 1 : 0) + (y > cy ? 2 : 0), cx, cy, r, 0]);
      px = x + ex * (r - lap); py = y + ey * (r - lap);
    }
  };
  switch (ch) {
    case 'A': path([[L, h], [L, T], [R, T], [R, h]]); bar(L, Y, R, Y); break;
    case 'B': bar(L, 0, L, h); path([[L, T], [R, T], [R, Y], [L, Y]]); path([[L, Y], [R, Y], [R, B], [L, B]]); break;
    case 'C': path([[R, T + t], [R, T], [L, T], [L, B], [R, B], [R, B - t]]); break;
    case 'D': bar(L, 0, L, h); path([[L, T], [R, T], [R, B], [L, B]]); break;
    case 'E': bar(L, 0, L, h); bar(L, T, w, T); bar(L, Y, w * .9, Y); bar(L, B, w, B); break;
    case 'F': bar(L, 0, L, h); bar(L, T, w, T); bar(L, Y, w * .9, Y); break;
    case 'G': path([[R, T + t], [R, T], [L, T], [L, B], [R, B], [R, Y], [C, Y]], 5); break;
    case 'H': bar(L, 0, L, h); bar(R, 0, R, h); bar(L, Y, R, Y); break;
    case 'I': bar(C, 0, C, h); break;
    case 'J': path([[R, 0], [R, B], [L, B], [L, B - t]]); break;
    case 'K': bar(L, 0, L, h); path([[R, 0], [R, Y], [L, Y]]); path([[L, Y], [R, Y], [R, h]]); break;
    case 'L': bar(L, 0, L, h); bar(L, B, w, B); break;
    case 'M': path([[L, h], [L, T], [R, T], [R, h]]); bar(C, T, C, h * mid); break;
    case 'N': path([[L, h], [L, T], [R, T], [R, h]], 1); break;
    case 'O': path([[C, T], [R, T], [R, B], [L, B], [L, T], [C, T]]); break;
    case 'P': bar(L, 0, L, h); path([[L, T], [R, T], [R, Y], [L, Y]]); break;
    case 'Q': path([[C, T], [R, T], [R, B], [L, B], [L, T], [C, T]]); bar(R, B - s * 1.6, R, h); bar(C, B, w, B); break;
    case 'R': bar(L, 0, L, h); path([[L, T], [R, T], [R, Y], [L, Y]]); path([[L, Y], [R, Y], [R, h]]); break;
    case 'S':
      if (t < 1) path([[w, T], [L, T], [L, Y], [R, Y], [R, B], [0, B]]);
      else { // the hooks give way so a low or high waist never closes a loop
        const up = Math.max(s / 2, Math.min(t, Y - T - s * 1.75)), dn = Math.max(s / 2, Math.min(t, B - Y - s * 1.75));
        path([[R, T + up], [R, T], [L, T], [L, Y], [R, Y], [R, B], [L, B], [L, B - dn]]);
      }
      break;
    case 'T': bar(0, T, w, T); bar(C, 0, C, h); break;
    case 'U': path([[L, 0], [L, B], [R, B], [R, 0]]); break;
    case 'V': bar(L * .9, -s, C, h + s * .1); bar(w - L * .9, -s, C, h + s * .1); break;
    case 'W': path([[L, 0], [L, B], [R, B], [R, 0]]); bar(C, h * (1 - mid), C, B); break;
    case 'X': path([[L, 0], [L, Y], [R, Y], [R, 0]]); path([[L, h], [L, Y], [R, Y], [R, h]]); break;
    case 'Y': path([[L, 0], [L, Y], [R, Y], [R, 0]]); bar(C, Y, C, h); break;
    case 'Z': bar(0, T, w, T); bar(0, B, w, B); bar(w - L * .95, T, L * .95, B); break;
    case '0': path([[C, T], [R, T], [R, B], [L, B], [L, T], [C, T]]); break;
    case '1': bar(C, 0, C, h); bar(0, T, C, T); bar(0, B, w, B); break;
    case '2': path([[L, T + t], [L, T], [R, T], [R, Y], [L, Y], [L, B], [w, B]], 5); break;
    case '3': path([[0, T], [R, T], [R, B], [0, B]]); bar(w * .1, Y, R, Y); break;
    case '4': path([[L, 0], [L, Y], [w, Y]], 1); bar(R, 0, R, h); break;
    case '5': path([[w, T], [L, T], [L, Y], [R, Y], [R, B], [0, B]], 1); break;
    case '6': path([[R, T + t], [R, T], [L, T], [L, B], [R, B], [R, Y], [L, Y]]); break;
    case '7': path([[0, T], [R, T], [R, h]], 1); break;
    case '8': path([[C, T], [R, T], [R, Y], [L, Y], [L, T], [C, T]]); path([[C, Y], [R, Y], [R, B], [L, B], [L, Y], [C, Y]]); break;
    case '9': path([[L, B - t], [L, B], [R, B], [R, T], [L, T], [L, Y], [R, Y]]); break;
    case '&': path([[R, T + t], [R, T], [L, T], [L, Y], [w, Y]]); path([[L, Y], [L, B], [R, B], [R, Y]]); break;
    case '+': bar(0, h / 2, w, h / 2); bar(C, h / 2 - Math.min(w, h) / 2, C, h / 2 + Math.min(w, h) / 2); break;
    case "'": bar(C, 0, C, Math.min(h * .34, s * 1.7)); break;
    case '"': bar(L, 0, L, Math.min(h * .34, s * 1.4)); bar(R, 0, R, Math.min(h * .34, s * 1.4)); break;
    case '!': bar(C, 0, C, h * .7); bar(C, h - s, C, h); break;
    case '.': bar(C, h - s, C, h); break;
    case '/': bar(w - L * .9, -s, L * .9, h + s); break;
  }
  return out;
}

// The band. Drums are a real kit (Virtuosity Drums, CC0) cut into one file; keys, bass and
// bell are synthesised. Everything is written in steps: sixteen to a bar, swung.
const BPM = 84, STEP = 60 / BPM / 4, SWING = .17;
const KIT = { kick1: [0, .42], kick2: [.43, .36], snare1: [.8, .33], snare2: [1.14, .33], ghost1: [1.48, .19], ghost2: [1.68, .19], stick: [1.88, .21], hat1: [2.1, .15], hat2: [2.26, .14], hat3: [2.41, .14], open: [2.56, .52], tom: [3.09, .52], low: [3.62, .72], crash: [4.35, 1.9], ride: [6.26, .9] };
const TAKES = { kick: ['kick1', 'kick1', 'kick2'], snare: ['snare1', 'snare2'], ghost: ['ghost1', 'ghost2'], hat: ['hat1', 'hat2', 'hat3'] };
const LEVEL = { kick: .54, snare: .78, ghost: .34, stick: .6, hat: .5, open: .4, tom: .62, low: .6, crash: .36, ride: .6 };
const SEAT = { hat: .32, open: .32, ride: -.4, crash: -.35, tom: -.18, low: .3, stick: .1 };
const hertz = n => 440 * 2 ** ((n - 69) / 12);

function desk(ac, dest) {
  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const filter = (type, f, q) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; };
  const mix = gain(1), door = filter('lowpass', 19000, .4), glue = ac.createDynamicsCompressor(), sheen = filter('highshelf', 2200), level = gain(.78);
  sheen.gain.value = 3.5;
  glue.threshold.value = -15; glue.ratio.value = 2.6; glue.attack.value = .014; glue.release.value = .2;
  mix.connect(door); door.connect(glue); glue.connect(sheen); sheen.connect(level); level.connect(dest);

  const room = ac.createConvolver(), wet = gain(.5), len = ac.sampleRate * 1.3 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const t = i / ac.sampleRate; lp += ((Math.random() * 2 - 1) - lp) * (.5 * Math.exp(-t * 2.4) + .06); d[i] = lp * Math.exp(-t * 5.2) * Math.min(1, t / .008); } }
  room.buffer = ir; room.connect(wet); wet.connect(mix);
  const echo = ac.createDelay(1.5), back = gain(.36), dark = filter('lowpass', 2300), tail = gain(.5);
  echo.delayTime.value = STEP * 3; echo.connect(dark); dark.connect(back); back.connect(echo); dark.connect(tail); tail.connect(mix); tail.connect(room);

  // Keys and bass step back for a moment whenever the kick lands.
  const band = gain(1), keysBus = gain(2), warm = filter('lowpass', 6500), sway = ac.createStereoPanner ? ac.createStereoPanner() : gain(1);
  keysBus.connect(warm); warm.connect(sway); sway.connect(band); band.connect(mix);
  const air = gain(.32); sway.connect(air); air.connect(room);
  if (sway.pan) { const lfo = ac.createOscillator(), depth = gain(.32); lfo.frequency.value = 4.4; lfo.connect(depth); depth.connect(sway.pan); lfo.start(); }
  const drums = gain(1), drumRoom = gain(.16); drums.connect(mix); drums.connect(drumRoom); drumRoom.connect(room);
  const shape = ac.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 2.2) / Math.tanh(2.2);
  shape.curve = curve; const bassTone = filter('lowpass', 1500, .5), bassBus = gain(.2); shape.connect(bassTone); bassTone.connect(bassBus); bassBus.connect(band);

  let kit = null, open = null, take = 0;
  const osc = (type, f, t, end) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.start(t); o.stop(end); return o; };
  const me = {
    mix, door,
    load(b) { kit = b; },
    get ready() { return !!kit; },
    hit(piece, vel, at) {
      if (!kit) return;
      const t = Math.max(at || 0, ac.currentTime), set = TAKES[piece], [from, dur] = KIT[set ? set[take++ % set.length] : piece];
      const s = ac.createBufferSource(), g = gain(LEVEL[piece] * Math.pow(vel, 1.4)), tone = filter('lowpass', 3500 + 15000 * vel);
      s.buffer = kit; s.playbackRate.value = 1 + (Math.random() - .5) * .02;
      s.connect(tone); tone.connect(g);
      if (ac.createStereoPanner && SEAT[piece]) { const p = ac.createStereoPanner(); p.pan.value = SEAT[piece]; g.connect(p); p.connect(drums); } else g.connect(drums);
      s.start(t, from, dur);
      if (piece === 'hat' && open) { open.gain.setTargetAtTime(0, t, .012); open = null; }
      if (piece === 'open') open = g;
      if (piece === 'kick') { band.gain.cancelScheduledValues(t); band.gain.setTargetAtTime(1 - .34 * vel, t, .006); band.gain.setTargetAtTime(1, t + .05, .07); }
    },
    // Electric piano: a sine bent by another, plus the bright tine at the start of the note.
    key(n, vel, at, dur) {
      const f = hertz(n), end = at + dur + .5, g = gain(0);
      const body = osc('sine', f, at, end), mod = osc('sine', f, at, end), tine = osc('sine', f * 14, at, end), m = gain(0), k = gain(0);
      body.detune.value = (Math.random() - .5) * 5;
      m.gain.setValueAtTime(f * (.7 + 2.1 * vel), at); m.gain.setTargetAtTime(f * .45, at, .4);
      k.gain.setValueAtTime(f * 1.1 * vel, at); k.gain.setTargetAtTime(0, at, .045);
      mod.connect(m); m.connect(body.frequency); tine.connect(k); k.connect(body.frequency);
      const a = .15 * Math.pow(vel, 1.1);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(a, at + .005); g.gain.setTargetAtTime(a * .34, at + .005, .7); g.gain.setTargetAtTime(0, at + dur, .07);
      body.connect(g); g.connect(keysBus);
    },
    bass(n, vel, at, dur) {
      const f = hertz(n), end = at + dur + .2, g = gain(0), tri = gain(1.1);
      const lo = osc('sine', f, at, end), hi = osc('triangle', f, at, end), a = .5 * vel;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(a, at + .008); g.gain.setTargetAtTime(a * .62, at + .01, .16); g.gain.setTargetAtTime(0, at + dur, .03);
      lo.connect(g); hi.connect(tri); tri.connect(g); g.connect(shape);
    },
    bell(n, vel, at) {
      const t = Math.max(at || 0, ac.currentTime), f = hertz(n), g = gain(0), p = gain(0), wide = gain(.5), far = gain(.42);
      const a = .26 * vel;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .003); g.gain.setTargetAtTime(0, t + .003, .34);
      p.gain.setValueAtTime(0, t); p.gain.linearRampToValueAtTime(a * .4, t + .002); p.gain.setTargetAtTime(0, t + .002, .05);
      osc('sine', f, t, t + 2).connect(g); osc('sine', f * 4, t, t + .5).connect(p);
      for (const x of [g, p]) { x.connect(mix); x.connect(wide); x.connect(far); }
      wide.connect(echo); far.connect(room);
    },
    // Inside a room the band plays on next door.
    shut(on) { door.frequency.setTargetAtTime(on ? 620 : 19000, ac.currentTime, on ? .09 : .16); mix.gain.setTargetAtTime(on ? .8 : 1, ac.currentTime, .12); }
  };
  return me;
}

const GM = [58, 62, 65, 69], FM = [56, 60, 63, 67], BB = [56, 62, 67, 72], EB = [55, 58, 62, 65], D7 = [54, 60, 65, 70];
const CHORDS = [[[0, 7, GM, .66], [10, 4, GM, .42]], [[0, 6, FM, .62], [8, 6, BB, .6]], [[0, 7, EB, .66], [10, 4, EB, .42]], [[0, 7, D7, .62], [10, 5, D7, .5]]];
const BASS = [[[0, 5, 43], [7, 1.4, 43], [10, 2, 38], [13, 2, 41]], [[0, 5, 41], [6, 1.2, 41], [8, 4, 34], [13, 2.4, 38]], [[0, 5, 39], [7, 1.4, 39], [10, 2, 46], [13, 2, 43]], [[0, 5, 38], [7, 1.4, 38], [10, 2, 45], [14, 1.6, 42]]];
const SLOTS = [[], [0], [0, 6], [0, 3, 6], [0, 3, 6, 10], [0, 3, 6, 10, 16], [0, 3, 6, 16, 19, 22], [0, 3, 6, 10, 16, 19, 22], [0, 3, 6, 10, 16, 19, 22, 26], [0, 3, 6, 10, 13, 16, 19, 22, 26], [0, 3, 6, 8, 10, 16, 19, 22, 24, 26], [0, 3, 6, 8, 10, 13, 16, 19, 22, 24, 26], [0, 3, 6, 8, 10, 13, 16, 19, 22, 24, 26, 29]];

// Every letter is a note of G minor pentatonic, taken in whichever octave is nearest the last one.
function tune(word) {
  let last = 67;
  return [...word].map(ch => {
    const pc = [7, 10, 0, 2, 5][(ch.charCodeAt(0) - 65) % 5]; let best = 0;
    for (let n = 60; n <= 77; n++) if (n % 12 === pc && Math.abs(n - last) < Math.abs((best || 999) - last)) best = n;
    return last = best;
  });
}

// One bar of the arrangement: sixteen bars round, the second eight looser, a fill into every eighth.
function bar(n, word) {
  const E = [], b = n % 16, four = n % 4, late = b >= 8 && b < 12, fill = n % 8 === 7;
  const add = (s, part, vel, more) => E.push({ s, part, vel, ...more });
  if (n && n % 8 === 0) add(0, 'crash', .8);
  for (const [s, v] of n % 2 ? [[0, 1], [3, .5], [10, .9]] : [[0, 1], [7, .6], [10, .88]]) if (!fill || s < 8) add(s, 'kick', v);
  add(4, late ? 'stick' : 'snare', late ? .9 : .96);
  if (!fill) add(12, late ? 'stick' : 'snare', late ? .9 : 1);
  if (!late) { add(7, 'ghost', .42); if (!fill) add(n % 2 ? 9 : 15, 'ghost', .5); }
  const top = late ? 'ride' : 'hat', end = fill ? 8 : 16;
  for (let s = 0; s < end; s += 2) if (!(s === 14 && n % 2 && !late)) add(s, top, s % 4 ? .52 : .82);
  if (!late) { add(3, 'hat', .26); if (!fill) add(11, 'hat', .3); if (n % 2 && !fill) add(14, 'open', .8); }
  if (fill) for (const [s, p, v] of [[8, 'snare', .7], [9, 'ghost', .8], [10, 'tom', .8], [11, 'tom', .62], [12, 'low', .92], [13, 'ghost', .7], [14, 'snare', .86], [15, 'low', .8]]) add(s, p, v);
  for (const [s, len, notes, vel] of CHORDS[four]) add(s, 'chord', vel, { len, notes });
  for (const [s, len, note] of BASS[four]) add(s, 'bass', s ? .8 : 1, { len, note });
  if (four < 2 && !late) {
    const at = SLOTS[Math.min(12, word.length)], notes = tune(word), up = b >= 12 ? 12 : 0;
    at.forEach((s, i) => { if ((s >> 4) === four) add(s & 15, 'bell', i % 4 ? .72 : .95, { note: notes[i] + up, i }); });
  }
  return E.sort((x, y) => x.s - y.s);
}
const stamp = (e, start) => start + (e.s + (e.s % 2 ? SWING : 0)) * STEP;
function sound(d, e, at) {
  const t = at + (Math.random() - .5) * .006;
  if (e.part === 'chord') e.notes.forEach((n, i) => d.key(n, e.vel * (1 - i * .03), at + .004 + i * .009, e.len * STEP));
  else if (e.part === 'bass') d.bass(e.note, e.vel, at + .004, e.len * STEP * .94);
  else if (e.part === 'bell') d.bell(e.note, e.vel, at);
  else d.hit(e.part, e.vel, e.part === 'kick' ? at : t + (e.part === 'snare' ? .008 : 0));
}

/* ---------- stage ---------- */
const root = document.documentElement;
const stage = $('#stage'), canvas = $('#ink'), caret = $('#caret'), shut = $('#shut');
const keys = $$('.key'), rooms = $$('.room');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MINE = 'AYUSHMAN';
const STRIP = 34;                      // label line under each row of letters
// Where each open letter holds its crossbar, on a wide screen.
const WAIST = { about: .56, university: .5, skills: .42, 'high-school': .24, made: .5, awards: .3, 'not-work': .5 };

// Spring channels: rectangle, weight, openness, waist, terminals, middle stem, swell.
const X = 0, Y = 1, W = 2, H = 3, K = 4, O = 5, B = 6, T = 7, M = 8, S = 9;
const STIFF = [150, 150, 150, 150, 230, 150, 95, 150, 110, 460];
const DAMP = [.74, .74, .74, .74, .6, .95, .42, .9, .6, .3].map((z, i) => 2 * z * Math.sqrt(STIFF[i]));

let letters = [];
let sw = 1, sh = 1, unit = 100, bold = 40, gap = 8, tall = false;
let open = -1, naming = false, playing = false;
const ptr = { x: -1e4, y: 0, in: false, over: -1, touch: false };

function letter(ch, id, x = 0, y = 0, h = 1) {
  return { ch, id, out: false, p: [x, y, 0, h, .02, 0, .54, .2, .62, 0], v: Array(10).fill(0), to: [x, y, 0, h, 1, 0, .54, .2, .62, 0] };
}

const wide = ch => WIDE[ch] || 1;

// Decides where every letter is heading. The springs in step() take it there.
function layout() {
  const live = letters.filter(l => !l.out), n = live.length;
  tall = sw < sh * .95;
  gap = tall ? 6 : 8;
  const tail = naming ? 14 : 0;
  const rowCount = !tall ? 1 : n <= 3 ? 1 : n <= 8 ? 2 : 3;
  let rows = [], k = 0;
  for (let r = 0; r < rowCount; r++) { const c = Math.ceil((n - k) / (rowCount - r)); rows.push(live.slice(k, k + c)); k += c; }
  const opened = open >= 0 ? live[open] : null;
  const shelf = tall && opened;        // phones: the open letter fills the screen, the rest wait on a shelf above it
  if (shelf) rows = [live.filter(l => l !== opened), [opened]];

  const share = Math.max(...rows.map(r => r.reduce((a, l) => a + wide(l.ch), 0)), 1);
  const most = Math.max(...rows.map(r => r.length), 1);
  const rowH = sh / rows.length - STRIP;
  unit = (sw - tail - gap * (most - 1)) / share;
  bold = Math.round(Math.min(unit * .36, rowH * .2));

  let y = 0;
  rows.forEach((row, ri) => {
    const h = shelf ? (ri ? sh - 64 - 12 - STRIP : 64) : Math.round(rowH);
    const room = sw - gap * (row.length - 1) - (ri === rows.length - 1 ? tail : 0);
    const base = room / row.reduce((a, l) => a + wide(l.ch), 0);
    let mid = 0;
    const share = row.map((l, i) => {
      const w = base * wide(l.ch), c = mid + w / 2; mid += w + gap;
      if (opened && !tall) return l === opened ? 0 : clamp(sw * .028, 20, 42) * (ptr.over === live.indexOf(l) ? 1.5 : 1);
      const near = ptr.in && !opened && ptr.y >= y && ptr.y <= y + h + STRIP ? Math.exp(-(((ptr.x - c) / (base * .8)) ** 2)) : 0;
      return w * (1 + near * .55);
    });
    let sum = share.reduce((a, b) => a + b, 0), x = 0;
    row.forEach((l, i) => {
      const w = opened && !tall ? (l === opened ? room - sum : share[i]) : share[i] * room / sum;
      const x1 = Math.round(x + w);
      l.to[X] = Math.round(x); l.to[Y] = Math.round(y); l.to[W] = x1 - l.to[X]; l.to[H] = h;
      l.to[O] = l === opened ? 1 : 0;
      l.to[T] = l === opened ? 0 : .2;
      x += w + gap;
    });
    y += h + (shelf ? 12 : STRIP);
  });

  // Leaving letters are squeezed shut where they stand.
  letters.forEach((l, i) => {
    if (!l.out) return;
    const next = letters.slice(i).find(o => !o.out), prev = letters.slice(0, i).reverse().find(o => !o.out);
    l.to[X] = next ? next.to[X] : prev ? prev.to[X] + prev.to[W] : 0;
    l.to[W] = 0; l.to[K] = 0;
  });

  if (naming) {
    const last = live[n - 1];
    caret.style.transform = `translate(${last ? last.to[X] + last.to[W] + 8 : 0}px,${last ? last.to[Y] : 0}px)`;
    caret.style.height = `${last ? last.to[H] : Math.round(rowH)}px`;
  }
  if (opened) {
    place(rooms.find(r => r.id === opened.id), opened);
    shut.style.transform = `translate(${opened.to[X] + opened.to[W]}px,${opened.to[Y] + opened.to[H]}px) translateX(-100%)`;
  }
}

// The crossbars follow the pointer's height, and drift on their own when nobody is there.
function waists(now) {
  letters.forEach((l, i) => {
    if (l.to[O]) {
      l.to[B] = tall ? .945 : WAIST[l.id] || .5;
      l.to[M] = 0;
      return;
    }
    // While the band plays, the crossbars sit at the heights of the chord.
    let b = playing && open < 0 && !calm ? .8 - (voicing[i % 4] - 54) * .031 : .54 + (calm ? 0 : .085 * Math.sin(now * .0007 + i * .75));
    if (ptr.in && open < 0 && !calm && ptr.y >= l.to[Y] && ptr.y <= l.to[Y] + l.to[H]) {
      const d = (ptr.x - l.p[X] - l.p[W] / 2) / (unit * 1.7);
      b = lerp(b, clamp((ptr.y - l.to[Y]) / l.to[H], .2, .8), Math.exp(-d * d));
    }
    l.to[B] = b;
    l.to[M] = clamp(b + .1, .3, .9);
  });
}

function step(dt) {
  for (const l of letters) for (let c = 0; c < 10; c++) {
    if (calm) { l.p[c] = l.to[c]; l.v[c] = 0; continue; }
    l.v[c] += ((l.to[c] - l.p[c]) * STIFF[c] - l.v[c] * DAMP[c]) * dt;
    l.p[c] += l.v[c] * dt;
  }
}

// Live drawing parameters for a letter: stroke, corner radius and its strokes.
function shape(l) {
  const p = l.p, w = Math.max(p[W], .01), h = Math.max(p[H], 1), o = clamp(p[O], 0, 1);
  const heavy = Math.min(bold * (tall && open >= 0 ? .5 : 1), w * (l.ch === 'M' || l.ch === 'W' ? .262 : l.ch === 'I' ? .9 : .36), h * .2);
  const s = Math.max(1.4, lerp(heavy, tall ? 11 : clamp(sw * .017, 16, 28), o) * Math.max(0, p[K]) * (1 + p[S] * .22));
  const r = Math.max(0, lerp((Math.min(w, unit) - s) / 2, tall ? 34 : 62, o));
  return { x: p[X], y: p[Y], w, h, s, g: glyph(l.ch, w, h, s, clamp(p[B], .1, .96), Math.max(0, p[T]), clamp(p[M], 0, 1), r) };
}

/* ---------- rooms: the content lives behind the letter and shows through its counters ---------- */
function holes(ch, x, y, w, h, s, b) {
  const m = b * h, a = s / 2;
  switch (ch) {
    case 'A': return [[x + s, y + s, w - 2 * s, m - a - s], [x + s, y + m + a, w - 2 * s, h - m - a]];
    case 'H': return [[x + s, y, w - 2 * s, m - a], [x + s, y + m + a, w - 2 * s, h - m - a]];
    case 'S': return [[x + s, y + s, w - s, m - a - s], [x, y + m + a, w - s, h - m - a - s]];
    case 'U': return [[x + s, y, w - 2 * s, h - s]];
    default: return [[x + s, y + s, w - 2 * s, h - s]];
  }
}
const inset = (box, hole) => {
  const t = Math.max(0, hole[1] - box[1]), l = Math.max(0, hole[0] - box[0]);
  const r = Math.max(0, box[0] + box[2] - hole[0] - Math.max(0, hole[2])), b = Math.max(0, box[1] + box[3] - hole[1] - Math.max(0, hole[3]));
  return t + l + r + b < 1 ? 'none' : `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px)`;
};

// The M also hides whatever its middle stem is passing over.
const notch = (box, hole, q, mid) => {
  const l = Math.max(0, hole[0] - box[0]), t = Math.max(0, hole[1] - box[1]), r = Math.min(box[2], hole[0] + Math.max(0, hole[2]) - box[0]);
  const c = q.x + q.w / 2 - box[0], a = Math.max(l, c - q.s / 2), z = Math.max(a, Math.min(r, c + q.s / 2)), d = Math.min(box[3], Math.max(t, q.y + q.h * mid - box[1]));
  return `polygon(${[[l, t], [a, t], [a, d], [z, d], [z, t], [r, t], [r, box[3]], [l, box[3]]].map(p => p.map(v => v.toFixed(1) + 'px').join(' ')).join(',')})`;
};

function place(room, l) {
  if (!room) return;
  const s = tall ? 11 : clamp(sw * .017, 16, 28), t = l.to;
  const boxes = holes(l.ch, t[X], t[Y], t[W], t[H], s, tall ? .945 : WAIST[room.id] || .5);
  const parts = tall ? [room] : $$('.cell', room);
  if (!tall) Object.assign(room.style, { left: 0, top: 0, width: '100%', height: '100%', clipPath: '' });
  else $$('.cell', room).forEach(c => c.removeAttribute('style'));
  room.classList.toggle('room--stack', tall);
  parts.forEach((el, i) => {
    const b = boxes[i]; if (!b) return;
    Object.assign(el.style, { left: b[0] + 'px', top: b[1] + 'px', width: Math.max(0, b[2]) + 'px', height: Math.max(0, b[3]) + 'px' });
  });
  room.fit = { l, parts, boxes };
  arrange(room);
}

let follow = '';
function reveal() {
  for (const room of rooms) {
    if (!room.fit) continue;
    const { l, parts, boxes } = room.fit, on = open >= 0 && letters[open] === l;
    const q = shape(l), now = holes(l.ch, q.x, q.y, q.w, q.h, q.s, clamp(l.p[B], .1, .96));
    const seen = l.p[O] > .25 && !l.out;
    room.classList.toggle('is-live', seen);
    room.inert = !on;
    if (!seen) { if (!on) room.fit = null; continue; }
    if (on && follow === room.id) { follow = ''; room.focus({ preventScroll: true }); }
    parts.forEach((el, i) => { if (boxes[i]) el.style.clipPath = l.ch === 'M' ? notch(boxes[i], now[i], q, clamp(l.p[M], 0, 1)) : inset(boxes[i], now[i]); });
  }
}

/* ---------- ink: letters are drawn as distance fields, with a live wave running inside them ---------- */
const BARS = 18, CAP = 24;
const ink = (() => {
  const gl = calm ? null : canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  return gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) ? waves(gl) : flat(gl);
})();

function waves(gl) {
  const LETTER_VS = `#version 300 es
  in vec2 a; uniform vec4 uBox[${CAP}]; uniform vec2 uSize; flat out int vI; out vec2 vP;
  void main(){ vec4 b=uBox[gl_InstanceID]; vP=a*b.zw; vI=gl_InstanceID; vec2 q=(b.xy+vP)/uSize*2.-1.; gl_Position=vec4(q.x,-q.y,0,1); }`;
  const FIELD = `#version 300 es
  precision highp float; precision highp int;
  uniform highp sampler2D uBars; uniform vec2 uInfo[${CAP}]; flat in int vI; in vec2 vP; out vec4 o;
  float sd(vec2 p){
    float s=uInfo[vI].x*.5, d=1e5; int n=int(uInfo[vI].y);
    for(int i=0;i<${BARS};i++){ if(i>=n) break;
      vec4 g=texelFetch(uBars,ivec2(i,vI*2),0); float k=texelFetch(uBars,ivec2(i,vI*2+1),0).x;
      if(k<.5){ vec2 e=g.zw-g.xy; float l=max(length(e),1e-3); e/=l; vec2 r=p-g.xy; vec2 q=abs(vec2(dot(r,e)-l*.5,dot(r,vec2(-e.y,e.x))))-vec2(l*.5,s);
        d=min(d,length(max(q,0.))+min(max(q.x,q.y),0.)); }
      else { vec2 q=p-g.xy; q.x*=(k<1.5||(k>2.5&&k<3.5))?-1.:1.; q.y*=k>2.5?1.:-1.;
        d=min(d,q.x>0.&&q.y>0.?abs(length(q)-g.z)-s:q.x>q.y?length(vec2(q.y,max(abs(q.x-g.z)-s,0.))):length(vec2(q.x,max(abs(q.y-g.z)-s,0.)))); }
    } return d; }`;
  const MASK_FS = FIELD + `void main(){ o=vec4(sd(vP)<0.?1.:0.); }`;
  const FULL_VS = `#version 300 es
  in vec2 a; void main(){ gl_Position=vec4(a*2.-1.,0,1); }`;
  // One step of the wave equation. Edges reflect; cells just outside copy their neighbours so the rim can be sampled.
  const WAVE_FS = `#version 300 es
  precision highp float; uniform highp sampler2D uU; uniform sampler2D uMask; uniform vec4 uHit[8]; uniform int uHits; out vec4 o;
  void main(){ ivec2 c=ivec2(gl_FragCoord.xy); vec2 u=texelFetch(uU,c,0).xy; float m=texelFetch(uMask,c,0).x, lap=0., old=0., av=0., n=0.;
    for(int i=0;i<4;i++){ ivec2 q=c+(i==0?ivec2(1,0):i==1?ivec2(-1,0):i==2?ivec2(0,1):ivec2(0,-1));
      float w=texelFetch(uMask,q,0).x; vec2 v=texelFetch(uU,q,0).xy; lap+=w*(v.x-u.x); old+=w*(v.y-u.y); av+=w*v.x; n+=w; }
    if(m<.5){ float v=n>0.?av/n:0.; o=vec4(v,v,0,1); return; }
    float x=2.*u.x-u.y+.3*lap+.035*(lap-old)-.0075*(u.x-u.y); x*=.9994;
    for(int i=0;i<uHits;i++){ vec2 d=(gl_FragCoord.xy-uHit[i].xy)/uHit[i].w; x+=uHit[i].z*exp(-dot(d,d)); }
    o=vec4(clamp(x,-4.,4.),u.x,0,1); }`;
  const INK_FS = FIELD + `
  uniform highp sampler2D uU; uniform vec2 uPx; uniform vec2 uCell; uniform float uDpr,uRim; uniform vec3 uInk,uSheen,uGlow,uCore; uniform vec4 uLamp; uniform float uWet;
  void main(){ vec2 uv=gl_FragCoord.xy/uPx; vec2 g=vec2(0);
    if(uWet>0.) g=vec2(texture(uU,uv+vec2(uCell.x,0)).x-texture(uU,uv-vec2(uCell.x,0)).x, texture(uU,uv+vec2(0,uCell.y)).x-texture(uU,uv-vec2(0,uCell.y)).x);
    vec2 e=g*min(1.,.5/max(length(g),1e-4)); float d=sd(vP+vec2(-e.x,e.y)*5.), a=clamp(.5-d*uDpr,0.,1.); if(a<=0.) discard; if(uWet>0.) g*=smoothstep(0.,uRim,-max(d,sd(vP)));
    float lit=max(0.,dot(g,vec2(-.62,.78))*5.), far=max(0.,dot(g,vec2(.62,-.78))*5.);
    vec2 q=(gl_FragCoord.xy/uDpr-uLamp.xy)/uLamp.z;
    vec3 c=mix(uInk,uSheen,min(1.,uLamp.w*exp(-dot(q,q))+1.-exp(-(lit+far*.6)*3.)));
    c=mix(c,uGlow,smoothstep(.16,.8,lit+far*.35)); c=mix(c,uCore,smoothstep(1.,2.4,lit));
    o=vec4(c*a,a); }`;

  const prog = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    return { p, u };
  };
  let pm, pw, pi;
  try { pm = prog(LETTER_VS, MASK_FS); pw = prog(FULL_VS, WAVE_FS); pi = prog(LETTER_VS, INK_FS); } catch (e) { return flat(gl); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const tex = (f, w, h, fmt, type, filter) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, fmt, type, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, b };
  };
  const bars = tex(gl.RGBA32F, BARS, CAP * 2, gl.RGBA, gl.FLOAT, gl.NEAREST), data = new Float32Array(BARS * CAP * 8);
  const box = new Float32Array(CAP * 4), info = new Float32Array(CAP * 2);
  let dpr = 1, gw = 0, gh = 0, u = [], mask = null, cell = 3, hits = [], wet = 0, owed = 0;

  const bind = (slot, t, loc) => { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, slot); };
  return {
    size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(sw * dpr); canvas.height = Math.round(sh * dpr);
      cell = clamp(Math.sqrt(sw * sh / 150000), 1.6, 3.4);
      gw = Math.ceil(sw / cell); gh = Math.ceil(sh / cell);
      [...u, mask].forEach(t => { if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.b); } });
      u = [0, 1].map(() => tex(gl.RGBA16F, gw, gh, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR));
      mask = tex(gl.R8, gw, gh, gl.RED, gl.UNSIGNED_BYTE, gl.NEAREST);
      wet = 0;
    },
    hit(x, y, amp, rad) { hits.push([x / cell, gh - y / cell, amp, rad / cell]); if (hits.length > 8) hits.shift(); wet = 5; },
    draw(shapes, dt, look) {
      const n = Math.min(shapes.length, CAP);
      data.fill(0);
      for (let i = 0; i < n; i++) {
        const q = shapes[i], c = Math.min(q.g.length, BARS);
        box.set([q.x, q.y, q.w, q.h], i * 4); info.set([q.s, c], i * 2);
        for (let j = 0; j < c; j++) { const g = q.g[j], k = (i * 2 * BARS + j) * 4; data[k] = g[1]; data[k + 1] = g[2]; data[k + 2] = g[3]; data[k + 3] = g[4]; data[k + BARS * 4] = g[0]; }
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bars.t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BARS, CAP * 2, gl.RGBA, gl.FLOAT, data);
      const setup = p => { gl.useProgram(p.p); gl.uniform4fv(p.u.uBox, box); gl.uniform2fv(p.u.uInfo, info); gl.uniform2f(p.u.uSize, sw, sh); bind(0, bars.t, p.u.uBars); };
      gl.disable(gl.BLEND);
      wet = Math.max(0, wet - dt);
      if (wet > 0) {
        gl.viewport(0, 0, gw, gh);
        setup(pm); gl.bindFramebuffer(gl.FRAMEBUFFER, mask.b); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
        gl.useProgram(pw.p); bind(1, mask.t, pw.u.uMask);
        owed = Math.min(owed + dt * 1150 / cell / .55, 14);
        let first = true;
        for (; owed >= 1; owed--) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, u[1].b); bind(0, u[0].t, pw.u.uU);
          gl.uniform1i(pw.u.uHits, first ? hits.length : 0);
          if (first && hits.length) { const f = new Float32Array(32); hits.forEach((h, i) => f.set(h, i * 4)); gl.uniform4fv(pw.u.uHit, f); hits = []; }
          first = false;
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); u.reverse();
        }
        if (wet === 0 || wet < .02) for (const t of u) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.b); gl.clear(gl.COLOR_BUFFER_BIT); }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      setup(pi); bind(1, u[0].t, pi.u.uU);
      gl.uniform2f(pi.u.uPx, canvas.width, canvas.height); gl.uniform2f(pi.u.uCell, 1 / gw, 1 / gh); gl.uniform1f(pi.u.uDpr, dpr); gl.uniform1f(pi.u.uRim, cell * 1.8);
      gl.uniform3fv(pi.u.uInk, look.ink); gl.uniform3fv(pi.u.uSheen, look.sheen); gl.uniform3fv(pi.u.uGlow, look.glow); gl.uniform3fv(pi.u.uCore, look.core);
      gl.uniform4f(pi.u.uLamp, look.lamp[0], sh - look.lamp[1], look.lamp[2], look.lamp[3]); gl.uniform1f(pi.u.uWet, wet);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
  };
}

// No WebGL, or reduced motion: the same letters as plain canvas strokes.
function flat(gl) {
  let c = canvas;
  if (gl) { c = canvas.cloneNode(); canvas.replaceWith(c); }
  const x = c.getContext('2d');
  let dpr = 1;
  return {
    size() { dpr = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(sw * dpr); c.height = Math.round(sh * dpr); },
    hit() {},
    draw(shapes, dt, look) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, sw, sh);
      x.strokeStyle = `rgb(${look.ink.map(v => Math.round(v * 255))})`;
      for (const q of shapes) {
        x.save(); x.translate(q.x, q.y); x.beginPath(); x.rect(0, 0, q.w, q.h); x.clip(); x.lineWidth = q.s;
        for (const [k, a, b, p, d] of q.g) {
          x.beginPath();
          if (!k) { x.moveTo(a, b); x.lineTo(p, d); } else { const t = [Math.PI, -Math.PI / 2, Math.PI / 2, 0][k - 1]; x.arc(a, b, p, t, t + Math.PI / 2); }
          x.stroke();
        }
        x.restore();
      }
    }
  };
}
/* ---------- the kit: each letter is one piece of it ---------- */
const PIECE = { A: 'kick', B: 'kick', C: 'crash', D: 'low', E: 'hat', F: 'low', G: 'kick', H: 'hat', I: 'hat', J: 'ride', K: 'kick', L: 'low', M: 'tom', N: 'low', O: 'kick', P: 'stick', Q: 'crash', R: 'ride', S: 'snare', T: 'tom', U: 'stick', V: 'snare', W: 'tom', X: 'stick', Y: 'crash', Z: 'snare' };
const ALIKE = { ghost: 'snare', open: 'crash', ride: 'crash' };
const STAND = { kick: 0, snare: .5, hat: 1, crash: .25, tom: .7, low: .99, stick: .4 };    // stand-ins, for names without that piece

let ac = null, band = null, file = null, early = null, muted = store.get('sound') === 'off', voicing = GM;
const fetchKit = () => file || (file = fetch('assets/audio/kit.flac?v=2').then(r => r.arrayBuffer()).catch(() => { file = null; }));

function arm() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC({ latencyHint: 'interactive' });
  band = desk(ac, ac.destination);
  fetchKit().then(b => b && ac.decodeAudioData(b.slice(0), k => {
    band.load(k); if (early && performance.now() - early[2] < 400) band.hit(early[0], early[1]); early = null;
  }));
}

// Strike a letter: it sounds, its weight swells, its crossbar kicks, and a wave runs through it.
function strike(l, vel, px, py) {
  if (!l || l.out) return;
  if (ac && !muted) {
    if (naming) { const live = letters.filter(o => !o.out), i = live.indexOf(l); band.bell(tune(live.map(o => o.ch).join(''))[i], vel); }
    else if (band.ready) band.hit(PIECE[l.ch], vel); else early = [PIECE[l.ch], vel, performance.now()];
  }
  thump(l, vel, px, py);
}
function thump(l, vel, px, py) {
  l.v[S] += 26 * vel; l.v[B] += (py < l.p[Y] + l.p[H] * l.p[B] ? 1 : -1) * 1.5 * vel;
  ink.hit(px, py, 1.25 * vel, clamp(bold * .34, 7, 26));
}
// A spot that is certainly on the letter: along its strokes, at a given height.
function spot(l, z) {
  const q = shape(l); let best = [1e9, q.w / 2, q.h / 2];
  for (const [k, a, b, c, d] of q.g) {
    const pts = k ? [[a, b + (k > 2 ? c : -c)]] : [0, .25, .5, .75, 1].map(t => [lerp(a, c, t), lerp(b, d, t)]);
    for (const [x, y] of pts) { const e = Math.abs(y / q.h - z); if (e < best[0]) best = [e, x, clamp(y, 6, q.h - 6)]; }
  }
  return [q.x + best[1], q.y + best[2]];
}

/* ---------- playing ---------- */
let queue = [], cues = [], count = 0, head = 0, timer = 0;
function drive() {
  while (queue.length < 24) {
    const start = head + count * 16 * STEP, word = letters.filter(l => !l.out).map(l => l.ch).join('');
    bar(count++, word).forEach(e => queue.push([stamp(e, start), e]));
  }
  while (queue.length && queue[0][0] < ac.currentTime + .14) {
    const [at, e] = queue.shift(); if (at < ac.currentTime - .02) continue;
    sound(band, e, at);
    if (e.part !== 'bass') cues.push([at, e]);
  }
}
// What the eye gets for each thing the ear does.
function see(e) {
  if (e.part === 'chord') { voicing = e.notes; return; }
  const live = letters.filter(l => !l.out), n = live.length; if (!n) return;
  if (e.part === 'bell') { const l = live[e.i % n]; thump(l, .62, ...spot(l, .12)); return; }
  const piece = ALIKE[e.part] || e.part;
  let hit = live.filter(l => PIECE[l.ch] === piece || PIECE[l.ch] === e.part);
  if (!hit.length) hit = [live[Math.round(STAND[piece] * (n - 1))]];
  const z = piece === 'kick' ? .88 : piece === 'snare' ? .5 : piece === 'crash' ? .06 : piece === 'hat' ? .2 : .6;
  hit.slice(0, 2).forEach(l => thump(l, e.vel * (piece === 'hat' ? .4 : .95), ...spot(l, z)));
}
function play(on) {
  if (on === playing) return;
  arm(); if (!ac) return;
  playing = on; root.toggleAttribute('data-playing', on);
  $$('[data-play]').forEach(b => { b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'Stop' : 'Play'; });
  paint(); next();
  clearInterval(timer); queue = []; cues = [];
  if (!on) return;
  if (muted) mute(false);
  const go = () => { if (!playing) return; if (!band.ready) return setTimeout(go, 30); count = 0; head = ac.currentTime + .08; drive(); timer = setInterval(drive, 30); };
  go();
}
// Walk into a room and the music carries on next door, except where the drums are.
function next() { if (band) band.shut(playing && open >= 0 && IDS[open] !== 'not-work'); }
function mute(on) {
  muted = on; store.set('sound', on ? 'off' : 'on');
  const b = $('#sound'); b.setAttribute('aria-pressed', !on); b.title = on ? 'Sound on' : 'Sound off';
  if (on) play(false);
}
/* ---------- lines: inside a room, every heading is set in the same stretching letters ---------- */
// A word is one SVG path, redrawn whenever its height, width or the pointer changes.
function wordOf(el) {
  const text = el.textContent.trim(), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('aria-hidden', 'true'); svg.append(path);
  const say = document.createElement('span'); say.className = 'say'; say.textContent = text;
  el.textContent = ''; el.classList.add('word'); el.append(say, svg);
  return { el, svg, path, at: null, key: '', chars: [...text.toUpperCase().replace(/[“”]/g, '"').replace(/[’]/g, "'")].map(ch => ({ ch, p: 1, v: 0 })) };
}
function drawWord(w, W, H, dt) {
  let moving = false;
  const n = w.chars.length, gap = clamp(Math.min(H * .07, W / n * .13), 2, 9);
  const total = w.chars.reduce((a, c) => a + wide(c.ch) * c.p, 0), room = Math.min(W - gap * (n - 1), total * H * 2.1);   // never wider than still reads
  let x = 0;
  for (const c of w.chars) { c.w = room * wide(c.ch) * c.p / total; c.x = x; x += c.w + gap; }
  for (const c of w.chars) {
    const d = w.at === null ? 9 : (w.at - c.x - c.w / 2) / (room / n), to = 1 + .7 * Math.exp(-d * d * .7);
    if (calm) c.p = 1; else { c.v += ((to - c.p) * 190 - c.v * 17) * dt; c.p += c.v * dt; }
    if (Math.abs(to - c.p) > .002 || Math.abs(c.v) > .01) moving = !calm;
  }
  const key = W.toFixed(1) + H.toFixed(1) + (moving ? Math.random() : w.at);
  if (key === w.key) return; w.key = key;
  const s = Math.max(1.2, Math.min(H * .25, room / total * .37, 46)); let d = '';
  for (const c of w.chars) {
    if (c.ch === ' ' || c.w < 1) continue;
    for (const [k, a, b, q, r] of glyph(c.ch, c.w, H, s, .54, c.w > H ? 0 : .2, .66, (Math.min(c.w, H) - s) / 2)) {
      const X = v => (v + c.x).toFixed(1), Y = v => v.toFixed(1);
      d += !k ? `M${X(a)} ${Y(b)}L${X(q)} ${Y(r)}` : k === 1 ? `M${X(a - q)} ${Y(b)}A${Y(q)} ${Y(q)} 0 0 1 ${X(a)} ${Y(b - q)}` : k === 2 ? `M${X(a)} ${Y(b - q)}A${Y(q)} ${Y(q)} 0 0 1 ${X(a + q)} ${Y(b)}`
        : k === 3 ? `M${X(a - q)} ${Y(b)}A${Y(q)} ${Y(q)} 0 0 0 ${X(a)} ${Y(b + q)}` : `M${X(a + q)} ${Y(b)}A${Y(q)} ${Y(q)} 0 0 1 ${X(a)} ${Y(b + q)}`;
    }
  }
  w.svg.setAttribute('width', W.toFixed(1)); w.svg.setAttribute('height', H.toFixed(1));
  w.path.setAttribute('d', d); w.path.setAttribute('stroke-width', s.toFixed(2));
}

// A stack of lines (or a row of numerals) shares one space: whichever is pointed at takes the room it needs.
const stacks = [];
function stackOf(box) {
  const items = [...box.children].map(el => {
    const head = $('h2, h3', el) || el, body = $('.body', el);
    const it = { el, head, body, words: (head.children.length ? [...head.children] : [head]).map(wordOf), h: 0, v: 0, w: 0, u: 0, to: 0, tw: 0 };
    if (body) { head.tabIndex = 0; head.setAttribute('role', 'button'); body.inert = true; }
    return it;
  });
  const s = { box, items, cols: box.classList.contains('cols'), wall: !items[0].body, on: 0, W: 0, H: 0, gap: 8, fresh: true };
  items.forEach((it, i) => {
    it.el.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' && s.next !== i) { s.next = i; clearTimeout(s.wait); s.wait = setTimeout(() => pick(s, i), s.wall ? 0 : 50); }
      const w = it.words.find(o => o.el.contains(e.target)); it.words.forEach(o => { o.at = o === w ? e.clientX - o.svg.getBoundingClientRect().left : null; });
    });
    it.el.addEventListener('pointerleave', () => { it.words.forEach(o => { o.at = null; }); clearTimeout(s.wait); s.next = -1; if (s.wall) pick(s, -1); });
    if (!it.body) return;
    it.head.addEventListener('click', () => pick(s, i));
    it.head.addEventListener('focus', () => { if (it.head.matches(':focus-visible')) pick(s, i); });
    it.head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(s, i); } });
  });
  if (s.wall) s.on = -1;
  stacks.push(s);
}
function pick(s, i) {
  if (s.on === i) return;
  s.on = i; aim(s);
  const it = s.items[i]; if (!it || s.wall) return;
  it.el.classList.add('is-hit'); requestAnimationFrame(() => requestAnimationFrame(() => it.el.classList.remove('is-hit')));
}
// Sizes everything is heading for.
function aim(s) {
  const { box, items } = s, n = items.length; s.W = box.clientWidth; s.H = box.clientHeight; if (!s.W || !s.H) return;
  items.forEach((it, i) => { const on = i === s.on; it.el.classList.toggle('is-on', on); if (it.body) { it.body.inert = !on; it.head.setAttribute('aria-expanded', on); } });
  if (s.cols) {
    s.gap = clamp(s.W * .01, 5, 12);
    const slat = clamp(s.W * .085, 24, 110), foot = Math.max(...items.map(it => it.body.offsetHeight));
    items.forEach((it, i) => { it.to = i === s.on ? s.W - (n - 1) * (slat + s.gap) : slat; it.tw = s.H - foot - 18; });
  } else {
    s.gap = clamp(s.H * .017, 7, 15);
    const free = s.H - s.gap * (n - 1);
    if (s.wall) items.forEach((it, i) => { it.to = s.on < 0 ? free / n : i === s.on ? free / n * 1.7 : (free - free / n * 1.7) / (n - 1); it.tw = it.to; });
    else {
      const slat = clamp(s.H * .36 / n, 24, 84), full = free - slat * (n - 1);
      items.forEach((it, i) => {
        const fill = 'fill' in it.body.dataset, need = fill ? full * (tall ? .87 : .78) : it.body.offsetHeight + s.gap * 1.6;
        if (fill) it.body.style.height = Math.floor(need - s.gap * 1.6 - 2) + 'px';
        it.to = i === s.on ? full : slat; it.tw = i === s.on ? Math.max(slat, full - need - s.gap * 1.6) : slat;
      });
    }
  }
  if (s.fresh || calm) { items.forEach(it => { it.h = it.to; it.w = it.tw; it.v = it.u = 0; }); s.fresh = false; }
}
function arrange(room) { stacks.forEach(s => { if (room.contains(s.box)) aim(s); }); }
function moveLines(dt) {
  for (const s of stacks) {
    if (!s.W || !s.box.closest('.is-live')) continue;
    let at = 0;
    for (const it of s.items) {
      const m = Math.ceil(dt * 240);
      for (let i = 0; i < m; i++) { const t = dt / m; it.v += ((it.to - it.h) * 170 - it.v * 23) * t; it.h += it.v * t; it.u += ((it.tw - it.w) * 170 - it.u * 23) * t; it.w += it.u * t; }
      const [W, H] = s.cols ? [it.h, it.w] : [s.W, it.w];
      if (s.cols) { it.head.style.transform = `translateX(${at.toFixed(1)}px)`; it.head.style.width = W.toFixed(1) + 'px'; it.head.style.height = H.toFixed(1) + 'px'; it.body.style.top = (H + 18).toFixed(1) + 'px'; }
      else { it.el.style.transform = `translateY(${at.toFixed(1)}px)`; it.el.style.height = it.h.toFixed(1) + 'px'; if (it.body) it.body.style.top = (it.w + s.gap * 1.6).toFixed(1) + 'px'; }
      const space = it.words.length > 1 ? clamp(H * .3, 12, 34) : 0, sum = it.words.reduce((a, w) => a + w.chars.reduce((b, c) => b + wide(c.ch), 0), 0);
      it.words.forEach(w => drawWord(w, Math.max(4, (W - space * (it.words.length - 1)) * w.chars.reduce((b, c) => b + wide(c.ch), 0) / sum), Math.max(4, H), dt));
      at += it.h + s.gap;
    }
  }
}

/* ---------- opening, closing, and other people's names ---------- */
const input = $('#yourname'), strip = $('#yours');
const IDS = keys.map(k => k.hash.slice(1));
const OLD = { projects: 'made', society: 'university', flag: 'university', education: 'university', school: 'high-school', outside: 'not-work', 'say-hi': 'about' };
let stale = true;

function show(i) {
  if (naming) leave();
  open = i;
  root.toggleAttribute('data-open', i >= 0);
  keys.forEach((k, j) => { k.classList.toggle('is-open', j === i); if (j === i) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
  const id = IDS[i];
  document.title = id ? `${keys[i].textContent.trim()} – Ayushman Chaudhuri` : 'Ayushman Chaudhuri';
  $$('video', stage).forEach(v => {
    if (v.closest('.room').id !== id || calm) return v.pause();
    if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; }
    v.play().catch(() => {});
  });
  next(); stale = true;
}

const clean = s => s.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase().slice(0, 12);

function spell(word) {
  const live = letters.filter(l => !l.out);
  let same = 0; while (same < live.length && same < word.length && live[same].ch === word[same]) same++;
  live.slice(same).forEach(l => { l.out = true; });
  [...word.slice(same)].forEach((ch, i) => {
    const tail = letters.filter(l => !l.out).pop(), l = letter(ch, null, tail ? tail.to[X] + tail.to[W] : 0, tail ? tail.to[Y] : 0, tail ? tail.to[H] : sh - STRIP);
    letters.push(l);
    setTimeout(() => { if (!l.out) { l.to[K] = 1; const [x, y] = spot(l, .5); strike(l, .8, x, y); } }, 30 + i * 90);
    l.to[K] = .05;
  });
  strip.classList.toggle('is-empty', !word);
  stale = true;
}

function enter(word = '') {
  if (open >= 0) show(-1);
  naming = true; root.setAttribute('data-naming', '');
  input.disabled = false; input.value = word; spell(word);
  if (!word) input.focus({ preventScroll: true });
}
function leave() {
  naming = false; root.removeAttribute('data-naming'); input.blur(); input.disabled = true;
  letters.forEach(l => { l.out = true; });
  [...MINE].forEach((ch, i) => { const l = letter(ch, IDS[i], sw * i / 8, 0, sh - STRIP); l.to[K] = .05; letters.push(l); setTimeout(() => { l.to[K] = 1; thump(l, .7, ...spot(l, .5)); }, 60 + i * 55); });
  fit(); stale = true;
}

function route() {
  const q = new URLSearchParams(location.search).get('name'), h = decodeURIComponent(location.hash.slice(1)), id = OLD[h] || h;
  if (h === 'your-name') { if (!naming) enter(); return; }
  if (q && !h && clean(q)) { enter(clean(q)); return; }
  if (naming) leave();
  show(IDS.indexOf(id));
}
const go = hash => { history.pushState(null, '', hash ? '#' + hash : location.pathname); route(); };

keys.forEach((k, i) => k.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey) return;
  e.preventDefault(); if (slid > 24) return;
  go(IDS[i]);
  if (!e.detail) follow = IDS[i];   // opened from the keyboard: focus moves in once the door is open
}));
shut.addEventListener('click', () => { const k = keys[open]; go(''); if (k) k.focus({ preventScroll: true }); });
$('#top').addEventListener('click', e => { e.preventDefault(); go(''); });
input.addEventListener('input', () => { const w = clean(input.value); if (input.value !== w) input.value = w; spell(w); });
$('#retype').addEventListener('click', () => { arm(); input.value = ''; spell(''); input.focus({ preventScroll: true }); });
$('#back').addEventListener('click', () => go(''));
$('#share').addEventListener('click', async e => {
  const b = e.currentTarget, w = input.value; if (!w) return;
  const url = `${location.origin}${location.pathname}?name=${w.toLowerCase()}`;
  if (ptr.touch && navigator.share) { try { await navigator.share({ url }); } catch (_) {} return; }
  try { await navigator.clipboard.writeText(url); b.textContent = 'Copied'; } catch (_) { prompt('', url); }
  setTimeout(() => { b.textContent = 'Share'; }, 1600);
});

/* ---------- hands ---------- */
let slid = 0, was = null;
const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const under = (x, y) => letters.find(l => !l.out && x >= l.p[X] - gap / 2 && x <= l.p[X] + l.p[W] + gap / 2 && y >= l.p[Y] && y <= l.p[Y] + l.p[H]);
const busy = e => e.target.closest && e.target.closest('.cell, button, header, footer, .bar');

stage.addEventListener('pointerdown', e => {
  arm(); ptr.touch = e.pointerType !== 'mouse';
  if (busy(e)) return;
  const [x, y] = local(e), l = under(x, y);
  slid = 0; was = l; Object.assign(ptr, { x, y, in: true }); stale = true;
  if (l) strike(l, .9, x, y);
  if (naming && !l) input.focus({ preventScroll: true });
});
stage.addEventListener('mousedown', e => { if (naming && !busy(e)) e.preventDefault(); });
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' && !e.buttons) return;
  const [x, y] = local(e), dx = x - ptr.x, dy = y - ptr.y, v = Math.min(1, Math.hypot(dx, dy) / 60), inside = x >= 0 && y >= 0 && x <= sw && y <= sh;
  if (e.buttons) slid += Math.hypot(dx, dy);
  const l = inside && !busy(e) ? under(x, y) : null;
  Object.assign(ptr, { x, y, in: inside, over: l ? letters.filter(o => !o.out).indexOf(l) : -1 });
  stale = true;
  if (l && l !== was && open < 0) { if (e.buttons) strike(l, .75, x, y); else thump(l, .16 + .26 * v, x, y); }
  else if (l && v > .04) ink.hit(x, y, .16 * v, 9);
  was = l;
}, { passive: true });
const off = () => { ptr.in = false; ptr.over = -1; was = null; stale = true; };
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') off(); });
addEventListener('pointercancel', off);
document.addEventListener('mouseleave', off);

let turn = 0;
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') { if (open >= 0 || naming) go(''); return; }
  if (naming) { arm(); if (document.activeElement !== input && e.key.length === 1 && e.key !== ' ') input.focus({ preventScroll: true }); return; }
  if (e.key === ' ' && document.activeElement === document.body) { e.preventDefault(); play(!playing); return; }
  if (open >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    const d = e.key === 'ArrowRight' ? 1 : -1; let i = open;
    do i = (i + d + 8) % 8; while (IDS[i] === 'your-name');
    go(IDS[i]); return;
  }
  if (open >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    const s = stacks.find(o => !o.wall && o.box.closest('.room').id === IDS[open]);
    if (s) { e.preventDefault(); pick(s, (s.on + (e.key === 'ArrowDown' ? 1 : -1) + s.items.length) % s.items.length); if (document.activeElement.getAttribute('role') === 'button') s.items[s.on].head.focus({ preventScroll: true }); }
    return;
  }
  if (e.repeat || e.key.length > 1) return;
  const mine = letters.filter(l => !l.out && l.ch === e.key.toUpperCase());
  if (mine.length) { arm(); const l = mine[turn++ % mine.length]; strike(l, .9, ...spot(l, .5)); }
});

$$('[data-play]').forEach(b => b.addEventListener('click', () => play(!playing)));
$('#sound').addEventListener('click', () => { arm(); mute(!muted); });
$('#theme').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next; store.set('theme', next); paint();
});

/* ---------- colour ---------- */
const PAPAYA = [1, .5, 0];
const look = { ink: [0, 0, 0], sheen: [.24, .24, .25], glow: PAPAYA, core: [1, .95, .9], lamp: [0, 0, 210, 0] };
let inkTo = [0, 0, 0];
function paint() {
  const dark = root.dataset.theme === 'dark' && !playing;
  inkTo = dark ? [.957, .957, .957] : [0, 0, 0];
  look.sheen = dark ? [.72, .72, .72] : [.24, .24, .25];
  look.core = dark ? [.55, .2, 0] : [1, .95, .9];
  $('meta[name=theme-color]').content = playing ? '#FF8000' : dark ? '#000000' : '#FFFFFF';
}

/* ---------- loop ---------- */
function fit() {
  const vv = window.visualViewport;
  root.style.setProperty('--vh', naming && vv ? vv.height + 'px' : '');
  const r = stage.getBoundingClientRect(); sw = Math.max(1, r.width); sh = Math.max(1, r.height);
  ink.size(); stale = true;
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  const dt = clamp((now - last) / 1000, .001, .05); last = now;
  if (stale) { stale = false; layout(); }
  while (cues.length && ac.currentTime - (ac.outputLatency || 0) >= cues[0][0]) see(cues.shift()[1]);
  waists(now);
  const n = Math.ceil(dt * 240); for (let i = 0; i < n; i++) step(dt / n);
  letters = letters.filter(l => !(l.out && (l.p[W] < 1.5 || l.p[K] < .02)));
  reveal(); moveLines(dt);
  letters.forEach(l => {
    const k = !l.out && l.id && keys[IDS.indexOf(l.id)]; if (!k) return;
    k.style.transform = `translate(${l.p[X].toFixed(1)}px,${l.p[Y].toFixed(1)}px)`;
    k.style.width = Math.max(0, l.p[W]).toFixed(1) + 'px'; k.style.height = (l.p[H] + STRIP).toFixed(1) + 'px';
  });
  const ease = 1 - Math.exp(-dt * 14);
  look.ink = look.ink.map((v, i) => lerp(v, inkTo[i], ease));
  look.lamp[0] = lerp(look.lamp[0], ptr.x < -1e3 ? 0 : ptr.x, ease); look.lamp[1] = lerp(look.lamp[1], ptr.y, ease);
  look.lamp[3] = lerp(look.lamp[3], ptr.in && !ptr.touch ? .8 : 0, ease * .5);
  ink.draw(letters.map(shape), dt, look);
}

function start() {
  rooms.forEach(r => { r.inert = true; });
  paint(); look.ink = inkTo.slice();
  $('#sound').setAttribute('aria-pressed', !muted);
  letters = [...MINE].map((ch, i) => letter(ch, IDS[i]));
  fit(); layout();
  letters.forEach(l => { for (const c of [X, Y, W, H]) l.p[c] = l.to[c]; });
  $$('.lines, .cols, .wall').forEach(stackOf);
  (window.requestIdleCallback || (f => setTimeout(f, 1200)))(fetchKit);
  // The opening bar: eight hairlines, struck one after another into full weight.
  if (location.hash || location.search) route();
  else if (!calm) letters.forEach((l, i) => { l.to[K] = 0; setTimeout(() => { l.to[K] = 1; thump(l, .9, ...spot(l, i % 2 ? .75 : .3)); }, 260 + i * 95); });
  addEventListener('resize', fit); addEventListener('popstate', route); addEventListener('hashchange', route);
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (naming) { fit(); scrollTo(0, 0); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) play(false); });
  requestAnimationFrame(frame);
}
start();
})();
