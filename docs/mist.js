// Four pieces of dust and mist. The pointer parts it, a click is a drop, holding dissolves it, letting go forms the next one.
const canvas = document.querySelector("canvas"), gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
const query = new URLSearchParams(location.search), calm = matchMedia("(prefers-reduced-motion: reduce)"), light = matchMedia("(prefers-color-scheme: light)");
gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend"); gl.getExtension("OES_texture_float_linear");
const small = Math.min(innerWidth, innerHeight) < 600, GRAINS = small ? 350000 : 900000, LOOP = 22, DROPS = 8;
const shapes = `
const float TAU = 6.2831853;
float ease(float t, float a, float b) { float x = clamp((t - a) / (b - a), 0., 1.); return x * x * x * (x * (6. * x - 15.) + 10.); }
uvec3 mixer(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec3 rnd(uint i, uint s) { return vec3(mixer(uvec3(i, s, 7u))) / 4294967295.; }
vec2 bell(vec2 u) { return sqrt(-2. * log(max(u.x, 1e-6))) * vec2(cos(TAU * u.y), sin(TAU * u.y)); }
vec3 swirl(vec3 p, float q) { return vec3(sin(1.7 * p.y + q) + .5 * sin(3.1 * p.z - q + 1.), sin(1.5 * p.z - q + 2.) + .5 * sin(2.9 * p.x + q), sin(1.6 * p.x + q + 4.) + .5 * sin(3.3 * p.y - q)); }
// Each piece returns x and y in units of the picture's width, and the weight of the grain.
vec3 rings(uint i, float t) {
  float k = float(i % 21u); vec3 a = rnd(i, 1u), b = rnd(i, 2u); vec2 g1 = bell(rnd(i, 3u).xy), g2 = bell(rnd(i, 4u).xy); bool veil = b.x < .45; float soft = veil ? .15 : .03, late = pow(b.y, 1.3), u = a.x * TAU;
  vec2 e = vec2(cos(u), sin(u)), sq = e * pow(pow(abs(e.x), 3.2) + pow(abs(e.y), 3.2), -1. / 3.2);
  float o = ease(t, .30 + .1 * late, .50 + .1 * late) - ease(t, .74 + .08 * late, .91 + .08 * late), m = 4. * o * (1. - o), wave = .2 * (1. - exp(-k / 6.));
  float an = TAU / 4. * ease(t, wave, .24 + wave) + TAU * .75 * ease(t, .44, .86), size = mix(3., .5, o);
  vec2 q = mix(sq, e * 1.08, o) * (1. + soft * g1.x) + soft * g1.y * .3 + soft * g2 * 1.6 * o; q = mat2(cos(an), sin(an), -sin(an), cos(an)) * q * size;
  int c = int(k); vec2 cell = vec2(float((c * 5) % 7) - 3., float(c / 7) - 1.) * vec2(1.55, 1.45);
  vec3 p = vec3(q + cell * o, 1. / mix(1. / (2.6 + 2.6 * k), 1. / 9., o) + soft * g2.x * size * .8);
  p += swirl(p * .8, TAU * t) * (.035 * size / 3. + .42 * m) + sin(b * TAU * 9. + TAU * t) * (.012 + .1 * m); float z = max(p.z, .3);
  float w = exp(-z / 15.) * min(1., 9. / z) * (1. + 1.6 * (1. - o)) * (1. - .58 * o) * (1. - .55 * m) * (1. + o * (.92 * cos(u - 2.2) + .1)) * step(.5, z) * (veil ? .5 : 1.);
  return vec3(p.xy / z * .667 + g2 * .003 * abs(9. / z - 1.), w);
}
vec3 rain(uint i, float t) {
  vec3 a = rnd(i, 1u); vec2 g = bell(rnd(i, 2u).xy); float z = 1. / mix(1. / 26., 1. / 3.2, a.x), x = (a.y - .5) * 1.12 * z / .66, h = 0., s = 0.;
  for (int d = 0; d < 12; d++) {
    vec3 r = rnd(uint(d), 9u); vec3 drop = d == 0 ? vec3(0., 8.5, .02) : vec3((r.x - .5) * 17., 5. + 13. * r.y, .3 + .05 * r.z); float l = fract(t - drop.z), D = length(vec2(x, z) - drop.xy), f = 9.5 * l, c = (D - f * .72) / (.35 + 1.5 * l);
    float e = exp(-c * c) * ease(l, 0., .05) * (1. - ease(l, .3, .95)) / (1. + .12 * f), p = 5.2 * (D - f); h += e * cos(p); s += e * sin(p);
  }
  return vec3(vec2(x, -2.1 + .13 * h) / z * .66 + vec2(0., .1) + g * .0016 * abs(8.5 / z - 1.), (.05 + 1.9 * pow(max(0., s), 1.5) + .25 * h * h) * .62 * min(1., (26. - z) / 12.));
}
vec3 strings(uint i, float t) {
  float c = float(i % 23u) - 11.; vec3 a = rnd(i, 1u); vec2 g = bell(rnd(i, 2u).xy); bool core = a.y < .16; float age = core ? 0. : pow(a.x, 1.6), T = t - age * .1, away = sin(TAU / 2. * T);
  return vec3(vec2(c * .0345, .105 * cos(TAU * 3. * T + TAU * 1.05 * away * away * c / 11. * 1.5)) + g * (core ? .0052 : .0022 + .0075 * age), core ? .16 : .11 * pow(1. - age, 1.3));
}
vec3 circle(uint i, float t) {
  float n = float(i % 14u), u = rnd(i, 1u).x * TAU; vec3 b = rnd(i, 3u); vec2 g = bell(rnd(i, 2u).xy); bool veil = b.x < .4; float l = sin(TAU / 2. * t), loose = .06 + .94 * l * l, v = TAU * n / 14. + 3. * u + TAU * t;
  float tube = (.010 + .042 * loose) * (1. + .35 * sin(2. * u + TAU * t + n)), r = .118 + tube * cos(v), dep = 1. + 8. * tube * sin(v), an = u + TAU * t;
  return vec3(vec2(r * cos(an) * (1. + 1.05 * loose), r * sin(an) * (1. + .12 * loose)) * dep + g * (veil ? .009 : .0011) * (1. + .8 * loose), .13 * (.35 + .65 * (.5 + .5 * cos(u - 2.))) * (.55 + .75 * loose) * (veil ? .6 : 1.));
}
vec3 piece(int k, uint i, float t) { return k == 0 ? rings(i, t) : k == 1 ? rain(i, t) : k == 2 ? strings(i, t) : circle(i, t); }`;
const grains = `#version 300 es
precision highp float; precision highp int;
uniform float clock, form, hold, gain, dot_; uniform vec2 scale; uniform ivec2 kind; uniform vec2 times; uniform vec4 hand; uniform vec4 drops[${DROPS}]; out float weight;
${shapes}
void main() {
  uint i = uint(gl_VertexID); vec3 r = rnd(i, 21u); vec2 g = bell(rnd(i, 22u).xy); float f = ease(form, .35 * r.x, .65 + .35 * r.x), loose = 4. * f * (1. - f);
  vec3 a = f < 1. ? piece(kind.x, i, times.x) : vec3(0.), b = f > 0. ? piece(kind.y, i, times.y) : a; if (f >= 1.) a = b; vec3 p = mix(a, b, f);
  float away = max(loose * .8, hold * (.75 + .25 * r.y)); vec2 drift = swirl(vec3(p.xy * 7., r.z * 2.), clock * .25).xy;
  p.xy += (drift * .045 + g * vec2(.075, .04)) * away; p.z *= 1. - .45 * away;
  vec2 d = p.xy - hand.xy; float near = exp(-dot(d, d) / .007) * hand.z; p.xy += (d * .85 + vec2(-d.y, d.x) * .8 + drift * .012 + g * .009) * near;
  for (int k = 0; k < ${DROPS}; k++) { float age = drops[k].z; if (age > 3.5) continue; vec2 e = (p.xy - drops[k].xy) * vec2(1., kind.y == 1 ? 2.6 : 1.); float L = length(e), c = (L - .13 * age) / (.014 + .012 * age), w = exp(-c * c) * exp(-age * 1.1); p.xy += e / max(L, .001) * w * .022; p.z *= 1. + 1.6 * w; }
  weight = p.z * gain * -log(max(rnd(i, 23u).x, 1e-3)); gl_Position = vec4(p.xy * scale, 0., 1.); gl_PointSize = dot_;
}`;
const quad = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;
const compile = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return new Proxy({ p }, { get: (o, n) => n === "p" ? p : (o[n] ??= gl.getUniformLocation(p, n)) }); };
const head = "#version 300 es\nprecision highp float; out vec4 color; ";
const dust = compile(grains, head + "in float weight; uniform float dot_; void main() { vec2 c = gl_PointCoord - .5; color = vec4(weight * (dot_ > 1.5 ? smoothstep(.5, .1, length(c)) * 1.6 : 1.)); }");
const blur = compile(quad, head + "uniform sampler2D src; uniform vec2 dir; void main() { vec2 uv = gl_FragCoord.xy / vec2(textureSize(src, 0)); float s = 0., n = 0.; for (int i = -12; i <= 12; i++) { float w = exp(-float(i * i) / 60.); s += w * texture(src, uv + dir * float(i)).r; n += w; } color = vec4(s / n); }");
const shrink = compile(quad, head + "uniform sampler2D src; uniform vec2 size; void main() { vec2 uv = gl_FragCoord.xy / size, q = .25 / size; color = .25 * (texture(src, uv + q) + texture(src, uv - q) + texture(src, uv + vec2(q.x, -q.y)) + texture(src, uv + vec2(-q.x, q.y))); }");
const show = compile(quad, head + "uniform sampler2D a, b, c; uniform vec2 size; uniform vec3 ground, ink; void main() { vec2 uv = gl_FragCoord.xy / size; float v = 1. - exp(-(.8 * texture(a, uv).r + .42 * texture(b, uv).r + .42 * texture(c, uv).r)); color = vec4(mix(ground, ink, min(1., v)), 1.); }");
gl.bindVertexArray(gl.createVertexArray());
const target = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } }; };
let T = [], W, H, unit;
function fit() { const d = Math.min(devicePixelRatio, 2); W = canvas.width = Math.round(innerWidth * d); H = canvas.height = Math.round(innerHeight * d); unit = Math.min(W, H * 1.9) * (W < H ? 1.12 : 1); T.forEach(t => t.free()); const n = s => target(Math.max(1, W / s | 0), Math.max(1, H / s | 0)); T = [n(1), n(4), n(4), n(16), n(16)]; }
const pass = (p, to, src, set) => { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : W, to ? to.h : H); src.forEach((s, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, s.t); }); set(p); gl.drawArrays(gl.TRIANGLES, 0, 3); };

