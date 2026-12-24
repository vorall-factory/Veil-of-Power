// Yony's profile picture: square, everything important inside the circle.
import { T, sc, M, rb, at, rnd, gl } from "./core.js";
import * as k from "./kit.js";
const S = 1600, { G, box, glow } = k;
window.portrait = (style) => {
  gl.setSize(S, S, false);
  const p = new T.Group(), c = new T.PerspectiveCamera(30, 1, 0.1, 200);
  sc.add(p);
  const L = { night: { sky: ["#0a0440", "#3a10a8", "#a01fd0", "#ff4a8a"], cloak: 0x3a22c8, trim: 0xff5a1a, rim: 0x35e0ff, pine: 0x1a0a5a, moon: 0xffc84a, ring: "#ff8a1a", ring2: "#ffd23a" } }[style];
  k.sky(p, L.sky, 150, -30).scale.set(0.3, 0.3, 1);
  p.children[0].position.y = 2;
  p.add(new T.HemisphereLight(0xa08aff, 0x5a1a5a, 0.9));
  const key = new T.DirectionalLight(0xffe2c8, 1.5), rimA = new T.DirectionalLight(L.rim, 5), rimB = new T.DirectionalLight(0xff3aa0, 4);
  key.position.set(-3, 5, 7); rimA.position.set(-6, 5, -5); rimB.position.set(6, 3, -4);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.02; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  p.add(key, rimA, rimB);
  k.moon(p, 0.35, 1.05, -9, 2.55, L.moon, 0xff9a3a);
  for (const [x, z, s] of [[-3.5, -6, 1.0], [-2.3, -7.5, 0.9], [3.3, -6, 1.05], [2.2, -8, 0.8], [-4.6, -7, 1.3], [4.7, -7.5, 1.3]]) k.pine(p, x, z, s, L.pine, -2.95);
  for (let i = 0; i < 9; i++) box(p, 3, 1.6, 2, -6 + i * 1.5, -2.95 + 0.2 * Math.sin(i * 2), -5.4, k.moss(0x2a0f7a), 0.35);
  const y = G(p, 0, -1.35, 0), m = M(L.cloak, { roughness: 0.82 }), in_ = M(0x0b0618, { roughness: 1 }), trim = M(L.trim, { roughness: 0.7 });
  y.rotation.y = -0.16;
  // shoulders, cape and scarf
  box(y, 1.9, 1.7, 1.0, 0, -0.55, 0, m, 0.32);
  box(y, 2.3, 1.2, 0.5, 0, -0.75, -0.35, m, 0.22);
  box(y, 1.62, 0.36, 1.12, 0, 0.4, 0.02, trim, 0.16);
  box(y, 1.46, 0.3, 1.02, 0.03, 0.62, 0.04, trim, 0.14);
  const tail = box(y, 0.42, 0.95, 0.14, 0.42, -0.08, 0.6, trim, 0.05);
  tail.rotation.z = 0.16;
  for (let i = 0; i < 3; i++) box(y, 0.43, 0.07, 0.16, 0.36 + i * 0.045, 0.02 - i * 0.2, 0.6, 0xffd23a, 0.02).rotation.z = 0.16;
  // the hood, with nothing inside but two eyes and a grin
  const h = G(y, 0, 1.55, 0.02);
  h.rotation.set(0.05, 0, 0.05);
  box(h, 1.5, 1.5, 1.15, 0, 0, -0.12, in_, 0.34);
  box(h, 1.86, 0.42, 1.5, 0, 0.78, -0.08, m, 0.2);
  // a hood that folds over to one side
  const fold = (w, hh, d, x, yy, z, r) => (box(h, w, hh, d, x, yy, z, m, 0.2).rotation.z = r);
  fold(1.62, 0.5, 1.34, 0.03, 0.96, -0.14, -0.05); fold(1.2, 0.5, 1.1, 0.12, 1.2, -0.2, -0.16); fold(0.8, 0.46, 0.8, 0.3, 1.4, -0.24, -0.42); fold(0.5, 0.4, 0.52, 0.6, 1.44, -0.24, -0.95); 
  box(h, 0.2, 0.2, 0.2, 0.82, 1.26, -0.24, glow(0xffc83a, 1.2), 0.09);
  for (const s of [-1, 1]) {
    box(h, 0.34, 1.62, 1.46, s * 0.79, 0, -0.08, m, 0.16);
    box(h, 0.12, 1.3, 0.12, s * 0.62, 0.0, 0.66, trim, 0.05);
  }
  box(h, 1.7, 1.6, 0.3, 0, 0, -0.72, m, 0.14);
  box(h, 1.28, 0.12, 0.12, 0, 0.64, 0.66, trim, 0.05);
  for (const s of [-1, 1]) {
    const e = box(h, 0.29, 0.46, 0.08, s * 0.29, 0.1, 0.5, glow(0xffd84a, 2.6), 0.12);
    e.rotation.z = s * 0.1; e.castShadow = false;
    k.halo(h, s * 0.29, 0.1, 0.62, 1.15, 0xffb52a, 0.55);
    // twig antlers, each with one little leaf left
    const a = G(h, s * 0.66, 0.86, -0.1), w = k.wood(0xc06a2a), b = (x, yy, l, r, t) => (box(a, t, l, t, s * x, yy, 0, w, 0.04).rotation.z = -s * r);
    a.scale.setScalar(0.8); a.rotation.z = -s * 0.32;
    b(0.16, 0.34, 0.95, 0.42, 0.17); b(0.52, 0.92, 0.72, 0.62, 0.13); b(0.29, 1.0, 0.6, -0.2, 0.12); b(0.5, 0.52, 0.62, 1.15, 0.11);
    for (const [x, yy, r] of [[0.76, 1.26, 0.5], [0.22, 1.36, -0.2], [0.83, 0.68, 1.1]]) box(a, 0.17, 0.22, 0.07, s * x, yy, 0.03, glow(s > 0 ? 0xff4a2a : 0xff7a1a, 0.55), 0.05).rotation.z = -s * r;
  }
  const teeth = 6;
  for (let i = 0; i < teeth; i++) { const u = (i - (teeth - 1) / 2) / 2.5; box(h, 0.115, 0.13 - 0.03 * Math.abs(u), 0.06, u * 0.36, -0.36 + 0.11 * u * u, 0.5, glow(0xffd84a, 1.9), 0.03).castShadow = false; }
  // the lantern
  const arm = G(y, 0.98, 0.12, 0.18);
  arm.rotation.set(-1.15, 0, 0.12);
  box(arm, 0.42, 0.95, 0.46, 0, -0.34, 0, m, 0.15);
  box(arm, 0.3, 0.26, 0.32, 0, -0.9, 0, 0x160c2a, 0.1);
  const l = k.lantern(y, 1.0, -0.02, 1.3, 0xff8a1a, 1.9, 0);
  l.children[0].material = glow(0xff7a08, 1.15);
  box(l, 0.07, 0.13, 0.07, 0, 0, 0.09, glow(0xffe88a, 3), 0.03).castShadow = false;
  box(l, 0.03, 0.2, 0.03, 0, 0.27, 0, 0x1a0d08);
  at(new T.PointLight(0xff6a1a, 5, 6, 1.5), 1.25, -0.1, 1.9, y);
  k.fireflies(p, 26, [2.6, -1.6, 4.4, -3, 4], 0xffc83a, 0.2);
  c.position.set(0.1, 0.5, 9.5); c.lookAt(0.06, 0.24, 0);
  gl.render(sc, c);
  const o = document.createElement("canvas"); o.width = o.height = S;
  const g = o.getContext("2d");
  g.filter = "contrast(1.06) saturate(1.1)"; g.drawImage(gl.domElement, 0, 0); g.filter = "none";
  const b = document.createElement("canvas"); b.width = b.height = 400;
  const bg = b.getContext("2d"); bg.filter = "brightness(.6) contrast(1.9) blur(7px)"; bg.drawImage(gl.domElement, 0, 0, 400, 400);
  g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.4; g.drawImage(b, 0, 0, S, S); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  // the glowing ring; YouTube cuts the corners off
  g.lineWidth = 46; g.strokeStyle = L.ring; g.shadowColor = L.ring; g.shadowBlur = 70;
  g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 30, 0, 7); g.stroke(); g.stroke();
  g.shadowBlur = 0; g.lineWidth = 14; g.strokeStyle = L.ring2;
  g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 32, 0, 7); g.stroke();
  sc.remove(p);
  return o.toDataURL("image/png");
};
