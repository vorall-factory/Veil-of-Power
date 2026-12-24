// Films one YONY story. A story (studio/stories/*.js, or studio/stage.js for the stories of the bot) gives: SHOTS (when, where the camera is) and pose(shot, t, u, k) that puts everything in its place.
import { smooth } from "./smooth.js";
import { T, W, H, gl, sc, cam, LINES, clamp, sm, mix, back } from "./core.js";
export function run(story) {
const END = window.LENGTH;
const SHOTS = story.SHOTS.map((s) => {
  const l = LINES[s.on ?? s.after], w = s.word && l.words.filter(([q]) => q.toLowerCase().replace(/[^a-z']/g, "") == s.word)[(s.nth || 1) - 1];
  if (s.word && !w) throw new Error(`line ${s.on} does not say ${s.word}`);
  return { ...s, start: Math.max(0, (w ? w[1] - 0.06 : s.after != null ? l.end : s.on ? l.start - 0.12 : 0) + (s.at || 0)) };
});
SHOTS.forEach((s, i) => { s.end = SHOTS[i + 1]?.start ?? END; if (s.end <= s.start) throw new Error(`shot ${i} starts after the next one`); });
window.CUTS = SHOTS.map((s) => [s.start, s.end]);
window.SOUNDS = SHOTS.flatMap((s) => (s.sfx || []).map((q) => (Array.isArray(q) ? [q[0], s.start + q[1], q[2] ?? 1] : [q, s.start, 1])));
window.MOODS = SHOTS.map((s) => [s.start, s.end, s.mood || "still"]);
const out = document.createElement("canvas");
out.width = W; out.height = H;
const g = out.getContext("2d"), small = document.createElement("canvas");
small.width = W / 6; small.height = H / 6;
const sg = small.getContext("2d");
// captions: two or three words at a time, the word being said is lit like the lantern
const CAPS = LINES.flatMap((l) => {
  const r = []; let c = [];
  for (const w of l.words) { c.push(w); if (c.length == 3 || c.map((q) => q[0]).join(" ").length > 11 || /[.!?,]$/.test(w[0])) r.push(c), (c = []); }
  if (c.length) r.push(c);
  return r.map((ws, i) => ({ ws, a: ws[0][1], b: r[i + 1]?.[0][1] ?? l.end + 0.12 }));
});
function captions(t, y) {
  const c = CAPS.find((q) => t >= q.a && t < q.b);
  if (!c) return;
  let fs = 92;
  const font = () => (g.font = `900 ${fs}px Montserrat`), words = c.ws.map((q) => q[0].toLowerCase());
  font();
  const wide = () => g.measureText(words.join(" ")).width;
  if (wide() > W * 0.84) { fs = Math.floor((fs * W * 0.84) / wide()); font(); }
  g.textBaseline = "middle"; g.textAlign = "left"; g.lineJoin = "round";
  const z = 0.9 + 0.1 * back(c.a, c.a + 0.16, t);
  g.save(); g.translate(W / 2, y); g.scale(z, z);
  let x = -wide() / 2;
  const gap = g.measureText(" ").width;
  g.lineWidth = fs * 0.24; g.strokeStyle = "#0a0614";
  let q = x;
  for (const w of words) { g.strokeText(w, q, 0); q += g.measureText(w).width + gap; }
  words.forEach((w, i) => { g.fillStyle = t >= c.ws[i][1] - 0.03 && (i + 1 == words.length || t < c.ws[i + 1][1] - 0.03) ? "#ffc53a" : "#fff"; g.fillText(w, x, 0); x += g.measureText(w).width + gap; });
  g.restore();
}
const val = (a, k) => (Array.isArray(a[0]) ? a[0].map((x, i) => mix(x, a[1][i], k)) : a);
window.draw = (t) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].start) i++;
  const s = SHOTS[i], u = t - s.start, d = s.end - s.start, k = clamp(u / d), e = 0.55 * k + 0.45 * sm(0, 1, k);
  let from = val(s.from, e), look = val(s.look, e);
  const o = story.pose(s, t, u, e, d) || {};
  if (o.look) look = o.look;
  if (o.from) from = o.from;
  const j = (o.shake || 0) * 0.12 + 0.012, f = o.shake ? 31 : 1.1;
  cam.fov = Array.isArray(s.fov) ? mix(...s.fov, e) : s.fov || 50; cam.near = 0.1; cam.far = 260;
  cam.position.set(from[0] + j * Math.sin(t * f), from[1] + j * Math.sin(t * f * 1.3 + 1), from[2]);
  cam.up.set(Math.sin(s.roll || 0), Math.cos(s.roll || 0), 0); cam.lookAt(...look); cam.updateProjectionMatrix();
  story.render ? story.render(gl, sc, cam) : gl.render(sc, cam);
  smooth();
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  g.drawImage(gl.domElement, 0, 0, W, H);
  sg.filter = "brightness(.62) contrast(1.9) blur(5px)";
  sg.drawImage(gl.domElement, 0, 0, small.width, small.height);
  g.globalCompositeOperation = "lighter"; g.globalAlpha = o.glow ?? 0.36;
  g.drawImage(small, 0, 0, W, H);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  const q = g.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.7);
  q.addColorStop(0, "rgba(4,0,14,0)"); q.addColorStop(1, `rgba(4,0,14,${o.edge ?? 0.62})`);
  g.fillStyle = q; g.fillRect(0, 0, W, H);
  if (o.gray) { g.globalCompositeOperation = "saturation"; g.globalAlpha = o.gray; g.fillStyle = "#777"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
  if (o.over) o.over(g, W, H);
  const black = Math.max(i ? 0 : 1 - sm(0, 0.35, t), sm(END - 0.5, END, t), s.fade ? 1 - sm(0, s.fade, u) : 0, s.out ? sm(d - s.out, d, u) : 0);
  if (black) { g.fillStyle = `rgba(4,0,12,${black})`; g.fillRect(0, 0, W, H); }
  if (!window.QUIET) captions(t, s.y || 1430);
  return out.toDataURL("image/jpeg", 0.93);
};
window.ready = document.fonts.load("900 90px Montserrat").then(() => 1);
}