const order = [0, 1, 2, 3].sort(() => Math.random() - .5), asked = query.has("piece") ? +query.get("piece") : -1; if (asked >= 0) order.sort((a, b) => (b === asked) - (a === asked));
let count = GRAINS, slow = 0, at = 0, from = order[0], to = order[0], form = 1, born = [0, 0], hold = 0, down = 0, held = false, hand = { x: 9, y: 9, tx: 9, ty: 9, s: 0 }, drops = [], clock = 0, last = 0;
function next() { at = (at + 1) % order.length; if (form < 1) return; from = to; to = order[at]; born = [born[1], clock]; form = 0; }
const place = e => [(e.clientX / innerWidth - .5) * W / unit, (.5 - e.clientY / innerHeight) * H / unit];
canvas.addEventListener("pointermove", e => { const [x, y] = place(e); if (hand.x > 8) { hand.x = x; hand.y = y; } hand.tx = x; hand.ty = y; hand.on = 1; });
canvas.addEventListener("pointerleave", () => hand.on = 0);
canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); const [x, y] = place(e); hand.tx = hand.x = x; hand.ty = hand.y = y; down = performance.now(); held = false; drops.unshift([x, y, clock]); drops.length = Math.min(drops.length, DROPS); note(e.clientX / innerWidth, .5); });
const up = e => { if (!down) return; down = 0; if (held) { next(); chord(); } held = false; if (e.pointerType !== "mouse") hand.on = 0; };
canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
addEventListener("keydown", e => { if (e.target === document.body && (e.key === " " || e.key === "ArrowRight")) { e.preventDefault(); next(); chord(); } });

