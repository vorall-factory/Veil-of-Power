// What the towns of YONY are built from: wood, water, trees, boats, horses, houses, lanterns, people. OWNER RULE: deep colors, never pale.
import { T, sc, M, rb, at, cv, rnd } from "./core.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export const G = (p, x = 0, y = 0, z = 0) => at(new T.Group(), x, y, z, p);
export const box = (p, w, h, d, x, y, z, m, r = 0.02) => at(rb(w, h, d, r, m.isMaterial ? m : keep("p" + m, () => M(m, { roughness: 0.75 })), 2), x, y, z, p);
export const glow = (c, k = 3) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 });
const grain = (dark, light) => cv(256, 512, (g) => {
  g.fillStyle = light;
  g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = dark;
    g.globalAlpha = 0.12 + 0.35 * rnd(i);
    g.lineWidth = 1 + 3 * rnd(i * 3);
    g.beginPath();
    const x = rnd(i * 7) * 256;
    g.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 32) g.lineTo(x + 5 * Math.sin(y * 0.02 + x * 0.03), y);
    g.stroke();
  }
});
const spots = (base, dots, n = 500) => cv(256, 256, (g) => {
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) {
    g.fillStyle = dots[i % dots.length];
    g.globalAlpha = 0.35;
    g.fillRect(rnd(i) * 256, rnd(i * 5) * 256, 3 + 14 * rnd(i * 3), 3 + 8 * rnd(i * 9));
  }
});
const kept = {}, keep = (k, f) => (kept[k] ||= f());
export const wood = (c = 0x8a4b22) => keep("w" + c, () => M(c, { map: keep("wood", () => grain("#2a1206", "#ffffff")), roughness: 0.85 }));
export const stone = (c = 0x6a6f8c) => keep("s" + c, () => M(c, { map: keep("stone", () => spots("#ffffff", ["#777", "#bbb", "#444"])), roughness: 0.95 }));
export const moss = (c = 0x2f8f3a) => keep("m" + c, () => M(c, { map: keep("moss", () => spots("#ffffff", ["#8a8", "#565", "#dfd"], 700)), roughness: 1 }));
// a soft round light that is added to the picture
const haloMap = cv(256, 256, (g) => {
  const q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  q.addColorStop(0, "rgba(255,255,255,1)");
  q.addColorStop(0.18, "rgba(255,255,255,.55)");
  q.addColorStop(0.5, "rgba(255,255,255,.14)");
  q.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = q;
  g.fillRect(0, 0, 256, 256);
});
export const halo = (p, x, y, z, size, color, k = 0.8) => {
  const s = new T.Sprite(new T.SpriteMaterial({ map: haloMap, color, transparent: true, opacity: k, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(size);
  return at(s, x, y, z, p);
};
export const sky = (p, stops, stars = 0, z = -70) => {
  const m = new T.Mesh(new T.PlaneGeometry(200, 130), new T.MeshBasicMaterial({ fog: false, toneMapped: false, map: cv(1024, 1024, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 1024);
    stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c));
    g.fillStyle = q;
    g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = "#fff";
    for (let i = 0; i < stars; i++) {
      g.globalAlpha = 0.35 + 0.65 * rnd(i * 13);
      const s = 0.8 + 1.7 * rnd(i * 3);
      g.fillRect(rnd(i) * 1024, rnd(i * 7) * 620, s * 0.7, s);
    }
  }) }));
  return at(m, 0, 40, z, p);
};
export const moon = (p, x, y, z, r, color = 0xfff2c8, ring = 0xffffff) => {
  const m = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color, fog: false, toneMapped: false }));
  at(m, x, y, z, p);
  for (const [a, b, c] of [[-0.35, 0.3, 0.2], [0.3, -0.1, 0.27], [-0.1, -0.45, 0.16], [0.45, 0.42, 0.1]]) at(new T.Mesh(new T.CircleGeometry(r * c, 28), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(0.8), fog: false, toneMapped: false })), x + a * r, y + b * r, z + 0.05, p);
  halo(p, x, y, z + 0.1, r * 5.5, ring, 0.55);
  return m;
};
export const boat = (p, x, z, turn = 0, c = 0x8a3d1c, k = 1) => {
  const b = G(p, x, 0, z), w = wood(c), w2 = wood(0x5a2710);
  b.rotation.y = turn;
  b.scale.setScalar(k);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const q = box(b, 0.09, 0.2, 2.6 + i * 0.32, s * (0.42 + i * 0.09), 0.06 + i * 0.17, 0, i % 2 ? w : w2);
    q.rotation.z = -s * 0.32;
    for (const e of [-1, 1]) {
      const n = box(b, 0.09, 0.2, 0.85, s * (0.24 + i * 0.03), 0.08 + i * 0.18, e * (1.6 + i * 0.17), i % 2 ? w : w2);
      n.rotation.y = -s * e * 0.5;
    }
  }
  box(b, 0.8, 0.08, 3.0, 0, 0.02, 0, w2);
  for (const e of [-1, 1]) {
    box(b, 0.13, 0.95, 0.13, 0, 0.5, e * 2.05, w).rotation.x = e * 0.3;
    box(b, 0.95, 0.08, 0.3, 0, 0.42, e * 0.85, w);
  }
  return b;
};
export const lantern = (p, x, y, z, c = 0xffa030, k = 1, light = 0) => {
  const l = G(p, x, y, z);
  l.scale.setScalar(k);
  box(l, 0.2, 0.26, 0.2, 0, 0, 0, glow(c, 1.5), 0.04).castShadow = false;
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(l, 0.03, 0.3, 0.03, a * 0.11, 0, b * 0.11, 0x1a0d08);
  box(l, 0.28, 0.05, 0.28, 0, 0.17, 0, 0x1a0d08);
  box(l, 0.28, 0.05, 0.28, 0, -0.16, 0, 0x1a0d08);
  halo(l, 0, 0, 0, 2.0, c, 0.75);
  if (light) {
    const q = new T.PointLight(c, light, 14, 1.6);
    at(q, 0, 0.05, 0, l);
  }
  return l;
};
export const horse = (p, x, z, turn = 0, c = 0x7a3a1c, k = 1, step = 0, mane = 0x1c0e0a) => {
  const h = G(p, x, 0, z), m = M(c, { roughness: 0.7 }), d = M(mane, { roughness: 0.9 });
  h.rotation.y = turn;
  h.scale.setScalar(k);
  box(h, 0.56, 0.62, 1.35, 0, 1.12, 0, m, 0.16);
  const n = G(h, 0, 1.3, 0.6);
  n.rotation.x = 0.5;
  box(n, 0.3, 0.85, 0.36, 0, 0.34, 0, m, 0.09);
  for (let i = 0; i < 5; i++) box(n, 0.13, 0.2, 0.2, 0, 0.02 + i * 0.18, -0.22, d, 0.04);
  const f = G(n, 0, 0.74, 0.04);
  f.rotation.x = -0.2;
  box(f, 0.32, 0.36, 0.4, 0, 0.04, 0.03, m, 0.08);
  box(f, 0.24, 0.24, 0.42, 0, -0.05, 0.34, m, 0.07);
  for (const s of [-1, 1]) {
    box(f, 0.09, 0.2, 0.06, s * 0.1, 0.29, -0.08, m, 0.02);
    box(f, 0.03, 0.09, 0.09, s * 0.165, 0.09, 0.12, 0x080406, 0.01);
    for (const e of [-1, 1]) {
      const l = G(h, s * 0.18, 0.9, e * 0.48);
      l.rotation.x = 0.5 * Math.sin(step + (s * e > 0 ? 0 : Math.PI));
      box(l, 0.17, 0.52, 0.19, 0, -0.2, 0, m, 0.05);
      const q = G(l, 0, -0.42, 0);
      q.rotation.x = Math.max(0, -0.6 * Math.cos(step + (s * e > 0 ? 0 : Math.PI)));
      box(q, 0.13, 0.42, 0.14, 0, -0.2, 0, m, 0.04);
      box(q, 0.17, 0.12, 0.2, 0, -0.42, 0.01, 0x120a08, 0.03);
    }
  }
  const t = G(h, 0, 1.32, -0.68);
  t.rotation.x = 0.5;
  box(t, 0.16, 0.75, 0.16, 0, -0.32, 0, d, 0.06);
  return h;
};
export const pine = (p, x, z, k = 1, c = 0x0f5a4a, y = 0) => {
  const t = G(p, x, y, z), m = moss(c);
  t.scale.setScalar(k);
  t.rotation.y = rnd(x * 7 + z) * 3;
  box(t, 0.3, 1.2, 0.3, 0, 0.6, 0, wood(0x4a2412));
  for (let i = 0; i < 5; i++) {
    const w = 2.1 - i * 0.4, q = box(t, w, 0.42, w, 0, 1.2 + i * 0.52, 0, m, 0.05);
    q.rotation.y = i * 0.5;
  }
  return t;
};
export const tree = (p, x, z, k = 1, c = 0xd8431a, y = 0) => {
  const t = G(p, x, y, z), m = moss(c), w = wood(0x4a2010);
  t.scale.setScalar(k);
  t.rotation.y = rnd(x * 3 + z) * 6;
  box(t, 0.5, 2.6, 0.5, 0, 1.3, 0, w, 0.06);
  for (const [a, b] of [[0.7, 2.5], [-0.7, 2.3]]) box(t, 0.24, 1.5, 0.24, a * 0.6, b, 0, w).rotation.z = -a;
  for (let i = 0; i < 11; i++) {
    const s = 1.0 + 0.7 * rnd(i * 3 + x), a = i * 2.4;
    box(t, s, s * 0.75, s, Math.cos(a) * (0.4 + 1.1 * rnd(i)), 3.0 + 1.5 * rnd(i * 5), Math.sin(a) * (0.4 + 1.0 * rnd(i * 2)), m, 0.12).rotation.set(rnd(i), i, 0.2);
  }
  return t;
};
export const house = (p, x, z, turn = 0, c = 0x8a2f2a, k = 1, up = 0, light = 0xffa030, roof = 0x3a1830) => {
  const h = G(p, x, up, z), w = wood(c), r = wood(roof), d = wood(0x2e140c);
  h.rotation.y = turn;
  h.scale.setScalar(k);
  if (up > 0.3) for (const a of [-1, 1]) for (const b of [-1, 1]) box(h, 0.16, up / k + 1, 0.16, a * 1.0, -(up / k + 1) / 2, b * 0.8, d);
  box(h, 2.7, 0.14, 2.4, 0, 0, 0.1, d);
  for (let i = 0; i < 6; i++) box(h, 2.2, 0.31, 1.8, 0, 0.22 + i * 0.3, 0, w, 0.03).scale.x = 1 + 0.012 * (i % 2);
  for (let i = 0; i < 6; i++) box(h, 2.8 - i * 0.46, 0.26, 2.4, 0, 2.08 + i * 0.24, 0, r, 0.04).rotation.y = 0.02 * (i % 2 ? 1 : -1);
  const g = glow(light, 1.7);
  for (const s of [-1, 1]) {
    box(h, 0.5, 0.6, 0.06, s * 0.62, 1.2, 0.9, g, 0.02).castShadow = false;
    box(h, 0.05, 0.6, 0.09, s * 0.62, 1.2, 0.91, d);
    box(h, 0.5, 0.05, 0.09, s * 0.62, 1.2, 0.91, d);
  }
  box(h, 0.46, 1.05, 0.08, 0, 0.62, 0.9, d);
  h.userData.lit = { glass: g, halo: halo(h, 0, 1.2, 1.1, 3.2, light, 0.28) };
  return h;
};
// a person of the towns: everybody looks different, and not everybody is human (kind: fox, frog, owl, mushroom, candle)
export const folk = (p, x, z, o = {}) => {
  const f = G(p, x, o.y || 0, z), coat = M(o.coat || 0x6a1f3a, { roughness: 0.85 }), dark = M(o.legs || 0x1a0f16);
  const skins = { human: 0xc98a5e, cat: 0x3a3a5a, rabbit: 0xf0e0e8, bear: 0x8a4a2a, crow: 0x2a2440, cactus: 0x2fae5a, fish: 0x2ab0e0, snowman: 0xf4f8ff, pumpkin: 0xff7a1a, moon: 0xffe9a0, stone: 0x8a90a8, ghost: 0xd8f0ff, clock: 0xffd98a, tree: 0x8a5a2a, fox: 0xff6a1a, frog: 0x3ac83a, owl: 0x9a6a4a, mushroom: 0xffe6c0, candle: 0xfff0c0 }, skin = M(o.skin || skins[o.kind] || 0xc98a5e, { roughness: 0.7 });
  f.rotation.y = o.turn || 0;
  f.scale.setScalar(o.k || 1);
  for (const s of [-1, 1]) {
    const l = G(f, s * 0.11, 0.46, 0);
    if (o.sit) l.rotation.x = -1.45;
    box(l, 0.17, 0.46, 0.18, 0, -0.22, 0, dark, 0.04);
    const a = G(f, s * 0.31, 0.98, 0);
    a.rotation.set(-(s > 0 ? o.right || 0 : o.left || 0), 0, s * (0.12 + (s > 0 ? o.out || 0 : 0)));
    box(a, 0.15, 0.5, 0.17, 0, -0.2, 0, coat, 0.05);
    box(a, 0.13, 0.13, 0.14, 0, -0.5, 0, skin, 0.05);
    f.userData[s > 0 ? "right" : "left"] = a;
  }
  box(f, 0.46, 0.62, 0.3, 0, 0.76, 0, coat, 0.08);
  const h = G(f, 0, 1.09, 0);
  h.rotation.set(o.up || 0, o.look || 0, 0);
  f.userData.head = h;
  box(h, 0.46, 0.44, 0.42, 0, 0.24, 0, skin, 0.12);
  const eye = o.eyes ? glow(o.eyes, 2.5) : M(0x0a0608), big = o.kind == "owl" || o.kind == "frog";
  for (const s of [-1, 1]) {
    if (big) box(h, 0.19, 0.19, 0.05, s * 0.12, o.kind == "frog" ? 0.44 : 0.27, 0.2, glow(0xffe23a, 0.8), 0.08);
    box(h, big ? 0.07 : 0.05, 0.1, 0.02, s * (big ? 0.12 : 0.1), o.kind == "frog" ? 0.44 : 0.25, big ? 0.235 : 0.212, eye, 0.01).castShadow = false;
    if (o.kind == "fox") { box(h, 0.15, 0.24, 0.1, s * 0.16, 0.54, 0, skin, 0.03).rotation.z = -s * 0.2; box(h, 0.12, 0.12, 0.05, s * 0.15, 0.12, 0.2, 0xffffff, 0.03); }
    if (o.kind == "owl") box(h, 0.12, 0.2, 0.1, s * 0.18, 0.5, 0, skin, 0.03).rotation.z = s * 0.4;
  }
  const K = o.kind, dk = 0x0a0608;
  if (K == "cat") for (const s of [-1, 1]) { box(h, 0.14, 0.17, 0.1, s * 0.15, 0.52, 0, skin, 0.03).rotation.z = -s * 0.25; box(h, 0.2, 0.02, 0.02, s * 0.2, 0.14, 0.22, 0xffffff, 0.005).rotation.z = s * 0.15; }
  if (K == "cat" || K == "rabbit" || K == "bear") box(h, 0.08, 0.06, 0.05, 0, 0.17, 0.22, K == "bear" ? dk : 0xff7aa0, 0.02);
  if (K == "rabbit") for (const s of [-1, 1]) box(h, 0.12, 0.46, 0.09, s * 0.11, 0.64, 0, skin, 0.04).rotation.z = -s * 0.12;
  if (K == "bear") { for (const s of [-1, 1]) box(h, 0.16, 0.15, 0.1, s * 0.18, 0.47, 0, skin, 0.05); box(h, 0.24, 0.16, 0.1, 0, 0.13, 0.21, 0xd8a070, 0.05); }
  if (K == "crow") box(h, 0.12, 0.11, 0.3, 0, 0.15, 0.32, 0xffa01a, 0.03);
  if (K == "cactus") { for (let i = 0; i < 9; i++) box(h, 0.03, 0.03, 0.08, -0.18 + (i % 3) * 0.18, 0.36 - ((i / 3) | 0) * 0.02, 0.2, 0xfff0c0, 0.005); box(h, 0.2, 0.12, 0.2, 0.05, 0.5, 0, 0xff4a9a, 0.05); }
  if (K == "fish") { box(h, 0.08, 0.3, 0.34, 0, 0.55, -0.04, 0xff7a3a, 0.03); for (const s of [-1, 1]) box(h, 0.12, 0.2, 0.05, s * 0.28, 0.2, 0, 0xff7a3a, 0.02).rotation.y = s * 0.5; }
  if (K == "snowman") box(h, 0.08, 0.08, 0.3, 0, 0.17, 0.32, 0xff7a1a, 0.03);
  if (K == "pumpkin") { box(h, 0.1, 0.16, 0.1, 0, 0.52, 0, 0x2f7a2a, 0.03); for (let i = 0; i < 5; i++) box(h, 0.05, 0.06, 0.02, -0.14 + i * 0.07, 0.1 + 0.012 * (i - 2) ** 2, 0.212, glow(0xffd23a, 1.5), 0.01); }
  if (K == "moon") { box(h, 0.3, 0.3, 0.3, 0.2, 0.36, -0.02, skin, 0.1); halo(h, 0, 0.26, 0.1, 1.6, 0xffe9a0, 0.4); }
  if (K == "stone") box(h, 0.34, 0.12, 0.3, 0.02, 0.5, 0, moss(0x3aa04a), 0.04);
  if (K == "ghost") halo(h, 0, 0.1, 0, 2.2, 0x9ad8ff, 0.35);
  if (K == "clock") { box(h, 0.4, 0.4, 0.03, 0, 0.24, 0.2, 0xffffff, 0.12); box(h, 0.03, 0.14, 0.02, 0, 0.3, 0.225, dk, 0.005); box(h, 0.1, 0.03, 0.02, 0.05, 0.24, 0.225, dk, 0.005); }
  if (K == "tree") for (let i = 0; i < 5; i++) box(h, 0.26, 0.2, 0.26, Math.cos(i * 1.3) * 0.16, 0.55 + 0.07 * (i % 2), Math.sin(i * 1.3) * 0.14, moss(o.hair || 0xff5a3a), 0.06);
  if (o.kind == "fox") box(h, 0.17, 0.13, 0.2, 0, 0.12, 0.27, 0xffffff, 0.04), box(h, 0.08, 0.07, 0.05, 0, 0.17, 0.38, 0x0a0608, 0.02);
  if (o.kind == "owl") box(h, 0.1, 0.13, 0.12, 0, 0.17, 0.25, 0xffa01a, 0.03);
  if (o.kind == "frog") box(h, 0.34, 0.03, 0.02, 0, 0.12, 0.213, 0x0a3a14, 0.01);
  if (o.kind == "mushroom") { const c = M(o.hair || 0xe0203a, { roughness: 0.6 }); box(h, 0.98, 0.24, 0.94, 0, 0.5, 0, c, 0.12); box(h, 0.66, 0.2, 0.62, 0, 0.66, 0, c, 0.1); for (let i = 0; i < 6; i++) box(h, 0.13, 0.05, 0.13, Math.cos(i * 1.05) * 0.36, 0.62, Math.sin(i * 1.05) * 0.34, 0xffffff, 0.02); }
  else if (o.kind == "candle") box(h, 0.1, 0.22, 0.1, 0, 0.6, 0, glow(0xffa01a, 3), 0.04), halo(h, 0, 0.62, 0.05, 1.5, 0xffa030, 0.8);
  else if (o.hair) box(h, 0.5, 0.2, 0.46, 0, 0.44, -0.02, o.hair, 0.07), box(h, 0.5, 0.36, 0.12, 0, 0.3, -0.2, o.hair, 0.05);
  if (o.long && o.kind == "human") { box(h, 0.5, 0.62, 0.14, 0, 0.08, -0.22, o.hair, 0.06); for (const s of [-1, 1]) box(h, 0.1, 0.56, 0.3, s * 0.25, 0.14, -0.08, o.hair, 0.04), box(h, 0.12, 0.1, 0.1, s * 0.25, 0.42, 0.1, 0xff4a8a, 0.03); }
  if (o.hat) box(h, 0.72, 0.05, 0.68, 0, 0.45, 0, o.hat, 0.02), box(h, 0.42, 0.22, 0.4, 0, 0.56, 0, o.hat, 0.06);
  return f;
};
// Yony: a hood with nothing inside but two bright eyes and a grin, twig antlers, an orange scarf and a lantern
export const yony = (p, x, z, o = {}) => {
  const c = o.cloak || 0x3a22c8, f = folk(p, x, z, { coat: c, skin: 0x0b0618, eyes: 0xffd84a, right: 0.35, out: 1.25, ...o }), m = M(c, { roughness: 0.85 }), t = M(0xff5a1a, { roughness: 0.7 }), h = f.userData.head;
  for (const s of [-1, 1]) box(h, 0.11, 0.17, 0.02, s * 0.11, 0.27, 0.215, glow(0xffc72a, 1.5), 0.03).castShadow = false;
  for (let i = 0; i < 5; i++) box(h, 0.045, 0.045, 0.02, (i - 2) * 0.062, 0.1 + 0.012 * (i - 2) ** 2, 0.215, glow(0xffc72a, 1.4), 0.01).castShadow = false;
  box(h, 0.64, 0.17, 0.56, 0, 0.5, -0.03, m, 0.07);
  box(h, 0.46, 0.16, 0.44, 0.03, 0.6, -0.06, m, 0.06).rotation.z = -0.15;
  box(h, 0.3, 0.15, 0.3, 0.11, 0.7, -0.09, m, 0.06).rotation.z = -0.5;
  box(h, 0.6, 0.54, 0.16, 0, 0.26, -0.24, m, 0.06);
  for (const s of [-1, 1]) {
    box(h, 0.11, 0.58, 0.54, s * 0.285, 0.24, 0, m, 0.05);
    box(h, 0.04, 0.42, 0.04, s * 0.23, 0.24, 0.27, t, 0.015);
    const a = G(h, s * 0.24, 0.52, -0.04), w = wood(0xc06a2a);
    a.rotation.z = -s * 0.25;
    for (const [x, y, l, r, k] of [[0.06, 0.13, 0.36, 0.42, 0.06], [0.19, 0.34, 0.26, 0.62, 0.05], [0.1, 0.37, 0.23, -0.2, 0.045]]) box(a, k, l, k, s * x, y, 0, w, 0.015).rotation.z = -s * r;
    for (const [x, y] of [[0.28, 0.46], [0.07, 0.5]]) box(a, 0.07, 0.09, 0.05, s * x, y, 0, glow(0xff5a1a, 0.7), 0.02);
  }
  box(f, 0.6, 0.18, 0.46, 0, 1.03, 0, t, 0.07);
  const back = G(f, -0.12, 1.0, -0.24);
  back.rotation.set(0.35, 0, -0.25);
  box(back, 0.17, 0.7, 0.05, 0, -0.33, 0, t, 0.02);
  for (let i = 0; i < 3; i++) box(back, 0.175, 0.04, 0.055, 0, -0.4 - i * 0.1, 0, 0xffd23a, 0.01);
  box(f, 0.62, 0.92, 0.07, 0, 0.6, -0.2, m, 0.03).rotation.x = 0.14;
  const r = f.userData.right, l = lantern(r, 0, -0.66, 0, 0xff9a2a, 0.95, o.light ?? 9);
  l.rotation.set(o.right ?? 0.35, 0, -(1.37 + 0));
  l.position.set(0.24, -0.56, 0);
  f.userData.lantern = l;
  return f;
};
// dark water that moves and carries the lights
export const water = (p, c = 0x0a2a5a, y = 0) => {
  const g = new T.PlaneGeometry(160, 120, 200, 150), m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: c, roughness: 0.16, metalness: 0.35, transparent: true, opacity: 0.8 }));
  m.rotation.x = -Math.PI / 2;
  at(m, 0, y, -30, p);
  m.receiveShadow = true;
  const q = g.attributes.position;
  m.userData.move = (t) => {
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), z = q.getY(i);
      q.setZ(i, 0.05 * Math.sin(x * 1.7 + t * 1.6) + 0.045 * Math.sin(z * 2.3 - t * 1.3 + x * 0.6) + 0.03 * Math.sin((x + z) * 3.1 + t * 2));
    }
    q.needsUpdate = true;
    g.computeVertexNormals();
  };
  m.userData.move(0);
  return m;
};
// many small pieces become a few big ones (one for each color): much faster to draw. Only for things whose pieces never move
export const bake = (p) => {
  p.updateMatrixWorld(true);
  const inv = p.matrixWorld.clone().invert(), by = new Map(), gone = [];
  p.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.alone) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)), k = o.material.uuid + o.castShadow;
    by.has(k) ? by.get(k).g.push(g) : by.set(k, { m: o.material, s: o.castShadow, g: [g] });
    gone.push(o);
  });
  gone.forEach((o) => { while (o.children.length) p.attach(o.children[0]); o.removeFromParent(); });
  for (const { m, s, g } of by.values()) { const q = new T.Mesh(mergeGeometries(g), m); q.castShadow = s; q.receiveShadow = true; p.add(q); }
  return p;
};
// everything above the water once more, upside down under it
export const mirror = (from, p) => {
  const m = from.clone();
  m.scale.y = -1;
  m.traverse((o) => { if (o.isLight) o.intensity = 0; o.castShadow = false; });
  p.add(m);
  return m;
};
export const fireflies = (p, n, area, c = 0xffd060, size = 0.32) => {
  for (let i = 0; i < n; i++) halo(p, area[0] * (rnd(i) - 0.5) * 2, area[1] + area[2] * rnd(i * 3), area[3] + area[4] * rnd(i * 7), size * (0.4 + rnd(i * 5)), c, 0.95);
};
export const mist = (p, n, y, z0, z1, c, k = 0.13, size = 14) => {
  for (let i = 0; i < n; i++) {
    const s = halo(p, (rnd(i * 3) - 0.5) * 36, y + rnd(i) * 0.8, z0 + (z1 - z0) * rnd(i * 7), size * (0.6 + rnd(i * 5)), c, k);
    s.scale.y *= 0.24;
  }
};
