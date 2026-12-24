// Six pictures of the world of YONY, to choose the look.
import { smooth } from "./smooth.js";
import { T, W, H, gl, sc, cam, M, rb, at, rnd } from "./core.js";
import * as k from "./kit.js";
const { G, box, glow } = k;
const out = document.createElement("canvas");
out.width = W; out.height = H;
const g = out.getContext("2d"), soft = document.createElement("canvas");
soft.width = 270; soft.height = 480;
const sg = soft.getContext("2d");
const light = (p, c, i, x, y, z, tx = 0, ty = 0, tz = 0, wide = 14) => {
  const s = new T.DirectionalLight(c, i);
  s.position.set(x, y, z);
  s.target.position.set(tx, ty, tz);
  s.castShadow = true;
  s.shadow.mapSize.set(2048, 2048);
  Object.assign(s.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide, near: 0.5, far: 90 });
  s.shadow.bias = -0.0005; s.shadow.normalBias = 0.03;
  p.add(s, s.target);
};
const amb = (p, a, b, i) => p.add(new T.HemisphereLight(a, b, i));
const spot = (p, c, i, x, y, z, d = 30) => at(new T.PointLight(c, i, d, 1.4), x, y, z, p);
const LOOK = {
  // 1. boats, and a stag as tall as a mountain with a forest on his head
  stag(p) {
    sc.fog = new T.Fog(0x0a3a8a, 14, 66);
    k.sky(p, ["#050a3a", "#0b2a9a", "#1b7ae0", "#36d6ff"], 260);
    amb(p, 0x8ab0ff, 0x1a1a5a, 0.9);
    light(p, 0x5aa8ff, 2.6, -14, 18, -16, 0, 4, -14, 26);
    const a = G(p);
    k.moon(p, 7, 30, -62, 8, 0xd8f6ff, 0x4ac8ff);
    const s = G(a, 0, 0, -21), fur = M(0x2a2f8a, { roughness: 0.9 }), pale = M(0x6a86e8, { roughness: 0.9 });
    box(s, 6.4, 8, 6, 0, 3.4, -1.5, fur, 0.9);
    box(s, 3.6, 7.5, 3.4, 0, 8.4, 0.6, fur, 0.7);
    for (let i = 0; i < 5; i++) box(s, 3.0 - i * 0.35, 1.5, 0.6, 0, 5.4 + i * 1.1, 2.3 + 0.12 * i, pale, 0.2).rotation.z = 0.05 * (i % 2 ? 1 : -1);
    const h = G(s, 0, 13, 1.4);
    box(h, 3.4, 3.3, 3, 0, 0, 0, fur, 0.6);
    box(h, 2.1, 2.0, 2.6, 0, -0.9, 1.9, pale, 0.5);
    box(h, 1.1, 0.7, 0.5, 0, -0.3, 3.2, 0x080a24, 0.2);
    h.rotation.x = 0.42;
    for (const q of [-1, 1]) {
      box(h, 0.72, 0.5, 0.2, q * 1.05, 0.62, 1.5, glow(0xfff06a, 4), 0.1).rotation.z = q * 0.25;
      k.halo(h, q * 1.05, 0.62, 1.8, 4.2, 0xffe04a, 0.8);
      const e = box(h, 2.0, 0.75, 0.4, q * 2.4, 0.9, 0, fur, 0.2);
      e.rotation.z = q * 0.35;
      const w = k.wood(0x6a3a5a);
      const b = (x, y, l, r, t = 0.5) => (box(h, t, l, t, q * x, y, 0, w, 0.08).rotation.z = -q * r);
      b(1.7, 2.9, 3.4, 0.55, 0.62); b(3.1, 5.0, 3.0, 0.4); b(4.3, 4.2, 2.8, 1.15, 0.42); b(2.0, 5.4, 2.6, -0.25, 0.42); b(4.4, 7.0, 2.4, 0.6, 0.36);
      for (const [x, y, z, r] of [[5.6, 5.4, 0, 1.3], [1.7, 7.2, 0.3, 1.2], [5.3, 8.4, 0, 1.4], [3.7, 7.0, -0.4, 1.3], [3.0, 8.3, 0.4, 1.0]]) for (let i = 0; i < 4; i++) box(h, r * 1.25, r, r * 1.2, q * x + (rnd(i + x) - 0.5) * r * 1.3, y + (rnd(i * 3 + x) - 0.5) * r, z + (rnd(i * 5) - 0.5) * r, k.moss(i % 2 ? 0xff3a8a : 0xd01f7a), 0.2).rotation.set(i, i * 2, 0.3);
      for (const [x, y] of [[2.8, 3.4], [4.6, 2.7], [5.4, 3.7]]) box(h, 0.03, 1.3, 0.03, q * x, y + 0.6, 0.8, 0x100818), k.lantern(h, q * x, y - 0.1, 0.8, 0xffa030, 1.9);
    }
    for (const [x, z, t, c, u] of [[-6.4, -9, 0.6, 0x7a1f5a, 1.1], [6.6, -8, -0.7, 0x8a2a2a, 1.0], [-9, -15, 0.4, 0x4a1f7a, 1.5], [9.6, -16, -0.4, 0x7a2a5a, 1.6]]) k.house(a, x, z, t, c, 1.35, u);
    for (const [x, z, t] of [[-3.0, -6, 0.5], [3.4, -10, -0.8], [-2.2, -13, 1.3]]) { const b = k.boat(a, x, z, t, 0x8a3420); k.lantern(b, 0, 1.15, 1.9, 0xffa030, 1.1); k.folk(b, 0, -0.5, { sit: 1, y: 0.05, kind: ["fox", "candle", "frog"][Math.abs(z | 0) % 3], coat: [0xd0302a, 0x1fa08a, 0xe0a01a][Math.abs(z | 0) % 3], up: -0.4 }); }
    const b = k.boat(a, -0.75, 0.3, 0.25, 0xa04a20, 1.05);
    k.yony(b, 0, 0.4, { y: 0.1, turn: 2.6, up: -0.25, look: 0.5, k: 1.0, light: 12 });
    k.mirror(a, p);
    k.water(p, 0x0b3fa8);
    k.mist(p, 16, 0.6, -10, -26, 0x5ad0ff, 0.2);
    k.fireflies(p, 46, [7, 0.5, 9, 0, -22], 0xffd060, 0.42);
    return { from: [1.6, 2.9, 8.2], look: [0, 6.6, -14], fov: 62, word: "town" };
  },
  // 2. a horse on the ridge, and a face as big as the hill
  hill(p) {
    sc.fog = new T.Fog(0xd8341a, 16, 70);
    k.sky(p, ["#3a0a4a", "#a8143a", "#ff4a1a", "#ffc02a"], 60);
    amb(p, 0xffc0a0, 0x4a1a6a, 0.8);
    light(p, 0xffa040, 4.2, -16, 9, -4, 0, 4, -10, 24);
    const s = G(p, 0.5, -1, -20), r = k.stone(0x7a2f5a), gr = k.moss(0xc8361a);
    for (let i = 0; i < 9; i++) box(s, 24 - i * 1.7, 2.1, 9 - i * 0.4, 0, i * 1.75, -1 - i * 0.3, r, 0.5).rotation.y = 0.05 * Math.sin(i * 2);
    box(s, 13.6, 1.5, 3, 0, 12.4, 3.0, r, 0.5);
    for (const q of [-1, 1]) {
      box(s, 4.4, 2.6, 1.6, q * 3.7, 10.2, 2.4, 0x12040e, 0.4);
      const e = box(s, 2.3, 1.5, 0.7, q * 3.7, 9.9, 3.1, glow(0xffe23a, 3), 0.35);
      box(s, 0.6, 1.3, 0.3, q * 3.5, 9.9, 3.5, 0x1a0408, 0.2);
      k.halo(s, q * 3.7, 9.9, 4.2, 7, 0xffc020, 0.6);
      box(s, 4.8, 1.1, 1.2, q * 3.7, 11.0, 3.4, r, 0.3).rotation.z = q * 0.16;
      box(s, 3.0, 2.6, 1.6, q * 6.6, 6.6, 2.0, r, 0.6);
    }
    box(s, 2.6, 5.2, 2.8, 0, 8.4, 4.2, r, 0.6);
    box(s, 10.5, 2.4, 1.6, 0, 3.9, 3.4, 0x12040e, 0.4);
    for (let i = 0; i < 7; i++) box(s, 1.1, 1.5 + 0.5 * rnd(i), 0.8, -4.2 + i * 1.4, 4.3, 4.0, k.stone(0xffb070), 0.15);
    for (let i = 0; i < 26; i++) box(s, 1.8 + rnd(i) * 1.6, 0.8, 2.4, -9 + rnd(i * 3) * 18, 15.4 + rnd(i * 5) * 1.2 - Math.abs(-9 + rnd(i * 3) * 18) * 0.12, 1 - rnd(i) * 3, gr, 0.3);
    for (let i = 0; i < 13; i++) k.tree(s, -10 + i * 1.7, -0.5 + rnd(i) * 2, 0.8 + 0.5 * rnd(i * 3), i % 2 ? 0xff5a1a : 0xe01f2a, 14.6 - Math.abs(-10 + i * 1.7) * 0.2);
    for (let i = 0; i < 40; i++) box(p, 2.6, 0.8, 2.6, -13 + rnd(i) * 26, -0.75 - rnd(i * 7) * 0.3, 4 - rnd(i * 3) * 17, k.moss(i % 2 ? 0x8a1f2a : 0xa8321a), 0.2);
    box(p, 60, 1, 60, 0, -1.3, -14, k.moss(0x7a1a2a), 0.1);
    for (const [x, z, q] of [[-6.6, -3, 1.3], [-7.4, -8, 1.6], [8.4, -10, 1.7], [7.6, -5, 1.4]]) k.tree(p, x, z, q, x > 0 ? 0xff6a1a : 0xe0252a, -0.6);
    const h = k.horse(p, 0.1, 0.4, 2.45, 0x2a1428, 1.15, 0.9, 0xff5a2a);
    box(h, 0.62, 0.1, 0.6, 0, 1.45, -0.05, 0xc8361e, 0.04);
    k.yony(h, 0, -0.05, { y: 1.02, sit: 1, up: -0.2, look: 0.7, light: 12 });
    k.fireflies(p, 60, [8, 0, 10, 2, -18], 0xffa030, 0.34);
    k.mist(p, 12, -0.2, -6, -15, 0xff8a3a, 0.2);
    return { from: [2.4, 1.7, 8.4], look: [0.4, 5.9, -10], fov: 62, word: "never" };
  },
  // 3. the town that lives on her back
  turtle(p) {
    sc.fog = new T.Fog(0x0a8a6a, 18, 80);
    k.sky(p, ["#04223a", "#066a6a", "#1fc87a", "#d8ff5a"], 120);
    amb(p, 0xd0ffe0, 0x1a4a5a, 0.8);
    light(p, 0xe8ff6a, 3.6, 15, 17, 4, 0, 5, -16, 26);
    const s = G(p, -2.6, 0, -23);
    s.rotation.y = 0.52;
    const skin = k.stone(0x1f8a7a), shell = k.stone(0x5a3a8a), gr = k.moss(0x4ad02a);
    for (const [x, z] of [[-4.3, 4.2], [4.3, 4.2], [-4.3, -4.2], [4.3, -4.2]]) { box(s, 2.7, 6, 2.7, x, 2.6, z, skin, 0.5); for (let i = -1; i < 2; i++) box(s, 0.7, 0.6, 0.8, x + i * 0.85, 0.1, z + 1.5, 0xffe08a, 0.15); }
    for (let i = 0; i < 6; i++) box(s, 13.5 - i * 1.7, 1.25, 14.5 - i * 1.8, 0, 5.4 + i * 1.05, 0, i % 2 ? shell : k.stone(0x7a4ab0), 0.4);
    box(s, 5.8, 0.8, 6.4, 0, 11.7, 0, gr, 0.3);
    for (let i = 0; i < 24; i++) { const a = i * 0.7, q = 3.4 + 2.6 * rnd(i); box(s, 1.6, 0.6, 1.6, Math.cos(a) * q, 11.4 - q * 0.62, Math.sin(a) * q, gr, 0.2); }
    for (const [x, z, t, c] of [[-1.5, 1.8, 0, 0xc8361e], [1.5, 1.4, 0.3, 0xe0831a], [0.1, -0.9, 0, 0xb01f5a]]) k.house(s, x, z, t, c, 1.05, 12.1, 0xffc040, 0x4a1a5a);
    k.pine(s, -2.8, -0.4, 0.95, 0x0fa05a, 11.8); k.pine(s, 2.9, -0.8, 1.15, 0x0f8a4a, 11.8); k.tree(s, 3.6, 2.6, 0.55, 0xff4a8a, 10.8);
    const n = G(s, 0, 7.2, 7.4);
    n.rotation.x = 0.5;
    box(n, 3.0, 3.0, 5, 0, 0, 1.6, skin, 0.7);
    const h = G(n, 0, 0.8, 5.0);
    h.rotation.x = -0.35;
    box(h, 4.2, 3.6, 4.2, 0, 0, 0.6, skin, 0.9);
    box(h, 3.4, 1.5, 1.6, 0, -0.9, 2.9, k.stone(0x2fae8a), 0.5);
    box(h, 2.8, 0.12, 0.2, 0, -1.0, 3.72, 0x04221f, 0.03);
    for (const q of [-1, 1]) {
      box(h, 0.3, 1.2, 1.2, q * 2.08, 0.55, 1.4, 0xfff6c8, 0.14);
      box(h, 0.3, 0.7, 0.62, q * 2.18, 0.45, 1.6, 0x07120f, 0.14);
      box(h, 1.0, 1.15, 0.3, q * 1.35, 0.75, 2.66, glow(0xfff08a, 1.6), 0.14);
      box(h, 0.5, 0.75, 0.2, q * 1.25, 0.65, 2.82, 0x07120f, 0.1);
      box(h, 1.5, 0.45, 0.6, q * 1.35, 1.5, 2.6, gr, 0.15).rotation.z = q * -0.18;
    }
    box(p, 90, 1, 90, 0, -0.75, -24, k.moss(0x0f6a3a), 0.1);
    for (let i = 0; i < 34; i++) { const x = (rnd(i) - 0.5) * 44, z = 1 - rnd(i * 3) * 46; if (Math.abs(x + 1) > 8.5 || z < -30) k.pine(p, x, z, 1 + rnd(i * 5) * 0.9, i % 3 ? 0x0a7a5a : 0x0fa04a, -0.3); }
    for (const [x, z, c, u] of [[2.6, 0.2, 0xf0e0d0, 0.6], [4.0, -1.5, 0xc8501e, 2.2]]) { const q = k.horse(p, x, z, 2.7, c, 1.0, u, 0x2a1020); at(q, x, -0.25, z, p); }
    k.yony(p, 1.0, 1.2, { turn: 2.5, up: -0.25, look: 0.6, y: -0.25, k: 1.1, light: 9 });
    k.mist(p, 18, 0.4, -6, -34, 0xb8ff8a, 0.22);
    k.fireflies(p, 70, [9, 0, 12, 2, -24], 0xfff06a, 0.32);
    return { from: [3.2, 1.6, 9.6], look: [0.9, 6.8, -11], fov: 66, word: "sleeping" };
  },
  // 4. the giant that the sea built from all the lost boats
  harbor(p) {
    sc.fog = new T.Fog(0x3a0a7a, 13, 62);
    k.sky(p, ["#0a0428", "#3a0a7a", "#8a1fc8", "#ff4ab0"], 120);
    amb(p, 0xc8a0ff, 0x2a1a5a, 0.9);
    light(p, 0xff5ac8, 3.4, 15, 14, -8, 0, 5, -14, 24);
    const a = G(p), s = G(a, 0, 0, -17), w = (i) => k.wood([0x7a3a6a, 0x5a2a7a, 0x9a4a4a, 0x4a2a6a][i % 4]);
    for (let i = 0; i < 34; i++) { const y = 0.5 + (i % 12) * 0.85, q = 1 - y * 0.035; box(s, (4.5 + rnd(i) * 3.6) * q, 0.6, 1, (rnd(i * 3) - 0.5) * 2.2, y, 0.6 + rnd(i * 5) * 1.7, w(i), 0.08).rotation.set(0, 0, (rnd(i * 7) - 0.5) * 0.5); }
    for (const [x, y, z, r, i] of [[-3.6, 9.6, 0.6, 0.9, 1], [3.6, 9.8, 0.4, -0.9, 2], [0, 7, 2.2, 1.57, 3]]) { const b = k.boat(s, 0, 0, 0, [0x9a3a4a, 0x7a2a8a, 0xb0502a][i - 1], 1.75); at(b, x, y, z, s); b.rotation.set(0.5, 1.57, r === 1.57 ? 0.3 : r * 0.5); }
    const arm = (q, pts) => { for (let i = 0; i + 1 < pts.length; i++) { const [A, B] = [new T.Vector3(...pts[i]), new T.Vector3(...pts[i + 1])], l = A.distanceTo(B), m = box(s, 1.25, l + 0.5, 1.25, 0, 0, 0, w(i + (q > 0 ? 1 : 0)), 0.2); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); } const e = pts.at(-1); for (let i = 0; i < 4; i++) { const f = box(s, 0.42, 1.9, 0.5, e[0] + (i - 1.5) * 0.62, e[1] - 0.7, e[2] + 0.4, w(i), 0.1); f.rotation.x = -0.5; } };
    arm(-1, [[-4.2, 9.6, 0.6], [-7.0, 6.4, 3.6], [-4.4, 2.2, 9.2]]);
    arm(1, [[4.2, 9.6, 0.6], [7.4, 7.6, 3.4], [6.4, 4.4, 7.4]]);
    const h = G(s, 0, 12.6, 2.6);
    h.rotation.x = 0.28;
    for (let i = 0; i < 8; i++) box(h, 4.5 - 0.14 * Math.abs(i - 4), 0.56, 3.6, 0, -1.9 + i * 0.52, 0, w(i), 0.1).rotation.y = 0.05 * (i % 2 ? 1 : -1);
    for (const q of [-1, 1]) { box(h, 1.35, 1.2, 0.4, q * 1.08, 0.5, 1.75, 0x08021a, 0.1); box(h, 0.72, 0.72, 0.3, q * 1.05, 0.48, 1.98, glow(0x4affe8, 4), 0.1); k.halo(h, q * 1.05, 0.48, 2.3, 5, 0x3affe0, 0.85); }
    box(h, 3.4, 0.95, 0.4, 0, -1.15, 1.8, 0x08021a, 0.08);
    for (let i = 0; i < 6; i++) box(h, 0.4, 0.5 + 0.35 * rnd(i), 0.3, -1.35 + i * 0.54, -0.95, 2.02, k.wood(0xffc8a0), 0.05);
    box(h, 0.4, 7, 0.4, 0, 5, -0.4, w(0), 0.08);
    for (const [q, y, c] of [[-1, 4.9, 0xff3a6a], [1, 5.6, 0xff6a3a]]) { const f = new T.Mesh(new T.PlaneGeometry(3.4, 3.6, 6, 6), M(c, { side: 2, roughness: 1 })); const v = f.geometry.attributes.position; for (let i = 0; i < v.count; i++) v.setZ(i, 0.5 * Math.sin(v.getX(i) * 1.6 + 1) - (rnd(i) > 0.9 ? 0.2 : 0)); f.geometry.computeVertexNormals(); f.castShadow = true; at(f, q * 1.85, y, -0.3, h).rotation.y = q * 0.3; }
    for (const [x, z, t, c, u] of [[-7.6, -7, 0.7, 0x8a1f6a, 1.1], [8.0, -9, -0.7, 0x5a1f8a, 1.2], [-10, -14, 0.5, 0xa02a4a, 1.6], [10.5, -16, -0.5, 0x7a1f7a, 1.6]]) k.house(a, x, z, t, c, 1.3, u, 0xffb030);
    for (const [x, z, t] of [[-3.0, -3.4, 0.7], [3.4, -4.4, -0.5], [1.3, -7.6, 1.2]]) { const b = k.boat(a, x, z, t, 0xb0402a, 0.95); k.lantern(b, 0, 1.2, 1.9, 0xffb030, 1.2, 4); k.folk(b, 0, 0, { y: 0.1, kind: ["mushroom", "owl", "fox"][Math.abs(z | 0) % 3], coat: [0xd0402a, 0x2a4ad0, 0xe0a01a][Math.abs(z | 0) % 3], up: -0.5, turn: 3.0, left: 2.4, right: 2.4 }); }
    const b = k.boat(a, -0.75, 1.0, 0.2, 0xb0502a, 1.0);
    k.yony(b, 0, 0.3, { y: 0.1, turn: 2.55, up: -0.25, look: 0.55, light: 12 });
    k.mirror(a, p);
    k.water(p, 0x3a14a0);
    k.mist(p, 14, 0.5, -8, -24, 0xff6ad0, 0.2);
    k.fireflies(p, 50, [8, 0.4, 11, 2, -20], 0x5affe8, 0.34);
    return { from: [1.3, 2.6, 9.2], look: [0, 6.3, -12], fov: 64, word: "returned" };
  },
  // 5. one color in a gray town
  color(p) {
    sc.fog = new T.Fog(0x14161c, 10, 44);
    k.sky(p, ["#05060a", "#14171f", "#2a2f3a", "#565d6a"], 80);
    amb(p, 0x9aa4b8, 0x14161c, 0.75);
    light(p, 0xd8e0f0, 2.4, -10, 15, -4, 0, 2, -8, 20);
    const gray = [0x4a4e58, 0x3a3e48, 0x5a5e68];
    box(p, 70, 1, 70, 0, -0.55, -14, k.stone(0x3a3d46), 0.05);
    for (let i = 0; i < 12; i++) { const q = i % 2 ? 1 : -1; k.house(p, q * (4.2 + rnd(i) * 0.7), 1 - i * 1.9, -q * 1.2, gray[i % 3], 1.35 + rnd(i * 3) * 0.6, 0, 0xc8d0e0, 0x1c1e26); }
    const tw = G(p, 0, 0, -23);
    for (let i = 0; i < 11; i++) box(tw, 4.2 - i * 0.14, 1.5, 4.2 - i * 0.14, 0, 0.7 + i * 1.45, 0, k.stone(gray[i % 3]), 0.1);
    k.moon(p, 0, 19.5, -30, 4.6, 0xe8eef8, 0x9ab0d8);
    for (const [x, z, t, h] of [[-1.7, -1.4, 0.7, 1], [1.9, -2.2, -0.7, 0], [-2.2, -4.4, 0.6, 1], [2.3, -5.2, -0.5, 1], [-0.9, -6.2, 0.1, 0], [0.9, -7.0, -0.1, 1]]) k.folk(p, x, z, { turn: t, coat: gray[Math.abs(z | 0) % 3], skin: 0x8a8e98, [h ? "hat" : "hair"]: 0x16181e, up: 0.25, k: 1.15 });
    const h = k.horse(p, -2.6, -8.5, 0.9, 0x6a6e78, 1.2, 0.4, 0x1a1c22);
    const girl = k.folk(p, 0.1, 0.9, { coat: 0x5a5e68, skin: 0x9a9ea8, hair: 0x14161c, right: 1.35, left: 1.35, turn: 0.12, up: 0.3, k: 1.15 });
    const f = G(p, 0.17, 1.02, 1.72);
    f.scale.setScalar(1.15);
    box(f, 0.05, 0.62, 0.05, 0, -0.22, 0, 0x1fc83a, 0.02);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; box(f, 0.26, 0.09, 0.2, Math.cos(a) * 0.19, 0.12 + 0.03 * (i % 2), Math.sin(a) * 0.19, glow(0xff1430, 1.3), 0.04).rotation.set(0.5 * Math.sin(a), -a, 0.7); }
    box(f, 0.17, 0.17, 0.17, 0, 0.17, 0, glow(0xffc020, 2.6), 0.06);
    k.halo(f, 0, 0.12, 0.1, 3.6, 0xff1840, 0.9);
    spot(p, 0xff1a3a, 5, 0.17, 1.35, 2.3, 9);
    k.fireflies(p, 34, [1.6, 0.4, 3.4, 0.4, 1.4], 0xff2a4a, 0.22);
    k.mist(p, 12, 0.1, -3, -18, 0xaab8d8, 0.16);
    return { from: [0.9, 1.35, 5.4], look: [0.1, 2.3, -3], fov: 52, word: "color", front: 0xc0d0f0, much: 0.7 };
  },
  // 6. horses in the field under the moth that carries the moon
  moth(p) {
    sc.fog = new T.Fog(0x14308a, 16, 74);
    k.sky(p, ["#120436", "#3a0f8a", "#d0307a", "#ff9a3a"], 260);
    amb(p, 0xd8b0ff, 0x3a1a4a, 0.9);
    light(p, 0xffa05a, 3.0, 0, 16, -22, 0, 0, 2, 24);
    const s = G(p, 0, 15.5, -24), fur = M(0x3a1a5a, { roughness: 1 });
    k.moon(s, 0, 5.6, -5, 5.6, 0xfff0b0, 0xffb04a);
    box(s, 2.2, 6.6, 2.2, 0, -2.6, 0, fur, 0.7);
    for (let i = 0; i < 4; i++) box(s, 2.35, 0.55, 2.35, 0, -4.8 + i * 1.3, 0, 0xffb03a, 0.2);
    box(s, 3.2, 2.0, 2.6, 0, 1.0, 0.3, k.moss(0xffe0a0), 0.6);
    box(s, 2.4, 2.1, 2.2, 0, 2.7, 0.8, fur, 0.7);
    for (const q of [-1, 1]) {
      box(s, 0.85, 1.05, 0.5, q * 0.72, 2.8, 1.85, glow(0x4affff, 3), 0.3);
      k.halo(s, q * 0.72, 2.8, 2.3, 4, 0x3af0ff, 0.7);
      for (let i = 0; i < 6; i++) box(s, 0.9 - i * 0.12, 0.2, 0.2, q * (0.9 + i * 0.5), 4.1 + i * 0.55, 0.8, 0xffb03a, 0.05).rotation.z = q * 0.8;
      const up = G(s, q * 1.0, 0.8, -0.3), lo = G(s, q * 1.0, -0.8, -0.4);
      up.rotation.set(0.1, -q * 0.32, q * 0.1);
      const col = [0x5a1fa8, 0x8a2ad0, 0xff3a8a, 0xffa030, 0x2a0a5a];
      for (let i = 0; i < 8; i++) box(up, 1.55, 2.0 + 5.6 * Math.sin((i + 1) / 8.8 * Math.PI * 0.82), 0.3, q * (0.8 + i * 1.42), 1.0 + i * 0.52, -0.05 * i, col[i % 2], 0.3).rotation.z = -q * 0.1;
      for (let i = 0; i < 5; i++) box(lo, 1.6, 4.8 - i * 0.55, 0.3, q * (0.7 + i * 1.35), -2.0 - i * 0.55, 0, col[(i + 1) % 2], 0.3).rotation.z = q * 0.22;
      for (const [d, r, c] of [[0, 2.7, col[4]], [0.25, 2.05, col[2]], [0.5, 1.35, col[3]], [0.75, 0.65, col[4]]]) at(new T.Mesh(new T.CylinderGeometry(r, r, 0.2, 28), M(c, { roughness: 0.8, emissive: c, emissiveIntensity: c == col[4] ? 0 : 0.5 })), q * 7.4, 4.1, 0.2 + d, up).rotation.x = Math.PI / 2;
    }
    box(p, 90, 1, 90, 0, -0.55, -24, k.moss(0x5a1a4a), 0.1);
    const straw = [0xffb02a, 0xff7a2a, 0xe0408a].map((c) => M(c, { roughness: 1 })), geo = new T.BoxGeometry(0.07, 1.25, 0.07).translate(0, 0.6, 0);
    straw.forEach((m, j) => { const im = new T.InstancedMesh(geo, m, 2600), o = new T.Object3D(); for (let i = 0; i < 2600; i++) { const n = i * 3 + j, z = 4.6 - 34 * Math.pow(rnd(n * 1.7), 1.4); o.position.set((rnd(n) - 0.5) * (12 + Math.abs(z) * 1.6), -0.1, z); if (Math.abs(o.position.x - 0.2) < 0.8 && z > -9) o.position.x += 1.7 * Math.sign(o.position.x - 0.2 || 1); o.rotation.set((rnd(n * 3) - 0.5) * 0.5, rnd(n) * 3, (rnd(n * 5) - 0.5) * 0.6); o.scale.setScalar(0.6 + 0.6 * rnd(n * 7)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = im.receiveShadow = true; p.add(im); });
    k.horse(p, -2.6, -3.6, 0.7, 0xf0e0ff, 1.15, 0.5, 0xff5ab0); k.horse(p, 2.9, -5.2, -0.6, 0x2a1040, 1.2, 1.9, 0xffa030); k.horse(p, 3.8, -10, -0.9, 0xc0502a, 1.2, 0.2);
    for (const [x, z] of [[-11, -20], [-15, -24], [13, -22], [17, -27], [-8, -30], [9, -31]]) k.pine(p, x, z, 2.2, 0x2a1470);
    k.yony(p, -0.5, 1.2, { turn: 2.55, up: -0.25, look: 0.6, k: 1.15, light: 12 });
    k.fireflies(p, 90, [9, 0.4, 14, 2, -26], 0xffe06a, 0.32);
    k.mist(p, 10, 0.6, -10, -28, 0xff7ab0, 0.2);
    return { from: [0.9, 1.9, 8.0], look: [0, 7.2, -12], fov: 64, word: "listening" };
  },
};
window.draw = (name) => {
  const p = new T.Group();
  sc.add(p);
  sc.environment = null;
  const c = LOOK[name](p);
  const f = new T.DirectionalLight(c.front || 0xffe0c4, c.much || 1.5);
  f.position.set(c.from[0] - 7, c.from[1] + 9, c.from[2] + 6);
  f.target.position.set(...c.look);
  p.add(f, f.target);
  cam.fov = c.fov; cam.near = 0.1; cam.far = 200;
  cam.position.set(...c.from); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.updateProjectionMatrix();
  gl.render(sc, cam);
  smooth();
  g.filter = "contrast(1.08) saturate(1.06)";
  g.drawImage(gl.domElement, 0, 0, W, H);
  g.filter = "none";
  sg.filter = "brightness(.62) contrast(1.9) blur(7px)";
  sg.drawImage(gl.domElement, 0, 0, 270, 480);
  g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.42;
  g.drawImage(soft, 0, 0, W, H);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  const q = g.createRadialGradient(W / 2, H * 0.48, H * 0.26, W / 2, H * 0.5, H * 0.68);
  q.addColorStop(0, "rgba(4,0,14,0)"); q.addColorStop(1, "rgba(4,0,14,.72)");
  g.fillStyle = q; g.fillRect(0, 0, W, H);
  if (c.word) { g.font = "900 104px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 24; g.strokeStyle = "#08060c"; g.strokeText(c.word, W / 2, 1420); g.fillStyle = "#fff"; g.fillText(c.word, W / 2, 1420); }
  sc.remove(p);
  return out.toDataURL("image/jpeg", 0.93);
};
window.ready = 1;