// Soft felt piano, made here from a few sine waves and a long room.
let audio, room, sound = true; const button = document.querySelector("button"), scale = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392, 440, 523.25, 587.33];
button.onclick = () => { sound = !sound; button.textContent = sound ? "Sound on" : "Sound off"; button.setAttribute("aria-pressed", sound); };
function start() { audio = new AudioContext(); const n = audio.sampleRate * 5, b = audio.createBuffer(2, n, audio.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += .22 * ((Math.random() * 2 - 1) - y); d[i] = y * Math.exp(-i / n * 5.5); } } const v = audio.createConvolver(); v.buffer = b; room = audio.createGain(); const wet = audio.createGain(); wet.gain.value = .8; room.connect(audio.destination); room.connect(v).connect(wet).connect(audio.destination); }
function note(x, loud, wait = 0) { if (!sound) return; audio || start(); audio.resume(); const f = scale[Math.min(scale.length - 1, Math.max(0, x * scale.length | 0))], t = audio.currentTime + wait + .01; [[1, 1, 3.6], [2, .28, 2.1], [3.01, .09, 1.1], [4.02, .04, .6]].forEach(([m, a, len]) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * loud * .16, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(room); o.start(t); o.stop(t + len); }); }
const chord = () => [[.02, 0], [.3, .35], [.5, .8], [.86, 1.4]].forEach(([x, w]) => note(x, .34, w));

