// Lost Boats: a giant built from every boat that ever sank comes one step closer each night.
import { T, sc, M, at, cv, rnd, sm, mix, clamp, back } from "../core.js";
import * as k from "../kit.js";
const { G, box, glow } = k, V = (...a) => new T.Vector3(...a), UP = V(0, 1, 0);

// ---------- light and sky
const dome = (stops, low, stars, z = 0) => {
  const m = new T.Mesh(new T.SphereGeometry(200, 40, 30), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, toneMapped: false, map: cv(2048, 1024, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 1024);
    stops.forEach((c, i) => q.addColorStop(0.12 + (0.38 * i) / (stops.length - 1), c));
    q.addColorStop(0.52, low); q.addColorStop(1, low);
    g.fillStyle = q; g.fillRect(0, 0, 2048, 1024); g.fillStyle = "#fff";
    for (let i = 0; i < stars; i++) { g.globalAlpha = 0.35 + 0.65 * rnd(i * 13); const s = 0.8 + 1.4 * rnd(i * 3); g.fillRect(rnd(i) * 2048, 60 + rnd(i * 7) * 400, s, s); }
  }) }));
  sc.add(m);
  return m;
};
const night = dome(["#0a0428", "#2a0a6a", "#6a1ac0", "#ff4ab0"], "#3a0a7a", 700), day = dome(["#0a6ab8", "#12b0c8", "#ffc85a", "#ff8a3a"], "#e87a3a", 0);
const hemi = new T.HemisphereLight(0xc8a0ff, 0x2a1a5a, 0.9), key = new T.DirectionalLight(0xff5ac8, 3.4), front = new T.DirectionalLight(0xffe0c4, 1.2);
sc.add(hemi, key, key.target, front, front.target);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90 });
key.shadow.bias = -0.0005; key.shadow.normalBias = 0.04;
sc.fog = new T.Fog(0x3a0a7a, 16, 92);
const theMoon = G(sc); k.moon(theMoon, 0, 0, 0, 9, 0xffe0f0, 0xff7ad0); theMoon.position.set(20, 40, -150);
const sunny = k.halo(sc, 0, 8, -170, 90, 0xffd070, 0.9);

// ---------- the town. It looks at the bay (-z)
const A = G(sc), still = G(A), lamps = [], homes = [];
const live = [];                                                    // [thing, its reflection]
const planks = k.wood(0x6a3420), dark = k.wood(0x3a1a20);
for (let i = 0; i < 30; i++) box(still, 0.92, 0.16, 6.4, -14 + i * 0.96, 0.85 + 0.03 * rnd(i), 4.6, i % 3 ? planks : dark);
for (let i = 0; i < 12; i++) box(still, 2.7, 0.16, 0.86, 0, 0.85 + 0.03 * rnd(i * 3), 1.1 - i * 0.9, i % 3 ? planks : dark);
for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { box(still, 0.24, 3.2, 0.24, s * 1.28, 0.1, 0.9 - i * 1.9, dark); if (i % 2) box(still, 0.3, 0.1, 0.3, s * 1.28, 1.72, 0.9 - i * 1.9, planks); }
for (let i = 0; i < 9; i++) box(still, 0.26, 3, 0.26, -13 + i * 3.2, -0.4, 1.6, dark);
const H = [[-4.6, 9.2, 0, 0x9a2a5a, 1.35, 0.9], [0.4, 10.2, 0.05, 0xb8402a, 1.45, 0.9], [5.2, 9.0, -0.08, 0x5a2a9a, 1.3, 0.9], [-9.8, 7.6, 0.45, 0x2a5a9a, 1.4, 0.9], [-7.4, 14.5, 0.1, 0xb8602a, 1.5, 3.4], [-2, 15.5, 0, 0x6a2a8a, 1.6, 3.8], [3.2, 15, 0, 0x9a2a3a, 1.5, 3.6], [-12.5, 12.5, 0.4, 0x8a2a7a, 1.5, 2.6], [8.2, 14.2, -0.2, 0x2a6a8a, 1.5, 3.2], [-11.5, 0.5, 1.1, 0x8a1f6a, 1.4, 1.2], [12.5, 0.5, -1.1, 0xa03a2a, 1.4, 1.2]];
for (const [x, z, t, c, q, y] of H) {
  const h = k.house(A, x, z, Math.PI + t, c, q, y, 0xffa030), l = h.userData.lit;
  box(h, 0.9, 0.7, 0.05, 0, 1.2, -0.93, l.glass, 0.02).castShadow = false;
  homes.push({ h, ...l });
}
for (const { h } of homes) k.bake(h);
const hill = k.moss(0x3a1a7a);
for (let i = 0; i < 5; i++) box(still, 50 - i * 5, 2.4, 12, 0, -0.6 + i * 1.25, 17 + i * 3.4, hill, 0.4);
for (let i = 0; i < 26; i++) k.pine(still, -22 + i * 1.75, 19 + rnd(i) * 11, 1.2 + rnd(i * 3) * 0.9, i % 2 ? 0x5a1a8a : 0x8a1a7a, 2 + rnd(i) * 3);
// the lighthouse
const LH = [9.6, 7.6];
for (let i = 0; i < 7; i++) box(still, 2.7 - i * 0.16, 1.15, 2.7 - i * 0.16, LH[0], 1.4 + i * 1.12, LH[1], i % 2 ? k.stone(0xff5a5a) : k.stone(0xffe0d0), 0.12);
box(still, 2.4, 0.2, 2.4, LH[0], 8.75, LH[1], dark); box(still, 2.2, 0.3, 2.2, LH[0], 10.35, LH[1], k.wood(0xb02a5a)); box(still, 1.3, 0.4, 1.3, LH[0], 10.7, LH[1], k.wood(0xb02a5a));
k.bake(still);
const lamp = glow(0xffd060, 3);
box(A, 1.2, 1.4, 1.2, LH[0], 9.5, LH[1], lamp, 0.1).castShadow = false;
const beam = k.halo(A, LH[0], 9.5, LH[1] - 0.9, 13, 0xffd060, 0.9);
const post = (x, z) => { box(A, 0.13, 2.1, 0.13, x, 1.9, z, dark); const l = k.lantern(A, x, 2.95, z, 0xffa030, 1.25); lamps.push(l); };
post(-3.4, 2.2); post(3.4, 2.2); post(-1.28, -7.2); post(1.28, -3.4);
const bell = G(A, -5.4, 0.93, 2.6);
for (const s of [-1, 1]) box(bell, 0.16, 2.7, 0.16, s * 0.6, 1.35, 0, dark);
box(bell, 1.6, 0.16, 0.3, 0, 2.7, 0, dark);
const ding = G(bell, 0, 2.6, 0), gold = M(0xffb020, { metalness: 0.7, roughness: 0.3, emissive: 0x7a3a00, emissiveIntensity: 0.6 });
box(ding, 0.3, 0.2, 0.3, 0, -0.15, 0, gold, 0.05); box(ding, 0.5, 0.45, 0.5, 0, -0.42, 0, gold, 0.12); box(ding, 0.72, 0.14, 0.72, 0, -0.68, 0, gold, 0.06); box(ding, 0.14, 0.18, 0.14, 0, -0.8, 0, dark);
const warm = new T.PointLight(0xffa040, 0, 26, 1.3); warm.position.set(0, 4.5, 3.5); sc.add(warm);

