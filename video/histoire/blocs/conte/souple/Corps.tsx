/** SOUPLE — le corps à l'écran : trois tons francs de dessin animé, un liseré de néon, un contour à l'encre, le reflet dans le sol mouillé. Une fonction du temps, rien d'autre. */
import { matiereAura, regleAura, type EtatAura } from "./Aura";
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { V3 } from "./corps";
import { masque, morceaux, type Morceau } from "./persos";
import { J, peau, point, qv, type Creux, type Pose } from "./squelette";
import { texVisage, type Mine } from "./visage";

export type Lumieres = { /** d'où vient la grande lumière */ cle: V3; cleC: V3; ombreC: V3; /** liserés : direction, couleur */ l1: V3; c1: V3; l2: V3; c2: V3 };
export type EtatCorps = { qui: string; pose: Pose; avant: Pose; dt: number; mine: Mine; creux?: Creux[]; etire?: number; /** 0..1 : tout devient blanc (image du choc) */ blanc?: number; tremble?: V3; /** le point chaud de la douleur (monde) */ brulures?: Array<{ p: V3; k: number; r: number }>; /** traces laissées (repère bras en croix) */ traces?: Array<{ p: V3; k: number }>; /** 0..1,5 : les braises des bandes, les liserés d'Iris */ feu?: number; aura?: EtatAura; /** morceaux à cacher (le chapeau envolé) */ sans?: string[]; /** 0..1 : on lui a pris son prénom */ gris?: number; /** une silhouette d'aura, sans corps : ce qui reste après une téléportation */ fantome?: boolean };
const VIS = (m: number): boolean => m === 9 || m === 11;
const VERT = `attribute vec3 aT; attribute vec3 aNT; attribute vec3 aC; varying vec3 vT; varying vec3 vNT; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec2 vU;
void main() { vT = aT; vNT = aNT; vC = aC; vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `precision highp float; varying vec3 vT; varying vec3 vNT; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec2 vU;
uniform int uM; uniform sampler2D uTex; uniform vec3 uCle, uCleC, uOmbre, uL1, uC1, uL2, uC2; uniform float uBlanc, uFeu, uMir, uGris; uniform vec4 uBr[2]; uniform float uBrR[2]; uniform vec4 uTr[6];
float h3(vec3 p) { p = fract(p * 0.3183 + vec3(0.1, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gr(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), q = mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y); return mix(a, q, f.z); }
float b(float a, float x) { float w = fwidth(x) * 0.75 + 1e-5; return smoothstep(a - w, a + w, x); }
float bande(float a, float c, float x) { return b(a, x) * (1.0 - b(c, x)); }
vec3 lin(float r, float g, float bl) { return pow(vec3(r, g, bl) / 255.0, vec3(2.2)); }
void main() {
  vec3 c = vC, e = vec3(0.0); float al = 1.0, mouille = uM == 0 ? 0.1 : 0.16; vec3 T = vT, NT = normalize(vNT); float ax = abs(T.x);
  if (uM == 10) e += vC; if (uM == 11) { vec4 t = texture2D(uTex, vU); if (t.a < 0.02) discard; c = t.rgb; al = t.a; e += pow(t.rgb, vec3(1.4)) * (1.4 + 0.9 * uFeu); }
  if (uM == 9) { vec4 t = texture2D(uTex, vU); if (t.a < 0.02) discard; c = t.rgb; al = t.a; }
  if (uM == 1) { // le blouson : lisérés crème, épaules plus claires, bande dans le dos
    vec3 cr = lin(255.0, 236.0, 205.0), cl = lin(255.0, 138.0, 40.0); c = mix(c, cl, b(1.445 + 0.05 * ax, T.y) * step(ax, 0.3)); c = mix(c, cr, bande(1.137, 1.156, T.y) * step(ax, 0.26)); c = mix(c, cr, bande(1.545, 1.58, T.y) * step(ax, 0.13));
    c = mix(c, cr, bande(0.402, 0.43, T.x)); c = mix(c, cr, bande(1.33, 1.352, T.y) * step(T.z, -0.02) * step(ax, 0.2)); c = mix(c, cr, (1.0 - b(0.074, ax)) * step(0.045, T.z)); }
  if (uM == 2) { vec3 o = lin(255.0, 106.0, 24.0); float d = step(0.35, NT.x * sign(T.x)); c = mix(c, o, d * bande(-0.021, 0.021, T.z + 0.004) * step(T.y, 0.985)); c = mix(c, c * 1.9, d * (bande(-0.03, -0.021, T.z + 0.004) + bande(0.021, 0.03, T.z + 0.004)) * step(T.y, 0.985)); c = mix(c, lin(20.0, 24.0, 44.0), bande(1.045, 1.085, T.y)); c = mix(c, lin(255.0, 210.0, 120.0), bande(1.05, 1.08, T.y) * step(ax, 0.028) * step(0.0, T.z)); }
  if (uM == 3) { // les bandes noires et les braises
    float f = abs(fract((ax + 0.18 * (T.y - 1.5)) * 36.0) - 0.5); c = mix(c, c * 2.6, 1.0 - b(0.06, f)); float n = 0.0; for (int i = 0; i < 4; i++) { float x = 0.578 + 0.042 * float(i); n = max(n, bande(x - 0.0055, x + 0.0055, ax - 0.25 * (T.z + 0.01)) * step(0.25, NT.y)); } e += lin(255.0, 122.0, 30.0) * n * (0.6 + 2.6 * uFeu); c = mix(c, vec3(0.0), n); }
  if (uM == 4) { c = mix(c, lin(238.0, 96.0, 28.0), 1.0 - b(0.024, T.y)); c = mix(c, lin(238.0, 96.0, 28.0), bande(0.118, 0.134, T.y)); float l = step(0.4, NT.y) * step(0.02, T.z) * step(T.z, 0.11); c = mix(c, lin(60.0, 66.0, 96.0), l * step(0.62, fract(T.z * 42.0)) * step(abs(ax - 0.1), 0.026)); }
  if (uM == 5) { mouille = 0.0; float m = sin(T.x * 130.0 + 3.0 * sin(T.y * 40.0)) * 0.5 + sin(T.z * 120.0 + T.y * 30.0) * 0.5; c *= 1.0 + 0.16 * m; }
  if (uM == 6) { // la combinaison : plaques claires, flancs sombres, filets de lumière
    vec3 p = lin(222.0, 234.0, 244.0), n = lin(16.0, 38.0, 62.0); float tronc = step(ax, 0.2) * step(1.02, T.y); float fl = b(0.78, abs(NT.x)) * tronc * step(T.y, 1.42); float jb = step(T.y, 0.95) * b(0.62, -NT.x * sign(T.x)); c = mix(c, n, max(fl, jb));
    float hp = 1.43 - 0.55 * ax, bp = 1.285 + 0.7 * ax; float pl = tronc * step(0.02, T.z) * b(bp, T.y) * (1.0 - b(hp, T.y)) * (1.0 - fl); c = mix(c, p, pl); float bd = tronc * step(0.0, T.z) * (bande(hp, hp + 0.012, T.y) + bande(bp - 0.012, bp, T.y)); c = mix(c, n, bd * (1.0 - fl));
    float dos = tronc * step(T.z, -0.02) * bande(0.0, 0.022, ax); c = mix(c, p, dos); c = mix(c, n, bande(1.03, 1.075, T.y) * step(ax, 0.24)); float fi = bande(1.049, 1.057, T.y) * step(ax, 0.24); e += lin(150.0, 240.0, 255.0) * fi * (0.5 + uFeu); c = mix(c, n, bande(0.43, 0.445, ax) * step(1.4, T.y)); c = mix(c, p, bande(0.215, 0.29, ax) * step(1.4, T.y) * step(-0.2, NT.y)); c = mix(c, p, bande(0.5, 0.585, T.y) * step(0.1, NT.z)); c = mix(c, n, (bande(0.488, 0.5, T.y) + bande(0.585, 0.597, T.y)) * step(0.1, NT.z)); }
  if (uM == 7) { float f = bande(0.622, 0.634, ax) + bande(0.752, 0.762, ax) * step(0.2, NT.y); e += lin(170.0, 244.0, 255.0) * f * (0.6 + 1.6 * uFeu); }
  if (uM == 8) { c = mix(c, lin(18.0, 40.0, 66.0), 1.0 - b(0.026, T.y)); c = mix(c, lin(20.0, 180.0, 210.0), bande(0.29, 0.316, T.y)); e += lin(150.0, 240.0, 255.0) * bande(0.026, 0.034, T.y) * (0.4 + uFeu); }
  for (int i = 0; i < 6; i++) { vec4 q = uTr[i]; if (q.w <= 0.0) continue; float d = distance(T, q.xyz) + 0.07 * (gr(T * 42.0) - 0.5); bool tete = q.y > 1.62; if (tete != (T.y > 1.62)) continue;
    if (tete) { if (uM == 0) c = mix(c, c * vec3(1.05, 0.42, 0.42), q.w * (1.0 - smoothstep(0.05, 0.12, d)) * 0.75); }
    else if (uM != 9 && uM != 11 && uM != 5) { float s = 1.0 - b(0.085, d), gf = b(0.8, abs(sin((T.x * 0.7 + T.y) * 95.0 + 3.0 * gr(T * 30.0)))) * (1.0 - b(0.12, d)); c = mix(c, c * 0.42 + vec3(0.015, 0.014, 0.02), s * 0.75 * q.w); c = mix(c, vec3(0.02, 0.018, 0.025), gf * 0.7 * q.w); } }
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.0) N = reflect(N, V);
  float k = dot(N, normalize(uCle)), t1 = b(0.1, k), t2 = b(0.62, k); vec3 r = c * mix(uOmbre, uCleC, t1); r += c * uCleC * 0.16 * t2; r *= 1.0 + 0.1 * N.y;
  if (uM == 5) { float h = dot(N, normalize(V + vec3(0.0, 1.1, 0.0))); r += c * vec3(1.7, 1.8, 2.4) * bande(0.8, 0.87, h) * (0.6 + 0.4 * sin(T.x * 90.0 + T.z * 70.0)); } float fr = 1.0 - max(dot(N, V), 0.0); if (uM != 9 && uM != 11) { r += uC1 * b(0.46, fr * (0.35 + 0.85 * max(dot(N, normalize(uL1)), 0.0))) * (0.35 + c); r += uC2 * b(0.46, fr * (0.35 + 0.85 * max(dot(N, normalize(uL2)), 0.0))) * (0.35 + c); float s = pow(max(dot(N, normalize(normalize(uCle) + V)), 0.0), 46.0); r += vec3(0.75, 0.85, 1.0) * b(0.62, s) * mouille; }
  for (int i = 0; i < 2; i++) { if (uBr[i].w <= 0.0) continue; float d = distance(vW, uBr[i].xyz) / uBrR[i], co = exp(-d * d * 1.3), an = bande(0.86, 1.0, d) * 0.55; r = mix(r, vec3(1.25, 0.1, 0.05), min(0.86, uBr[i].w * co)); r += vec3(1.3, 0.5, 0.16) * uBr[i].w * (exp(-d * d * 7.0) + an); }
  r += e; r = mix(r, vec3(dot(r, vec3(0.3, 0.5, 0.2))) * vec3(0.72, 0.76, 0.86), uGris); r = mix(r, vec3(1.35, 1.12, 1.02), uBlanc); r *= mix(vec3(1.0), vec3(0.34, 0.42, 0.72), uMir); gl_FragColor = vec4(r, al); }`;
const VCON = `uniform float uPx; uniform vec2 uR; void main() { vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec4 q = projectionMatrix * modelViewMatrix * vec4(position + normal * 0.01, 1.0); vec2 d = (q.xy / q.w - p.xy / p.w) * uR; float l = length(d); d = l > 1e-6 ? d / l : vec2(0.0); p.xy += d * uPx * 2.0 / uR * p.w; p.z += 0.00002 * p.w; gl_Position = p; }`;
const FCON = `uniform vec3 uC; void main() { gl_FragColor = vec4(uC, 1.0); }`;

export const CorpsSouple: React.FC<{ e: EtatCorps; l: Lumieres; px?: number; reflet?: boolean }> = ({ e, l, px = 3, reflet = true }) => {
  const taille = useThree((s) => s.size);
  const tout = useMemo(() => {
    const liste: Morceau[] = [...morceaux(e.qui), masque(e.qui)];
    return liste.map((m) => {
      const g = new THREE.BufferGeometry(), n = m.p.length / 3, pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute("position", pos); g.setAttribute("normal", nor); g.setAttribute("aT", new THREE.BufferAttribute(m.t, 3)); g.setAttribute("aNT", new THREE.BufferAttribute(m.nt, 3)); g.setAttribute("aC", new THREE.BufferAttribute(m.c, 3)); g.setAttribute("uv", new THREE.BufferAttribute((m as { uv?: Float32Array }).uv ?? new Float32Array(n * 2), 2)); g.setIndex(new THREE.BufferAttribute(m.i, 1));
      const v = VIS(m.motif), u = (mir: number) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: v ? THREE.FrontSide : THREE.DoubleSide, transparent: v, polygonOffset: v, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { uM: { value: m.motif }, uTex: { value: null }, uCle: { value: new THREE.Vector3() }, uCleC: { value: new THREE.Vector3() }, uOmbre: { value: new THREE.Vector3() }, uL1: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() }, uL2: { value: new THREE.Vector3() }, uC2: { value: new THREE.Vector3() }, uBlanc: { value: 0 }, uFeu: { value: 0 }, uMir: { value: mir }, uGris: { value: 0 }, uBr: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, uBrR: { value: [1, 1] }, uTr: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) } } });
      const con = new THREE.ShaderMaterial({ vertexShader: VCON, fragmentShader: FCON, side: THREE.BackSide, uniforms: { uPx: { value: 3 }, uR: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector3(0.004, 0.005, 0.018) } } });
      const corps = new THREE.Mesh(g, u(0)), mir = new THREE.Mesh(g, u(1)), trait = v ? null : new THREE.Mesh(g, con), coques = v ? [] : [new THREE.Mesh(g, matiereAura(1, 1)), new THREE.Mesh(g, matiereAura(2.3, 0.42))]; for (const q of coques) { q.renderOrder = 5; q.frustumCulled = false; } for (const x of [corps, mir, trait]) if (x) { x.frustumCulled = false; x.matrixAutoUpdate = true; } mir.scale.y = -1; if (v) { corps.renderOrder = 3; mir.renderOrder = -1; } return { m, g, pos, nor, corps, mir, trait, coques };
    });
  }, [e.qui]);
  useEffect(() => () => { for (const x of tout) { x.g.dispose(); (x.corps.material as THREE.Material).dispose(); (x.mir.material as THREE.Material).dispose(); (x.trait?.material as THREE.Material | undefined)?.dispose(); for (const q of x.coques) (q.material as THREE.Material).dispose(); } }, [tout]);
  useLayoutEffect(() => {
    const tex = texVisage(e.qui, e.mine);
    for (const x of tout) {
      peau(x.m, e.pose, e.avant, { creux: e.creux, etire: e.etire ?? 1, dt: e.dt, tremble: e.tremble }, x.pos.array as Float32Array, x.nor.array as Float32Array); x.pos.needsUpdate = true; x.nor.needsUpdate = true;
      for (const q of [x.corps, x.mir]) { const u = (q.material as THREE.ShaderMaterial).uniforms; u.uCle.value.set(...l.cle); u.uCleC.value.set(...l.cleC); u.uOmbre.value.set(...l.ombreC); u.uL1.value.set(...l.l1); u.uC1.value.set(...l.c1); u.uL2.value.set(...l.l2); u.uC2.value.set(...l.c2); u.uBlanc.value = e.blanc ?? 0; if (u.uGris) u.uGris.value = e.gris ?? 0; u.uFeu.value = e.feu ?? 0; for (let i = 0; i < 2; i++) { const z = e.brulures?.[i]; (u.uBr.value as THREE.Vector4[])[i].set(z?.p[0] ?? 0, (z?.p[1] ?? 0) * (q === x.mir ? -1 : 1), z?.p[2] ?? 0, z?.k ?? 0); (u.uBrR.value as number[])[i] = z?.r ?? 1; } for (let i = 0; i < 6; i++) { const z = e.traces?.[i]; (u.uTr.value as THREE.Vector4[])[i].set(z?.p[0] ?? 0, z?.p[1] ?? 0, z?.p[2] ?? 0, z?.k ?? 0); } if (VIS(x.m.motif)) u.uTex.value = tex; }
      if (x.trait) { const u = (x.trait.material as THREE.ShaderMaterial).uniforms; u.uPx.value = px; u.uR.value.set(taille.width, taille.height); } x.mir.visible = reflet && !e.fantome; x.corps.visible = !e.fantome; if (x.trait) x.trait.visible = !e.fantome; for (const q of x.coques) { q.visible = !!e.aura && e.aura.k + e.aura.km > 0.02; if (e.aura) regleAura(q.material as THREE.ShaderMaterial, e.aura); }
    }
  });
  return <>{tout.filter((x) => !e.sans?.includes(x.m.nom)).map((x) => <React.Fragment key={x.m.nom}><primitive object={x.corps} />{x.trait && <primitive object={x.trait} />}<primitive object={x.mir} />{x.coques.map((q, i) => <primitive key={i} object={q} />)}</React.Fragment>)}</>;
};

/** Un ruban plein, lumineux, transparent aux bords : traînée d'un poing, d'un pied. Points du plus récent au plus ancien, largeur en mètres. */
export const Ruban: React.FC<{ pts: V3[]; larg: (k: number) => number; c: V3; o: number; axe?: V3 }> = ({ pts, larg, c, o, axe }) => {
  const cam = useThree((s) => s.camera), n = 40;
  const g = useMemo(() => { const x = new THREE.BufferGeometry(), i: number[] = []; for (let k = 0; k < n - 1; k++) { const q = k * 2; i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } x.setIndex(i); x.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const uv = new Float32Array(n * 4); for (let k = 0; k < n; k++) uv.set([k / (n - 1), 0, k / (n - 1), 1], k * 4); x.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return x; }, []);
  const m = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Vector3() }, uO: { value: 1 } }, vertexShader: "varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 uC; uniform float uO; varying vec2 vU; void main() { float a = pow(1.0 - vU.x, 1.4) * smoothstep(0.0, 0.25, vU.y) * smoothstep(1.0, 0.55, vU.y); float c = smoothstep(0.55, 0.9, vU.y) * (1.0 - vU.x); gl_FragColor = vec4((uC + vec3(1.2) * c) * a * uO, a * uO); }" }), []);
  useEffect(() => () => { g.dispose(); m.dispose(); }, [g, m]);
  useLayoutEffect(() => {
    m.uniforms.uC.value.set(...c); m.uniforms.uO.value = o; const p = g.getAttribute("position") as THREE.BufferAttribute, cv = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), d = new THREE.Vector3(), v = new THREE.Vector3();
    for (let k = 0; k < n; k++) { const t = k / (n - 1), q = cv.getPoint(t); cv.getTangent(t, d); if (axe) v.set(...axe); else v.copy(cam.position).sub(q).cross(d).normalize(); const w = larg(t); p.setXYZ(k * 2, q.x - v.x * w, q.y - v.y * w, q.z - v.z * w); p.setXYZ(k * 2 + 1, q.x + v.x * w, q.y + v.y * w, q.z + v.z * w); } p.needsUpdate = true;
  });
  return <mesh geometry={g} material={m} frustumCulled={false} renderOrder={5} />;
};

/** L'écharpe d'Iris : deux longs pans qui suivent le chemin de son cou avec retard ; la vitesse les tend, la gravité et le vent les ramènent. */
export const Echarpe: React.FC<{ film: (T: number) => Pose; T: number; vent?: V3; px?: number; l: Lumieres; reflet?: boolean; /** pas de vent : elle pend, elle ne flotte pas */ calme?: boolean; /** couleur, couleur du bout */ coul?: [V3, V3] }> = ({ film, T, vent = [-0.5, 0, 0.15], px = 3, l, reflet = true, calme = false, coul }) => {
  const N = 22, A = 6, taille = useThree((s) => s.size);
  const o = useMemo(() => [0, 1].map(() => {
    const g = new THREE.BufferGeometry(), i: number[] = [], n = (N + 1) * A; for (let k = 0; k < N; k++) for (let a = 0; a < A; a++) { const b = (a + 1) % A, p = k * A; i.push(p + a, p + b, p + A + a, p + b, p + A + b, p + A + a); } for (let a = 1; a < A - 1; a++) i.push(N * A, N * A + a, N * A + a + 1); g.setIndex(i); for (const [c, d] of [["position", 3], ["normal", 3], ["aT", 3], ["aNT", 3], ["aC", 3], ["uv", 2]] as const) g.setAttribute(c, new THREE.BufferAttribute(new Float32Array(n * d), d)); const c = g.getAttribute("aC") as THREE.BufferAttribute; for (let k = 0; k <= N; k++) for (let a = 0; a < A; a++) { const b = k > N - 3 && k < N ? (coul?.[1] ?? [0.007, 0.45, 0.62]) : (coul?.[0] ?? [0.9, 0.93, 0.97]); c.setXYZ(k * A + a, b[0], b[1], b[2]); }
    const u = (mir: number) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { uM: { value: 0 }, uTex: { value: null }, uCle: { value: new THREE.Vector3() }, uCleC: { value: new THREE.Vector3() }, uOmbre: { value: new THREE.Vector3() }, uL1: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() }, uL2: { value: new THREE.Vector3() }, uC2: { value: new THREE.Vector3() }, uBlanc: { value: 0 }, uFeu: { value: 0 }, uMir: { value: mir }, uGris: { value: 0 }, uBr: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, uBrR: { value: [1, 1] }, uTr: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) } } });
    const con = new THREE.ShaderMaterial({ vertexShader: VCON, fragmentShader: FCON, side: THREE.BackSide, uniforms: { uPx: { value: 3 }, uR: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector3(0.004, 0.005, 0.018) } } }), corps = new THREE.Mesh(g, u(0)), mir = new THREE.Mesh(g, u(1)), trait = new THREE.Mesh(g, con); mir.scale.y = -1; for (const x of [corps, mir, trait]) x.frustumCulled = false; return { g, corps, mir, trait };
  }), []);
  useLayoutEffect(() => {
    o.forEach((x, s) => {
      const lon = s ? 0.062 : 0.052, sg = s ? 1 : -1, anc = (t: number): V3 => point(film(Math.max(0, t)), "torse", [sg * 0.045, 1.575, -0.088]), base = film(T), dos = qv(base.q[J.torse], [sg * 0.25, -0.15, -1]), P: V3[] = [anc(T)]; let dir: V3 = dos;
      for (let k = 1; k <= N; k++) { const q = anc(T - k * 0.021), p = P[k - 1], w = k / N, ag = calme ? 0.03 : 1, f = Math.sin(T * 7 - k * 0.55 + s * 1.9) * 0.55 * w * ag, h = Math.cos(T * 5.3 - k * 0.42 + s) * 0.35 * w * ag; let d: V3 = [(q[0] - P[0][0]) * 2.2 + vent[0] * (0.3 + w) + dos[0] * 0.5 * (1 - w), (q[1] - P[0][1]) * 2.2 + vent[1] - 0.62 + h * 0.5 + dos[1] * 0.3 * (1 - w), (q[2] - P[0][2]) * 2.2 + vent[2] * (0.3 + w) + f + dos[2] * 0.5 * (1 - w)]; const n0 = Math.hypot(...d) || 1; d = d.map((v, i) => dir[i] * 0.45 + (v / n0) * 0.55) as V3; const n1 = Math.hypot(...d) || 1; dir = d.map((v) => v / n1) as V3; const z: V3 = [p[0] + dir[0] * lon, p[1] + dir[1] * lon, p[2] + dir[2] * lon]; if (z[1] < 0.03) z[1] = 0.03; P.push(z); }
      const p = x.g.getAttribute("position") as THREE.BufferAttribute, nr = x.g.getAttribute("normal") as THREE.BufferAttribute; let u = new THREE.Vector3(...qv(base.q[J.torse], [1, 0, 0]));
      for (let k = 0; k <= N; k++) { const a = P[Math.max(0, k - 1)], b = P[Math.min(N, k + 1)], t = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); u = u.clone().addScaledVector(t, -u.dot(t)).normalize(); const w = t.clone().cross(u), tw = 0.5 * Math.sin(k * 0.33 - T * 4 + s), U = u.clone().multiplyScalar(Math.cos(tw)).addScaledVector(w, Math.sin(tw)), W = t.clone().cross(U), la = 0.036 + 0.03 * Math.min(1, k / 9), ep = 0.009; for (let a2 = 0; a2 < A; a2++) { const an = (a2 / A) * 2 * Math.PI, c = Math.cos(an), d = Math.sin(an); p.setXYZ(k * A + a2, P[k][0] + U.x * c * la + W.x * d * ep, P[k][1] + U.y * c * la + W.y * d * ep, P[k][2] + U.z * c * la + W.z * d * ep); nr.setXYZ(k * A + a2, U.x * c * 0.3 + W.x * d, U.y * c * 0.3 + W.y * d, U.z * c * 0.3 + W.z * d); } }
      p.needsUpdate = true; nr.needsUpdate = true; for (const q of [x.corps, x.mir]) { const v = (q.material as THREE.ShaderMaterial).uniforms; v.uCle.value.set(...l.cle); v.uCleC.value.set(...l.cleC); v.uOmbre.value.set(...l.ombreC); v.uL1.value.set(...l.l1); v.uC1.value.set(...l.c1); v.uL2.value.set(...l.l2); v.uC2.value.set(...l.c2); } const c = (x.trait.material as THREE.ShaderMaterial).uniforms; c.uPx.value = px; c.uR.value.set(taille.width, taille.height); x.mir.visible = reflet;
    });
  });
  return <>{o.map((x, i) => <React.Fragment key={i}><primitive object={x.corps} /><primitive object={x.trait} /><primitive object={x.mir} /></React.Fragment>)}</>;
};
