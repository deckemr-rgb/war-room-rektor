// Mesin 3D War Room di atas Three.js (WebGPU, turun sendiri ke WebGL2): bahan, bayangan, sudut teduh, koin wajah, kamera, dan label.
// Gambar hanya diperbarui saat ada gerak atau perubahan data.
import * as THREE from './tiga-188/three.webgpu.js';
import { Fn, If, attribute, varying, uniform, uniformArray, float, int, vec2, vec3, vec4, mix, smoothstep, floor, fract, sin, dot, atan, abs, max, min, length, fwidth, select, positionWorld, positionGeometry, positionLocal, normalView, transformNormalToView, texture, screenUV, pass, mrt, convertToTexture, builtinAOContext, cameraPosition } from './tiga-188/three.tsl.js';
import { ao } from './tiga-188/GTAONode.js';
import { depthAwareBlur } from './tiga-188/depthAwareBlur.js';
import { P, fokal } from './bentuk.js';

export const tenang = matchMedia('(prefers-reduced-motion: reduce)');
const lin = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);

// ---- Pola permukaan. Semua bahan padat memakai satu rumus supaya gambar sedikit dan ringan.
const h2 = Fn(([a]) => fract(sin(dot(a, vec2(127.1, 311.7))).mul(43758.5453)));
const ns = Fn(([a]) => { const i = floor(a).toVar(), f = fract(a).toVar(); f.assign(f.mul(f).mul(float(3).sub(f.mul(2)))); return mix(mix(h2(i), h2(i.add(vec2(1, 0))), f.x), mix(h2(i.add(vec2(0, 1))), h2(i.add(vec2(1, 1))), f.x), f.y); });
const jalur = Fn(([x, a, b, w]) => smoothstep(a.sub(w), a.add(w), x).mul(smoothstep(b.sub(w), b.add(w), x).oneMinus()));
const J = (x, a, b, w) => jalur(x, float(a), float(b), w);

