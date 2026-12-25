/**
 * « Les tentes se souviennent » (camping-ombres) — composant 3D : le monde de l'atelier (def.ts), les TOILES allumées et leurs ombres, et les deux surfaces de l'effet (pins, eau).
 * Une toile = un canevas redessiné à chaque image : dégradé de la lampe, coutures, porte percée, puis les contours de `silhouette()`, à peine flous, coupés au bord du pignon.
 * Formes plates : aucune ombre portée calculée. La latte de toile opaque, juste derrière (lattes), donne la profondeur.
 */
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { creerMonde } from "../atelier/Scene";
import type { Cam } from "../cam";
import type { EtatConte } from "../lib";
import { ombresDe, type OmbrePosee } from "./acteurs";
import { DEF } from "./def";
import { S_EAU, S_PINS } from "./effets";
import { E, H, MINI, PORTE, TF, TM, TP, TW, k01, lieuDe, porteDe, pt, tr, trouPorte, type Donnees, type Lieu, type M4, type V3 } from "./histoire";
import { PINS_CAMP, toilesDe, type Toile } from "./lieux";
import { boitesPin } from "./objets";
import { enveloppe, projBoite, silhouette, type Contours, type P2 } from "./ombres";
import { VERS, coutures, pignon } from "./toile";

