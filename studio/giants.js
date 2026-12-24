// The giants. One skeleton (arms that reach, doors in the chest, eyes, a jaw), dressed as many different creatures.
import { T, M, at, rnd, mix } from "./core.js";
import * as k from "./kit.js";
const { G, box, glow, bake, halo } = k, V = (...a) => new T.Vector3(...a), UP = V(0, 1, 0);
const RAMP = {
  red: [0xb0282a, 0x7a1430, 0xe0502a, 0x5a1028, 0xff7a3a], orange: [0xd0601a, 0x9a3a1a, 0xf0901a, 0x7a2a1a, 0xffc04a], gold: [0xd0901a, 0x9a5a1a, 0xf0c03a, 0x7a3a1a, 0xffe07a],
  green: [0x1f8a3a, 0x0f5a3a, 0x5ac03a, 0x0a4030, 0xa0e04a], teal: [0x1a8a8a, 0x0f5a6a, 0x3ac8b0, 0x0a4050, 0x8affd0], blue: [0x2a4ad0, 0x1a2a8a, 0x3a8af0, 0x141f6a, 0x7ad0ff],
  violet: [0x6a2ab0, 0x3f1a7a, 0xa040d0, 0x2a1060, 0xe07aff], pink: [0xd03a8a, 0x8a1f6a, 0xff6ab0, 0x5a1050, 0xffb0d8], white: [0xe0e8f8, 0xa8b4d8, 0xffffff, 0x8a94c0, 0xd0f0ff],
  black: [0x2a2440, 0x181430, 0x3f3860, 0x100c20, 0x6a5a9a], wreck: [0x8a3a6a, 0x5a2a8a, 0xb04a4a, 0x4a2a7a, 0xc0602a],
};
const EYES = { cyan: 0x4affe8, yellow: 0xffe23a, red: 0xff2a2a, white: 0xf0f8ff, green: 0x7aff3a, pink: 0xff5ac0, orange: 0xff8a1a };
export const BODIES = ["golem", "beast", "bird", "shell", "hill", "moth", "jelly", "serpent", "hood"], CROWNS = ["none", "sails", "antlers", "horns", "trees", "crown", "candles", "mushrooms", "chimneys", "ears", "flowers"], MADE = ["wood", "stone", "leaves", "fur", "ice", "books", "wax", "cloth", "metal"];
export function giant(p, o = {}) {
  const S = G(p), c = RAMP[o.color] || RAMP.wreck, body = BODIES.includes(o.body) ? o.body : "golem", eyeC = EYES[o.eyes] || EYES.cyan;
  const made = o.made || (["golem"].includes(body) ? "wood" : body == "hill" || body == "shell" ? "stone" : "fur");
  const w = (i) => { const q = c[((i % 5) + 5) % 5]; return made == "wood" ? k.wood(q) : made == "stone" || made == "ice" ? k.stone(q) : made == "leaves" ? k.moss(q) : (w.m ||= {})[q] ||= M(q, made == "metal" ? { metalness: 0.7, roughness: 0.35 } : made == "wax" ? { roughness: 0.3 } : { roughness: 0.95 }); };
  const round = { fur: 0.35, wax: 0.4, cloth: 0.25, stone: 0.3, ice: 0.12, leaves: 0.3 }[made] || 0.1, dark = 0x12041e;
  const trunk = G(S), long = (y, l, x, z, i, h = 0.72, d = 1.1, t = 0.34) => (box(trunk, l, h, d, x, y, z, w(i), Math.min(round, h * 0.45)).rotation.z = (rnd(i * 7) - 0.5) * t);
  const wide = { golem: 1, beast: 1.12, bird: 1.1, shell: 1.1, hill: 1.75, moth: 0.85, jelly: 0.8, serpent: 0.72, hood: 1.05 }[body];
  for (let i = 0; i < 44; i++) { const y = -5 + (i % 15) * 0.98, q = (y < 8 ? 0.78 + y * 0.022 : 1) * wide * (body == "hill" ? 1.35 - y * 0.06 : body == "hood" ? 1.25 - y * 0.035 : 1); long(y, (5.6 + rnd(i) * 3) * q, (rnd(i * 3) - 0.5) * 1.6 * wide, -0.6 + rnd(i * 5) * 1.3, i); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(trunk, 1.9, 0.72, 1.5, s * (2.9 + 0.25 * rnd(i)) , 2.4 + i * 0.86, 1.5, w(i + 2), round).rotation.z = s * (rnd(i * 4) - 0.5) * 0.3;
  for (const y of [2.0, 9.4]) box(trunk, 7.0, 1.0, 1.6, 0, y, 1.6, w(1), round);
  box(trunk, 5, 7.2, 0.3, 0, 5.7, 0.85, dark, 0.05);
  for (let i = 0; i < 3; i++) box(trunk, 2.7 * Math.min(1.2, wide), 0.6, 2.4, 0.1 * (i - 1), 9.9 + i * 0.55, 0.5, w(i + 3), round);
  if (o.boats) for (const [x, r, q] of [[-4.0, 0.35, 0x9a3a4a], [4.0, -0.35, 0x7a2a8a]]) { const b = k.boat(trunk, 0, 0, 0, q, 1.6); b.position.set(x, 11.1, 0.3); b.rotation.order = "ZYX"; b.rotation.set(Math.PI, 1.57, r); }
  else if (body != "jelly" && body != "serpent") for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(trunk, 2.6 - i * 0.35, 0.9, 2.6 - i * 0.3, s * (3.7 + i * 0.12), 9.4 + i * 0.6, 0.2, w(i), round).rotation.z = -s * 0.2;
  if (body == "beast") for (let i = 0; i < 9; i++) box(trunk, 1.4, 1.7, 0.7, -2.6 + (i % 5) * 1.3, 9.2 - ((i / 5) | 0) * 1.0, 2.6 - 0.2 * Math.abs((i % 5) - 2), w(4 - (i % 2) * 2), 0.3).rotation.z = 0.12 * (i % 5 - 2);
  if (body == "bird") for (const s of [-1, 1]) for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) box(trunk, 1.0, 2.6, 0.4, s * (4.6 + i * 0.75), 8.6 - r * 1.7 - i * 0.6, 0.3 - i * 0.35, w(r + i), 0.25).rotation.z = s * 0.18;
  if (body == "shell") for (let i = 0; i < 8; i++) box(trunk, 19 - i * 1.9, 1.9, 10 - i, 0, 4.6 + i * 1.7, -5.6, i % 2 ? k.stone(c[2]) : k.stone(c[3]), 0.5);
  if (body == "shell") for (const [x, z, q, t] of [[-3.2, -5, 0xc8361e, 0.2], [0.2, -5.4, 0xe0831a, 0], [3.3, -5, 0xb01f5a, -0.2]]) k.house(trunk, x, z, t, q, 1.35, 15.4);
  if (body == "hill") { for (let i = 0; i < 9; i++) box(trunk, 25 - i * 1.9, 2.2, 7 - i * 0.35, 0, i * 1.75 - 1, -4.5 - i * 0.2, w(i), 0.5); for (let i = 0; i < 9; i++) k.tree(trunk, -8.5 + i * 2.1, -4.5 + rnd(i), 0.8 + 0.4 * rnd(i * 3), c[i % 2 ? 2 : 4], 13.6 - Math.abs(i - 4) * 0.75); }
  if (body == "moth") for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) box(trunk, 1.5, 2.0 + 5.4 * Math.sin((i + 1) / 8.8 * 2.58), 0.3, s * (2.4 + i * 1.38), 10.4 + i * 0.5, -1.6 - 0.12 * i, w(i % 2 ? 2 : 0), 0.3).rotation.z = -s * 0.1;
    for (let i = 0; i < 5; i++) box(trunk, 1.6, 4.8 - i * 0.55, 0.3, s * (2.4 + i * 1.3), 6.2 - i * 0.55, -1.5, w(i % 2 ? 1 : 3), 0.3).rotation.z = s * 0.22;
    for (const [d, r, q] of [[0, 2.3, 3], [0.2, 1.7, 4], [0.4, 1.0, 2]]) at(new T.Mesh(new T.CylinderGeometry(r, r, 0.2, 24), M(c[q], { emissive: c[q], emissiveIntensity: 0.45 })), s * 8.6, 13.2, -1.9 + d, trunk).rotation.x = Math.PI / 2;
  }
  if (body == "jelly") for (let i = 0; i < 16; i++) { const a = i * 0.393; for (let j = 0; j < 6; j++) box(trunk, 0.55 - j * 0.05, 1.7, 0.4, Math.cos(a) * (4.4 + 0.5 * Math.sin(j + i)), 10.8 - j * 1.7, Math.sin(a) * 3 - 0.8, glow(c[(i + j) % 2 ? 2 : 4], 0.35), 0.2).rotation.z = 0.25 * Math.sin(j * 1.3 + i); }
  if (body == "serpent") { for (let i = 0; i < 9; i++) box(trunk, 0.35, 1.4, 1.6, 0, 1 + i * 1.3, -2.0, w(4), 0.1).rotation.x = 0.5; for (const [z, h] of [[-11, 6.5], [-19, 5], [-26, 3.4]]) for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; box(trunk, 3.2, 2.0, 2.4, 0.3 * i, Math.sin(a) * h - 1.4, z - Math.cos(a) * 3.4, w(i), 0.4).rotation.x = Math.cos(a); } }
  if (body == "hood") for (const s of [-1, 1]) for (let i = 0; i < 8; i++) box(trunk, 1.5, 1.9, 2.4, s * (3.6 + (7 - i) * 0.24), -1 + i * 1.5, -0.3, w(i % 2), 0.25);
  if (made == "books") for (let i = 0; i < 26; i++) box(trunk, 1.7, 0.35, 0.3, -3 + rnd(i) * 6, -1 + rnd(i * 3) * 11, 2.2 + rnd(i * 5) * 0.3, 0xfff0d0, 0.03).rotation.z = (rnd(i) - 0.5) * 0.4;
  if (made == "wax") for (let i = 0; i < 18; i++) box(trunk, 0.5, 1.2 + rnd(i) * 2, 0.4, -3.4 + rnd(i) * 6.8, 9.4 - rnd(i * 3) * 1.2, 2.3, w(4), 0.2);
  bake(trunk);
  // the doors of the chest, and what is behind them
  const doors = [-1, 1].map((s) => { const d = G(S, s * 2.35, 5.7, 2.35); for (let i = 0; i < 9; i++) box(d, 2.3, 0.74, 0.3, -s * 1.17, -3 + i * 0.76, 0.03 * rnd(i), w(i + (s > 0 ? 1 : 3)), Math.min(round, 0.14)); return bake(d); });
  const inside = G(S, 0, 0, 1.75);
  // the head
  const big = { hill: 1.55, jelly: 1.25, bird: 1.25, hood: 1.15 }[body] || 1, head = G(S, 0, body == "hill" ? 11.2 : 13.0, body == "hill" ? 1.0 : 1.4), skull = G(head);
  head.scale.setScalar(big);
  if (body == "hood") { box(skull, 4.6, 4.4, 3.4, 0, 0, -0.2, 0x07040f, 0.5); for (const s of [-1, 1]) box(skull, 0.9, 5.2, 4.2, s * 2.5, 0.2, 0, w(0), 0.35); box(skull, 5.8, 1.1, 4.4, 0, 2.7, -0.1, w(0), 0.4); box(skull, 4.0, 1.0, 3.4, 0.2, 3.5, -0.4, w(1), 0.4); box(skull, 2.4, 1.0, 2.2, 0.8, 4.2, -0.7, w(1), 0.35); }
  else {
    for (let i = 0; i < 9; i++) if (i < 1 || i > 2) box(skull, 4.7 - 0.14 * Math.abs(i - 4), 0.58, 3.6, 0, -1.9 + i * 0.52, 0, w(i), Math.min(round, 0.24)).rotation.y = 0.05 * (i % 2 ? 1 : -1);
    for (let i = 1; i < 3; i++) box(skull, 4.4, 0.58, 3.2, 0, -1.9 + i * 0.52, -0.2, dark, 0.05);
  }
  if (body == "beast") { for (const s of [-1, 1]) box(skull, 1.0, 1.5, 0.5, s * 2.0, 3.0, 0, w(2), 0.3).rotation.z = -s * 0.35; box(skull, 2.2, 1.1, 2.2, 0, -0.45, 2.4, w(2), 0.35); box(skull, 0.9, 0.55, 0.4, 0, -0.1, 3.5, 0x0a0610, 0.18); }
  if (body == "serpent") { box(skull, 3.4, 1.1, 2.6, 0, -0.35, 2.4, w(2), 0.3); for (const s of [-1, 1]) { box(skull, 0.3, 0.3, 0.2, s * 0.7, 0, 3.7, 0x0a0610, 0.1); for (let i = 0; i < 3; i++) box(skull, 0.25, 2.0 - i * 0.3, 1.0, s * (2.6 + i * 0.5), 0.6 - i * 0.3, -0.6, w(4), 0.1).rotation.z = -s * (0.4 + i * 0.35); } }
  if (body == "bird") { for (const s of [-1, 1]) { box(skull, 0.9, 1.7, 0.6, s * 1.9, 3.1, 0, w(3), 0.25).rotation.z = -s * 0.4; box(skull, 2.0, 2.0, 0.3, s * 1.08, 0.5, 1.7, w(4), 0.6); } box(skull, 0.8, 1.2, 1.1, 0, -0.6, 2.2, 0xffa01a, 0.25); }
  if (body == "jelly") for (let i = 0; i < 5; i++) box(skull, 8.5 - i * 1.3, 1.0, 7.5 - i * 1.2, 0, 1.9 + i * 0.85, -0.6, glow(c[i % 2 ? 0 : 2], 0.3), 0.4);
  if (body == "moth") { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) box(skull, 0.9 - i * 0.1, 0.2, 0.2, s * (0.9 + i * 0.5), 2.9 + i * 0.6, 0.6, w(4), 0.05).rotation.z = s * 0.8; box(skull, 5.4, 1.5, 3.8, 0, -2.6, 0, w(4), 0.6); }
  const cr = o.crown || { beast: "antlers", golem: "none" }[body] || "none";
  const branch = (a, x, y, l, r, t, m) => (box(skull, t, l, t, a * x, y, -0.2, m, 0.08).rotation.z = -a * r);
  if (cr == "sails") { box(skull, 0.4, 7, 0.4, 0, 5, -0.4, w(0), 0.08); for (const [s, y, q] of [[-1, 4.9, 0xff3a6a], [1, 5.6, 0xff6a3a]]) { const f = new T.Mesh(new T.PlaneGeometry(3.4, 3.6, 6, 6), M(q, { side: 2, roughness: 1 })), v = f.geometry.attributes.position; for (let i = 0; i < v.count; i++) v.setZ(i, 0.5 * Math.sin(v.getX(i) * 1.6 + 1)); f.geometry.computeVertexNormals(); f.castShadow = true; at(f, s * 1.85, y, -0.3, skull).rotation.y = s * 0.3; } }
  if (cr == "antlers") for (const s of [-1, 1]) { const m = k.wood(0x9a5a3a); for (const [x, y, l, r, t] of [[1.5, 3.6, 2.8, 0.55, 0.5], [2.7, 5.4, 2.6, 0.4, 0.42], [3.6, 4.8, 2.2, 1.15, 0.34], [1.8, 5.6, 2.0, -0.25, 0.34], [3.7, 6.9, 1.8, 0.6, 0.28]]) branch(s, x, y, l, r, t, m); for (const [x, y] of [[4.6, 5.7], [1.5, 6.9], [4.4, 8.1]]) for (let i = 0; i < 3; i++) box(skull, 1.1, 0.9, 1.0, s * x + (rnd(i + x) - 0.5) * 1.1, y + (rnd(i * 3) - 0.5) * 0.8, (rnd(i * 5) - 0.5), k.moss(c[i % 2 ? 4 : 2]), 0.2); }
  if (cr == "horns") for (const s of [-1, 1]) for (let i = 0; i < 6; i++) box(skull, 0.9 - i * 0.12, 0.8, 0.9 - i * 0.12, s * (2.1 + 0.5 * i - 0.04 * i * i), 2.4 + i * 0.55, 0, k.stone(0xffe8c8), 0.15).rotation.z = -s * (0.9 - i * 0.12);
  if (cr == "trees") for (let i = 0; i < 5; i++) k.pine(skull, -1.8 + i * 0.9, -0.4 + rnd(i), 0.75 + 0.3 * rnd(i * 3), c[i % 2 ? 2 : 4], 2.3);
  if (cr == "crown") { const m = M(0xffb52a, { metalness: 0.6, roughness: 0.3, emissive: 0x6a3a00, emissiveIntensity: 0.6 }); box(skull, 4.4, 0.7, 3.6, 0, 2.8, 0, m, 0.1); for (let i = 0; i < 5; i++) box(skull, 0.6, 1.3 + 0.5 * (i % 2 ? 0 : 1), 0.4, -1.8 + i * 0.9, 3.7, 1.5, m, 0.1); box(skull, 0.5, 0.5, 0.3, 0, 2.8, 1.8, glow(0xff2050, 1.2), 0.12); }
  if (cr == "candles") for (let i = 0; i < 5; i++) { const x = -1.8 + i * 0.9, h = 1.0 + 0.7 * rnd(i); box(skull, 0.45, h, 0.45, x, 2.5 + h / 2, 0.3, 0xfff0d0, 0.1); box(skull, 0.22, 0.42, 0.22, x, 2.8 + h, 0.3, glow(0xffa01a, 2.4), 0.08); halo(head, x, 2.8 + h, 0.5, 2.6, 0xffa030, 0.7); }
  if (cr == "mushrooms") for (let i = 0; i < 4; i++) { const x = -1.6 + i * 1.1, h = 0.8 + rnd(i); box(skull, 0.4, h, 0.4, x, 2.4 + h / 2, 0, 0xffe8d0, 0.1); box(skull, 1.4, 0.4, 1.4, x, 2.5 + h, 0, i % 2 ? 0xff3a5a : 0xffa02a, 0.18); }
  if (cr == "chimneys") for (let i = 0; i < 3; i++) { box(skull, 0.8, 2.0 + i * 0.4, 0.8, -1.4 + i * 1.4, 3.4, -0.3, k.stone(0xa04a3a), 0.06); halo(head, -1.4 + i * 1.4, 5.6 + i * 0.4, 0, 2.6, 0xd0c8e8, 0.35); }
  if (cr == "ears") for (const s of [-1, 1]) box(skull, 1.1, 3.4, 0.7, s * 1.3, 4.0, 0, w(0), 0.35).rotation.z = -s * 0.15;
  if (cr == "flowers") for (let i = 0; i < 9; i++) box(skull, 0.8, 0.5, 0.8, -2 + i * 0.5, 2.6 + 0.3 * rnd(i), 0.6 - rnd(i * 3) * 1.2, [0xff3a7a, 0xffc02a, 0xffffff][i % 3], 0.18);
  for (const s of [-1, 1]) if (body != "hood") box(skull, 1.5, 1.35, 0.3, s * 1.1, 0.5, 1.72, 0x08021a, 0.1);
  bake(skull);
  // the lights of the town hang in his antlers
  const hung = [];
  if (cr == "antlers" && o.lights) for (const s of [-1, 1]) for (const [x, y, z] of [[2.3, 3.4, 0.9], [3.7, 4.6, 0.6], [4.5, 6.6, 0.5], [1.3, 5.3, 0.9], [2.9, 7.4, 0.3]]) { box(head, 0.05, 0.9, 0.05, s * x, y + 0.6, z, 0x100818); const l = k.lantern(head, s * x, y, z, 0xffa030, 2.3), g = l.children[0]; g.material = glow(0xffa030, 1.5); hung.push([g, l.children.find((q) => q.isSprite)]); }
  const jaw = G(head, 0, -1.55, 0.2), mouth = o.mouth || (body == "bird" ? "none" : "teeth");
  if (body != "hood" && body != "bird") box(jaw, 4.2, 0.62, 3.5, 0, -0.35, 0.1, w(2), Math.min(round, 0.25));
  const out = body == "beast" || body == "serpent" ? 3.45 : body == "hood" ? 1.45 : 1.75;
  if (mouth == "teeth" && body != "hood") for (let i = 0; i < 6; i++) box(jaw, 0.42, 0.45 + 0.3 * rnd(i), 0.3, -1.4 + i * 0.56, 0.1, 1.75, k.wood(0xffd8b8), 0.05);
  if (mouth == "smile" || body == "hood") for (let i = 0; i < 7; i++) box(jaw, 0.34, 0.34, 0.2, -1.35 + i * 0.45, (body == "hood" ? 0.35 : -0.35) + 0.075 * (i - 3) ** 2, body == "hood" ? out : 1.95, body == "hood" ? glow(eyeC, 1.4) : 0x12041e, 0.06);
  bake(jaw);
  const eyeM = glow(eyeC, 1.7), xs = o.count == 1 ? [0] : o.count == 3 ? [-1.25, 0, 1.25] : [-1.08, 1.08];
  const eyes = xs.map((x) => { const y = 0.48 + (xs.length == 3 && !x ? 0.75 : 0), z = xs.length == 1 ? 1.4 : 0.8, a = box(head, z, z, 0.3, x, y, body == "hood" ? 1.55 : 1.86, eyeM, body == "bird" ? 0.3 : 0.1); a.castShadow = false; const b = box(head, 0.26, 0.36, 0.1, x, y, body == "hood" ? 1.7 : 2.02, 0x06020c, 0.05); b.visible = false; return [a, halo(head, x, y, 2.25, 5, eyeC, 0.85), b]; });
  const brows = body == "hood" ? [] : [-1, 1].map((s) => { const b = G(head, s * 1.15, 1.45, 1.8); box(b, 1.9, 0.42, 0.7, 0, 0, 0, w(4), 0.12); return b; });
  // arms that reach for a point
  const thick = { moth: 0.5, jelly: 0.55, serpent: 0.6, bird: 0.7, beast: 1.05, hill: 1.2 }[body] || 0.85, px = body == "hill" ? 5.4 : body == "serpent" || body == "jelly" ? 3.0 : 4.2;
  const arms = [-1, 1].map((s) => {
    const bone = (l, n) => { const b = G(S); for (let i = 0; i < 4; i++) box(b, thick, l + 0.6, thick, (i % 2 - 0.5) * 0.73 * thick, 0.15 * (rnd(i + n) - 0.5), ((i >> 1) - 0.5) * 0.73 * thick, w(i + n), Math.min(round, thick * 0.3)).rotation.y = i; return bake(b); };
    const hand = G(S), fingers = [];
    box(hand, 3.0, 0.7, 2.9, 0, 0, 1.3, w(1 + s), Math.min(round, 0.3));
    for (let i = 0; i < 4; i++) { const f = G(hand, -1.13 + i * 0.75, 0, 2.7); box(f, 0.6, 0.6, 1.3, 0, 0, 0.6, w(i), 0.15); const e = G(f, 0, 0, 1.2); box(e, 0.52, 0.52, 1.1, 0, 0, 0.5, body == "beast" ? k.stone(0xffe8c8) : w(i + 1), 0.15); fingers.push([f, e]); }
    const th = G(hand, -s * 1.5, 0, 0.9); th.rotation.y = -s * 0.8; box(th, 0.62, 0.62, 1.7, 0, 0, 0.8, w(3), 0.15);
    return { s, a: bone(5, 1 + s), b: bone(6, 3 + s), hand, fingers };
  });
  const put = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); };
  const reach = (arm, to, flat, curl = 0.35) => {
    const q = V(arm.s * px, 10.0, 0.6), h = V(...to), d = h.clone().sub(q), a = 5.2, b = 6.4, n = Math.min(d.length(), a + b - 0.05);
    d.normalize(); h.copy(q).add(d.clone().multiplyScalar(n));
    const x = (a * a - b * b + n * n) / (2 * n), y = Math.sqrt(Math.max(0, a * a - x * x)), pole = V(arm.s, -0.7, -0.5);
    pole.sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
    const e = q.clone().add(d.clone().multiplyScalar(x)).add(pole.multiplyScalar(y));
    put(arm.a, q, e); put(arm.b, e, h);
    arm.hand.position.copy(h); arm.hand.rotation.set(flat ? 0 : 1.25, flat ? -arm.s * 0.1 : 0, 0);
    for (const [f, g] of arm.fingers) f.rotation.x = flat ? -curl : curl * 0.6, g.rotation.x = flat ? -curl * 1.4 : curl;
  };
  const heart = halo(inside, 0, 5.4, 1.3, 12, 0xffa040, 0.55), heat = new T.PointLight(0xffa040, 0, 18, 1.2);
  heat.position.set(0, 5.6, 3.2); S.add(heat);
  return {
    S, inside, trunk, head, face: [0, head.position.y + 0.4 * big, head.position.z + 2 * big], big,
    pose(q) {
      S.visible = q.seen; if (!q.seen) return;
      S.position.set(q.x || 0, q.y || 0, q.z); S.rotation.y = q.turn || 0; S.scale.setScalar(q.size || 1);
      hung.forEach(([g, h], i) => { const on = q.lamps == null ? 1 : typeof q.lamps == "function" ? q.lamps(i) : q.lamps; g.material.emissiveIntensity = 1.5 * on; g.material.color.setHex(on < 0.1 ? 0x1a0a2a : 0xffa030); h.material.opacity = 0.75 * on; });
      head.rotation.set(q.nod ?? 0.12, q.side || 0, q.tilt || 0); jaw.rotation.x = q.mouth || 0; jaw.position.y = -1.55 - 0.7 * (q.mouth || 0);
      trunk.visible = head.visible = !q.only; doors.forEach((d, i) => { d.visible = !q.only; d.rotation.y = (i ? 1 : -1) * 2.0 * (q.chest || 0); });
      for (const g of ["a", "b", "hand"]) arms[1][g].visible = !q.only;
      reach(arms[0], q.L, q.flatL, q.curl); reach(arms[1], q.R, q.flatR, q.curl);
      inside.visible = q.chest > 0.02; heart.material.opacity = 0.45 * (q.chest || 0); heat.intensity = 20 * (q.chest || 0);
      const e = q.eye ?? 1; eyeM.emissiveIntensity = 1.7 * e; eyes.forEach(([a, h, b]) => { h.material.opacity = 0.85 * e; a.scale.y = e < 0.05 ? 0.12 : 1; b.visible = !!q.pupils && e > 0.5; b.position.x = a.position.x + (q.px || 0); });
      brows.forEach((b, i) => (b.rotation.z = (i ? 1 : -1) * mix(0.16, -0.42, q.soft || 0)));
    },
  };
}
