// The towns of YONY: 10 kinds of places in 9 kinds of light. The town is always at z > 0 and looks at the big empty side (-z), where the giants come from.
import { T, sc, M, cv, rnd, mix, sm } from "./core.js";
import * as k from "./kit.js";
const { G, box, glow, halo, wood, stone, moss } = k;
export const D = 0.95;                    // how high the ground is
export const SKIES = {
  violet: { stops: ["#0a0428", "#2a0a6a", "#6a1ac0", "#ff4ab0"], low: "#3a0a7a", fog: 0x3a0a7a, hemi: [0xc8a0ff, 0x2a1a5a], key: 0xff5ac8, moon: [0xffe0f0, 0xff7ad0], house: [0x9a2a5a, 0xb8402a, 0x5a2a9a, 0x2a5a9a, 0xb8602a], hill: 0x3a1a7a, tree: [0x5a1a8a, 0x8a1a7a], land: 0x4a1a6a, water: 0x3a14a0, fly: 0x5affe8, mist: 0xff6ad0 },
  blue: { stops: ["#030730", "#0b2a9a", "#1b7ae0", "#36d6ff"], low: "#0a3a8a", fog: 0x0a3a8a, hemi: [0x9ac0ff, 0x1a1a5a], key: 0x5ac8ff, moon: [0xd8f6ff, 0x4ac8ff], house: [0xc0402a, 0xd0801a, 0x7a1f5a, 0x2a6ac0, 0xa02a4a], hill: 0x123a9a, tree: [0xff3a8a, 0xc01f7a], land: 0x14408a, water: 0x0b3fa8, fly: 0xffd060, mist: 0x5ad0ff },
  emerald: { stops: ["#02201f", "#04565a", "#12a878", "#c8ff5a"], low: "#066a5a", fog: 0x07705a, hemi: [0xc8ffe0, 0x103a3a], key: 0xe0ff6a, moon: [0xf4ffd0, 0xc8ff5a], house: [0xc8361e, 0xe0831a, 0xb01f5a, 0x5a3ab0, 0xd0a01a], hill: 0x0a5a3a, tree: [0x0fa05a, 0x0a7a5a], land: 0x147a3a, water: 0x0a6a6a, fly: 0xfff06a, mist: 0xb8ff8a },
  ember: { stops: ["#1c0420", "#7a0f3a", "#ff4a1a", "#ffc02a"], low: "#a82a1a", fog: 0xb0301a, hemi: [0xffc0a0, 0x4a1a4a], key: 0xffb040, moon: [0xfff0b0, 0xffa030], house: [0x3a2a8a, 0x7a1a4a, 0x1a6a7a, 0x9a3a1a, 0x5a1a6a], hill: 0x7a1a2a, tree: [0xff5a1a, 0xe01f2a], land: 0x8a2a1a, water: 0x8a1f3a, fly: 0xffd060, mist: 0xff8a3a },
  dusk: { stops: ["#120436", "#3a0f8a", "#d0307a", "#ff9a3a"], low: "#8a2060", fog: 0x6a1f7a, hemi: [0xe0b8ff, 0x3a1a4a], key: 0xffa05a, moon: [0xfff0b0, 0xffb04a], house: [0x1a6a9a, 0xc0402a, 0x7a2ab0, 0xd0801a, 0x2a8a7a], hill: 0x5a1a6a, tree: [0xffb02a, 0xe0408a], land: 0x7a2a5a, water: 0x6a1a8a, fly: 0xffe06a, mist: 0xff7ab0 },
  gold: { stops: ["#1a1040", "#5a3a8a", "#e0903a", "#ffe07a"], low: "#b06a2a", fog: 0xb8702a, hemi: [0xffe8c0, 0x4a2a4a], key: 0xffd870, moon: [0xffffff, 0xffe08a], house: [0x1a7a8a, 0x3a4ab0, 0xa02a3a, 0x2a8a5a, 0x7a2a7a], hill: 0x8a4a1a, tree: [0xd0401a, 0xf0801a], land: 0xc0802a, water: 0x1a7a8a, fly: 0xffffff, mist: 0xffd08a },
  ice: { stops: ["#040a3a", "#1a3ab0", "#4a9af0", "#e0a0ff"], low: "#2a4ab0", fog: 0x3a5ac8, hemi: [0xd0e8ff, 0x2a2a7a], key: 0xffa0f0, moon: [0xffffff, 0x9ad8ff], house: [0xd0302a, 0xe0701a, 0x8a2ab0, 0x1a7ab0, 0xc02a6a], hill: 0x3a5ad0, tree: [0x1a6a9a, 0x2a4ab0], land: 0x8ab8ff, water: 0x1a4ac0, fly: 0xffffff, mist: 0xc0e0ff },
  toxic: { stops: ["#0a0420", "#3a0a6a", "#5a2ab0", "#8aff3a"], low: "#2a1a6a", fog: 0x2a2a6a, hemi: [0xc8ffb0, 0x2a0a4a], key: 0x9aff4a, moon: [0xe8ffc0, 0x8aff3a], house: [0xd02a7a, 0xe07a1a, 0x2a4ac0, 0xa01a4a, 0x1a8a8a], hill: 0x2a1a6a, tree: [0x8a2ad0, 0x3ac04a], land: 0x3a2a7a, water: 0x2a8a2a, fly: 0xb8ff5a, mist: 0x9aff6a },
  crimson: { stops: ["#0a0210", "#2a0420", "#8a0a2a", "#ff3a2a"], low: "#4a0a24", fog: 0x4a0a24, hemi: [0xffa8b8, 0x2a0a2a], key: 0xff5a3a, moon: [0xffd0c0, 0xff3a2a], house: [0x2a4a9a, 0x7a2a8a, 0x1a6a6a, 0xa0501a, 0x4a2a7a], hill: 0x3a0a2a, tree: [0x5a0f3a, 0x8a1a2a], land: 0x5a1424, water: 0x7a0a2a, fly: 0xffb050, mist: 0xff4a5a },
};
const DAYS = [
  { stops: ["#0a6ab8", "#12b0c8", "#ffc85a", "#ff8a3a"], low: "#e87a3a", fog: 0xf0a060, key: 0xffc070 }, { stops: ["#1a5ad8", "#3a9af0", "#ffb0d0", "#ffe08a"], low: "#ffb890", fog: 0xffb8a0, key: 0xffe0a0 }, { stops: ["#0a8a9a", "#2ad0b0", "#fff08a", "#ffb04a"], low: "#f0b060", fog: 0xe8d080, key: 0xfff0a0 },
];
export const PLACES = ["harbor", "lake", "field", "forest", "desert", "snow", "mountain", "swamp", "clouds", "islands"], WET = ["harbor", "lake", "swamp", "islands"];
const dome = (stops, low, stars) => { const m = new T.Mesh(new T.SphereGeometry(200, 40, 30), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, toneMapped: false, map: cv(2048, 1024, (g) => {
  const q = g.createLinearGradient(0, 0, 0, 1024);
  stops.forEach((c, i) => q.addColorStop(0.12 + (0.38 * i) / (stops.length - 1), c)); q.addColorStop(0.52, low); q.addColorStop(1, low);
  g.fillStyle = q; g.fillRect(0, 0, 2048, 1024); g.fillStyle = "#fff";
  for (let i = 0; i < stars; i++) { g.globalAlpha = 0.35 + 0.65 * rnd(i * 13); const s = 0.8 + 1.4 * rnd(i * 3); g.fillRect(rnd(i) * 2048, 60 + rnd(i * 7) * 400, s, s); }
}) })); sc.add(m); return m; };
export function world(place, sky, seed) {
  const P = SKIES[sky] || SKIES.violet, Y = DAYS[seed % 3], wet = WET.includes(place), R = (i) => rnd(i + seed * 17.3), snow = place == "snow";
  const night = dome(P.stops, P.low, 700), day = dome(Y.stops, Y.low, 0);
  const hemi = new T.HemisphereLight(...P.hemi, 0.9), key = new T.DirectionalLight(P.key, 3.3), front = new T.DirectionalLight(0xffffff, 1.3);
  sc.add(hemi, key, key.target, front, front.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 90 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.04;
  sc.fog = new T.Fog(P.fog, 16, 92);
  const moon = G(sc); k.moon(moon, 0, 0, 0, 9, ...P.moon); const sun = halo(sc, 0, 8, -170, 90, 0xffd070, 0.9);
  const A = G(sc), still = G(A), plank = snow ? wood(0x7a5a6a) : wood(0x6a3420), dark = wood(0x3a1a20), homes = [], lamps = [];
  // the square and the path (a pier over water)
  const slab = place == "clouds" ? () => stone(0xf0e0ff) : ["desert", "mountain"].includes(place) ? (i) => stone(i % 2 ? 0xc08a5a : 0xa8764a) : place == "field" || place == "forest" ? (i) => (i % 3 ? stone(0x8a7a9a) : stone(0x6a5a8a)) : (i) => (i % 3 ? plank : dark);
  for (let i = 0; i < 30; i++) box(still, 0.92, 0.16, 6.4, -14 + i * 0.96, 0.85 + 0.03 * rnd(i), 4.6, slab(i));
  for (let i = 0; i < 12; i++) box(still, 2.7, 0.16, 0.86, 0, 0.85 + 0.03 * rnd(i * 3), 1.1 - i * 0.9, slab(i));
  if (wet) { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { box(still, 0.24, 3.2, 0.24, s * 1.28, 0.1, 0.9 - i * 1.9, dark); if (i % 2) box(still, 0.3, 0.1, 0.3, s * 1.28, 1.72, 0.9 - i * 1.9, plank); } for (let i = 0; i < 9; i++) box(still, 0.26, 3, 0.26, -13 + i * 3.2, -0.4, 1.6, dark); }
  else for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { box(still, 0.14, 0.7, 0.14, s * 1.6, 1.1, 0.4 - i * 1.7, plank); box(still, 0.08, 0.08, 1.6, s * 1.6, 1.25, -0.4 - i * 1.7, plank); }
  // the ground
  let sea = null; const land = place == "clouds" ? 0xe8c8ff : snow ? 0xb8d0ff : place == "desert" ? mixHex(P.land, 0xe09a4a) : place == "mountain" ? mixHex(P.land, 0x7a6a9a) : P.land;
  if (wet) sea = k.water(sc, place == "swamp" ? mixHex(P.water, 0x1a5a2a) : P.water), (sea.position.z = -20);
  else { const g = box(sc, 260, 1, 260, 0, 0.32, -20, place == "desert" || place == "mountain" || snow || place == "clouds" ? stone(land) : moss(land), 0.02); g.castShadow = false;
    const lump = place == "mountain" ? stone(land) : place == "clouds" || snow ? stone(land) : moss(land);
    for (let i = 0; i < 46; i++) { const x = (R(i) - 0.5) * 90, z = -4 - R(i * 3) * 90; if (Math.abs(x) > 3.2) box(still, 3 + 6 * R(i * 5), 0.6 + (place == "clouds" ? 1.4 : 0.8) * R(i * 7), 3 + 4 * R(i * 9), x, 0.75, z, lump, 0.4); } }
  // houses on both sides and behind
  const H = [[-4.6, 9.2, 0, 1.35, 0.9], [0.4, 10.2, 0.05, 1.45, 0.9], [5.2, 9.0, -0.08, 1.3, 0.9], [-9.8, 7.6, 0.45, 1.4, 0.9], [-7.4, 14.5, 0.1, 1.5, 3.4], [-2, 15.5, 0, 1.6, 3.8], [3.2, 15, 0, 1.5, 3.6], [-12.5, 12.5, 0.4, 1.5, 2.6], [8.2, 14.2, -0.2, 1.5, 3.2], [-11.5, 0.5, 1.1, 1.4, 1.2], [12.5, 0.5, -1.1, 1.4, 1.2]];
  const roof = snow ? 0xe8f0ff : [0x3a1830, 0x2a1a4a, 0x5a1a2a, 0x14303a][seed % 4];
  H.forEach(([x, z, t, q, y], i) => { const h = k.house(A, x, z, Math.PI + t, P.house[(i + seed) % P.house.length], q * (0.94 + 0.12 * R(i)), y, 0xffa030, roof), l = h.userData.lit; box(h, 0.9, 0.7, 0.05, 0, 1.2, -0.93, l.glass, 0.02).castShadow = false; k.bake(h); homes.push({ h, ...l }); });
  const hill = snow ? stone(0xa8c0f8) : place == "desert" ? stone(mixHex(P.hill, 0xc0703a)) : place == "clouds" ? stone(0xd8b0ff) : moss(P.hill);
  for (let i = 0; i < 5; i++) box(still, 50 - i * 5, 2.4, 12, 0, -0.6 + i * 1.25, 17 + i * 3.4, hill, 0.4);
  const plant = (x, z, q, y, i) => place == "desert" ? cactus(still, x, z, q, y) : place == "clouds" || (["field", "swamp", "islands"].includes(place) && i % 2) ? k.tree(still, x, z, q * 0.8, P.tree[i % 2], y) : k.pine(still, x, z, q, snow ? 0xd0e4ff : P.tree[i % 2], y);
  for (let i = 0; i < 26; i++) plant(-22 + i * 1.75, 19 + R(i) * 11, 1.2 + R(i * 3) * 0.9, 2 + R(i) * 3, i);
  const more = { forest: 60, swamp: 26, snow: 34, lake: 26, field: 14, desert: 22, clouds: 12, mountain: 14, islands: 16, harbor: 0 }[place];
  for (let i = 0; i < more; i++) { const s = i % 2 ? 1 : -1, z = 0 - R(i * 3) * 62, x = s * ((place == "forest" ? 5.4 : 8.5) - z * 0.16 + R(i) * 16); if (z > -34 || Math.abs(x) > 15) plant(x, z, (place == "forest" ? 1.9 : 1.1) + R(i * 5) * 1.3, wet ? -0.4 : 0.7, i); }
  if (place == "mountain") for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = -2 - i * 4.2, h = 8 + 14 * R(i); for (let j = 0; j < 4; j++) box(still, 7 - j * 1.3, h / 4 + 0.4, 6 - j, s * (13 + 5 * R(i * 3)), 0.8 + (j + 0.5) * h / 4, z, stone(mixHex(land, 0x2a1a4a)), 0.4); }
  if (place == "desert") for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) box(still, 9 - j * 1.6, 2.6, 7 - j, (i % 2 ? 1 : -1) * (18 + 14 * R(i)), 1.4 + j * 2.4, -16 - i * 7, stone(j % 2 ? mixHex(land, 0xa0301a) : land), 0.3);
  if (place == "swamp") for (let i = 0; i < 34; i++) { const x = (R(i) - 0.5) * 40, z = -3 - R(i * 3) * 40; if (Math.abs(x) > 2.4) { box(still, 1.1 + R(i), 0.08, 1.1 + R(i * 5), x, 0.08, z, moss(0x3ac04a), 0.03); if (i % 3 == 0) box(still, 0.35, 0.25, 0.35, x, 0.25, z, 0xff6ac0, 0.08); } }
  if (place == "islands") for (let i = 0; i < 12; i++) { const x = (i % 2 ? 1 : -1) * (10 + 18 * R(i)), z = -8 - i * 5; for (let j = 0; j < 3; j++) box(still, 6 - j * 1.4, 1.2, 5 - j, x, 0.3 + j * 0.9, z, j == 2 ? moss(P.tree[1]) : stone(0x7a6a9a), 0.3); }
  if (place == "field") { const cs = [P.tree[0], P.tree[1], mixHex(P.land, 0xffd060)].map((c) => M(c, { roughness: 1 })), geo = new T.BoxGeometry(0.07, 1.1, 0.07).translate(0, 0.5, 0);
    cs.forEach((m, j) => { const im = new T.InstancedMesh(geo, m, 2200), o = new T.Object3D(); for (let i = 0; i < 2200; i++) { const n = i * 3 + j, z = 0.6 - 44 * Math.pow(rnd(n * 1.7), 1.2); let x = (rnd(n) - 0.5) * (16 + Math.abs(z) * 1.4); if (Math.abs(x) < 1.9 && z > -11) x += 2 * Math.sign(x || 1); o.position.set(x, 0.75, z); o.rotation.set((rnd(n * 3) - 0.5) * 0.5, rnd(n) * 3, (rnd(n * 5) - 0.5) * 0.6); o.scale.setScalar(0.45 + 0.45 * rnd(n * 7)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.receiveShadow = true; A.add(im); }); }
  k.bake(still);
  const post = (x, z) => { box(A, 0.13, 2.1, 0.13, x, 1.9, z, dark); lamps.push(k.lantern(A, x, 2.95, z, 0xffa030, 1.25)); };
  post(-3.4, 2.2); post(3.4, 2.2); post(-1.28 - (wet ? 0 : 0.35), -7.2); post(1.28 + (wet ? 0 : 0.35), -3.4);
  const warm = new T.PointLight(0xffa040, 0, 26, 1.3); warm.position.set(0, 4.5, 3.5); sc.add(warm);
  const flies = G(sc); k.fireflies(flies, 60, [16, 1.2, 11, 6, -46], P.fly, 0.4);
  const fog = G(sc); k.mist(fog, 18, wet ? 0.5 : 1.3, -6, -60, P.mist, 0.2);
  const flakes = G(sc); if (snow) for (let i = 0; i < 90; i++) halo(flakes, (R(i) - 0.5) * 24, R(i * 3) * 14, -24 + R(i * 7) * 30, 0.12 + 0.16 * R(i * 5), 0xffffff, 0.9);
  // rocks and earth (or water) that fly up when something comes out of the ground
  const drops = G(sc); for (let i = 0; i < 70; i++) wet ? halo(drops, 0, 0, 0, 0.16 + rnd(i) * 0.24, 0x9ae8ff, 0.95) : box(drops, 0.3 + rnd(i) * 0.5, 0.3 + rnd(i * 3) * 0.4, 0.4, 0, 0, 0, place == "desert" || snow || place == "clouds" ? stone(land) : moss(land), 0.1);
  let flip = null; const pairs = [];
  return {
    P, A, wet, homes, lamps, drops, sea,
    mirror() { if (!wet) return; A.updateMatrixWorld(true); flip = A.clone(); flip.scale.y = -1; sc.add(flip); const a = [], b = []; A.traverse((o) => a.push(o)); flip.traverse((o) => { b.push(o); if (o.isLight) o.intensity = 0; o.castShadow = false; }); a.forEach((o, i) => i && pairs.push([o, b[i]])); },
    splash(x, z, u, size) { drops.visible = u > 0 && u < 2.2; if (drops.visible) drops.children.forEach((d, i) => { const a = i * 2.4, q = (1.5 + 3.5 * rnd(i * 3)) * size, y = (5 + 7 * rnd(i * 5)) * size * u - 7 * u * u; d.position.set(x + Math.cos(a) * (1.6 * size + q * u), (wet ? 0 : 0.8) + Math.max(-1, y), z + Math.sin(a) * (1.6 * size + q * u)); d.rotation.set(u * 3 + i, i, 0); d.visible = y > 0; }); },
    light({ t, noon, near, wide, looksBack, from, look, lit, gloom, moonAt }) {
      night.visible = !noon; day.visible = noon; moon.visible = !noon && !!moonAt; if (moonAt) { moon.position.set(...moonAt.slice(0, 3)); moon.scale.setScalar(moonAt[3] || 1); } sun.visible = noon; flies.visible = !noon;
      flies.children.forEach((q, i) => (q.position.x += 0.004 * Math.sin(t * 0.9 + i))); flakes.children.forEach((q, i) => (q.position.y = (((R(i * 3) * 14 - t * (0.7 + R(i))) % 14) + 14) % 14));
      key.color.setHex(noon ? Y.key : P.key); key.intensity = (noon ? 4 : 3.2) * (1 - 0.75 * gloom);
      key.position.set(near[0] + 20, noon ? 18 : 22, near[1] + (looksBack ? -16 : noon ? -22 : 8)); key.target.position.set(near[0], 4, near[1]);
      const w = wide ? 18 : 11; if (key.shadow.camera.right != w) { Object.assign(key.shadow.camera, { left: -w, right: w, top: w, bottom: -w }); key.shadow.camera.updateProjectionMatrix(); }
      hemi.color.setHex(noon ? 0xbfeaff : P.hemi[0]); hemi.groundColor.setHex(noon ? 0x8a5a4a : P.hemi[1]); hemi.intensity = (noon ? 1.1 : 0.9) * (1 - 0.6 * gloom);
      front.color.setHex(noon ? 0xfff0d8 : P.hemi[0]); front.intensity = (snow || place == "clouds" ? 0.9 : 1.3) * (1 - 0.7 * gloom); front.position.set(from[0] - 7, from[1] + 7, from[2] + (looksBack ? -3 : 3)); front.target.position.set(...look);
      sc.fog.color.setHex(noon ? Y.fog : P.fog); sc.fog.near = noon ? 24 : 16; sc.fog.far = noon ? 140 : 92;
      if (sea) { sea.material.color.setHex(noon ? 0x0a8aa8 : P.water); sea.userData.move(t); }
      homes.forEach((h, i) => { const q = lit(i) * (noon ? 0.15 : 1); h.glass.emissiveIntensity = 1.05 * q; h.glass.color.setHex(q < 0.1 && !noon ? 0x1a0a2a : 0xffa030); h.halo.material.opacity = 0.32 * q; });
      const all = noon ? 0.1 : lit(4); lamps.forEach((l) => l.children.forEach((q) => { if (q.isSprite) q.material.opacity = 0.75 * all; })); warm.intensity = noon ? 0 : 26 * all;
    },
    render(gl, sc, cam) {
      if (!wet) return gl.render(sc, cam);
      for (const [a, b] of pairs) { b.visible = a.visible; if (a.visible) { b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); } }
      const add = [flies, fog, drops, flakes], was = add.map((o) => o.visible);
      gl.autoClear = false; gl.clear(); A.visible = sea.visible = false; add.forEach((o) => (o.visible = false)); flip.visible = true; gl.clippingPlanes = under; gl.shadowMap.autoUpdate = false; gl.render(sc, cam);
      A.visible = sea.visible = true; add.forEach((o, i) => (o.visible = was[i])); flip.visible = false; gl.clippingPlanes = []; gl.shadowMap.autoUpdate = true; gl.render(sc, cam);
    },
  };
}
const under = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
function mixHex(a, b) { return new T.Color(a).lerp(new T.Color(b), 0.5).getHex(); }
function cactus(p, x, z, q, y) { const c = G(p, x, y, z), m = moss(0x2a9a5a); c.scale.setScalar(q * 0.8); box(c, 0.6, 2.8, 0.6, 0, 1.4, 0, m, 0.2); for (const s of [-1, 1]) { box(c, 0.7, 0.4, 0.4, s * 0.55, 1.3 + s * 0.3, 0, m, 0.15); box(c, 0.4, 1.0, 0.4, s * 0.85, 1.7 + s * 0.3, 0, m, 0.15); } return c; }