// the owl's window
const sill = G(A, -0.5, 0, 8.5), shut = [];
box(sill, 1.25, 0.95, 0.55, 0, 1.78, 0.05, planks); for (let i = 0; i < 5; i++) box(sill, 0.2, 0.22, 0.2, -0.46 + i * 0.23, 2.33, -0.16, i % 2 ? 0xff3a7a : 0xffb02a, 0.05);
for (const s of [-1, 1]) { const o = G(sill, s * 0.62, 2.68, -0.24); box(o, 0.6, 1.0, 0.07, -s * 0.3, 0, 0, k.wood(0x1f8a8a)); box(o, 0.44, 0.08, 0.1, -s * 0.3, 0.25, 0, planks); box(o, 0.44, 0.08, 0.1, -s * 0.3, -0.25, 0, planks); shut.push([o, s]); }
// ---------- people
const who = {
  fox: k.folk(A, 0, 0, { kind: "fox", coat: 0x1f8aa0 }), owl: k.folk(A, 0, 0, { kind: "owl", coat: 0x7a2ad0 }), candle: k.folk(A, 0, 0, { kind: "candle", coat: 0xd0303a }), frog: k.folk(A, 0, 0, { kind: "frog", coat: 0xf0a01a }), mush: k.folk(A, 0, 0, { kind: "mushroom", coat: 0x2a4ad0 }),
  grandpa: k.folk(A, 0, 0, { kind: "fox", skin: 0xd8c8e0, coat: 0x2a6a5a, hat: 0x1a2a5a }), sister: k.folk(A, 0, 0, { kind: "mushroom", coat: 0xff7ab0, hair: 0x4a7aff, k: 0.8 }), late: k.folk(A, 0, 0, { kind: "frog", skin: 0x6ad0a0, coat: 0xe04a2a }),
};
const beard = who.grandpa.userData.head; box(beard, 0.3, 0.34, 0.1, 0, -0.06, 0.24, 0xffffff, 0.05);
const flame = who.candle.userData.head.children.slice(-2);          // the fire on the candle man
const yony = k.yony(A, 0, 0, { light: 12 }), skiff = k.boat(A, 0, 0, 0, 0xc0502a, 1), oars = [];
for (const s of [-1, 1]) { const o = G(skiff, s * 0.62, 0.62, -0.25); box(o, 0.08, 0.08, 2.6, 0, 0, 0.7, k.wood(0xd08a4a)); box(o, 0.3, 0.06, 0.6, 0, 0, 2.1, k.wood(0xd08a4a)); o.rotation.y = s * 1.35; oars.push([o, s]); }
const spare = G(skiff, 0, 0.55, -1.0), left = k.lantern(spare, 0, 0.12, 0, 0xff9a2a, 1.3, 8);
const paper = box(spare, 0.62, 0.04, 0.5, 0.0, 0.0, 0.75, M(0xfff0d0, { map: cv(256, 200, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 200); g.fillStyle = "#7a3a2a"; for (let i = 0; i < 5; i++) g.fillRect(28, 34 + i * 30, i == 4 ? 110 : 200, 8); }) }), 0.01);
paper.rotation.y = 0.3;