type Ctx = CanvasRenderingContext2D;
const ENCRE = "#3A1408";
/** Un canevas de travail partagé (une ombre à la fois). */
let brouillon: HTMLCanvasElement | null = null;
function feuille(w: number, h: number): Ctx { brouillon ??= document.createElement("canvas"); if (brouillon.width !== w || brouillon.height !== h) { brouillon.width = w; brouillon.height = h; } const c = brouillon.getContext("2d")!; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.filter = "none"; c.clearRect(0, 0, w, h); return c; }
let second: HTMLCanvasElement | null = null;
function feuille2(w: number, h: number): Ctx { second ??= document.createElement("canvas"); second.width = w; second.height = h; const c = second.getContext("2d")!; c.fillStyle = "#000"; return c; }
const trace = (c: Ctx, P: P2[], v: (x: number, y: number) => [number, number]): void => { c.beginPath(); P.forEach((p, i) => { const q = v(p[0], p[1]); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); };
/** Le contour en encre, trous percés, bras cerné d'un filet : dessiné net sur le brouillon. `filet` = épaisseur du filet (px). */
function encre(c: Ctx, C: Contours, v: (x: number, y: number) => [number, number], filet: number, coul = ENCRE): void {
  c.fillStyle = coul; c.strokeStyle = coul; c.lineJoin = "round"; c.lineWidth = Math.max(1, filet * 0.35);
  for (const P of C.corps) if (P.length > 2) { trace(c, P, v); c.fill(); c.stroke(); }
  c.globalCompositeOperation = "destination-out"; for (const P of C.trous) { trace(c, P, v); c.fill(); }
  c.globalAlpha = 0.5; c.lineWidth = filet * 2; for (const P of C.bras) if (P.length > 2) { trace(c, P, v); c.stroke(); }
  c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.lineWidth = Math.max(1, filet * 0.35); for (const P of C.bras) if (P.length > 2) { trace(c, P, v); c.fill(); c.stroke(); }
}
/** Une toile entière. */
function dessineToile(c: Ctx, w: number, h: number, t: Toile, Q: OmbrePosee[], T: number, porte: { h: number; e: number } | null): void {
  const v0 = VERS(w, h), s = t.miroir ? -1 : 1, v = (x: number, y: number): [number, number] => v0(s * x, y), k = w / 1280;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.filter = "none"; c.clearRect(0, 0, w, h);
  c.save(); pignon(c, w, h); c.clip(); c.fillStyle = t.fonce; c.fillRect(0, 0, w, h);
  const [lx, ly] = v(t.lampe[0], t.lampe[1] + 0.015 * Math.sin(T * 1.7)), g = c.createRadialGradient(lx, ly, 10, lx, ly, w * 0.62); g.addColorStop(0, t.clair); g.addColorStop(0.42, t.clair + "D8"); g.addColorStop(0.78, t.clair + "48"); g.addColorStop(1, t.clair + "00"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  // la trame de la toile, puis les coutures (la fermeture est à sa place, même vue de dedans)
  c.fillStyle = "rgba(120,40,0,0.05)"; for (let i = 0; i < h; i += 7) c.fillRect(0, i, w, 2.4); for (let i = 0; i < w; i += 7) c.fillRect(i, 0, 2.4, h);
  if (s < 0) { c.save(); c.translate(w, 0); c.scale(-1, 1); coutures(c, w, h, "rgba(130,48,10,0.5)", "rgba(255,240,205,0.75)"); c.restore(); } else coutures(c, w, h, "rgba(130,48,10,0.5)", "rgba(255,240,205,0.75)");
  for (const o of Q) if (o.k > 0.01) { const b = feuille(w, h); encre(b, silhouette(o, T), v, 5.5 * k * Math.sqrt(o.a.ech ?? 1)); c.save(); c.globalAlpha = 0.93 * o.k; c.filter = `blur(${(2.6 * k).toFixed(2)}px)`; c.drawImage(brouillon!, 0, 0); c.restore(); }
  c.restore();
  if (porte && porte.e > 0.05) { c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); const n = 24; for (let i = 0; i <= n; i++) { const y = (porte.h * i) / n, q = v(PORTE.x - trouPorte(y, porte.h + 0.001, porte.e), y); if (i) c.lineTo(...q); else c.moveTo(q[0], h + 4); } for (let i = n; i >= 0; i--) { const y = (porte.h * i) / n; c.lineTo(...v(PORTE.x + trouPorte(y, porte.h + 0.001, porte.e), i ? y : -0.05)); } c.closePath(); c.fill(); c.restore(); }
}
// ------------------------------------------------------------------ L'effet : l'ombre des pins et celle de l'eau
/** Contours des pins de gauche vus de la caméra, ramenés sur le plan z = S_PINS.z ; et celui de la tente, qui passe devant. */
function cachePins(cam: V3): { pins: P2[][]; tente: P2[][] } {
  const f = (p: V3): P2 => { const u = (S_PINS.z - cam[2]) / (p[2] - cam[2]); return [cam[0] + (p[0] - cam[0]) * u, cam[1] + (p[1] - cam[1]) * u]; }, pins: P2[][] = [];
  for (const q of PINS_CAMP) if (q.p[0] < 0) for (const b of boitesPin(q)) pins.push(projBoite(b.m, f));
  const A = (z: number): V3[] => [[-TW, 0, z], [TW, 0, z], [TW, TM, z], [0, TF + 0.15, z], [-TW, TM, z]];
  return { pins, tente: [enveloppe([...A(0.15), ...A(-TP)].map(f))] };
}
function dessinePins(c: Ctx, w: number, h: number, o: OmbrePosee, T: number, cam: V3): void {
  const v = (x: number, y: number): [number, number] => [((x - S_PINS.x0) / (S_PINS.x1 - S_PINS.x0)) * w, (1 - (y - S_PINS.y0) / (S_PINS.y1 - S_PINS.y0)) * h], k = w / (S_PINS.x1 - S_PINS.x0), m = cachePins(cam), b = feuille(w, h);
  encre(b, silhouette(o, T), (x, y) => v(S_PINS.x + x * S_PINS.ech, y * S_PINS.ech), 0.055 * S_PINS.ech * k * 0.55, "#06140F");
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.filter = "none"; c.clearRect(0, 0, w, h);
  c.fillStyle = "#000"; for (const P of m.pins) if (P.length > 2) { trace(c, P, v); c.fill(); } c.globalCompositeOperation = "destination-out"; for (const P of m.tente) { trace(c, P, v); c.fill(); }
  // la lumière de la tente se pose sur les branches (chaude, plus forte près de la toile), et l'ombre s'y découpe
  const [lx, ly] = v(-3.0, 3.4), g = c.createRadialGradient(lx, ly, 20, lx, ly, w * 1.05); g.addColorStop(0, "rgba(255,176,84,0.66)"); g.addColorStop(0.5, "rgba(255,158,66,0.46)"); g.addColorStop(1, "rgba(255,140,60,0.10)");
  c.globalCompositeOperation = "source-in"; c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over";
  const m2 = feuille2(w, h); for (const P of m.pins) if (P.length > 2) { trace(m2, P, v); m2.fill(); } m2.globalCompositeOperation = "destination-out"; for (const P of m.tente) { trace(m2, P, v); m2.fill(); } m2.globalCompositeOperation = "source-in"; m2.filter = "blur(3px)"; m2.drawImage(brouillon!, 0, 0); c.globalAlpha = 0.9; c.drawImage(m2.canvas, 0, 0); c.globalAlpha = 1;
}
function dessineEau(c: Ctx, w: number, h: number, o: OmbrePosee, T: number): void {
  const b = feuille(w, h), v = (x: number, y: number): [number, number] => [((S_EAU.x + x * S_EAU.ech - S_EAU.x0) / (S_EAU.x1 - S_EAU.x0)) * w, (1 - (y * S_EAU.ech * S_EAU.etire) / (S_EAU.z0 - S_EAU.z1)) * h];
  encre(b, silhouette(o, T), v, 5, "#071A33"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none"; c.clearRect(0, 0, w, h);
  // une nappe de lumière chaude, étirée par les vaguelettes
  { const [cx, cy] = v(0, 1.5); c.save(); c.translate(cx, cy); c.scale(0.44, 1); const q = c.createRadialGradient(0, 0, 20, 0, 0, h * 0.46); q.addColorStop(0, "rgba(255,178,92,0.85)"); q.addColorStop(0.55, "rgba(255,160,74,0.6)"); q.addColorStop(1, "rgba(255,150,70,0)"); c.fillStyle = q; c.fillRect(-w, -h, 2 * w, 2 * h); c.restore();
    c.globalCompositeOperation = "destination-out"; for (let y = 0; y < h; y += 13) { c.globalAlpha = 0.22 + 0.2 * Math.sin(y * 0.4 + T * 2.2); c.fillRect(((y * 37) % w) - w * 0.3 + 14 * Math.sin(T * 1.6 + y), y, w * 0.55, 5); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
  // l'eau frémit : l'ombre glisse par bandes
  for (let y = 0; y < h; y += 4) { const u = 1 - y / h, d = (5 + 9 * u) * Math.sin(y * 0.055 + T * 2.1) + 4 * Math.sin(y * 0.13 - T * 3.0); c.globalAlpha = 0.9 - 0.12 * (0.5 + 0.5 * Math.sin(y * 0.21 + T * 2.6)); c.drawImage(brouillon!, 0, y, w, 4, d, y, w, 4); }
  c.globalAlpha = 1;
}
// ------------------------------------------------------------------ Le composant
const PLAN = new THREE.PlaneGeometry(1, 1);
type Surface = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; mat: THREE.MeshBasicMaterial; mesh: THREE.Mesh };
function surface(w: number, h: number, ordre: number): Surface {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), mesh = new THREE.Mesh(PLAN, mat); mesh.matrixAutoUpdate = false; mesh.renderOrder = ordre; mesh.frustumCulled = false; mesh.userData.horsProfondeur = true; return { cv, tex, mat, mesh };
}
const jeter = (s: Surface): void => { s.tex.dispose(); s.mat.dispose(); };
const Toiles: React.FC<{ d: Donnees; T: number; ou: Lieu; cam: Cam }> = ({ d, T, ou, cam }) => {
  const S = useMemo(() => toilesDe(ou).map((t) => { const h = Math.round((t.px * TF) / (2 * TW)), s = surface(t.px, h, 3); s.mesh.matrix.copy(t.M.clone().multiply(tr(null, [0, TF / 2, 0.034], undefined, [2 * TW, TF, 1]) as M4)); s.mat.color.setScalar(0.97); return { t, s }; }), [ou]);
  const G = useMemo(() => { if (ou !== "camp") return null; const p = surface(900, Math.round((900 * (S_PINS.y1 - S_PINS.y0)) / (S_PINS.x1 - S_PINS.x0)), 4), e = surface(900, 1200, 4); p.mesh.matrix.copy(tr(null, [(S_PINS.x0 + S_PINS.x1) / 2, (S_PINS.y0 + S_PINS.y1) / 2, S_PINS.z], undefined, [S_PINS.x1 - S_PINS.x0, S_PINS.y1 - S_PINS.y0, 1])); e.mesh.matrix.copy(tr(null, [(S_EAU.x0 + S_EAU.x1) / 2, S_EAU.y, (S_EAU.z0 + S_EAU.z1) / 2], [-Math.PI / 2, 0, 0], [S_EAU.x1 - S_EAU.x0, S_EAU.z0 - S_EAU.z1, 1])); return { p, e }; }, [ou]);
  useEffect(() => () => { S.forEach((q) => jeter(q.s)); if (G) { jeter(G.p); jeter(G.e); } }, [S, G]);
  const P = cam.pos as V3;
  useMemo(() => {
    const Q = ombresDe(d, T), porte = ou === "camp" || ou === "tente" ? porteDe(d, T) : null;
    for (const { t, s } of S) { dessineToile(s.cv.getContext("2d")!, s.cv.width, s.cv.height, t, Q.filter((o) => o.toile === t.id), T, porte); s.tex.needsUpdate = true; }
    if (G) { const a = Q.find((o) => o.toile === "pins"), b = Q.find((o) => o.toile === "eau"); G.p.mesh.visible = !!a; G.e.mesh.visible = !!b; if (a) { dessinePins(G.p.cv.getContext("2d")!, G.p.cv.width, G.p.cv.height, a, T, P); G.p.tex.needsUpdate = true; G.p.mat.opacity = a.k; } if (b) { dessineEau(G.e.cv.getContext("2d")!, G.e.cv.width, G.e.cv.height, b, T); G.e.tex.needsUpdate = true; G.e.mat.opacity = 0.95 * b.k; } }
  }, [S, G, d, T, ou, P]);
  return <>{S.map(({ t, s }) => <primitive key={t.id} object={s.mesh} />)}{G && <><primitive object={G.p.mesh} /><primitive object={G.e.mesh} /></>}</>;
};
const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => { const d = p.data as Donnees, T = p.frame / 30, ou = lieuDe(d, T); return <><M.Monde {...p} /><Toiles d={d} T={T} ou={ou} cam={p.e.cam as Cam} /></>; };
export const CAMPING = { Monde, ciel: M.ciel };
void E; void H; void MINI; void k01; void pt;