const uRedup = uniform(new THREE.Vector3(0.1, 0.1, 0.1)); // warna benda yang diredupkan, menurut adegan
function bahanPadat(sumber, larik) {
  const w = attribute('warna', 'vec3'), m = attribute('ciri', 'vec4');
  const ic = sumber === 'statis' ? vec4(1, 1, 1, 0) : sumber === 'instans' ? attribute('icol', 'vec4') : larik.warna.element(int(attribute('nomor', 'float')));
  const dasar = varying(mix(w, ic.rgb.mul(w.x), m.w)), tanda = varying(ic.a), uvj = varying(m.xyz), lokal = varying(positionGeometry);
  const pola = Fn(() => {
    const c = vec3(dasar).toVar(), kasar = float(0.86).toVar(), j = int(uvj.z.add(0.5)).toVar(), g = uvj.xy.div(vec2(3.4, 3.6)).toVar(), e = fwidth(g).add(0.004).toVar(), f = fract(g).toVar(), sel = floor(g).toVar(), wp = positionWorld.toVar();
    const lebar = fwidth(uvj.xy).toVar(), lebarW = fwidth(wp.xz).toVar(), px = max(lebarW.x, lebarW.y).toVar(), lk = vec2(atan(lokal.x, lokal.z).mul(2.1), lokal.y.mul(6.4)).toVar(), elk = fwidth(lk).toVar();
    If(j.equal(P.jendela).or(j.greaterThanEqual(P.pita).and(j.lessThanEqual(P.arkade))), () => {
      const a = float(0).toVar(), rata = float(0.36).toVar(), hias = float(0).toVar(), teduh = float(0).toVar();
      If(j.equal(P.jendela), () => { a.assign(J(f.x, 0.16, 0.84, e.x).mul(J(f.y, 0.26, 0.82, e.y))); hias.assign(a.mul(J(f.x, 0.485, 0.515, e.x).max(J(f.y, 0.58, 0.61, e.y)))); teduh.assign(smoothstep(0.66, 0.82, f.y)); })
        .ElseIf(j.equal(P.pita), () => { a.assign(J(f.y, 0.3, 0.8, e.y)); rata.assign(0.5); hias.assign(a.mul(J(fract(g.x.mul(2)), 0.47, 0.53, e.x.mul(2)))); teduh.assign(smoothstep(0.62, 0.8, f.y)); })
        .ElseIf(j.equal(P.mendatar), () => { a.assign(J(f.y, 0.1, 0.88, e.y)); rata.assign(0.4); hias.assign(a.mul(J(fract(f.y.mul(7)), 0.28, 0.72, e.y.mul(7))).mul(smoothstep(0.1, 0.45, e.y).oneMinus())); })
        .ElseIf(j.equal(P.tegak), () => { a.assign(J(f.y, 0.12, 0.9, e.y)); rata.assign(0.42); hias.assign(a.mul(J(fract(g.x.mul(3)), 0.3, 0.68, e.x.mul(3))).mul(smoothstep(0.1, 0.45, e.x).oneMinus())); })
        .ElseIf(j.equal(P.kaca), () => { a.assign(J(f.y, 0.03, 0.97, e.y).mul(J(fract(g.x.mul(2)), 0.05, 0.95, e.x.mul(2)))); rata.assign(0.85); })
        .ElseIf(j.equal(P.lubang), () => { const q = fract(uvj.xy.div(0.62)).sub(0.5), s = max(lebar.x, lebar.y).div(0.62); a.assign(smoothstep(float(0.24).sub(s), float(0.24).add(s), length(q)).oneMinus().mul(0.8)); a.assign(mix(a, float(0.2), smoothstep(0.3, 0.8, s))); rata.assign(0.2); e.mulAssign(0.3); })
        .Else(() => { const x = abs(f.x.sub(0.5)), r = float(0.36), atasnya = length(vec2(x, f.y.sub(0.5).max(0).mul(1.06))); a.assign(smoothstep(r.sub(e.x), r.add(e.x), atasnya).oneMinus().mul(smoothstep(e.y.negate(), e.y, f.y.sub(0.04)))); rata.assign(0.42); teduh.assign(smoothstep(0.55, 0.86, f.y)); });
      const jauh = smoothstep(0.35, 0.95, max(e.x, e.y)).toVar(); a.assign(mix(a, rata, jauh)); hias.mulAssign(jauh.oneMinus());
      const kaca = mix(vec3(0.13, 0.25, 0.52), vec3(0.3, 0.46, 0.76), h2(sel)).mul(teduh.mul(0.6).oneMinus()); const dinding = c.mul(J(f.y, 0, 0.05, e.y).mul(jauh.oneMinus()).mul(0.14).oneMinus());
      c.assign(mix(mix(dinding, kaca, a), mix(c, vec3(1), 0.3), hias.mul(0.92))); kasar.assign(mix(0.86, 0.13, a.mul(hias.oneMinus())));
    }).ElseIf(j.equal(P.genteng), () => {
      const v = uvj.y.div(0.85), s = lebar.y.div(0.85), u = uvj.x.div(0.62), t = lebar.x.div(0.62);
      c.mulAssign(smoothstep(0.5, 1, fract(v)).mul(smoothstep(0.25, 0.8, s).oneMinus()).mul(0.24).oneMinus()); c.mulAssign(sin(u.mul(6.2832)).mul(0.07).mul(smoothstep(0.2, 0.6, t).oneMinus()).add(1)); c.mulAssign(ns(uvj.xy.mul(0.55)).mul(0.2).add(ns(uvj.xy.mul(0.09)).mul(0.14)).add(0.83)); kasar.assign(0.74);
    }).ElseIf(j.equal(P.parket), () => {
      const q = vec2(wp.x.div(0.42), wp.z.div(3.2).add(h2(vec2(floor(wp.x.div(0.42)), 3)))).toVar(), s = lebarW.x.div(0.42); c.mulAssign(h2(floor(q)).mul(0.34).add(0.8)); c.mulAssign(ns(vec2(wp.x.mul(26), wp.z.mul(1.6))).mul(0.2).mul(smoothstep(0.03, 0.12, px).oneMinus()).add(0.92)); c.mulAssign(J(fract(q.x), 0.03, 0.97, s.add(0.02)).oneMinus().mul(smoothstep(0.2, 0.7, s).oneMinus()).mul(0.45).oneMinus()); kasar.assign(0.3);
    }).ElseIf(j.equal(P.rumput), () => {
      c.mulAssign(ns(wp.xz.mul(0.02)).mul(0.26).add(ns(wp.xz.mul(0.13)).mul(0.16)).add(ns(wp.xz.mul(0.9)).mul(0.14).mul(smoothstep(0.4, 1.6, px).oneMinus())).add(0.74)); kasar.assign(0.96);
    }).ElseIf(j.equal(P.lapangan), () => {
      c.mulAssign(smoothstep(0.46, 0.54, abs(fract(uvj.x.div(11)).sub(0.5)).mul(2)).mul(0.13).add(0.93)); c.mulAssign(ns(wp.xz.mul(0.35)).mul(0.1).add(0.95)); kasar.assign(0.95);
    }).ElseIf(j.equal(P.aspal), () => {
      c.mulAssign(ns(wp.xz.mul(0.06)).mul(0.16).add(ns(wp.xz.mul(1.7)).mul(0.14).mul(smoothstep(0.25, 0.9, px).oneMinus())).add(0.86)); kasar.assign(0.93);
    }).ElseIf(j.equal(P.paving), () => {
      const q = wp.xz.div(1.15), s = px.div(1.15); c.mulAssign(J(fract(q.x), 0.05, 0.95, s).mul(J(fract(q.y), 0.05, 0.95, s)).oneMinus().mul(0.16).mul(smoothstep(0.15, 0.5, s).oneMinus()).oneMinus()); c.mulAssign(h2(floor(q)).mul(0.1).mul(smoothstep(0.3, 1, s).oneMinus()).add(0.95)); kasar.assign(0.88);
    }).ElseIf(j.equal(P.lipit), () => { c.mulAssign(sin(uvj.x.mul(17)).mul(0.2).mul(smoothstep(0.4, 1.2, lebar.x.mul(17 / 3.14)).oneMinus()).add(0.84)); kasar.assign(0.7); })
      .ElseIf(j.equal(P.daun), () => { const s = wp.xz.add(wp.yy.mul(vec2(0.7, -0.6))); c.mulAssign(ns(s.mul(1.25)).mul(0.5).mul(smoothstep(0.35, 1.2, px).oneMinus()).add(0.74)); kasar.assign(0.9); })
      .ElseIf(j.equal(P.kayu), () => { c.mulAssign(ns(vec2(uvj.x.mul(9), uvj.y.mul(0.9))).mul(0.3).add(ns(vec2(uvj.x.mul(31), uvj.y.mul(1.7))).mul(0.16).mul(smoothstep(0.02, 0.09, lebar.x).oneMinus())).add(0.76)); kasar.assign(0.42); })
      .ElseIf(j.equal(P.halus), () => { kasar.assign(0.32); })
      .ElseIf(j.equal(P.batik), () => { const f2 = fract(lk).sub(0.5), s = elk.x.add(elk.y), k = vec2(f2.x.add(f2.y), f2.x.sub(f2.y)).mul(0.707), a = min(length(k.mul(vec2(1, 2.5))), length(k.mul(vec2(2.5, 1)))); c.assign(mix(c, vec3(1, 0.85, 0.6), smoothstep(float(0.33), float(0.36).add(s), a).mul(smoothstep(float(0.4), float(0.43).add(s), a).oneMinus()).mul(0.24).mul(smoothstep(0.2, 0.55, s).oneMinus()))); kasar.assign(0.78); });
    If(tanda.greaterThan(0.5), () => { c.assign(mix(c, uRedup, 0.72)); }); If(tanda.lessThan(-0.5), () => { c.assign(c.mul(1.25).add(0.05)); });
    return vec4(c, kasar);
  })().toVar();
  const b = new THREE.MeshStandardNodeMaterial({ metalness: 0 }); b.colorNode = vec4(pola.rgb, 1); b.roughnessNode = pola.a;
  b.emissiveNode = select(uvj.z.add(0.5).floor().equal(P.terang), dasar.mul(1.5), dasar.mul(select(tanda.lessThan(-0.5), float(0.16), float(0))));
  if (sumber === 'gabung') { const l = larik.letak.element(int(attribute('nomor', 'float'))); b.positionNode = positionLocal.mul(l.w).add(l.xyz); }
  return b;
}
function bahanAir() {
  const b = new THREE.MeshStandardNodeMaterial({ metalness: 0, roughness: 0.07 }), p = positionWorld.xz, n = (k, g) => vec2(ns(p.mul(k).add(vec2(g, 0))).sub(ns(p.mul(k).sub(vec2(g, 0)))), ns(p.mul(k).add(vec2(0, g))).sub(ns(p.mul(k).sub(vec2(0, g)))));
  const r = n(0.22, 0.2).mul(0.16).add(n(0.9, 0.2).mul(0.07)); b.normalNode = transformNormalToView(vec3(r.x, 1, r.y)).normalize();
  b.colorNode = vec4(mix(vec3(0.14, 0.33, 0.68), vec3(0.26, 0.48, 0.84), ns(p.mul(0.05))), 1); return b;
}