// ---------- the giant
const S = G(A), w = (i) => k.wood([0x8a3a6a, 0x5a2a8a, 0xb04a4a, 0x4a2a7a, 0xc0602a][((i % 5) + 5) % 5]);
const trunk = G(S);
for (let i = 0; i < 44; i++) {
  const y = -5 + (i % 15) * 0.98, q = y < 8 ? 0.78 + y * 0.022 : 1, l = (5.6 + rnd(i) * 3) * q, x = (rnd(i * 3) - 0.5) * 1.6;
  const m = box(trunk, l, 0.72, 1.1, x, y, -0.6 + rnd(i * 5) * 1.3, w(i), 0.1);
  m.rotation.z = (rnd(i * 7) - 0.5) * 0.34;
}
for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(trunk, 1.9, 0.72, 1.5, s * (2.9 + 0.25 * rnd(i)), 2.4 + i * 0.86, 1.5, w(i + 2), 0.1).rotation.z = s * (rnd(i * 4) - 0.5) * 0.3;
for (const y of [2.0, 9.4]) box(trunk, 7.0, 1.0, 1.6, 0, y, 1.6, w(1), 0.1);
box(trunk, 5, 7.2, 0.3, 0, 5.7, 0.85, 0x12041e, 0.05);
for (let i = 0; i < 3; i++) box(trunk, 2.7, 0.6, 2.4, 0.1 * (i - 1), 9.9 + i * 0.55, 0.5, w(i + 3), 0.1);
for (const [x, y, z, r, c, q] of [[-4.0, 10.2, 0.4, 0.35, 0x9a3a4a, 1.6], [4.0, 10.4, 0.2, -0.35, 0x7a2a8a, 1.6], [0.3, 0.4, 2.0, 0.12, 0xb0502a, 1.5]]) { const b = k.boat(trunk, 0, 0, 0, c, q); b.position.set(x, y + (y > 9 ? 0.9 : 0), z); b.rotation.order = "ZYX"; b.rotation.set(y > 9 ? Math.PI : 0.4, 1.57, r); }
for (let i = 0; i < 7; i++) box(trunk, 0.16, 2.4 + rnd(i) * 2.6, 0.16, -4.4 + i * 1.4, 0.6 + rnd(i * 3) * 2, 2.6, 0x1a6a5a, 0.05);      // seaweed
k.bake(trunk);
// the doors of his chest, and who is behind them
const doors = [-1, 1].map((s) => { const d = G(S, s * 2.35, 5.7, 2.35); for (let i = 0; i < 9; i++) box(d, 2.3, 0.74, 0.3, -s * 1.17, -3 + i * 0.76, 0.03 * rnd(i), w(i + (s > 0 ? 1 : 3)), 0.06); k.bake(d); return d; });
const inside = G(S, 0, 0, 1.75), sailors = [];
for (let r = 0; r < 3; r++) {
  box(inside, 4.6, 0.22, 1.5, 0, 2.5 + r * 2.15, 0, w(r), 0.04);
  for (let i = 0; i < 3; i++) {
    const f = k.folk(inside, -1.45 + i * 1.45, 0.15, { y: 2.62 + r * 2.15, k: 1.18, kind: [["frog", "fox", "mushroom"], ["candle", "owl", "fox"], ["mushroom", "candle", "frog"]][r][i], coat: [0xe04a2a, 0x2a6a5a, 0xff7ab0, 0x2a8ad0, 0xd0a01a, 0xb02a7a, 0x3aa05a, 0xd05a2a, 0x5a4ad0][r * 3 + i], hair: r ? 0xffa030 : 0x4a7aff });
    f.userData.at = f.position.y; sailors.push(f);
  }
}
const heart = k.halo(inside, 0, 5.4, 1.3, 12, 0xffa040, 0.55), heat = new T.PointLight(0xffa040, 0, 18, 1.2); heat.position.set(0, 5.6, 3.2); S.add(heat);
const head = G(S, 0, 13.0, 1.4), skull = G(head);
for (let i = 0; i < 9; i++) if (i < 1 || i > 2) box(skull, 4.7 - 0.14 * Math.abs(i - 4), 0.58, 3.6, 0, -1.9 + i * 0.52, 0, w(i), 0.1).rotation.y = 0.05 * (i % 2 ? 1 : -1);
for (let i = 1; i < 3; i++) box(skull, 4.4, 0.58, 3.2, 0, -1.9 + i * 0.52, -0.2, 0x12041e, 0.05);
for (const s of [-1, 1]) { box(skull, 1.5, 1.35, 0.3, s * 1.1, 0.5, 1.72, 0x08021a, 0.1); box(skull, 1.9, 0.42, 0.7, s * 1.15, 1.45, 1.8, w(4), 0.08).rotation.z = s * 0.13; }
box(skull, 0.4, 7, 0.4, 0, 5, -0.4, w(0), 0.08);
for (const [s, y, c] of [[-1, 4.9, 0xff3a6a], [1, 5.6, 0xff6a3a]]) { const f = new T.Mesh(new T.PlaneGeometry(3.4, 3.6, 6, 6), M(c, { side: 2, roughness: 1 })), v = f.geometry.attributes.position; for (let i = 0; i < v.count; i++) v.setZ(i, 0.5 * Math.sin(v.getX(i) * 1.6 + 1)); f.geometry.computeVertexNormals(); f.castShadow = true; at(f, s * 1.85, y, -0.3, skull).rotation.y = s * 0.3; }
k.bake(skull);
const jaw = G(head, 0, -1.55, 0.2); box(jaw, 4.2, 0.62, 3.5, 0, -0.35, 0.1, w(2), 0.1); for (let i = 0; i < 6; i++) box(jaw, 0.42, 0.45 + 0.3 * rnd(i), 0.3, -1.4 + i * 0.56, 0.1, 1.75, k.wood(0xffc8a0), 0.05); k.bake(jaw);
const eyeM = glow(0x4affe8, 4), eyes = [-1, 1].map((s) => [box(head, 0.8, 0.8, 0.3, s * 1.08, 0.48, 1.86, eyeM, 0.1), k.halo(head, s * 1.08, 0.48, 2.25, 5, 0x3affe0, 0.85)]);
eyes.forEach(([a]) => (a.castShadow = false));
// arms that reach for a point
const arms = [-1, 1].map((s) => {
  const bone = (l, n) => { const b = G(S); for (let i = 0; i < 4; i++) box(b, 0.85, l + 0.6, 0.85, (i % 2 - 0.5) * 0.62, 0.15 * (rnd(i + n) - 0.5), ((i >> 1) - 0.5) * 0.62, w(i + n), 0.1).rotation.y = i; return k.bake(b); };
  const hand = G(S), fingers = [];
  box(hand, 3.0, 0.7, 2.9, 0, 0, 1.3, w(1 + s), 0.15);
  for (let i = 0; i < 4; i++) { const f = G(hand, -1.13 + i * 0.75, 0, 2.7); box(f, 0.6, 0.6, 1.3, 0, 0, 0.6, w(i), 0.1); const e = G(f, 0, 0, 1.2); box(e, 0.52, 0.52, 1.1, 0, 0, 0.5, w(i + 1), 0.1); fingers.push([f, e]); }
  const th = G(hand, -s * 1.5, 0, 0.9); th.rotation.y = -s * 0.8; box(th, 0.62, 0.62, 1.7, 0, 0, 0.8, w(3), 0.1);
  return { s, a: bone(5, 1 + s), b: bone(6, 3 + s), hand, fingers, l: [5.2, 6.4] };
});
const put = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); };
function reach(arm, to, flat, curl = 0.35) {
  const p = V(arm.s * 4.2, 10.0, 0.6), h = V(...to), d = h.clone().sub(p), n = Math.min(d.length(), arm.l[0] + arm.l[1] - 0.05), [a, b] = arm.l;
  d.normalize(); h.copy(p).add(d.clone().multiplyScalar(n));
  const x = (a * a - b * b + n * n) / (2 * n), y = Math.sqrt(Math.max(0, a * a - x * x)), pole = V(arm.s, -0.7, -0.5);
  pole.sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
  const e = p.clone().add(d.clone().multiplyScalar(x)).add(pole.multiplyScalar(y));
  put(arm.a, p, e); put(arm.b, e, h);
  arm.hand.position.copy(h);
  arm.hand.rotation.set(flat ? 0 : 1.25, flat ? -arm.s * 0.1 : 0, 0);
  for (const [f, g] of arm.fingers) f.rotation.x = flat ? -curl : curl * 0.6, g.rotation.x = flat ? -curl * 1.4 : curl;
}
// ---------- the boats of the morning
const fleet = G(A);
for (let i = 0; i < 26; i++) k.boat(fleet, -15 + (i % 13) * 2.5, -11.5 - ((i / 13) | 0) * 5.4, (rnd(i) - 0.5) * 0.16, [0xc0402a, 0x2a8a9a, 0xd08a2a, 0x8a3a9a, 0x3a9a5a][i % 5], 0.98);
k.bake(fleet); fleet.position.y = 0.13;
const things = [who.fox, who.owl, who.candle, who.frog, who.mush, who.grandpa, who.sister, who.late];