function frame(now) {
  const gap = now - last, dt = Math.min(.05, gap / 1000); last = now; slow = gap > 24 && gap < 200 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40) { count = Math.max(250000, Math.round(count * .75)); slow = 0; } clock += dt * (calm.matches ? .12 : 1); held ||= down && now - down > 350;
  hold += ((held ? 1 : 0) - hold) * (1 - Math.exp(-dt * (held ? 1.6 : 1.1))); form = Math.min(1, form + dt / 4.5); hand.x += (hand.tx - hand.x) * (1 - Math.exp(-dt * 7)); hand.y += (hand.ty - hand.y) * (1 - Math.exp(-dt * 7)); hand.s += ((hand.on || 0) - hand.s) * (1 - Math.exp(-dt * 3));
  if (form >= 1 && !held && !calm.matches && clock - born[1] > LOOP) next(); draw(); requestAnimationFrame(frame);
}
// shots: moments drawn into one picture, as a shutter that stays open does; moment(k) sets the clock for each. For tools/record.js.
function draw(shots = 1, moment) {
  const time = b => ((clock - b) / LOOP) % 1; gl.useProgram(dust.p); gl.bindFramebuffer(gl.FRAMEBUFFER, T[0].f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  const dot = unit > 1500 ? 2 : 1; gl.uniform1f(dust.hold, hold); gl.uniform1f(dust.dot_, dot); gl.uniform1f(dust.gain, .2 * 882000 / count * (unit / 1000) ** 2 / dot ** 2 / shots); gl.uniform2f(dust.scale, 2 * unit / W, 2 * unit / H); gl.uniform4f(dust.hand, hand.x, hand.y, hand.s, 0);
  gl.uniform4fv(dust["drops"], Array.from({ length: DROPS }, (_, i) => drops[i] ? [drops[i][0], drops[i][1], clock - drops[i][2], 0] : [0, 0, 9, 0]).flat());
  for (let k = 0; k < shots; k++) { moment?.(k); gl.uniform1f(dust.clock, clock); gl.uniform1f(dust.form, form); gl.uniform2i(dust.kind, from, to); gl.uniform2f(dust.times, time(born[0]), time(born[1])); gl.drawArrays(gl.POINTS, 0, count); }
  gl.disable(gl.BLEND);
  for (const [s, a, b] of [[0, 1, 2], [1, 3, 4]]) { pass(shrink, T[a], [T[s]], p => gl.uniform2f(p.size, T[a].w, T[a].h)); const k = s ? .5 : .35 * unit / 1800; pass(blur, T[b], [T[a]], p => gl.uniform2f(p.dir, k / T[a].w * 2, 0)); pass(blur, T[a], [T[b]], p => gl.uniform2f(p.dir, 0, k / T[a].h * 2)); }
  pass(show, null, [T[0], T[1], T[3]], p => { gl.uniform1i(p.a, 0); gl.uniform1i(p.b, 1); gl.uniform1i(p.c, 2); gl.uniform2f(p.size, W, H); gl.uniform3fv(p.ground, light.matches ? [1, 1, 1] : [.051, .067, .09]); gl.uniform3fv(p.ink, light.matches ? [.086, .086, .086] : [1, 1, 1]); });
}
addEventListener("resize", fit); fit();
if (query.has("t")) { clock = +query.get("t") * LOOP; if (query.has("hold")) hold = +query.get("hold"); window.still = draw; draw(); } else requestAnimationFrame(t => { last = t; frame(t); });