/** Hologram gedung: tembus pandang, bertepi terang, dengan garis pindai yang naik. `tutup` membuat lapisan kedalaman supaya sisi belakang tidak ikut terlihat. */
function bahanHolo(larik, jam, tutup) {
  const i = int(attribute('nomor', 'float')), l = larik.letak.element(i), g = larik.gaya.element(i), w = varying(larik.warna.element(i)), p = positionGeometry, n = attribute('normal', 'vec3');
  const pr = vec3(p.x.mul(g.y).add(p.z.mul(g.x)), p.y, p.z.mul(g.y).sub(p.x.mul(g.x))), dunia = pr.mul(l.w).add(l.xyz), t = varying(p.y.div(g.w)), tampak = varying(g.z), vw = varying(dunia), vn = varying(vec3(n.x.mul(g.y).add(n.z.mul(g.x)), n.y, n.z.mul(g.y).sub(n.x.mul(g.x)))), m = varying(attribute('ciri', 'vec4').xyz);
  const b = new THREE.MeshBasicNodeMaterial(); b.transparent = true; b.fog = false; b.positionNode = dunia; if (tutup) { b.colorWrite = false; b.polygonOffset = true; b.polygonOffsetFactor = 1; b.polygonOffsetUnits = 2; } else b.depthWrite = false;
  b.colorNode = Fn(() => {
    t.greaterThan(tampak.mul(1.04)).discard(); if (tutup) return vec4(0, 0, 0, 1);
    const V = cameraPosition.sub(vw).normalize(), tepi = float(1).sub(abs(dot(vn.normalize(), V))).pow(2).toVar(), q = m.xy.div(vec2(3.4, 3.6)), e = fwidth(q), f = fract(q), j = m.z.add(0.5).floor();
    const kaca = select(j.equal(P.jendela).or(j.greaterThanEqual(P.pita).and(j.lessThanEqual(P.arkade))), J(f.x, 0.16, 0.84, e.x).mul(J(f.y, 0.24, 0.84, e.y)), float(0)), nok = select(j.equal(P.genteng), smoothstep(0.8, 0.95, fract(m.y.div(2.6))), float(0));
    const pindai = sin(vw.y.mul(70).sub(jam.mul(3))).mul(0.5).add(0.5), s = abs(t.sub(fract(jam.mul(0.16)).mul(1.5))), sapu = smoothstep(0.1, 0, s), batas = select(tampak.lessThan(0.99), smoothstep(0.09, 0, abs(t.sub(tampak))), float(0));
    const terang = tepi.mul(0.55).add(kaca.mul(0.3)).add(sapu.mul(0.35)).add(batas).add(nok.mul(0.12)).toVar();
    return vec4(mix(w.rgb.mul(1.15), vec3(1), terang.mul(0.72).min(0.9)), float(0.36).add(tepi.mul(0.45)).add(kaca.mul(0.26)).add(nok.mul(0.12)).add(pindai.mul(0.07)).add(sapu.mul(0.22)).add(batas.mul(0.6)).mul(w.a).min(0.96));
  })(); return b;
}
/** Kerucut cahaya dari alas hologram, memudar ke atas. */
function bahanSinar() {
  const b = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), c = varying(attribute('icol', 'vec4')), y = varying(positionGeometry.y); b.fog = false;
  b.colorNode = vec4(mix(c.rgb, vec3(1), 0.35), float(1).sub(y).max(0).pow(1.7).mul(0.34).mul(select(c.a.lessThan(-0.5), float(1.9), select(c.a.greaterThan(0.5), float(0.35), float(1))))); return b;
}