// ---------- water with everything upside down in it
A.updateMatrixWorld(true);
const B = A.clone(); B.scale.y = -1; sc.add(B);
const pairs = [], a0 = [], b0 = []; A.traverse((o) => a0.push(o)); B.traverse((o) => { b0.push(o); if (o.isLight) o.intensity = 0; o.castShadow = false; });
a0.forEach((o, i) => i && pairs.push([o, b0[i]]));
const sea = k.water(sc, 0x3a14a0); sea.position.z = -20;
const flies = G(sc); k.fireflies(flies, 60, [16, 0.8, 11, 6, -46], 0x5affe8, 0.4);
const fog = G(sc); k.mist(fog, 18, 0.5, -6, -60, 0xff6ad0, 0.2);
const drops = G(sc); for (let i = 0; i < 70; i++) k.halo(drops, 0, 0, 0, 0.16 + rnd(i) * 0.24, 0x9ae8ff, 0.95);
function splash(x, z, u, size = 1) {
  drops.visible = u > 0 && u < 2.2;
  if (drops.visible) drops.children.forEach((d, i) => { const a = i * 2.4, q = (1.5 + 3.5 * rnd(i * 3)) * size, up = (5 + 7 * rnd(i * 5)) * size, y = up * u - 7 * u * u; d.position.set(x + Math.cos(a) * (1.6 * size + q * u), Math.max(-1, y), z + Math.sin(a) * (1.6 * size + q * u)); d.visible = y > 0; });
}
const lightRays = G(sc), ray = new T.Mesh(new T.CylinderGeometry(0.3, 5, 60, 24, 1, true).translate(0, -30, 0).rotateX(Math.PI / 2 - 0.0), new T.MeshBasicMaterial({ color: 0xffd070, transparent: true, opacity: 0.22, alphaMap: cv(4, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#fff"); q.addColorStop(0.75, "#000"); g.fillStyle = q; g.fillRect(0, 0, 4, 256); }), blending: T.AdditiveBlending, depthWrite: false, side: 2, fog: false }));
lightRays.position.set(LH[0], 9.5, LH[1]); lightRays.add(ray);

// ---------- the pictures, one after another
const set = (o, x, y, z, ry = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); };
const D = 0.95, PI = Math.PI;
export const SHOTS = [
  // 0 nobody takes a boat out after dark
  { n: "bay", from: [[4.2, 2.3, -12.6], [3.4, 2.0, -13.6]], look: [0, 1.5, -20], fov: 54, sfx: ["sea", ["wave", 0.85], ["splash", 0.95], ["creak", 1.2], ["splash", 2.1, 0.8]] },
  // 1 every boat that ever sank here came back
  { n: "rise", on: 1, from: [[-3.2, 1.0, -9], [-2.6, 1.3, -12]], look: [[0, 1.6, -30], [0, 6.0, -34]], fov: 60, sfx: [["rumble", 0.2, 0.8], ["wave", 0.7], ["creak", 1.6]] },
  { n: "face", on: 2, word: "all", from: [[5.5, 6, -24], [3.0, 8.6, -21]], look: [[0, 11, -38], [0, 12.6, -38]], fov: 62, sfx: [["low", 0], ["creak", 0.5]], mood: "big" },
  // 3 tall as a mountain
  { n: "tall", on: 3, from: [[-5.6, 1.1, -7], [-3.4, 1.3, -10]], look: [[0, 8, -34], [0, 9.6, -34]], fov: 66, mood: "big", sfx: [["creak", 0.6, 0.7]] },
  { n: "planks", on: 3, word: "made", from: [[-7, 12, -20], [5, 9, -20]], look: [[-1.5, 11, -36], [1.5, 6.5, -36]], fov: 48, mood: "big", sfx: [["creak", 0.2], ["creak", 1.1, 0.6]] },
  // 4 one step closer
  { n: "step", on: 4, from: [2.2, 2.6, 5.4], look: [0, 6.2, -20], fov: 58, mood: "big", sfx: [["stomp", 1.0], ["wave", 1.1]] },
  // 5 the bell, the window, the candle
  { n: "bell", on: 5, from: [[-3.2, 2.3, -1.6], [-3.6, 2.3, -1.0]], look: [-5.0, 2.45, 2.6], fov: 50, sfx: [["bell", 0.75], ["bell", 1.45], ["bell", 2.15]] },
  { n: "owl", on: 5, word: "owl", at: -0.15, from: [[-1.6, 2.7, 5.0], [-1.2, 2.7, 5.5]], look: [-0.5, 2.6, 8.4], fov: 46, sfx: [["slam", 0.82, 0.6], ["owl", 0.1, 0.6]] },
  { n: "candle", on: 5, word: "candle", at: -0.25, from: [[3.9, 2.3, -0.2], [3.5, 2.3, 0.3]], look: [2.6, 2.1, 3.0], fov: 46, sfx: [["puff", 1.35]] },
  // 6 a stranger on the dock
  { n: "arrive", on: 6, from: [[0.3, 1.25, -7.4], [0.2, 1.5, -5.2]], look: [[0, 2.6, 4], [0, 2.3, 3]], fov: 48, sfx: [["steps", 0.2], ["steps", 1.7]] },
  { n: "hello", on: 6, word: "his", from: [[0.9, 2.35, -2.7], [0.6, 2.3, -2.2]], look: [0.02, 2.2, 0.3], fov: 42, sfx: [["chime", 0.1]] },
  // 7 the frog warns him
  { n: "point", on: 7, from: [[-1.9, 3.3, 1.9], [-1.5, 3.2, 1.5]], look: [0.8, 1.5, -4.5], fov: 54 },
  { n: "frog", on: 7, word: "the", from: [[1.5, 2.2, -4.9], [1.2, 2.2, -4.4]], look: [0.1, 2.0, -2.6], fov: 46, sfx: [["low", 0.4, 0.5]] },
  // 8 always smiling
  { n: "smile", on: 8, from: [[-1.0, 2.25, -5.9], [-0.5, 2.25, -5.0]], look: [0.02, 2.2, -2.7], fov: 42 },
  // 9 rowing
  { n: "row", on: 9, from: [[4.5, 2.0, -15], [3.6, 1.7, -21]], look: [[0, 1.2, -13], [0, 1.1, -18]], fov: 50, sfx: [["row", 0.1], ["row", 1.3]] },
  { n: "quiet", on: 9, word: "too", at: -0.2, from: [[0, 17, -26.5], [0, 14, -26.5]], look: [0, 0, -27.3], fov: 46, mood: "hush" },
  // 10 the hand
  { n: "hand", on: 10, from: [[5.2, 1.5, -20.5], [6.4, 3.0, -20]], look: [[-0.6, 1.2, -28], [-1, 4.4, -29]], fov: 58, mood: "big", sfx: [["rumble", 0.1], ["wave", 0.8], ["splash", 0.9]] },
  // 11 higher and higher
  { n: "lift", on: 11, from: [[4.4, 4.6, -20], [5.2, 10.6, -19.5]], look: [[-1.2, 5.2, -30], [-0.8, 11.6, -32]], fov: 56, mood: "big", sfx: [["creak", 0.3], ["creak", 1.5]] },
  { n: "eyes", on: 11, word: "all", from: [[-5.4, 13.6, -22.2], [-4.4, 13.8, -23.0]], look: [[-0.2, 12.3, -34], [0, 12.7, -34]], fov: 54, mood: "big", sfx: [["low", 0.2]] },
  // 12 he held up his lantern
  { n: "brave", on: 12, from: [[-0.2, 12.0, -33.6], [-0.5, 12.1, -33.0]], look: [-1.4, 11.75, -28.6], fov: 46, mood: "hush", sfx: [["chime", 1.5]] },
  { n: "chest", on: 12, word: "and", from: [[2.2, 8.6, -20.5], [1.0, 7.0, -21.5]], look: [[0, 6.6, -37], [0, 5.9, -37]], fov: 52, mood: "warm", sfx: [["creak", 0.1], ["magic", 0.8]] },
  // 13 every sailor
  { n: "sailors", on: 13, from: [[-1.8, 6.4, -25.2], [0.4, 5.8, -26.6]], look: [[0, 5.8, -36], [0, 5.5, -36]], fov: 46, mood: "warm" },
  { n: "wave", on: 13, word: "standing", from: [[1.5, 5.7, -30.6], [0.7, 5.6, -30.9]], look: [0, 5.6, -36], fov: 44, mood: "warm", sfx: [["choir", 0.3]] },
  // 14 he caught them
  { n: "kind", on: 14, from: [[3.6, 12.6, -26.5], [2.6, 13.4, -27.4]], look: [0, 13.0, -36], fov: 50, mood: "warm" },
  // 15 a hundred years; the lights go off
  { n: "years", on: 15, from: [[9, 5, -13], [7, 5, -11]], look: [[-1, 6.5, -30], [-1, 6.5, -28]], fov: 66, mood: "warm", sfx: [["sea", 0]] },
  { n: "off", on: 15, word: "every", from: [[-2.5, 7, -21], [-2.0, 7.2, -23]], look: [0.6, 4.4, 8], fov: 58, mood: "hush", sfx: [["click", 1.4], ["click", 1.75], ["click", 2.1], ["click", 2.45], ["powerdown", 2.5, 0.5]] },
  // 16 he lifts the lantern
  { n: "turn", on: 16, from: [[-2.6, 13.1, -22.6], [-2.2, 13.3, -22.0]], look: [[-1.5, 11.8, -29], [-1.4, 12.2, -30]], fov: 50, mood: "warm", sfx: [["magic", 1.7]] },
  // 17 the town lights up
  { n: "on", on: 17, from: [[1.6, 4.6, -17], [1.2, 5.0, -13]], look: [0.4, 4.2, 9], fov: 60, mood: "warm", sfx: [["click", 0.25], ["click", 1.25], ["chime", 1.95], ["choir", 2.0]] },
  // 18 the last step, and he kneels
  { n: "last", on: 18, from: [[-6.0, 2.3, 0.6], [-5.0, 2.5, 1.6]], look: [[0, 8, -20], [0, 6.8, -18]], fov: 64, mood: "warm", sfx: [["stomp", 0.9], ["wave", 1.0]] },
  { n: "kneel", on: 18, word: "knelt", at: -0.3, from: [[0.6, 4.9, 1.4], [0.2, 4.4, 0.6]], look: [[0, 4.6, -13], [0, 3.6, -13]], fov: 64, mood: "warm", sfx: [["creak", 0.1], ["splash", 0.7, 0.6]] },
  // 19 who came home
  { n: "grandpa", on: 19, from: [[-1.5, 2.3, -6.0], [-1.1, 2.3, -5.6]], look: [0.06, 1.85, -2.5], fov: 48, mood: "warm" },
  { n: "sister", on: 20, at: -0.1, from: [[1.6, 2.1, -5.9], [1.2, 2.1, -5.5]], look: [0.08, 1.75, -2.5], fov: 48, mood: "warm" },
  { n: "late", on: 21, from: [[-1.2, 2.2, -5.4], [-0.6, 2.2, -4.9]], look: [0.1, 2.0, -2.4], fov: 46, mood: "warm", sfx: [["ribbit", 1.9]] },
  // 20 the morning
  { n: "morning", on: 22, at: -0.25, fade: 0.5, day: 1, from: [[-5, 6.4, 4], [-2.5, 7.4, 5]], look: [[1, 1.2, -16], [0.5, 1.4, -18]], fov: 62, mood: "day", sfx: [["gulls", 0.4], ["sea", 0.2]] },
  // 21 one boat is still out there
  { n: "alone", on: 23, day: 1, from: [[3.4, 2.4, -39], [2.6, 2.6, -41.5]], look: [0, 0.9, -48], fov: 48, mood: "day" },
  { n: "note", on: 23, word: "only", from: [[0.7, 3.0, -46.6], [0.5, 2.6, -46.9]], look: [-0.2, 0.62, -48.5], fov: 44, mood: "hush", day: 1, sfx: [["chime", 0.3]] },
  // 22 one sailor is still missing
  { n: "end", on: 24, day: 1, from: [[0.35, 1.6, -45.6], [0.5, 1.9, -43.2]], look: [[0, 1.0, -49], [0, 3.8, -60]], fov: 52, mood: "hush", y: 1430, sfx: [["low", 2.6, 0.9]] },
];
const lerp = (a, b, q) => a.map((x, i) => mix(x, b[i], q));
export function pose(s, t, u, e, d) {
  const n = s.n, noon = !!s.day;
  let gz = -38, gy = 0, gx = 0, turn = 0, seen = !noon, chest = 0, nod = 0.12, tilt = 0, L = [-6.2, 2.2, 5.0], R = [6.2, 2.2, 5.0], flatL = 0, flatR = 0, eye = 1, mouth = 0.05, town = 1, bright = 0, shake = 0, near = [0, -14], raise = 0, wet = -1, wetAt = [0, -29, 1];
  for (const q of things) q.visible = false;
  yony.visible = skiff.visible = spare.visible = fleet.visible = false; flame.forEach((f) => (f.visible = true)); left.visible = true;
  const bob = 0.05 * Math.sin(t * 1.5), sway = 0.03 * Math.sin(t * 1.1);
  const inBoat = (x, y, z, ry, turnY = 0) => { set(skiff, x, y + bob + (y < 0.05 && y > -1 ? 0.13 : 0), z, ry); skiff.rotation.z = sway; const f = V(0, 0.12, 0.25).applyAxisAngle(UP, ry); set(yony, x + f.x, y + bob + 0.1, z + f.z, ry + turnY); yony.rotation.z = sway; };
  const swing = (o, k = 1) => { o.userData.head.rotation.z = 0.04 * k * Math.sin(t * 1.7 + o.position.x * 3); };
  const wav = (o, a) => (o.userData.right.rotation.set(0, 0, 2.6 + 0.35 * Math.sin(t * 7 + a)));
  who.fox.userData.right.rotation.set(0, 0, 0.12); yony.userData.head.rotation.set(0, 0, 0);
  oars.forEach(([o, q]) => { o.rotation.x = 0.35; o.rotation.y = q * 1.35; });
  let low = 0, only = 0, curl = 0.35; paper.visible = true; oars.forEach(([o]) => (o.visible = true)); shut.forEach(([o, q]) => (o.rotation.y = -q * 2.6)); trunk.visible = head.visible = true;
  if (n == "bay") {      // a hand takes a boat (the frog in it is the one who comes home late for dinner)
    gz = -29.6; gy = -12; only = 1; flatL = 1; near = [0, -20]; const up = sm(0.75, 1.35, u), dn = sm(1.95, 3.0, u), y = mix(mix(-4, -0.1, up), -6, dn); L = [0, y + 12, 8.2]; curl = mix(0.3, 1.05, sm(1.2, 1.8, u));
    const h = Math.max(-5, y + 0.45 - 0.3 * (1 - up)); inBoat(0, dn > 0 ? h : Math.max(0, h), -20, 0); yony.visible = false; skiff.rotation.z += 0.1 * Math.sin(u * 8) * up; set(who.late, 0, skiff.position.y + 0.1, -20, 0.45); who.late.userData.left.rotation.set(0, 0, -2.6 - 0.3 * Math.sin(u * 10)); spare.visible = true; paper.visible = false;
    wet = u > 2.1 ? u - 2.1 : u - 0.85; wetAt = [0, -20, 1.2]; shake = 0.3 * up * (1 - dn);
  }
  if (n == "rise") { gy = mix(-19, -2.5, sm(0.35, 2.7, u)); eye = sm(1.5, 2.2, u); shake = 0.25; near = [0, -34]; wet = u - 0.7; wetAt = [0, -36, 2.6]; }
  if (n == "face") { nod = mix(0.45, 0.1, sm(0, 1.2, u)); mouth = 0.4 * sm(0.4, 1.2, u); near = [0, -34]; shake = 0.1; }
  if (n == "tall") { near = [0, -30]; nod = 0.25; inBoat(-4.6, 0, -13.5, 0.4); yony.visible = false; }
  if (n == "planks") { near = [0, -34]; tilt = 0.2 * Math.sin(u); }
  if (n == "step") { gz = mix(-46, -38, sm(0.2, 1.15, u)); gy = 0.9 * Math.sin(PI * clamp((u - 0.2) / 0.95)); shake = Math.max(0, 1 - Math.abs(u - 1.25) * 1.7); set(who.fox, -1.5, D, 1.6, PI); set(who.candle, 0.1, D, 1.2, PI); set(who.owl, 1.3, D, 1.7, PI); for (const q of [who.fox, who.candle, who.owl]) q.position.y += 0.22 * Math.max(0, Math.sin(PI * clamp((u - 1.15) / 0.35))); near = [0, -4]; }
  if (n == "bell") { set(who.fox, -4.5, D, 2.5, PI + 0.55); const q = Math.sin((u - 0.4) * 9) * sm(0.2, 0.6, u); who.fox.userData.right.rotation.set(-0.3, 0, 2.7 + 0.22 * q); ding.rotation.z = 0.5 * q; who.fox.userData.head.rotation.y = 0.35 * Math.sin(u * 2.4); near = [-5, 1]; }
  else ding.rotation.z = 0;
  if (n == "owl") { near = [0, 8]; set(who.owl, -0.5, 1.37, 8.62, PI); who.owl.userData.head.rotation.y = 0.5 * Math.sin(u * 3.5) * (1 - sm(0.4, 0.6, u)); const q = sm(0.6, 0.86, u); shut.forEach(([o, h]) => (o.rotation.y = -h * 2.6 * (1 - q))); }
  if (n == "candle") { set(who.candle, 2.6, D, 3.0, PI + 0.25); const p = sm(0.75, 1.2, u), f = u < 1.42; who.candle.userData.head.rotation.set(-0.3 * p * (1 - sm(1.4, 1.6, u)), 0, 0); flame.forEach((q) => (q.visible = f)); if (!f) wet = -1; near = [2, 2]; }
  if (n == "arrive") { const z = mix(5.4, 0.3, clamp(u / d)); set(yony, 0, D + 0.05 * Math.abs(Math.sin(u * 6)), z, PI); near = [0, 0]; }
  if (n == "hello") { set(yony, 0, D, 0.3, PI - 0.35); yony.userData.head.rotation.set(-0.05, 0.12 * Math.sin(u), 0.12 * sm(0.3, 0.8, u)); near = [0, 0]; }
  if (n == "point" || n == "frog" || n == "smile") {
    set(yony, 0.35, D, -2.7, n == "point" ? PI - 0.5 : n == "frog" ? -PI / 2 : PI - 0.1); set(who.frog, -0.75, D, n == "point" ? -1.7 : -2.6, n == "point" ? PI - 0.7 : PI - 0.35); set(skiff, 2.6, bob, -6.0, 0.15); near = [0, -4];
    if (n == "point") { yony.userData.left.rotation.set(-1.45, 0, -0.35); } else yony.userData.left.rotation.set(0, 0, -0.12);
    if (n == "frog") { yony.visible = false; who.frog.userData.head.rotation.set(0, 0.3 * Math.sin(u * 5.5) * sm(0.2, 0.5, u), 0); wav(who.frog, 0); who.frog.position.x = 0.1; }
    if (n == "smile") { who.frog.visible = false; yony.position.x = 0.05; yony.userData.head.rotation.set(0, 0.1 * Math.sin(u * 1.3), 0.16 * Math.sin(u * 1.9)); }
  }
  if (n == "row") { inBoat(0, 0, mix(-13, -19, u / d), 0, PI); const q = u * 5.2; oars.forEach(([o, k]) => { o.rotation.y = k * (1.35 + 0.45 * Math.sin(q)); o.rotation.x = 0.3 + 0.16 * Math.cos(q); }); near = [0, -18]; seen = true; gz = -52; }
  if (n == "quiet") { inBoat(0, 0, -27, 0, PI); near = [0, -27]; gz = -38; only = 1; gz = -36.6; gy = -12; L = [0, 12 + mix(-3.2, -0.75, e), 8.2]; flatL = 1; curl = 0.1; }
  const palm = (y, x = -1.5, z = 8.2) => { L = [x, y, z]; flatL = 1; inBoat(gx + x, gy + y + 0.42, gz + z + 1.5, 0, PI); };
  if (n == "hand") { gy = -1; const y = mix(-4.2, 5.4, sm(0.75, d, u) ** 1.2); L = [-1.5, y, 8.2]; flatL = 1; const b = Math.max(0, y - 1 + 0.42); inBoat(-1.5, b, -28.3, 0, PI); skiff.rotation.z += 0.12 * Math.sin(u * 9) * (1 - sm(1, 2, u)); wet = u - 0.85; wetAt = [-1.5, -28.5, 1.3]; near = [-1, -30]; shake = 0.35 * (1 - sm(1.2, 2.2, u)); nod = 0.5; }
  if (n == "lift") { palm(mix(4.6, 10.2, e)); near = [0, -32]; nod = mix(0.6, 0.12, e); }
  if (n == "eyes" || n == "brave" || n == "chest" || n == "turn" || n == "kind" || n == "sailors" || n == "wave") { palm(10.2 + 0.08 * Math.sin(t)); near = [0, -33]; nod = 0.16; tilt = 0.06 * Math.sin(t * 0.9); }
  if (n == "eyes") { mouth = 0.1; yony.userData.head.rotation.x = -0.3; }
  if (n == "brave") raise = sm(1.2, 2.0, u);
  if (n == "chest") { raise = 1; chest = sm(0.15, 1.4, u); nod = 0.35; palm(10.2, -4.6, 7.4); }
  if (n == "sailors" || n == "wave") { chest = 1; skiff.visible = yony.visible = false; L = [-5.6, 9, 6]; flatL = 0; }
  if (n == "kind") { chest = 1; raise = 0.6; tilt = 0.16; palm(8.6, -4.6, 7.4); eye = 0.8 + 0.2 * Math.sin(t * 2); if (u % 2.6 > 1.2 && u % 2.6 < 1.36) eye = 0; }
  if (n == "years") { gz = mix(-36, -30, sm(0, d, u)); gy = 0.4 * Math.abs(Math.sin(u * 1.6)); chest = 1; R = [7.2, 3.4, 7]; flatR = 1; L = [-7.2, 3.4, 7]; flatL = 1; nod = 0.2; near = [0, -28]; }
  if (n == "off") { seen = false; town = -1; near = [0, 0]; }
  if (n == "turn") { palm(10.2); curl = -0.15; town = 0; chest = 0; yony.rotation.y = mix(PI, 0.12, sm(0.1, 1.0, u)); raise = sm(1.3, 2.2, u); }
  if (n == "on") { seen = false; near = [0, 0]; town = 2; set(who.fox, -3.2, D, 3.4, PI); set(who.owl, 2.6, D, 3.2, PI); set(who.candle, 1.0, D, 2.4, PI); set(who.mush, -1.4, D, 2.6, PI); for (const q of [who.fox, who.owl, who.candle, who.mush]) if (u > 1.9) wav(q, q.position.x); }
  if (n == "last") { chest = 0; bright = 1; gz = mix(-28, -20, sm(0.2, 1.1, u)); gy = 0.8 * Math.sin(PI * clamp((u - 0.2) / 0.9)) - 1; shake = 0.7 * Math.max(0, 1 - Math.abs(u - 1.2) * 1.7); R = [5.4, 5.6, 8]; flatR = 1; L = [-5.4, 5.6, 8]; flatL = 1; near = [0, -14]; nod = 0.4; set(who.fox, -3.0, D, 1.9, PI); set(who.owl, -1.7, D, 1.7, PI); }
  if (n == "kneel") { bright = 1; gz = -20; const q = sm(0, 1.3, u); gy = mix(-1, -6.2, q); curl = 0.05; R = [2.3, mix(8, 6.7, q), 9.6]; flatR = 1; L = [-2.3, mix(8, 6.7, q), 9.6]; flatL = 1; nod = 0.5; near = [0, -13]; eye = 0.7; const y = gy + mix(8, 6.7, q) + 0.36; if (y < 8) { set(who.grandpa, -2.5, y, -8.9, 0.3); set(who.sister, -1.55, y, -8.7, 0.1); set(who.late, 2.2, y, -8.8, -0.2); wav(who.late, 1); wav(who.grandpa, 0); } }
  if (n == "grandpa" || n == "sister" || n == "late") {
    bright = 1; near = [0, -4]; gz = -19; gy = -5; seen = false;
    const a = who[n], b = { grandpa: who.fox, sister: who.mush, late: who.candle }[n], j = 0.12 * Math.abs(Math.sin(u * 6));
    if (n == "late") { set(a, 0.05, D, -2.5, PI - 0.05); a.userData.head.rotation.set(0.12 * sm(1.0, 1.4, u), 0.25 * Math.sin(u * 2.2), 0); a.userData.right.rotation.set(-0.4, 0, 2.5 + 0.12 * Math.sin(u * 8) ); }
    else { set(a, 0.62, D + (n == "sister" ? j : 0), -2.5, PI + 0.75 - PI * 0.0); set(b, -0.45, D + j * 0.7, -2.5, PI - 0.75); for (const q of [a, b]) for (const m of ["left", "right"]) q.userData[m].rotation.set(-1.25, 0, 0); }
  } else for (const q of [who.grandpa, who.sister, ...(n == "bay" ? [] : [who.late]), who.fox, who.mush, who.candle]) { q.userData.left.rotation.set(0, 0, -0.12); if (!["bell", "on", "kneel", "frog"].includes(n)) q.userData.right.rotation.set(0, 0, 0.12); }
  if (n == "morning") { fleet.visible = true; near = [0, -8]; set(who.fox, -0.6, D, -6.6, PI); set(who.mush, 0.5, D, -7.0, PI); set(who.frog, 0.2, D, -4.4, PI); set(who.owl, -0.4, D, -2.4, PI); }
  if (n == "alone" || n == "note" || n == "end") { set(skiff, 0, bob + 0.13, -48, 0.35); skiff.rotation.z = sway; spare.visible = true; oars.forEach(([o]) => (o.visible = n == "alone")); near = [0, -48]; if (n == "end") { const q = sm(1.9, 3.2, u); seen = q > 0; gz = -80; gy = mix(-24, -10.6, q); eye = q; near = [0, -52]; nod = 0.1; wet = -1; } }
  for (const q of things) if (q.visible) swing(q);

  // the giant
  S.visible = seen;
  S.position.set(gx, gy, gz); S.rotation.set(0, turn, 0);
  head.rotation.set(nod, tilt, tilt * 0.4); jaw.rotation.x = mouth;
  if (only) trunk.visible = head.visible = false; doors.forEach((q) => (q.visible = !only)); arms[1].a.visible = arms[1].b.visible = arms[1].hand.visible = !only;
  reach(arms[0], L, flatL, curl); reach(arms[1], R, flatR, curl);
  doors.forEach((q, i) => (q.rotation.y = (i ? 1 : -1) * 2.0 * chest));
  inside.visible = chest > 0.02; heart.material.opacity = 0.5 * chest; heat.intensity = seen ? 20 * chest : 0;
  sailors.forEach((f, i) => { f.position.y = f.userData.at + 0.05 * Math.abs(Math.sin(t * 3 + i)); f.userData.right.rotation.set(0, 0, (i % 2 ? 2.7 : 0.5) + (i % 2 ? 0.3 * Math.sin(t * 7 + i) : 0)); f.userData.left.rotation.set(0, 0, -(i % 2 ? 0.4 : 2.7 + 0.3 * Math.sin(t * 6 + i))); f.userData.head.rotation.z = 0.08 * Math.sin(t * 2 + i); });
  eyeM.emissiveIntensity = 1.7 * eye; eyes.forEach(([a, h]) => { h.material.opacity = 0.85 * eye; a.scale.y = eye < 0.05 ? 0.12 : 1; });
  // Yony's lantern
  const up = mix(1.37, 2.75, raise), lan = yony.userData.lantern;
  yony.userData.right.rotation.z = up; lan.rotation.z = -up; const hang = mix(-0.36, 0.3, raise); lan.position.set(hang * Math.sin(up), -0.5 + hang * Math.cos(up), 0.02);
  lan.children.forEach((q) => { if (q.isLight) q.intensity = 12 + 26 * raise; if (q.isSprite) q.scale.setScalar(2 + 5 * raise); });
  // the lights of the town
  const lit = (i) => (noon ? 0.15 : town == 1 ? (n == "owl" && i == 1 ? (u < 0.86 ? 1 : 0.02) : 1) : town == 0 ? 0 : town == -1 ? (u < 1.35 + (i % 4) * 0.35 ? 1 : 0.02) : i == 1 ? sm(0.2, 0.35, u) : i == 0 ? sm(1.2, 1.35, u) : sm(1.9 + (i % 5) * 0.1, 2.05 + (i % 5) * 0.1, u)) * (1 + 0.4 * bright);
  homes.forEach((h, i) => { h.glass.emissiveIntensity = 1.05 * lit(i); h.glass.color.setHex(lit(i) < 0.1 ? 0x1a0a2a : 0xffa030); h.halo.material.opacity = 0.32 * lit(i); });
  const all = lit(4), l2 = lit(7);
  lamps.forEach((l) => l.children.forEach((q) => { if (q.isSprite) q.material.opacity = 0.75 * all; }));
  lamp.emissiveIntensity = 1.6 * l2; beam.material.opacity = 0.9 * l2;
  lightRays.visible = !noon && (bright > 0 || town == 2) && l2 > 0.5; lightRays.rotation.set(0.05, 0.12 + 0.25 * Math.sin(t * 0.8), 0);
  warm.intensity = noon ? 0 : 26 * all * (1 + bright);
  for (const [a, b] of pairs) { b.visible = a.visible; if (a.visible) { b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); } }
  // the light follows whatever the shot is about
  night.visible = !noon; day.visible = noon; theMoon.visible = !noon; sunny.visible = noon; flies.visible = !noon; fog.visible = true;
  flies.children.forEach((q, i) => (q.position.x += 0.004 * Math.sin(t * 0.9 + i)));
  const back2 = (s.look[1]?.[2] ?? s.look[2]) > (s.from[1]?.[2] ?? s.from[2]);         // looking at the town
  key.color.setHex(noon ? 0xffc070 : 0xff5ac8); key.intensity = noon ? 4 : 3.2;
  key.position.set(near[0] + 20, noon ? 18 : 22, near[1] + (back2 ? -16 : noon ? -22 : 8)); key.target.position.set(near[0], 4, near[1]);
  const wide = near[1] < -20 || n == "last" || n == "kneel" || n == "step" ? 18 : 11;
  if (key.shadow.camera.right != wide) { Object.assign(key.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide }); key.shadow.camera.updateProjectionMatrix(); }
  hemi.color.setHex(noon ? 0xbfeaff : 0xc8a0ff); hemi.groundColor.setHex(noon ? 0x8a5a4a : 0x2a1a5a); hemi.intensity = noon ? 1.1 : 0.9;
  front.color.setHex(noon ? 0xfff0d8 : 0xe8c8ff); front.intensity = noon ? 1.2 : 1.35;
  const f = Array.isArray(s.from[0]) ? lerp(s.from[0], s.from[1], e) : s.from, l = Array.isArray(s.look[0]) ? lerp(s.look[0], s.look[1], e) : s.look;
  front.position.set(f[0] - 7, f[1] + 7, f[2] + (back2 ? -3 : 3)); front.target.position.set(...l);
  sc.fog.color.setHex(noon ? 0xf0a060 : 0x3a0a7a); sc.fog.near = noon ? 24 : 16; sc.fog.far = noon ? 140 : 92;
  sea.material.color.setHex(noon ? 0x0a8aa8 : 0x3a14a0); sea.userData.move(t);
  splash(wetAt[0], wetAt[1], wet, wetAt[2]);
  return { shake, glow: noon ? 0.2 : 0.36, edge: noon ? 0.4 : 0.6 };
}

// the reflection first (only what is under the water), then the world over it
const under = [new T.Plane(V(0, -1, 0), 0)];
export function render(gl) {
  const cam = arguments[2], add = [flies, fog, drops, lightRays], was = add.map((o) => o.visible);
  gl.autoClear = false; gl.clear();
  A.visible = sea.visible = false; add.forEach((o) => (o.visible = false)); B.visible = true; gl.clippingPlanes = under; gl.shadowMap.autoUpdate = false;
  gl.render(sc, cam);
  A.visible = sea.visible = true; add.forEach((o, i) => (o.visible = was[i])); B.visible = false; gl.clippingPlanes = []; gl.shadowMap.autoUpdate = true;
  gl.render(sc, cam);
}
