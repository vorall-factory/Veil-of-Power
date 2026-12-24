// Films any story the bot wrote (window.STORY). A shot names a VIEW from this file, who is in it and what they do; the cameras come from "Lost Boats", the video the owner chose as the model.
import { T, M, rnd, sm, mix, clamp } from "./core.js";
import * as k from "./kit.js";
import { giant } from "./giants.js";
import { thing } from "./things.js";
import { world, D } from "./world.js";
const { G, box, glow } = k, PI = Math.PI, UP = new T.Vector3(0, 1, 0), S = window.STORY, seed = S.seed || 1;
const W = world(S.place, S.sky, seed), { A, wet } = W, floor = wet ? 0 : D - 0.13;
// ---------- everybody
const COATS = [0x1f8aa0, 0x7a2ad0, 0xd0303a, 0xf0a01a, 0x2a4ad0, 0xe04a8a, 0x2a8a4a, 0xe0602a];
const make = (o, i) => (o.kind == "yony" ? k.yony(A, 0, 0, { light: 12 }) : k.folk(A, 0, 0, { ...o, coat: o.coat ?? COATS[(i * 3 + seed) % 8], k: o.small ? 0.72 : o.big ? 1.25 : 1, hair: o.kind == "mushroom" ? [0xe0203a, 0xffa02a, 0x3a6af0, 0xff5ab0][(i + seed) % 4] : o.kind == "human" || o.kind == "tree" ? o.hair ?? [0x2a1410, 0xd0701a, 0xe8c04a, 0x8a1f2a][(i + seed) % 4] : undefined }));
const cast = { yony: make({ kind: "yony" }) };
Object.entries(S.cast || {}).forEach(([n, o], i) => { if (n != "yony") cast[n] = make(o, i); });
const kinds = ["fox", "owl", "frog", "cat", "rabbit", "mushroom", "bear", "candle", "crow", "pumpkin"].filter((q) => !Object.values(S.cast || {}).some((o) => o.kind == q)), extras = [0, 1, 2, 3, 4].map((i) => make({ kind: kinds[(i + seed) % kinds.length], small: i == 2 }, i + 4));
const everybody = [...Object.values(cast), ...extras], yony = cast.yony;
const flames = everybody.filter((f) => f.children.length).map((f) => f.userData);
// ---------- things: every one a shot needs, once in a hand, once on a box, once giant, once many times
const names = [...new Set(["lantern", ...S.shots.map((s) => s.thing).filter(Boolean)])], T1 = {}, many = {}, huge = {};
for (const n of names) T1[n] = thing(A, n);
for (const s of S.shots) { if (s.view == "many" && s.thing && !many[s.thing]) { const g = (many[s.thing] = G(A)); for (let i = 0; i < 26; i++) { const q = s.thing == "boat" ? k.boat(g, 0, 0, 0, COATS[i % 8], 0.98) : thing(g, s.thing); q.position.set(-15 + (i % 13) * 2.5 + (rnd(i) - 0.5) * 0.4, 0, -11.5 - ((i / 13) | 0) * 5); q.rotation.y = (rnd(i) - 0.5) * 0.4; if (s.thing != "boat") q.scale.setScalar(1.5 + 0.5 * rnd(i * 3)); } g.position.y = wet ? 0.13 : D - 0.1; k.bake(g); } if (s.view == "huge" && s.thing && !huge[s.thing]) { const g = (huge[s.thing] = G(A)); thing(g, s.thing); g.scale.setScalar(s.thing == "door" || s.thing == "ladder" ? 13 : 14); } }
const crate = G(A); box(crate, 1.1, 0.5, 1.1, 0, 0.25, 0, k.wood(0x8a4a24), 0.04); box(crate, 1.2, 0.1, 1.2, 0, 0.52, 0, k.wood(0x5a2a14), 0.02);
const skiff = k.boat(A, 0, 0, 0, 0xc0502a, 1), oars = [];
for (const s of [-1, 1]) { const o = G(skiff, s * 0.62, 0.62, -0.25); box(o, 0.08, 0.08, 2.6, 0, 0, 0.7, k.wood(0xd08a4a)); box(o, 0.3, 0.06, 0.6, 0, 0, 2.1, k.wood(0xd08a4a)); oars.push([o, s]); }
const horses = [0, 1.6, 3.2, 4.8].map((q) => { const h = k.horse(A, 0, 0, 0, [0x7a3a1c, 0x2a1428, 0xe8d8e0, 0xc0501e][seed % 4], 1.1, q, [0x1c0e0a, 0xff5a2a, 0xff5ab0, 0x2a1020][seed % 4]); return h; });
const sill = G(A, -0.5, 0, 8.5), shut = [], plankM = k.wood(0x6a3420);
box(sill, 1.25, 0.95, 0.55, 0, 1.78, 0.05, plankM); for (let i = 0; i < 5; i++) box(sill, 0.2, 0.22, 0.2, -0.46 + i * 0.23, 2.33, -0.16, i % 2 ? 0xff3a7a : 0xffb02a, 0.05);
for (const s of [-1, 1]) { const o = G(sill, s * 0.62, 2.68, -0.24); box(o, 0.6, 1.0, 0.07, -s * 0.3, 0, 0, k.wood(0x1f8a8a)); for (const y of [-0.25, 0.25]) box(o, 0.44, 0.08, 0.1, -s * 0.3, y, 0, plankM); shut.push([o, s]); }
const shade = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0x05020c, transparent: true, opacity: 0.6, depthWrite: false })); shade.rotation.x = -PI / 2; A.add(shade);
const tears = [0, 1, 2, 3].map(() => box(A, 0.5, 0.8, 0.3, 0, 0, 0, glow(0x6ad8ff, 0.8), 0.2));
// ---------- the giant
const Q = giant(A, { ...S.giant, lights: S.inside == "lights" }), F = Q.face, inThings = [];
if (S.inside && S.inside != "nothing") for (let r = 0; r < 3; r++) {
  box(Q.inside, 4.6, 0.22, 1.5, 0, 2.5 + r * 2.15, 0, k.wood([0x9a4a2a, 0x7a2a4a, 0x5a2a7a][r]), 0.04);
  for (let i = 0; i < 3; i++) {
    const kd = ["frog", "fox", "mushroom", "candle", "human", "rabbit", "cat", "owl", "bear"][(r * 3 + i + seed) % 9];
    const f = S.inside == "people" ? make({ kind: kd }, r * 3 + i) : thing(Q.inside, S.inside == "lights" ? "lantern" : S.inside == "houses" ? "house" : S.inside);
    Q.inside.add(f); f.position.set(-1.45 + i * 1.45, 2.62 + r * 2.15, 0.15); f.scale.setScalar(S.inside == "people" ? 1.18 : 1.1); f.userData.at = f.position.y; inThings.push(f);
  }
}
W.mirror();
// ---------- the views: camera, and the feeling when the shot does not say one
const fy = F[1] - 0.6, far = Math.max(1, Q.big * 0.92), wideBody = ["hill", "moth", "shell"].includes(S.giant?.body) ? 1.18 : 1, land = wet ? 0 : 0.9;
const VIEW = {
  bay: { from: [[1.0, 2.9, 7.4], [0.6, 2.7, 6.2]], look: [[0, 3.6, -16], [0, 4.4, -16]], fov: 58, feel: "still", sfx: ["sea"] },
  rise: { from: [[-3.2, 1 + land, -9], [-2.6, 1.3 + land, -12]], look: [[0, 1.6 + land, -30], [0, 6.2, -34]], fov: 62, feel: "big", sfx: [["rumble", 0.1, 0.9], [wet ? "wave" : "crash", 0.6, wet ? 1 : 0.4], ["creak", 1.4]] },
  giant: { from: [[-5.6, 1.1 + land, -7], [-3.4, 1.3 + land, -10]], look: [[0, 8, -34], [0, 9.6, -34]], fov: 66 * (wideBody > 1 ? 1.1 : 1), feel: "big", sfx: [["low", 0], ["creak", 0.6, 0.6]] },
  body: { from: [[-7, 12, -19], [5, 9, -19]], look: [[-1.5, 11, -36], [1.5, 7, -36]], fov: 50, feel: "big", sfx: [["creak", 0.2, 0.7]] },
  face: { from: [[5.5, 6.5, -38 + 14.5 * far], [3.2, 8.8, -38 + 17 * far]], look: [[0, fy - 0.6, -37], [0, fy, -37]], fov: 60, feel: "big", sfx: [["low", 0.1]] },
  step: { from: [0.9, 2.9, 6.6], look: [0, 6.2, -20], fov: 58 * (wideBody > 1 ? 1.1 : 1), feel: "big", sfx: [["stomp", 1.0], [wet ? "wave" : "rumble", 1.1, 0.8]] },
  behind: { from: [[0.7, 2.0, 3.3], [0.4, 1.9, 2.7]], look: [[0, 3.8, -6], [0, 4.1, -6]], fov: 60, feel: "big", sfx: [["low", 0.2, 0.7]] },
  people: { from: [[1.7, 2.5, -7.5], [1.2, 2.4, -7.0]], look: [0, 1.95, -2.5], fov: 48, feel: "still" },
  close: { from: [[-1.0, 2.25, -5.9], [-0.5, 2.25, -5.0]], look: [0.02, 2.15, -2.6], fov: 42, feel: "hush" },
  arrive: { from: [[0.3, 1.45, -7.4], [0.2, 1.6, -5.2]], look: [[0, 2.6, 4], [0, 2.3, 3]], fov: 48, feel: "still", sfx: [["steps", 0.2], ["steps", 1.7]] },
  travel: { from: [[5.6, 2.1 + land, -15.5], [4.9, 1.8 + land, -21.5]], look: [[0, 1.2 + land, -13], [0, 1.1 + land, -18]], fov: 50, feel: "still", sfx: wet ? [["row", 0.1], ["row", 1.3]] : S.travel == "horse" ? [["gallop", 0.1, 0.7], ["gallop", 1.8, 0.7]] : [["steps", 0.1], ["steps", 1.6]] },
  above: { from: [[0, 17, -26.5], [0, 13, -26.5]], look: [0, 0, -27.3], fov: 46, feel: "hush", sfx: [["low", 0.3, 0.6]] },
  hand: { from: [[5.2, 1.5 + land, -20.5], [6.4, 3.0 + land, -20]], look: [[-0.6, 1.2 + land, -28], [-1, 4.4, -29]], fov: 58, feel: "big", sfx: [["rumble", 0.1], [wet ? "wave" : "crash", 0.75, wet ? 1 : 0.4]] },
  lift: { from: [[4.4, 4.6, -20], [5.2, 10.6, -19.5]], look: [[-1.2, 5.2, -30], [-0.8, 11.6, -32]], fov: 58, feel: "big", sfx: [["creak", 0.3], ["creak", 1.5]] },
  meet: { from: [[-5.4, 13.8, -21.8], [-4.4, 14.0, -22.6]], look: [[-0.2, fy, -34], [0, fy + 0.2, -34]], fov: 56 * far, feel: "big", sfx: [["low", 0.2]] },
  on_hand: { from: [[-0.2, 12.2, -33.4], [-0.5, 12.2, -33.0]], look: [-1.4, 11.55, -28.6], fov: 46, feel: "hush" },
  inside: { from: [[2.2, 8.6, -20.5], [1.0, 7.0, -21.5]], look: [[0, 6.6, -37], [0, 5.9, -37]], fov: 54, feel: "warm", sfx: [["creak", 0.1], ["magic", 0.8]] },
  inside_close: { from: [[-1.8, 6.4, -25.6], [0.4, 5.8, -27.4]], look: [[0, 5.8, -36], [0, 5.5, -36]], fov: 46, feel: "warm", sfx: [["choir", 0.3, 0.8]] },
  kneel: { from: [[0.6, 4.9, 1.4], [0.2, 4.4, 0.6]], look: [[0, 4.6, -13], [0, 3.6, -13]], fov: 64, feel: "warm", sfx: [["creak", 0.1], [wet ? "splash" : "stomp", 0.7, 0.5]] },
  town: { from: [[1.6, 4.6, -17], [1.2, 5.0, -13]], look: [0.4, 4.2, 9], fov: 60, feel: "still" },
  crowd: { from: [[2.4, 3.5, -9.4], [1.6, 3.3, -8.4]], look: [0, 1.9, -1], fov: 52, feel: "still" },
  window: { from: [[-1.6, 2.7, 5.0], [-1.2, 2.7, 5.5]], look: [-0.5, 2.6, 8.4], fov: 46, feel: "still", sfx: [["slam", 0.82, 0.6]] },
  thing: { from: [[1.5, 2.8, -6.6], [1.0, 2.6, -6.0]], look: [0, 1.95, -2.5], fov: 44, feel: "hush", sfx: [["chime", 0.15]] },
  many: { from: [[-5, 6.4, 4], [-2.5, 7.4, 5]], look: [[1, 1.2, -16], [0.5, 1.4, -18]], fov: 62, feel: "still", sfx: ["sea"] },
  huge: { from: [[-5.0, 1.2 + land, -6], [-3.0, 1.4 + land, -9]], look: [[0, 6.5, -34], [0, 7.6, -34]], fov: 64, feel: "big", sfx: [["low", 0]] },
  gone: { from: [[-3.6, 4.4, 4.4], [-2.2, 5.0, 5.0]], look: [[0.4, 2.4, -14], [0.2, 2.8, -16]], fov: 60, feel: "hush", sfx: ["sea"] },
  little: { from: [[0.9, 3.1, -0.4], [0.5, 3.0, -1.1]], look: [[0, 2.7, -11], [0, 2.7, -11]], fov: 52, feel: "warm" },
  poster: { from: [[0.25, 2.1, 2.5], [0.25, 2.1, 2.5]], look: [[0, 3.75, -6], [0, 3.75, -6]], fov: 64, feel: "big" },
  weird: { from: [[1.6, 3.2, 3.4], [1.6, 3.2, 3.4]], look: [[0, fy - 2.5, -18], [0, fy - 2.5, -18]], fov: 36, feel: "big" },
  last: { from: [[0.5, 2.35, -4.4], [0.7, 2.6, -3.0]], look: [[0, 1.9, -9], [0, 4.6, -26]], fov: 54, feel: "hush", sfx: [["low", 2.2, 0.9]] },
};
export const SHOTS = S.shots.map((s, i) => {
  const v = VIEW[s.view] || VIEW.giant, m = s.view == "above" || s.view == "window" || s.view == "step" ? 1 : (i * 7 + seed) % 2 ? -1 : 1, plainSide = ["hand", "lift", "meet", "on_hand", "inside", "inside_close", "last", "crowd", "kneel", "poster", "weird"].includes(s.view) ? 1 : m;
  const flip = (p) => (Array.isArray(p[0]) ? p.map((q) => [q[0] * plainSide, q[1], q[2]]) : [p[0] * plainSide, p[1], p[2]]);
  const calm = ["warm", "sad", "happy"].includes(s.feel), mood = s.time == "morning" ? "day" : calm ? "warm" : s.feel == "scary" && v.feel == "still" ? "hush" : s.feel == "funny" && v.feel == "hush" ? "still" : v.feel;
  return { ...s, from: flip(v.from), look: flip(v.look), fov: v.fov, side: plainSide, mood, sfx: [...(v.sfx || []), ...(s.weather == "storm" ? [["thunder", 0.4, 0.8], ["rain", 0, 0.8]] : s.weather == "rain" ? [["rain", 0, 0.9]] : []), ...(s.lights == "going_off" ? [["click", 0.5], ["click", 0.85], ["click", 1.2], ["powerdown", 1.3, 0.5]] : s.lights == "going_on" ? [["click", 0.25], ["click", 0.9], ["chime", 1.4]] : []), ...(s.who || []).flatMap((q) => ({ ring: [["bell", 0.4], ["bell", 1.1]], jump: [["pop", 0.3, 0.6]], cry: [["mouse", 0.3, 0.25]], sleep: [["snore", 0.3, 0.35]] })[q.split(":")[1]] || [])] };
});
// ---------- what a person does
const reset = (o) => { const q = o.userData; q.left.rotation.set(0, 0, -0.12); q.right.rotation.set(0, 0, 0.12); q.head.rotation.set(0, 0, 0); o.rotation.set(0, o.rotation.y, 0); };
function act(o, what, u, d, t, i) {
  const { left: l, right: r, head: h } = o.userData, w = Math.sin(t * 7 + i), y0 = o.position.y;
  h.rotation.z = 0.05 * Math.sin(t * 1.7 + i * 2); h.rotation.y = 0.08 * Math.sin(t * 1.1 + i);
  if (what == "wave") r.rotation.set(0, 0, 2.6 + 0.35 * w);
  else if (what == "point") l.rotation.set(-1.45, 0, -0.35);
  else if (what == "shake") h.rotation.y = 0.32 * Math.sin(u * 6) * sm(0.1, 0.4, u);
  else if (what == "nod") h.rotation.x = 0.22 * Math.abs(Math.sin(u * 4.5));
  else if (what == "scared") { l.rotation.set(0, 0, -2.5 + 0.1 * w); r.rotation.set(0, 0, 2.5 - 0.1 * w); o.position.x += 0.02 * Math.sin(t * 40); h.rotation.x = -0.12; }
  else if (what == "sad" || what == "cry") { h.rotation.x = 0.42; o.rotation.x = 0.06; if (what == "cry") { l.rotation.set(-2.2, 0, 0.45); r.rotation.set(-2.2, 0, -0.45); o.position.y += 0.02 * Math.abs(Math.sin(t * 12)); } }
  else if (what == "happy" || what == "jump") { o.position.y += 0.3 * Math.abs(Math.sin(t * 5 + i)); l.rotation.set(0, 0, -2.6); r.rotation.set(0, 0, 2.6); }
  else if (what == "dance") { o.rotation.z = 0.16 * Math.sin(t * 6 + i); l.rotation.set(0, 0, -1.6 - 0.9 * w); r.rotation.set(0, 0, 1.6 - 0.9 * w); o.position.y += 0.1 * Math.abs(Math.sin(t * 6 + i)); }
  else if (what == "run") { o.position.x += 0.9 * Math.sin(t * 2.4 + i * 2); o.position.y += 0.12 * Math.abs(Math.sin(t * 11 + i)); l.rotation.set(-1.4 * w, 0, -0.2); r.rotation.set(1.4 * w, 0, 0.2); }
  else if (what == "look_up") h.rotation.x = -0.4 * sm(0.1, 0.6, u);
  else if (what == "hug" || what == "hold") { l.rotation.set(-1.25, 0, 0.12); r.rotation.set(-1.25, 0, -0.12); }
  else if (what == "sleep") { h.rotation.x = 0.35 + 0.05 * Math.sin(t * 1.6); h.rotation.z = 0.25; }
  else if (what == "ring") r.rotation.set(-0.3, 0, 2.6 + 0.4 * Math.sin(u * 9));
  else if (what == "think") { r.rotation.set(-2.2, 0, -0.35); h.rotation.z = 0.18; }
  else if (what == "shout") { l.rotation.set(-2.3, 0, 0.5); r.rotation.set(-2.3, 0, -0.5); h.rotation.x = -0.2; o.position.y = y0 + 0.05 * Math.abs(Math.sin(t * 9)); }
  else if (what == "turn") o.rotation.y += PI * (1 - sm(0.2, 0.9, u));
}
const put = (o, x, y, z, ry = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); };
const lerp = (a, b, q) => a.map((x, i) => mix(x, b[i], q));
export function pose(s, t, u, e, d) {
  const v = s.view, noon = s.time == "morning", T0 = Math.min(d, 3), p = sm(0.12 * T0, 0.72 * T0, u), does = s.does || "", soft = ["warm", "sad", "happy"].includes(s.feel) ? 1 : s.feel == "funny" ? 0.5 : 0;
  let g = { seen: false, z: -38, y: 0, nod: 0.12, side: 0, tilt: 0, mouth: 0.05, eye: 1, chest: 0, L: [-6.2, 2.2, 5], R: [6.2, 2.2, 5], flatL: 0, flatR: 0, curl: 0.35, soft }, near = [0, -4], shake = 0, wetU = -1, at = [0, -30, 1], look, from0;
  everybody.forEach((o) => { o.visible = false; reset(o); }); for (const n in T1) T1[n].visible = false; for (const n in many) many[n].visible = false; for (const n in huge) huge[n].visible = false;
  crate.visible = skiff.visible = shade.visible = false; horses.forEach((h) => (h.visible = false)); sill.visible = v == "window" || !noon; shut.forEach(([o, h]) => (o.rotation.y = -h * 2.6)); tears.forEach((q) => (q.visible = false));
  let raise = 0;
  const who = (s.who || []).map((q) => q.split(":")).filter(([n]) => cast[n]).slice(0, 3), bob = wet ? 0.05 * Math.sin(t * 1.5) : 0, sway = wet ? 0.03 * Math.sin(t * 1.1) : 0;
  const person = (n, x, y, z, ry, what, i = 0) => { const o = cast[n]; put(o, x, y, z, ry); act(o, what || "stand", u, d, t, i); if (n == "yony" && what == "lantern") raise = p; if (what == "hold" && s.thing) { const q = T1[s.thing], z0 = o.scale.x, tall = ["ladder", "bed", "table", "door", "umbrella", "wheel"].includes(s.thing) ? 0.3 : 0.44; put(q, x + Math.sin(ry) * 0.44 * z0, y + 0.52 * z0, z + Math.cos(ry) * 0.44 * z0, ry); q.scale.setScalar(tall * z0); } return o; };
  const inBoat = (n, x, y, z, ry, turnY, what) => { put(skiff, x, y + bob + (y < 0.05 ? 0.13 : 0), z, ry); skiff.rotation.z = sway; oars.forEach(([o, q]) => { o.rotation.x = 0.35; o.rotation.y = q * 1.35; }); return person(n, x, y + bob + 0.12, z, ry + turnY, what); };
  const hero = who[0]?.[0] || "yony", doing = who[0]?.[1];
  const palm = (y, x = -1.5, z = 8.2) => { g.L = [x, y, z]; g.flatL = 1; g.curl = 0.12; person(hero, x, g.y + y + 0.36, g.z + z + 1.5, v == "on_hand" ? PI + 0.1 : PI, doing); who.slice(1, 2).forEach(([n, w], i) => person(n, x + 1.0, g.y + y + 0.36, g.z + z + 1.3, v == "on_hand" ? PI + 0.1 : PI, w, i + 1)); };
  // what the giant does
  const mood = () => {
    if (does == "sleep") { g.eye = 0; g.nod = 0.4 + 0.03 * Math.sin(t * 1.5); } if (does == "wake") { g.eye = sm(0.35 * T0, 0.5 * T0, u); g.nod = mix(0.45, 0.08, p); }
    if (does == "roar") { g.mouth = 0.55 * p + 0.05 * Math.sin(t * 30) * p; g.nod = -0.08; shake = 0.35 * p; } if (does == "speak") g.mouth = 0.12 + 0.12 * Math.sin(t * 9); if (does == "laugh") { g.mouth = 0.3 + 0.1 * Math.sin(t * 14); g.nod = -0.1 + 0.08 * Math.sin(t * 14); g.soft = 1; }
    if (does == "smile") { g.soft = 1; g.tilt = 0.12; } if (does == "sad" || does == "cry") { g.soft = 1; g.nod = 0.45; } if (does == "blink" && u % 1.9 > 0.9 && u % 1.9 < 1.05) g.eye = 0; if (does == "look") g.side = 0.45 * Math.sin(u * 1.3);
    if (does == "nod") g.nod = 0.15 + 0.16 * Math.sin(u * 4); if (does == "shake") g.side = 0.28 * Math.sin(u * 4.5); if (does == "wave") { g.R = [6.5, 14 + 0.3 * Math.sin(t * 5), 4 + 0.6]; g.flatR = 0; } if (does == "reach") { g.R = lerp([6.2, 2.2, 5], [3.0, 6.5, 10.5], p); g.flatR = 1; }
    if (does == "cry") tears.forEach((q, i) => { const w = (u * 0.7 + i * 0.27) % 1; q.visible = g.seen; q.position.set((i % 2 ? 1 : -1) * 1.1 * Q.big, g.y + F[1] - 0.6 - w * 7, g.z + F[2] + 0.6); });
  };
  const there = () => { g.seen = does != "absent"; };
  if (v == "bay" || v == "gone" || v == "many") {
    if (v == "bay" && does && does != "absent") { there(); g.z = -56; near = [0, -4]; }
    const list = who.length ? who : v == "gone" ? [] : [["yony", "look_up"]];
    if (v == "many") { many[s.thing || "lantern"] && (many[s.thing || "lantern"].visible = true); near = [0, -8]; list.forEach(([n, w], i) => person(n, [0, -0.6, 0.6][i], D, -6.4 + i * 1.1, PI, w, i)); }
    else list.forEach(([n, w], i) => person(n, [-0.62, 0.72, 0.1][i], D, v == "gone" ? -5 + i : [0.2, 0.0, -1.4][i], PI, w, i));
  }
  if (v == "rise") { there(); near = [0, -34]; g.y = mix(-20 - 4 * (F[1] > 14), wet ? -2.5 : -1.5, sm(0.1 * d, 0.65 * d, u)); g.eye = sm(0.35 * d, 0.55 * d, u); shake = 0.25; wetU = u - 0.5; at = [0, -34, 2.6]; }
  if (v == "sink") { there(); }
  if (v == "giant" || v == "body") { there(); near = [0, -34]; g.nod = v == "body" ? 0.12 : 0.25; g.z = -38; if (does == "leave") { g.z = mix(-38, -62, sm(0, d, u)); g.turn = 0; g.y = -5 * p; } if (does == "sink") { g.y = mix(0, -22, sm(0.1 * d, 0.9 * d, u)); shake = 0.15; } if (wet && v == "giant") { put(skiff, -4.6, bob + 0.13, -13.5, 0.4); oars.forEach(([o, q]) => (o.rotation.y = q * 1.35)); } if (who[0] && v == "giant" && !wet) person(hero, -2.6 * s.side, D - 0.1, -14.5, PI, doing); }
  if (v == "face") { there(); near = [0, -34]; g.nod = mix(0.35, 0.1, sm(0, 1.1, u)); }
  if (v == "step") { there(); g.z = mix(-46, -37, sm(0.2, 1.15, u)); g.y = 0.9 * Math.sin(PI * clamp((u - 0.2) / 0.95)); shake = Math.max(0, 1 - Math.abs(u - 1.25) * 1.7); (who.length ? who : [["yony", "stand"]]).forEach(([n, w], i) => { const o = person(n, [-0.45, 0.95, 0.25][i], D, 1.6 - 0.5 * i, PI, w, i); o.position.y += 0.22 * Math.max(0, Math.sin(PI * clamp((u - 1.15) / 0.35))); }); }
  if (v == "behind") { there(); g.z = -31; g.nod = 0.35; near = [0, -3]; (who.length ? who : [["yony", ""]]).forEach(([n, w], i, l) => person(n, l.length == 1 ? 0.1 : [-0.62, 0.62, 0][i], D, -2.2 + (i == 2 ? 0.9 : 0), 0.15 - 0.2 * i, w, i)); }
  if (v == "weird") { there(); g.z = -19; g.y = -2.2 - (F[1] > 14 ? 1.5 : 0); near = [0, -16]; }
  if (v == "poster") { there(); g.z = -19; g.y = -2.2 - (F[1] > 14 ? 1.5 : 0);  near = [0, -6]; g.L = [-5.4, 9.5, 8]; g.R = [5.4, 9.5, 8]; g.curl = 0.8; person(hero, 0.1, D, cast[hero].scale.x < 1 ? 0.25 : -0.75, 0.08, doing); }
  if (v == "people" || v == "close") { const l = (who.length ? who : [["yony", ""]]).slice(0, v == "close" ? 1 : 3); const one = cast[l[0][0]].scale.x; if (v == "close" && one != 1) { const y = D + 1.25 * one, f = lerp(s.from[0], s.from[1], e); look = [0.02, y, -2.6]; from0 = [f[0], y + 0.15, -2.6 + (f[2] + 2.6) * (one < 1 ? 0.8 : 1.15)]; } const hug = l.length == 2 && l.some(([, w]) => w == "hug" || w == "hold"); if (l.length == 3) look = [0, 1.95, -2.2]; if (l.length == 1 && v == "people") look = [0.05, 1.95, -2.5]; l.forEach(([n, w], i) => person(n, l.length == 1 ? 0.05 : l.length == 2 ? [0.6, -0.5][i] : [0.95, -0.95, 0][i], D, -2.5 + (i == 2 ? 0.5 : 0), l.length == 2 && hug ? PI + [0.75, -0.75][i] : PI - s.side * 0.08 + (l.length > 1 ? [0.3, -0.3, 0][i] : 0), w, i)); }
  if (v == "arrive") { const o = person(hero, 0, D, mix(5.4, 0.3, clamp(u / d)), PI, doing); o.position.y += 0.05 * Math.abs(Math.sin(u * 6)); near = [0, 0]; }
  if (v == "travel") {
    const z = mix(-13, -19, u / d); near = [0, -18]; const sadl = wet ? "boat" : S.travel == "horse" ? "horse" : "walk";
    if (sadl == "boat") { inBoat(hero, 0, 0, z, 0, PI, doing); const q = u * 5.2; oars.forEach(([o, h]) => { o.rotation.y = h * (1.35 + 0.45 * Math.sin(q)); o.rotation.x = 0.3 + 0.16 * Math.cos(q); }); }
    else if (sadl == "horse") { const h = horses[(((t * 9) | 0) % 4 + 4) % 4], y = floor + 0.07 * Math.abs(Math.sin(t * 9)); put(h, 0, y, z, PI); const o = person(hero, 0, y + 1.12, z + 0.05, PI, doing); o.position.y = y + 1.1; look = [0, 2.6, mix(-13, -18, e)]; }
    else { const o = person(hero, 0, floor + 0.06 * Math.abs(Math.sin(u * 6)), z, PI, doing); look = [0, 2.0, mix(-13, -18, e)]; o.userData.left.rotation.x = 0.6 * Math.sin(u * 6); }
  }
  if (v == "above") { near = [0, -27]; if (wet) { inBoat(hero, 0, 0, -27, 0, PI, doing); g.seen = true; g.only = 1; g.z = -36.6; g.y = -12; g.L = [0, 12 + mix(-3.2, -0.75, e), 8.2]; g.flatL = 1; g.curl = 0.1; } else { person(hero, 0, floor, -27, PI, doing); shade.visible = true; shade.position.set(0, floor + 0.12, -27 - 6 * (1 - e)); shade.scale.set(7 * e + 1, 6 * e + 1, 1); } }
  if (v == "hand") { there(); g.y = -1; g.nod = 0.5; const y = mix(-4.2, 5.4, sm(0.22 * d, d, u) ** 1.2); g.L = [-1.5, y, 8.2]; g.flatL = 1; g.curl = 0.25; const h = Math.max(floor, y - 1 + 0.36); if (wet) { inBoat(hero, -1.5, h > 0.1 ? h : 0, -28.3, 0, PI, doing); skiff.rotation.z += 0.12 * Math.sin(u * 9) * (1 - sm(1, 2, u)); } else person(hero, -1.5, h, -28.3, PI, doing); wetU = u - 0.25 * d; at = [-1.5, -28.5, 1.3]; near = [-1, -30]; shake = 0.35 * (1 - sm(0.4 * d, 0.8 * d, u)); }
  if (v == "lift") { there(); g.nod = mix(0.6, 0.12, e); palm(mix(4.6, 10.2, e)); near = [0, -32]; }
  if (v == "meet" || v == "on_hand") { there(); g.nod = 0.16; g.tilt = 0.06 * Math.sin(t * 0.9); palm(10.2 + 0.08 * Math.sin(t)); near = [0, -33]; }
  if (v == "inside" || v == "inside_close") { there(); near = [0, -33]; g.nod = 0.35; g.chest = v == "inside" ? sm(0.1 * d, 0.6 * d, u) : 1; g.L = [-6.4, 4.5, 6]; if (v == "inside" && who[0]) { g.L = [-4.6, 10.2, 7.4]; g.flatL = 1; person(hero, -4.6, 10.56, -29.1, PI - 0.4, doing); } }
  if (v == "kneel") { there(); g.z = -20; const q = sm(0, Math.min(1.3, d * 0.6), u); g.y = mix(-1, -6.2, q) - (F[1] > 14 ? 1 : 0); g.curl = 0.05; const y = mix(8, 6.7, q); g.R = [2.3, y, 9.6]; g.flatR = 1; g.L = [-2.3, y, 9.6]; g.flatL = 1; g.nod = 0.5; g.soft = 1; near = [0, -13]; who.forEach(([n, w], i) => person(n, [-2.2, 2.2, -1.3][i], g.y + y + 0.36, -8.8, [0.2, -0.2, 0.1][i], w, i)); if (s.thing && !who.some(([, w]) => w == "hold")) { put(T1[s.thing], who.length < 2 ? 2.2 : 0, who.length < 2 ? g.y + y + 0.36 : D, who.length < 2 ? -8.8 : -8, 0); T1[s.thing].scale.setScalar(1.1); } }
  if (v == "town" || v == "crowd") { near = [0, 0]; const l = [...who.map(([n, w]) => [cast[n], w]), ...(v == "crowd" || !who.length ? extras.map((o) => [o, who[0]?.[1] == "lantern" ? "look_up" : who[0]?.[1] || (s.feel == "scary" ? "run" : soft ? "wave" : "stand")]) : [])].slice(0, 7); const X = v == "town" ? [[-3.2, 3.4], [2.6, 3.2], [1.0, 2.4], [-1.4, 2.6], [-0.2, 3.6], [4.2, 3.8], [-4.4, 4]] : [[-0.55, -2.4], [0.6, -2.2], [0.05, -0.9], [-1.5, 2.2], [1.6, 2.4], [-2.8, 2.8], [3.0, 3.0]]; l.forEach(([o, w], i) => { put(o, X[i][0], D, X[i][1], PI); act(o, w, u, d, t, i); if (o == yony && w == "lantern") raise = p; }); }
  if (v == "window") { near = [0, 8]; const o = person(hero, -0.5, 1.37, 8.62, PI, doing == "scared" ? "stand" : doing); o.userData.head.rotation.y = 0.5 * Math.sin(u * 3.5) * (1 - sm(0.4, 0.6, u)); if (does != "stay") { const q = sm(0.6, 0.86, u); shut.forEach(([a, h]) => (a.rotation.y = -h * 2.6 * (1 - q))); if (q == 1) o.visible = false; } }
  if (v == "thing") { put(crate, 0, D, -2.5, 0.3); const q = T1[s.thing || "lantern"]; put(q, 0, D + 0.57, -2.5, PI + 0.35 * Math.sin(u * 0.8)); q.scale.setScalar(s.thing == "table" || s.thing == "bed" || s.thing == "ladder" ? 0.6 : 0.9); if (who[0]) person(hero, 1.05 * -s.side, D, -1.7, PI + 0.3 * -s.side, doing); }
  if (v == "huge") { near = [0, -30]; const q = huge[s.thing || "door"]; if (q) { q.visible = true; q.position.set(0, does == "rise" ? mix(-18, 0.4, sm(0.1 * d, 0.7 * d, u)) : 0.4, -36); if (does == "rise") { shake = 0.25; wetU = u - 0.4; at = [0, -33, 2.2]; } } if (who[0]) person(hero, 0.6 * s.side, wet ? D : D - 0.1, wet ? -8 : -13, PI, doing); }
  if (v == "last") { put(crate, 0, D - 0.35, -7.2, 0.2); const q = T1[s.thing || "lantern"]; put(q, 0, D + 0.22, -7.2, PI); q.rotation.y = 0.2; q.scale.setScalar(0.95); near = [0, -8]; if (does != "absent") { const r = sm(0.36 * d, 0.68 * d, u); g.seen = r > 0; g.z = -44; g.y = mix(-24, wet ? -8 : -7, r); g.eye = r; g.nod = 0.1; } if (who[0]) { person(hero, 1.0 * -s.side, D, -8.0, 0.35 * s.side, doing); } }
  if (v == "little") { there(); g.z = -11.5; g.size = 0.19; g.y = wet ? 0 : 0.7; near = [0, -8]; g.soft = 1; if (does == "rise") g.y = mix(-4.5, wet ? 0 : 0.7, p); who.forEach(([n, w], i) => person(n, [-0.6, 0.65, 0][i], D, [-6.4, -6.1, -5.0][i], PI + [0.15, -0.15, 0][i], w, i)); }
  g.lamps = v == "little" ? (i) => +(i == 3) : s.lights == "off" ? 0 : s.lights == "going_off" ? (i) => (u < 0.4 + (i % 4) * 0.3 ? 1 : 0) : s.lights == "going_on" ? (i) => sm(0.3 + i * 0.12, 0.4 + i * 0.12, u) : 1;
  mood();
  if (v == "poster" || v == "weird") g.nod = ["beast", "serpent"].includes(S.giant?.body) ? 0.72 : 0.42;
  Q.pose(g);
  inThings.forEach((f, i) => { f.position.y = f.userData.at + 0.05 * Math.abs(Math.sin(t * 3 + i)); if (f.userData.right) { f.userData.right.rotation.set(0, 0, i % 2 ? 2.7 + 0.3 * Math.sin(t * 7 + i) : 0.5); f.userData.left.rotation.set(0, 0, i % 2 ? -0.4 : -2.7 - 0.3 * Math.sin(t * 6 + i)); } });
  // Yony's lantern
  const up = mix(1.37, 2.75, raise), lan = yony.userData.lantern, hang = mix(-0.36, 0.3, raise), busy = who.find(([n]) => n == "yony")?.[1];
  if (!["hold", "hug", "scared", "jump", "happy", "shout", "cry"].includes(busy)) yony.userData.right.rotation.set(0, 0, up); lan.visible = busy != "hold"; const a = yony.userData.right.rotation.z; lan.rotation.set(0, 0, -a); lan.position.set(hang * Math.sin(a), -0.5 + hang * Math.cos(a), 0.02);
  lan.children.forEach((q) => { if (q.isLight) q.intensity = 12 + 26 * raise; if (q.isSprite) q.scale.setScalar(2 + 5 * raise); });
  // the light
  const L = s.lights || "on", from = from0 || Array.isArray(s.from[0]) ? lerp(s.from[0], s.from[1], e) : s.from, to = look || (Array.isArray(s.look[0]) ? lerp(s.look[0], s.look[1], e) : s.look);
  const lit = (i) => (L == "off" ? 0 : L == "going_off" ? (u < 0.5 + (i % 4) * 0.35 ? 1 : 0.02) : L == "going_on" ? (i == 1 ? sm(0.2, 0.35, u) : i == 0 ? sm(0.85, 1.0, u) : sm(1.3 + (i % 5) * 0.1, 1.45 + (i % 5) * 0.1, u)) : v == "window" && i == 1 && does != "stay" ? (u < 0.86 ? 1 : 0.02) : 1);
  const m = s.moon || S.moon || "normal";
  W.light({ t, noon, near, wide: near[1] < -20 || v == "kneel" || v == "step", looksBack: to[2] > from[2], from, look: to, lit, gloom: L == "off" ? 0.12 : 0, moonAt: m == "none" ? null : m == "huge" ? [4, 34, -150, 2.6] : [20 * (seed % 2 ? 1 : -1), 40, -150, 1] });
  W.splash(at[0], at[1], wetU, at[2]);
  return { shake, look, from: from0, glow: noon ? 0.2 : 0.36, edge: noon ? 0.4 : 0.6, gray: s.gray || 0, over: s.weather && ((g, w, h) => weather(g, w, h, t, s.weather)) };
}
export const render = (gl, sc, cam) => W.render(gl, sc, cam);

function weather(g, w, h, t, kind) {
  if (kind == "snow") { g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 120; i++) { const r = 3 + 9 * rnd(i * 5); g.beginPath(); g.arc(((rnd(i) * 1.2 + 0.03 * Math.sin(t + i)) * w + t * 30) % (w * 1.1), ((rnd(i * 3) + t * (0.1 + 0.12 * rnd(i * 7))) % 1.05) * h, r, 0, 7); g.fill(); } return; }
  g.strokeStyle = "rgba(190,220,255,.42)"; g.lineWidth = 4; g.beginPath();
  for (let i = 0; i < (kind == "storm" ? 170 : 110); i++) { const a = ((rnd(i) * 1.3 - 0.1) * w + t * 120) % (w * 1.2), b = ((rnd(i * 3) + t * (1.7 + rnd(i * 7))) % 1.1) * h * 1.1 - 100; g.moveTo(a, b); g.lineTo(a - 16, b + 80 + 50 * rnd(i * 5)); }
  g.stroke();
  if (kind == "storm" && (t * 0.45) % 1 < 0.04) { g.fillStyle = "rgba(230,235,255,.55)"; g.fillRect(0, 0, w, h); }
}