export async function buatMesin(kanvas, wadah, { klik, tunjuk, seret, kamera: kabarKamera, kartu, hilang }) {
  let R; try { R = new THREE.WebGPURenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance', forceWebGL: new URLSearchParams(location.search).has('webgl') }); await R.init(); } catch (e) { console.error(e); return null; }
  { const asli = R.onDeviceLost; R.onDeviceLost = (i) => { asli?.call(R, i); hilang?.(); }; }
  R.toneMapping = THREE.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.dithering = true;
  const dunia = new THREE.Scene(), K = new THREE.PerspectiveCamera(40, 1, 0.1, 100), surya = new THREE.DirectionalLight(0xffffff, 3); dunia.add(surya, surya.target);
  surya.castShadow = true; surya.shadow.mapSize.set(4096, 4096); surya.shadow.autoUpdate = false; surya.shadow.camera.layers.enable(1);
  const uAtas = uniform(new THREE.Color()), uBawah = uniform(new THREE.Color()), uTepi = uniform(0.25), latar = mix(uBawah, uAtas, smoothstep(0.05, 0.95, screenUV.y.oneMinus())); dunia.backgroundNode = latar.mul(length(screenUV.sub(0.5)).mul(1.35).pow(2.6).mul(uTepi).oneMinus());

  // ---- Jalur gambar: pra-gambar normal dan kedalaman, sudut teduh setengah ukuran, lalu gambar akhir
  const uJari = uniform(1), pra = pass(dunia, K, { samples: 0 }); pra.transparent = false; pra.setMRT(mrt({ output: normalView }));
  const praN = pra.getTextureNode(), praD = pra.getTextureNode('depth'), teduh = ao(praD, praN, K); teduh.resolutionScale = 0.5; teduh.samples.value = 12;
  const uPx = uniform(new THREE.Vector2(1, 1)), kabur1 = convertToTexture(vec4(vec3(depthAwareBlur(teduh.getTextureNode(), praD, vec2(uPx.x, 0), K, 2, uJari)), 1), null, null, { resolutionScale: 0.5 }), kabur = convertToTexture(vec4(vec3(depthAwareBlur(kabur1, praD, vec2(0, uPx.y), K, 2, uJari)), 1), null, null, { resolutionScale: 0.5 });
  const lengkap = pass(dunia, K); lengkap.contextNode = builtinAOContext(kabur.sample(screenUV).r); const ringan = pass(dunia, K);
  const pipa = [new THREE.RenderPipeline(R, lengkap), new THREE.RenderPipeline(R, ringan)];

  // ---- Lingkungan pantulan: langit sederhana, dibuat sekali untuk tiap adegan
  const pmrem = new THREE.PMREMGenerator(R);
  const lingkungan = (o) => { const s = new THREE.Scene(), b = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide }), y = positionLocal.normalize().y, c = (a) => vec3(...a); b.colorNode = select(y.greaterThan(0), mix(c(o.ufuk), c(o.langit), smoothstep(0, 0.6, y)), mix(c(o.ufuk), c(o.tanah), smoothstep(0, 0.25, y.negate()))); const bola = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), b); s.add(bola); for (const [x, yy, z, px, py, k] of o.panel ?? []) { const q = new THREE.Mesh(new THREE.PlaneGeometry(px, py), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * 0.97, k * 0.9), side: THREE.DoubleSide })); q.position.set(x, yy, z); q.lookAt(0, 0, 0); s.add(q); } const t = pmrem.fromScene(s, 0.02); s.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); return t.texture; };

  // ---- Bahan bersama dan jala
  const bStatis = bahanPadat('statis'), bInstans = bahanPadat('instans'), bAir = bahanAir(), bTeduh = new THREE.ShadowNodeMaterial({ opacity: 0.3 });
  const geometri = (b, nomor) => {
    const d = b.d, n = d.length / 12, p = new Float32Array(n * 3), q = new Float32Array(n * 3), w = new Float32Array(n * 3), m = new Float32Array(n * 4);
    for (let i = 0, o = 0; i < n; i++, o += 12) { p[i * 3] = d[o]; p[i * 3 + 1] = d[o + 1]; p[i * 3 + 2] = d[o + 2]; q[i * 3] = d[o + 3]; q[i * 3 + 1] = d[o + 4]; q[i * 3 + 2] = d[o + 5]; const r = d[o + 6], g = d[o + 7]; if (r < 0) { w[i * 3] = g < 0 ? 1 : lin(Math.min(1, g)) * (g > 1 ? g ** 2.2 : 1); m[i * 4 + 3] = 1; } else { w[i * 3] = lin(r); w[i * 3 + 1] = lin(g); w[i * 3 + 2] = lin(d[o + 8]); } m[i * 4] = d[o + 9]; m[i * 4 + 1] = d[o + 10]; m[i * 4 + 2] = d[o + 11]; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(q, 3)); G.setAttribute('warna', new THREE.BufferAttribute(w, 3)); G.setAttribute('ciri', new THREE.BufferAttribute(m, 4)); if (nomor) G.setAttribute('nomor', new THREE.BufferAttribute(nomor, 1)); return G;
  };
  const siap = (m, { bayang = true, terima = true, induk } = {}) => { m.castShadow = bayang; m.receiveShadow = terima; m.frustumCulled = false; m.matrixAutoUpdate = false; induk?.add(m); return m; };
  const dinamis = (n, u) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * u), u); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const instans = (kap = 16) => ({ kap, n: 0, mat: dinamis(kap, 16), col: dinamis(kap, 4), jala: [] });
  const isi = (i, a) => { // 11 angka tiap instans: x y z putar, skala x y z, r g b tanda
    const n = a.length / 11; if (n > i.kap) { i.kap = Math.ceil(n * 1.4); i.mat = dinamis(i.kap, 16); i.col = dinamis(i.kap, 4); for (const m of i.jala) { m.instanceMatrix = i.mat; m.geometry.setAttribute('icol', i.col); } }
    const M = i.mat.array, C = i.col.array; for (let k = 0, o = 0; k < n; k++, o += 11) { const s = Math.sin(a[o + 3]), c = Math.cos(a[o + 3]), x = a[o + 4], y = a[o + 5], z = a[o + 6], q = k * 16; M[q] = c * x; M[q + 1] = 0; M[q + 2] = -s * x; M[q + 3] = 0; M[q + 4] = 0; M[q + 5] = y; M[q + 6] = 0; M[q + 7] = 0; M[q + 8] = s * z; M[q + 9] = 0; M[q + 10] = c * z; M[q + 11] = 0; M[q + 12] = a[o]; M[q + 13] = a[o + 1]; M[q + 14] = a[o + 2]; M[q + 15] = 1; C[k * 4] = lin(Math.min(1, a[o + 7])); C[k * 4 + 1] = lin(Math.min(1, a[o + 8])); C[k * 4 + 2] = lin(Math.min(1, a[o + 9])); C[k * 4 + 3] = a[o + 10]; }
    i.n = n; i.mat.needsUpdate = true; i.col.needsUpdate = true; for (const m of i.jala) { m.count = n; m.visible = n > 0; }
  };
  const jala = (b, o = {}) => { const g = geometri(b); if (!o.ins) return siap(new THREE.Mesh(g, o.air ? bAir : bStatis), o); g.setAttribute('icol', o.ins.col); const m = new THREE.InstancedMesh(g, o.bahan ?? bInstans, o.ins.kap); m.instanceMatrix = o.ins.mat; m.count = o.ins.n; m.visible = o.ins.n > 0; o.ins.jala.push(m); if (o.hanyaBayang) m.layers.set(1); return siap(m, o); };
  /** Banyak bangunan jadi satu gambar. Letak, skala, dan warna tiap bangunan diatur sendiri-sendiri. */
  const gabungan = (daftar, o = {}) => {
    const n = daftar.length, letak = Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1)), warna = Array.from({ length: n }, () => new THREE.Vector4(1, 1, 1, 0)), d = [], nomor = new Float32Array(daftar.reduce((s, b) => s + b.d.length / 12, 0)); let k = 0;
    daftar.forEach((b, i) => { for (const v of b.d) d.push(v); nomor.fill(i, k, k + b.d.length / 12); k += b.d.length / 12; });
    const m = siap(new THREE.Mesh(geometri({ d }, nomor), bahanPadat('gabung', { letak: uniformArray(letak, 'vec4'), warna: uniformArray(warna, 'vec4') })), o);
    return { m, atur(i, [x, y, z, s], c, tanda) { letak[i].set(x, y, z, s); warna[i].set(lin(c[0]), lin(c[1]), lin(c[2]), tanda); } };
  };
  /** Gedung hologram dalam satu gambar. Letak, arah, warna, dan bagian yang sudah tampak diatur per gedung. */
  const uJam = uniform(0), hologram = (daftar, o = {}) => {
    const n = daftar.length, V4 = () => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0)), letak = V4(), warna = V4(), gaya = V4(), d = [], nomor = new Float32Array(daftar.reduce((s, b) => s + b.d.length / 12, 0)); let k = 0;
    daftar.forEach((b, i) => { for (const v of b.d) d.push(v); nomor.fill(i, k, k + b.d.length / 12); k += b.d.length / 12; }); gaya.forEach((g, i) => g.set(0, 1, 0, daftar[i].tinggi));
    const g = geometri({ d }, nomor), larik = { letak: uniformArray(letak, 'vec4'), warna: uniformArray(warna, 'vec4'), gaya: uniformArray(gaya, 'vec4') };
    [true, false].forEach((tutup, i) => { const m = siap(new THREE.Mesh(g, bahanHolo(larik, uJam, tutup)), { ...o, bayang: false, terima: false }); m.renderOrder = 6 + i; });
    return { atur(i, [x, y, z, s], arah, c, kuat, tampak) { letak[i].set(x, y, z, s); gaya[i].set(Math.sin(arah), Math.cos(arah), tampak, daftar[i].tinggi); warna[i].set(lin(c[0]), lin(c[1]), lin(c[2]), kuat); } };
  };
  const bSinar = bahanSinar(), sinarAlas = (b, o) => { const m = jala(b, { ...o, bahan: bSinar, bayang: false, terima: false }); m.renderOrder = 8; return m; };
  const lantaiTeduh = (y, r, induk) => { const g = new THREE.PlaneGeometry(r * 2, r * 2); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return siap(new THREE.Mesh(g, bTeduh), { bayang: false, induk }); };
  const tulisan = (gambar, lebar, tinggi, [a, b, c, d], induk) => { const k = document.createElement('canvas'); k.width = lebar; k.height = tinggi; gambar(k.getContext('2d')); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), 2)); g.computeVertexNormals(); return siap(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 })), { bayang: false, induk }); };
  const grup = (induk) => { const g = new THREE.Group(); induk?.add(g); return g; };

  // ---- Koin wajah: foto atau inisial dalam satu lembar gambar
  const SEL = 156, KOL = 13, kw = document.createElement('canvas'); kw.width = kw.height = 2048; const cw = kw.getContext('2d'), lembar = new THREE.CanvasTexture(kw); lembar.colorSpace = THREE.SRGBColorSpace; lembar.anisotropy = 4; lembar.generateMipmaps = true; lembar.minFilter = THREE.LinearMipmapLinearFilter; lembar.flipY = false;
  const lapis = new Map(); let jam = 0; const segarkan = () => { if (!jam) jam = setTimeout(() => { jam = 0; lembar.needsUpdate = true; minta(); }, 60); };
  const tulis = (n, x) => { const X = (n % KOL) * SEL, Y = Math.floor(n / KOL) * SEL; cw.fillStyle = '#eef3f8'; cw.fillRect(X, Y, SEL, SEL); if (x.gambar) cw.drawImage(x.gambar, X, Y, SEL, SEL); else { cw.fillStyle = '#0c3242'; cw.font = `600 ${SEL * (x.teks.length > 2 ? 0.34 : 0.42)}px Bahnschrift, "Segoe UI", sans-serif`; cw.textAlign = 'center'; cw.textBaseline = 'middle'; cw.fillText(x.teks, X + SEL / 2, Y + SEL / 2 + 5); } segarkan(); };
  const wajah = (id, teks, foto) => { let e = lapis.get(id); if (!e) { if (lapis.size >= KOL * KOL) return -1; e = { n: lapis.size, kunci: null }; lapis.set(id, e); } const kunci = foto ?? 't:' + teks; if (e.kunci !== kunci) { e.kunci = kunci; tulis(e.n, { teks }); if (foto) { const i = new Image(); i.onload = () => { if (e.kunci === kunci) tulis(e.n, { gambar: i }); }; i.src = foto; } } return e.n; };
  const uR = uniform(new THREE.Vector3()), uU = uniform(new THREE.Vector3()), uF = uniform(new THREE.Vector3()), uSkala = uniform(1);
  const koinJ = (() => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); const kap = 700, at = ['ka', 'kb', 'kc'].map((n) => { const a = dinamis(kap, 4); g.setAttribute(n, a); return a; }); g.instanceCount = 0;
    const a = attribute('ka', 'vec4'), b = attribute('kb', 'vec4'), c = attribute('kc', 'vec4'), s = positionGeometry.xy, w = dot(a.xyz.sub(cameraPosition), uF), r = max(a.w, b.x.mul(w).div(uSkala)), q = varying(s.mul(1.06)), lap = varying(b.w), wr = varying(c), m = new THREE.NodeMaterial(); m.transparent = true; m.side = THREE.DoubleSide; m.fog = false;
    m.positionNode = a.xyz.add(uR.mul(s.x.mul(1.06).add(b.y)).add(uU.mul(s.y.mul(1.06).add(b.z))).mul(r)).sub(uF.mul(r.mul(0.35)));
    m.fragmentNode = Fn(() => { const d = length(q).toVar(), e = fwidth(d).toVar(), al = smoothstep(float(1).sub(e), float(1).add(e), d).oneMinus().toVar(); al.lessThan(0.04).discard(); const n = floor(lap.add(0.5)).toVar(), sel = vec2(n.mod(KOL), floor(n.div(KOL))), uv = sel.add(vec2(q.x.mul(0.49).add(0.5), float(0.5).sub(q.y.mul(0.49)))).mul(SEL / 2048), t = texture(lembar, uv).rgb.toVar(), k = vec3(0).toVar();
      If(lap.lessThan(-0.5), () => { k.assign(mix(wr.rgb, vec3(1), select(lap.lessThan(-1.5), float(0), smoothstep(float(0.74).sub(e), float(0.74).add(e), d)))); }).Else(() => { k.assign(mix(t, wr.rgb, smoothstep(float(0.86).sub(e), float(0.86).add(e), d))); });
      If(wr.a.greaterThan(0.5), () => { k.assign(mix(k, uRedup, 0.7)); }); If(wr.a.lessThan(-0.5), () => { k.assign(mix(k, vec3(1), smoothstep(float(0.86).sub(e), float(0.86).add(e), d))); }); return vec4(k, al); })();
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 5; dunia.add(me); return { g, at, kap, me };
  })();
  const koin = (a) => { const n = Math.min(koinJ.kap, a.length / 12), [A, B, C] = koinJ.at.map((x) => x.array); for (let i = 0, o = 0; i < n; i++, o += 12) for (let k = 0; k < 4; k++) { A[i * 4 + k] = a[o + k]; B[i * 4 + k] = a[o + 4 + k]; C[i * 4 + k] = k < 3 ? lin(Math.min(1, a[o + 8 + k])) : a[o + 11]; } for (const x of koinJ.at) x.needsUpdate = true; koinJ.g.instanceCount = n; koinJ.me.visible = n > 0; };

  // ---- Kamera
  const kam = { yaw: 0, pitch: 0.5, jarak: 27, x: 0, y: 0.6, z: 0 }, tuju = { ...kam }; let batas = { yaw: 1.05, p0: 0.12, p1: 1.45, j0: 9, j1: 40 };
  let L = 0, T = 0, V = null, f = 1, adegan = null, id = 0, akhir = 0, mutu = 0, kotorBayang = true, diam = 0, pakaiDpr = 0, daerah = ''; const waktu = [];
  // Kartu yang mengambang menutup sebagian kanvas. Pusat pandangan digeser ke bagian yang bebas.
  let sisip = { kiri: 0, kanan: 0, atas: 0, bawah: 0 }; const bebasL = () => Math.max(200, L - sisip.kiri - sisip.kanan), bebasT = () => Math.max(160, T - sisip.atas - sisip.bawah), pusatX = () => sisip.kiri + bebasL() / 2, pusatY = () => sisip.atas + bebasT() / 2;
  const hitungKamera = () => {
    const cy = Math.cos(kam.yaw), sy = Math.sin(kam.yaw), cp = Math.cos(kam.pitch), sp = Math.sin(kam.pitch), mata = [kam.x + kam.jarak * sy * cp, kam.y + kam.jarak * sp, kam.z + kam.jarak * cy * cp]; V = { mata, F: [-sy * cp, -sp, -cy * cp], R: [cy, 0, -sy], U: [-sy * sp, cp, -cy * sp] };
    f = fokal(bebasL(), bebasT()); K.fov = (2 * Math.atan(T / 2 / f) * 180) / Math.PI; K.aspect = L / T; K.near = Math.max(0.2, kam.jarak * 0.04); K.far = kam.jarak * 2.2 + (adegan?.jauh ?? 60); K.position.set(...mata); K.rotation.set(-kam.pitch, kam.yaw, 0, 'YXZ'); K.setViewOffset(L, T, L / 2 - pusatX(), T / 2 - pusatY(), L, T); K.updateMatrixWorld();
    uR.value.set(...V.R); uU.value.set(...V.U); uF.value.set(...V.F); uSkala.value = f;
  };
  const proyeksi = ([x, y, z]) => { const { mata: P0, R: r, U: u, F } = V, a = x - P0[0], b = y - P0[1], d = z - P0[2], w = a * F[0] + b * F[1] + d * F[2]; return [pusatX() + (f * (a * r[0] + d * r[2])) / w, pusatY() - (f * (a * u[0] + b * u[1] + d * u[2])) / w, w]; };
  const sinar = (x, y) => { const v = [0, 1, 2].map((i) => V.F[i] + (V.R[i] * (x - pusatX()) - V.U[i] * (y - pusatY())) / f), l = Math.hypot(...v); return v.map((q) => q / l); };
  // Bayangan memusat ke bagian yang sedang dilihat supaya tajam dari dekat, dan hanya digambar ulang bila perlu
  function aturBayang() { const C = adegan.cahaya; let r = C.jari, [x, y, z] = C.pusat; if (C.ikut) { r = C.jari; while (r > 240 && r > kam.jarak * 1.15) r /= 1.5; r = Math.min(C.jari, r); if (r < C.jari * 0.9) { const q = r / 4; x = Math.round(tuju.x / q) * q; z = Math.round(tuju.z / q) * q; } } const kunci = [r, x, z].map((v) => v.toFixed(1)).join(); if (kunci === daerah) return; daerah = kunci; const c = surya.shadow.camera, l = Math.hypot(...C.arah), j = Math.max(r * 2, C.tinggi ?? 0); surya.position.set(x + (C.arah[0] / l) * j, y + (C.arah[1] / l) * j, z + (C.arah[2] / l) * j); surya.target.position.set(x, y, z); c.left = c.bottom = -r; c.right = c.top = r; c.near = j * 0.05; c.far = j * 2.2; c.updateProjectionMatrix(); surya.shadow.normalBias = (r / 2048) * 1.6; surya.shadow.bias = -0.0004; surya.shadow.radius = C.lembut ?? 2; kotorBayang = true; }

  // ---- Label HTML: hanya digeser lewat transform, jadi tidak memicu tata letak ulang
  let label = new Map();
  const aturLabel = (a) => { const lama = label; label = new Map(); for (const x of a) { let e = lama.get(x.id); if (!e) { e = { el: document.createElement('div'), tk: 0 }; e.el.className = 'lb'; wadah.append(e.el); } if (e.html !== x.html || e.kelas !== x.kelas) { e.el.innerHTML = e.html = x.html; e.kelas = x.kelas; e.el.className = 'lb ' + (x.kelas ?? ''); e.w = e.el.offsetWidth; e.h = e.el.offsetHeight; } Object.assign(e, { pos: x.pos, naik: x.naik ?? 0, geser: x.geser ?? 0, urut: x.urut ?? 0, wajib: x.wajib, tingkat: x.tingkat ?? 0, lebar: !!x.lebar, dari: x.dari ?? 0, sampai: x.sampai ?? 1e9 }); label.set(x.id, e); lama.delete(x.id); } lama.forEach((e) => e.el.remove()); ukurHalangan(); minta(); };
  let halangan = []; const ukurHalangan = () => { const k = kanvas.getBoundingClientRect(); halangan = [...document.querySelectorAll('.halang')].flatMap((e) => { const b = e.getBoundingClientRect(); return b.width && b.top < k.bottom && b.bottom > k.top ? [[b.left - k.left - 4, b.top - k.top - 4, b.right - k.left + 4, b.bottom - k.top + 4]] : []; }); };
  const pasangLabel = () => {
    const setara = (kam.jarak * Math.min(bebasL() * 1.12, bebasT() * 1.75)) / f; // jarak yang memberi ukuran tampak yang sama di jendela biasa
    const ada = [...halangan], bebas = (k) => !ada.some((q) => q[0] < k[2] + 2 && q[2] > k[0] - 2 && q[1] < k[3] + 1 && q[3] > k[1] - 1);
    for (const e of label.values()) e.s = proyeksi(typeof e.pos === 'function' ? e.pos() : e.pos);
    for (const e of [...label.values()].sort((a, b) => a.urut - b.urut || (a.tingkat && b.tingkat ? b.s[1] - a.s[1] : 0))) {
      const [x, y, w] = e.s, x0 = Math.round(x - e.w / 2 + e.geser * (e.w / 2 + 16)); let ok = w > 0.5 && x > -10 && x < L + 10 && y > -20 && y < T + 90 && setara >= e.dari && setara <= e.sampai, lx = x0, ly = 0, naik = e.naik;
      if (ok) {
        let muat = false; const samping = e.lebar ? [0, -0.55, 0.55] : [0], coba = [e.tk >> 2 > e.tingkat ? 0 : e.tk, ...Array.from({ length: e.tingkat + 1 }, (_, i) => samping.map((_, k) => i * 4 + k)).flat().filter((i) => i !== e.tk)];
        for (const t of coba) { naik = e.naik + (t >> 2) * 19; lx = Math.max(3, Math.min(L - e.w - 3, x0 + Math.round((samping[t & 3] ?? 0) * e.w))); ly = Math.round(y - naik - e.h); const kt = [lx, ly, lx + e.w, ly + e.h]; if (ly > 1 && bebas(kt)) { ada.push(kt); e.tk = t; muat = true; break; } }
        if (!muat && e.wajib) { naik = e.naik; lx = Math.max(3, Math.min(L - e.w - 3, x0)); ly = Math.round(y - naik - e.h); ada.push([lx, ly, lx + e.w, ly + e.h]); muat = true; } ok = muat;
      }
      if (ok) { const t = `translate3d(${lx}px,${ly}px,0)`; if (e.t !== t) e.el.style.transform = e.t = t; const g = `${naik}|${Math.round(x - lx)}`; if (e.tingkat && e.g !== g) { e.g = g; e.el.style.setProperty('--tiang', naik + 'px'); e.el.style.setProperty('--titik', Math.max(6, Math.min(e.w - 6, x - lx)) + 'px'); } }
      if (e.ok !== ok) { e.el.style.visibility = ok ? 'visible' : 'hidden'; e.ok = ok; }
    }
  };

  // Bila laptop kewalahan, sudut teduh dilepas dulu, lalu ketajaman diturunkan selama bergerak dan dipulihkan saat diam.
  // Bila tetap lambat sesudah diturunkan, sebabnya bukan gambar ini dan mutu penuh dipakai lagi.
  let contoh = [], sebelum = 0, kunciMutu = false; const TAHAP = [[0, 1], [1, 1], [1, 0.75], [1, 0.56]];
  function aturMutu(ms) { if (kunciMutu || ms > 250) return; contoh.push(ms); if (contoh.length < 30) return; const m = contoh.sort((a, b) => a - b)[15]; contoh = []; if (m <= 24) return; if (mutu < TAHAP.length - 1) { sebelum ||= m; mutu++; } else if (m > sebelum * 0.9) { mutu = 0; kunciMutu = true; } }
  function gambar(kini) {
    id = 0; if (!adegan || !L) return; const dt = Math.min(0.05, akhir ? (kini - akhir) / 1000 : 0.016); let gerak = false;
    const k = tenang.matches ? 1 : 1 - Math.exp(-dt * (jari.size ? 26 : 7)); for (const n in kam) { const d = tuju[n] - kam[n], h = n === 'yaw' || n === 'pitch' ? 0.0006 : kam.jarak * 0.0006; if (Math.abs(d) > h) { kam[n] += d * k; gerak = true; } else kam[n] = tuju[n]; }
    if (adegan.langkah?.(tenang.matches ? 9 : dt)) { gerak = true; kotorBayang = true; }
    if (akhir) { waktu.push(kini - akhir); if (waktu.length > 240) waktu.shift(); aturMutu(kini - akhir); }
    const [jalurIni, tajam] = gerak || jari.size ? TAHAP[mutu] : TAHAP[Math.min(mutu, 1)], dpr = Math.min(2, devicePixelRatio || 1) * tajam;
    if (pakaiDpr !== dpr || kanvas.width !== Math.floor(L * dpr) || kanvas.height !== Math.floor(T * dpr)) { pakaiDpr = dpr; R.setPixelRatio(dpr); R.setSize(L, T, false); uPx.value.set(2 / (L * dpr), 2 / (T * dpr)); }
    uJam.value = tenang.matches ? 0 : (kini / 1000) % 600; hitungKamera(); aturBayang(); if (kotorBayang) { surya.shadow.needsUpdate = true; kotorBayang = false; }
    pipa[jalurIni].render(); pasangLabel(); kabarKamera?.(kam);
    if (gerak || (adegan.hidup && !mutu && !tenang.matches && kini - sentuh < 7000)) { akhir = kini; diam = 0; minta(); } else { akhir = 0; siapkanRingan(); if (mutu > 1 && !diam) { diam = 1; minta(); } }
  }
  // Jalur gambar yang lebih ringan disiapkan sekali per adegan saat layar diam, supaya perpindahan mutu tidak tersendat
  const hangat = new Set(); let jamHangat = 0;
  const siapkanRingan = () => { clearTimeout(jamHangat); if (!adegan || hangat.has(adegan)) return; jamHangat = setTimeout(() => { if (id || jari.size || !L || document.hidden) return; hangat.add(adegan); if (mutu) return; pipa[1].render(); pipa[0].render(); }, 1500); };
  function minta() { if (!id) id = requestAnimationFrame(gambar); }

  // ---- Tetikus, sentuhan, dan roda
  const jari = new Map(); let geser = 0, cubit = 0, sudutJari = 0, tekan = 0, pegang = null, laju = [0, 0, 0], sentuh = 0, bidik = null, bawa = null, arahTunjuk = null, ditunjuk = null;
  const posisi = (e) => { const b = kanvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const cari = (x, y) => (V && adegan?.cari(x, y, { proyeksi, sinar, mata: V.mata, f })) || null;
  const sorot = (k) => { if ((k?.id ?? null) === ditunjuk) return; ditunjuk = k?.id ?? null; adegan?.sorot?.(ditunjuk); kanvas.style.cursor = k ? 'pointer' : 'grab'; minta(); };
  const tanah = (x, y) => { const s = sinar(x, y), t = -V.mata[1] / s[1]; return t > 0 ? [V.mata[0] + s[0] * t, V.mata[2] + s[2] * t] : null; };
  // Sasaran kamera tidak boleh keluar dari ruangan atau peta
  const kx = (v) => { const B = batas.x ?? batas.luas ?? 0; return Math.max(-B, Math.min(B, v)); }, kz = (v) => { const B = batas.luas ?? 0, [a, b] = batas.z ?? [-B, B]; return Math.max(a, Math.min(b, v)); };
  /** Titik yang dipegang. Bila lantainya jauh di balik dinding atau di atas cakrawala, geseran mengikuti layar. */
  const genggam = (p) => { const t = tanah(...p); return t && Math.hypot(t[0] - V.mata[0], t[1] - V.mata[2]) < kam.jarak * 1.6 ? t : { layar: p }; };
  // Titik tanah yang dipegang tetap berada di bawah kursor selama digeser
  const geserKe = (x, y) => {
    if (!pegang) return false; const X = tuju.x, Z = tuju.z;
    if (pegang.layar) { const q = kam.jarak / f, dx = (x - pegang.layar[0]) * q, dy = ((y - pegang.layar[1]) * q) / Math.max(0.5, Math.sin(kam.pitch)), cy = Math.cos(kam.yaw), sy = Math.sin(kam.yaw); pegang.layar = [x, y]; tuju.x = kx(X - cy * dx - sy * dy); tuju.z = kz(Z + sy * dx - cy * dy); }
    else { const t = tanah(x, y); if (!t || Math.hypot(t[0] - V.mata[0], t[1] - V.mata[2]) > kam.jarak * 3.2) return false; tuju.x = kx(pegang[0] - t[0] + kam.x); tuju.z = kz(pegang[1] - t[1] + kam.z); }
    digeser = true; const kini = performance.now(), dt = Math.max(4, kini - laju[2]); laju = [laju[0] * 0.6 + ((tuju.x - X) / dt) * 0.4, laju[1] * 0.6 + ((tuju.z - Z) / dt) * 0.4, kini]; return true; };
  let digeser = false; // kamera sudah digerakkan sendiri oleh pengguna
  const putar = (dx, dy) => { digeser = true; tuju.yaw = Math.max(-batas.yaw, Math.min(batas.yaw, tuju.yaw + dx)); tuju.pitch = Math.max(batas.p0, Math.min(batas.p1, tuju.pitch + dy)); batasPitch(); };
  const angkat = (k) => { bawa = k; kanvas.style.cursor = 'grabbing'; tunjuk(null); kartu?.mulai(k); };
  const bebasDi = (e) => document.elementFromPoint(e.clientX, e.clientY) === kanvas; // bukan di atas kartu yang menutupi pemandangan
  const lepasBawaan = (t, id) => { const b = bawa; bawa = null; adegan.lepas(b, id === undefined ? t : null, seret); if (id !== undefined) seret(b, id); kartu?.selesai(); kanvas.style.cursor = 'grab'; minta(); };
  kanvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return; try { kanvas.setPointerCapture(e.pointerId); } catch { /* peristiwa buatan */ }
    jari.set(e.pointerId, [e.clientX, e.clientY]); clearTimeout(tekan); if (bawa) lepasBawaan(null); geser = jari.size > 1 ? 99 : 0; cubit = 0; tunjuk(null); if (jari.size > 1 || !V) { pegang = null; return; }
    const p = posisi(e), k = e.button === 2 || e.shiftKey ? null : cari(...p), boleh = k && adegan.bisaSeret?.(k); pegang = (adegan.geserUtama ? e.button !== 2 && !e.shiftKey : e.button === 2 || e.shiftKey) ? genggam(p) : null; laju = [0, 0, 0]; bidik = boleh === true && e.pointerType !== 'touch' ? k : null; // di layar sentuh usapan selalu menggeser, mengangkat harus ditahan
    if (boleh) tekan = setTimeout(() => { if (geser < 5 && jari.size === 1) { geser = 5; angkat(k); adegan.seret(k, tanah(...p) ?? [0, 0]); minta(); } }, 420); // tekan lama mengangkat gedung dengan alat apa pun
  });
  kanvas.addEventListener('pointermove', (e) => {
    const l = jari.get(e.pointerId); sentuh = performance.now();
    if (!l) { const p = posisi(e), mulai = !arahTunjuk; arahTunjuk = p; if (mulai) requestAnimationFrame(() => { const q = arahTunjuk; arahTunjuk = null; if (jari.size || !V) return; const k = cari(...q); sorot(k); tunjuk(k, ...q); if (adegan?.hidup) minta(); }); return; }
    const dx = e.clientX - l[0], dy = e.clientY - l[1]; jari.set(e.pointerId, [e.clientX, e.clientY]);
    if (jari.size > 1) { const [a, b] = [...jari.values()], j = Math.hypot(a[0] - b[0], a[1] - b[1]), s = Math.atan2(b[1] - a[1], b[0] - a[0]); if (cubit) { dekat(cubit / j); let d = s - sudutJari; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; putar(d, dy * 0.002); } cubit = j; sudutJari = s; return; }
    geser += Math.abs(dx) + Math.abs(dy); if (geser < 5) return; clearTimeout(tekan);
    if (!bawa && bidik) { angkat(bidik); bidik = null; }
    if (bawa) { const t = tanah(...posisi(e)), id = kartu?.gerak(e.clientX, e.clientY); if (t) adegan.seret(bawa, t, id !== undefined || !bebasDi(e)); minta(); return; }
    kanvas.style.cursor = 'grabbing'; if (pegang) geserKe(...posisi(e)); else putar(-dx * 0.005, dy * 0.004); minta();
  });
  const lepas = (e) => {
    clearTimeout(tekan); if (!jari.delete(e.pointerId)) return; const naik = e.type === 'pointerup'; bidik = null; kanvas.style.cursor = 'grab';
    if (bawa) return lepasBawaan(naik && geser >= 5 && bebasDi(e) ? tanah(...posisi(e)) : null, naik ? kartu?.gerak(e.clientX, e.clientY) : undefined);
    if (pegang && naik && geser >= 5 && performance.now() - laju[2] < 60 && !tenang.matches) { const q = Math.min(190, (kam.jarak * 0.16) / Math.max(1e-6, Math.hypot(...laju.slice(0, 2)))); tuju.x = kx(tuju.x + laju[0] * q); tuju.z = kz(tuju.z + laju[1] * q); minta(); } // meluncur sebentar setelah dilepas
    pegang = null; if (naik && geser < 5 && e.button === 0) { const k = cari(...posisi(e)); if (k) klik(k); }
  };
  kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas); kanvas.addEventListener('contextmenu', (e) => e.preventDefault());
  kanvas.addEventListener('pointerleave', () => { if (jari.size) return; sorot(null); tunjuk(null); });
  const batasPitch = () => { const p0 = Math.max(batas.p0, adegan?.pitchDekat && tuju.jarak < 260 ? adegan.pitchDekat : 0); if (tuju.pitch < p0) tuju.pitch = p0; };
  const dekat = (x, titik) => { digeser = true; const j = tuju.jarak; tuju.jarak = Math.max(batas.j0, Math.min(batas.j1, j * x)); const sasar = titik && x < 1 && adegan?.badan && cari(...titik), b = sasar && adegan.badan(sasar), g0 = b ? [b[0], b[2]] : titik && adegan?.geserUtama && tanah(...titik), g = g0 && [kx(g0[0]), kz(g0[1])], r = tuju.jarak / j; if (g && Math.hypot(g[0] - tuju.x, g[1] - tuju.z) < j * 2) { tuju.x = kx(tuju.x + (g[0] - tuju.x) * (1 - r)); tuju.z = kz(tuju.z + (g[1] - tuju.z) * (1 - r)); }
    if (b) tuju.y += (b[1] - tuju.y) * (1 - r); else if (r > 1 && adegan?.badan) tuju.y += (0.6 - tuju.y) * (1 - 1 / r); // mendekat ke badan orangnya, menjauh kembali ke lantai
    batasPitch(); minta(); };
  kanvas.addEventListener('wheel', (e) => { e.preventDefault(); sentuh = performance.now(); dekat(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 0.0013), posisi(e)); }, { passive: false });
  new ResizeObserver(() => { const b = kanvas.getBoundingClientRect(); if (!b.width || (b.width === L && b.height === T)) return; L = b.width; T = b.height; ukurHalangan(); adegan?.ukuran?.(bebasL(), bebasT()); if (id) cancelAnimationFrame(id); gambar(performance.now()); }).observe(kanvas);

  const cahayaAktif = (C) => { C.peta ??= lingkungan(C.lingkungan); dunia.environment = C.peta; dunia.environmentIntensity = C.kuat ?? 1; surya.color.setRGB(...C.matahari); surya.intensity = C.terang; R.toneMappingExposure = C.pajanan ?? 1; uAtas.value.set(C.latar[0]); uBawah.value.set(C.latar[1]); uTepi.value = C.tepi ?? 0.25; uRedup.value.set(...(C.redup ?? [0.1, 0.1, 0.1])); bTeduh.opacity = C.teduh ?? 0.3; teduh.radius.value = C.sudut[0]; teduh.thickness.value = C.sudut[0]; teduh.scale.value = C.sudut[1]; uJari.value = C.sudut[0] * 0.5; daerah = ''; };
  return {
    sisipan(s) { if (['kiri', 'kanan', 'atas', 'bawah'].every((k) => sisip[k] === s[k])) return ukurHalangan(); sisip = { ...s }; ukurHalangan(); if (L) adegan?.ukuran?.(bebasL(), bebasT()); minta(); }, THREE, jala, gabungan, hologram, sinarAlas, instans, isi, wajah, tulisan, lantaiTeduh, grup, koin, aturLabel, minta, dekat, proyeksi: (p) => proyeksi(p),
    bayangBerubah: () => { kotorBayang = true; minta(); }, lampu: (o, induk) => { const l = new THREE.PointLight(new THREE.Color(...o.warna), o.terang, o.jauh ?? 0, 2); l.position.set(...o.letak); induk.add(l); return l; },
    pakai(a, kamera, langsung) { if (kamera) digeser = false; const ganti = adegan !== a; if (ganti) { if (adegan) dunia.remove(adegan.akar); dunia.add(a.akar); cahayaAktif(a.cahaya); if (L) a.ukuran?.(bebasL(), bebasT()); } adegan = a; sentuh = performance.now(); if (ganti && !kunciMutu) { mutu = 0; sebelum = 0; contoh = []; } batas = { ...batas, luas: 0, x: undefined, z: undefined, ...a.batas }; if (kamera) { Object.assign(tuju, kamera); if (langsung || ganti) Object.assign(kam, tuju); } kotorBayang = true; if (ganti) ditunjuk = null; minta(); },
    /** Kamera yang membuat semua titik ini pas di bagian kanvas yang tidak tertutup kartu. `sela` = [atas, samping, bawah] dalam piksel. */
    bingkaikan(titik, yaw, pitch, y0 = 0, sela = [10, 14, 10]) {
      const l0 = kanvas.clientWidth || L || 900, t0 = kanvas.clientHeight || T || 600, bl = Math.max(200, l0 - sisip.kiri - sisip.kanan), bt = Math.max(160, t0 - sisip.atas - sisip.bawah), F0 = fokal(bl, bt), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), F = [-sy * cp, -sp, -cy * cp], R = [cy, 0, -sy], U = [-sy * sp, cp, -cy * sp], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      let c = [0, 1, 2].map((i) => titik.reduce((s, p) => s + p[i], 0) / titik.length), j = Math.max(...titik.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) * 3;
      for (let n = 0; n < 30; n++) { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const p of titik) { const q = p.map((v, i) => v - c[i]), w = Math.max(j * 0.05, j + dot(q, F)), x = (F0 * dot(q, R)) / w, y = (F0 * dot(q, U)) / w; a = Math.min(a, x); b = Math.max(b, x); d = Math.min(d, y); e = Math.max(e, y); } const mx = (a + b) / 2, my = (d + e) / 2 + (sela[0] - sela[2]) / 2; c = c.map((v, i) => v + ((R[i] * mx + U[i] * my) * j) / F0); j *= Math.max(0.6, Math.min(1.6, Math.max((b - a) / (bl - 2 * sela[1]), (e - d) / (bt - sela[0] - sela[2])))); }
      const k = (c[1] - y0) / sp; return { yaw, pitch, x: c[0] + F[0] * k, y: y0, z: c[2] + F[2] * k, jarak: j + k };
    },
    digeser: () => digeser, arah(k) { digeser = false; const q = { ...k }; if (q.yaw !== undefined && batas.yaw > 10) q.yaw += Math.round((tuju.yaw - q.yaw) / (Math.PI * 2)) * Math.PI * 2; Object.assign(tuju, q); minta(); }, belok(d) { digeser = true; tuju.yaw = Math.max(-batas.yaw, Math.min(batas.yaw, tuju.yaw + d)); minta(); },
    statistik: () => ({ waktu: waktu.slice(), mutu, L: L && bebasL(), T: L && bebasT(), kam: { ...kam }, webgpu: !!R.backend.isWebGPUBackend, info: { ...R.info.render }, memori: { ...R.info.memory } }), hapusStatistik: () => { waktu.length = 0; }, R,
  };
}
