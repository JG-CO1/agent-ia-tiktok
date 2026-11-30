/**
 * « Bruits phonk » — décor dynamique : la rue néon dont les façades sont des égaliseurs (colonnes de LED qui montent au kick, à la
 * basse et au cowbell), façades qui « respirent » à la basse, enceintes qui pompent, anneaux d'ondes de choc à chaque kick,
 * voiture de drift et fumée, portes qui claquent, voisins qui dansent au tempo, ville qui s'éteint pas à pas, puis la porte blanche,
 * la chambre d'hôpital (moniteur dont la ligne verte suit le cowbell, perfusion, patient) et l'explosion finale.
 * Seul le lieu où se trouve la caméra est dessiné (la chambre est à x = -600).
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, type Pose, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Faisceau, Lueur, Ombre, Tache, Zone, Ciel, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { evaluer } from "../../ville/foule";
import {
  CHAMBRE, COL_D, COL_F, COL_G, COLONNES, ENC_CONE, ENCEINTES, EQ_Y0, FACADE, FENETRE, GAUCHE, DROITE, LAMPES, LIT, LUMINAIRES, MONITEUR, NEONS, NS, PALETTES, PERFUSION, PORTE_CH, PORTE_H, PORTE_W, PORTES_IMM, ROUTE, SEG_H, SEG_P, Z_FOND, Z_LOIN, CH_D, CH_H, CH_W,
  construireChambre, construireRue, type Colonne,
} from "./monde";
import { BPM0, PERIODE_BIP, beatAt, bips, bpmAt, enveloppe, groove, type Frappe, type Grille } from "./rythme";
import { poseBruit, poseDansePhonk, posePatient, posePenche, poseToux, poseEcoute } from "./poses";
import { texAnneau, texChiffres, texEcran, texNeon } from "./toile";
import { POSTES } from "./histoire";

export const cielBruitsphonk = (e?: EtatConte) => e?.ciel ?? "#0B0620";

export const lieuDe = (p: V3): "rue" | "chambre" => (p[0] < -300 ? "chambre" : "rue");
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ Rythme : frappes, enveloppes, signal
export type Rythme = { g1: Grille; g2: Grille; kicks: Frappe[]; bass: Frappe[]; cows: Frappe[]; bipsF: Frappe[]; bips: number[]; tMuffled: number; bMuffled: number };
const cacheR = new WeakMap<object, Rythme>();
export function rythmeDe(ev: Record<string, number>): Rythme {
  const hit = cacheR.get(ev);
  if (hit) return hit;
  const g1: Grille = { tg: ev.tg, rampe: true };
  const g2: Grille = { tg: ev.explose, rampe: false };
  const b1 = beatAt(ev.fin1, g1);
  const pts: Frappe[] = [
    { t: ev.hook, v: 1.4, k: "kick" },
    { t: ev.teaser1, v: 0.8, k: "bass" },
    { t: ev.teaser2, v: 0.8, k: "cow" },
    { t: ev.teaser2 + 0.3, v: 0.6, k: "cow" },
    { t: ev.pas, v: 1, k: "bass" },
    { t: ev.claque, v: 1.3, k: "kick" },
    { t: ev.klaxon, v: 1.1, k: "cow" },
  ];
  pts.push(...groove(g1, 0, b1));
  pts.push({ t: ev.kick, v: 2, k: "kick" }, { t: ev.kick, v: 1.5, k: "bass" });
  const bMuffled = Math.ceil(beatAt(ev.suit - 0.1, g1) / 4) * 4;
  const bEnd = beatAt(ev.vague1 + 0.4, g1);
  pts.push(...groove(g1, bMuffled, bEnd, 0.55));
  pts.push({ t: ev.explose, v: 2.2, k: "kick" }, { t: ev.explose, v: 2, k: "bass" });
  pts.push(...groove(g2, 0, beatAt(ev.reveiller + 0.6, g2)));
  const b = bips(ev.bip0, ev.repart, ev.reveiller + 3);
  const bipsF: Frappe[] = b.map((t) => ({ t, v: 1, k: "bip" as const }));
  const tri = (k: Frappe["k"]) => pts.filter((p) => p.k === k).sort((u, v) => u.t - v.t);
  const R: Rythme = { g1, g2, kicks: tri("kick"), bass: tri("bass"), cows: tri("cow"), bipsF, bips: b, tMuffled: groove(g1, bMuffled, bMuffled + 1)[0]?.t ?? 0, bMuffled };
  cacheR.set(ev, R);
  return R;
}

export type Sig = { K: number; B: number; W: number; Pb: number; vol: number; volK: number; pbGain: number; vitesse: number; sombre: number };
export function signal(T: number, R: Rythme, ev: Record<string, number>): Sig {
  const K = enveloppe(R.kicks, T, 0.13);
  const B = enveloppe(R.bass, T, 0.3);
  const W = enveloppe(R.cows, T, 0.1);
  const Pb = enveloppe(R.bipsF, T, 0.17);
  let vol = 0.3;
  let volK = 1;
  let pbGain = 0;
  if (T >= ev.tg && T < ev.fin1) vol = 0.55;
  else if (T >= ev.fin1 && T < ev.explose) {
    vol = 0.1;
    volK = T >= ev.suit - 0.2 ? 0.55 : 0;
    pbGain = 1;
  } else if (T >= ev.explose) {
    vol = 0.6;
    volK = 1.3;
  }
  const lent = lisse(entre(T, R.g1.tg + 24 * (60 / BPM0), R.g1.tg + 24 * (60 / BPM0) + 2.3));
  const sombre = T < ev.explose ? lent * 0.45 : 0;
  return { K, B, W, Pb, vol, volK, pbGain, vitesse: 1 - 0.55 * lent, sombre };
}

/** Éclairage des façades : 1 = allumé ; la vague d'extinction recule vers le mur du fond, d'un cran à chaque pas de Kaï. */
export function brillance(z: number, T: number, ev: Record<string, number>): number {
  if (T < ev.vague0 || T >= ev.explose - 0.02) return 1;
  if (T >= ev.vague1) return 0;
  const p = (T - ev.vague0) / (ev.vague1 - ev.vague0);
  const n = 7;
  const q = p * n;
  const i = Math.floor(q);
  const u = (i + lisse(entre(q - i, 0, 0.35))) / n;
  const zf = mel(Z_LOIN + 10, Z_FOND - 8, u);
  return 1 - lisse(entre(z - zf, -6, 8));
}

// ------------------------------------------------------------------ Voiture de drift
export function etatVoiture(T: number): { vis: boolean; p: V3; ry: number; v: number } {
  const t0 = 4.35;
  if (T < t0) return { vis: false, p: [0, 0, 80], ry: Math.PI, v: 0 };
  const v = 32;
  const tf = t0 + (70 - -3.6) / v; // début du freinage (z = -3,6)
  if (T < tf) {
    const u = (T - t0) / (tf - t0);
    return { vis: true, p: [mel(3.2, -0.4, lisse(u)), 0, 70 - v * (T - t0)], ry: Math.PI + 0.35 * Math.sin(u * Math.PI * 1.4), v };
  }
  const tau = Math.min(0.75, T - tf);
  const z = -3.6 - (v * tau - (0.5 * (v / 0.75)) * tau * tau);
  const k = lisse(tau / 0.75);
  return { vis: true, p: [mel(-0.4, 2.4, k), 0, z], ry: Math.PI + mel(0.18, 0.5, k), v: v * (1 - tau / 0.75) };
}

// ------------------------------------------------------------------ Anneaux d'onde de choc
type Anneau = { t: number; p: V3 | "kai"; c: string; R: number; dur: number; bill?: boolean; sol?: boolean };
const cacheA = new WeakMap<object, Anneau[]>();
function anneauxDe(ev: Record<string, number>, R: Rythme): Anneau[] {
  const hit = cacheA.get(ev);
  if (hit) return hit;
  const out: Anneau[] = [];
  const porteA: V3 = [FACADE - 0.6, 2.2, 12];
  const porteB: V3 = [-FACADE + 0.6, 2.2, 8];
  out.push({ t: ev.hook, p: porteA, c: "#FF2BD6", R: 9, dur: 0.9, bill: true, sol: true });
  out.push({ t: ev.hook + 0.1, p: porteA, c: "#19E6FF", R: 15, dur: 1.0, bill: true });
  out.push({ t: ev.hook + 0.22, p: porteA, c: "#FFFFFF", R: 22, dur: 1.1, bill: true });
  out.push({ t: ev.teaser1, p: [0, 0.12, 10], c: "#9B5CFF", R: 16, dur: 0.8, sol: true });
  out.push({ t: ev.teaser2, p: [0, 0.12, 10], c: "#19E6FF", R: 22, dur: 0.8, sol: true });
  out.push({ t: ev.pas, p: "kai", c: "#19E6FF", R: 14, dur: 0.9, sol: true });
  out.push({ t: ev.pas + 0.1, p: "kai", c: "#FFFFFF", R: 7, dur: 0.6, sol: true });
  out.push({ t: ev.claque, p: porteB, c: "#FF2D3A", R: 28, dur: 1.0, bill: true, sol: true });
  out.push({ t: ev.claque + 0.1, p: porteB, c: "#FFD0F4", R: 44, dur: 1.1, bill: true });
  const car = etatVoiture(ev.klaxon);
  out.push({ t: ev.klaxon, p: [car.p[0], 1.4, car.p[2]], c: "#19E6FF", R: 22, dur: 0.9, bill: true, sol: true });
  out.push({ t: ev.klaxon + 0.12, p: [car.p[0], 1.4, car.p[2]], c: "#FFFFFF", R: 36, dur: 0.9, bill: true });
  for (const f of R.kicks) {
    if (f.t >= ev.tg - 0.01 && f.t < ev.fin1 && f.v < 1.5) out.push({ t: f.t, p: "kai", c: Math.round(f.t * 7) % 2 ? "#FF2BD6" : "#19E6FF", R: 15 + 8 * f.v, dur: 0.85, sol: true });
  }
  out.push({ t: ev.kick, p: "kai", c: "#FFFFFF", R: 46, dur: 1.2, sol: true, bill: true });
  out.push({ t: ev.kick + 0.1, p: "kai", c: "#FF2BD6", R: 70, dur: 1.3, sol: true, bill: true });
  out.push({ t: ev.kick + 0.22, p: "kai", c: "#19E6FF", R: 92, dur: 1.4, sol: true });
  for (const t of R.bips) if (t < ev.vague1 + 0.3) out.push({ t, p: [0, 0.14, Z_FOND + 2.2], c: "#F4F6FF", R: 52, dur: 1.3, sol: true });
  out.push({ t: ev.explose, p: [0, 0.14, 8], c: "#FFFFFF", R: 40, dur: 1.2, sol: true, bill: true });
  out.push({ t: ev.explose + 0.08, p: [0, 0.14, 8], c: "#FF2BD6", R: 80, dur: 1.5, sol: true, bill: true });
  out.push({ t: ev.explose + 0.2, p: [0, 0.14, 8], c: "#19E6FF", R: 120, dur: 1.7, sol: true });
  out.push({ t: ev.explose + 0.35, p: [0, 0.14, 8], c: "#FF2D3A", R: 150, dur: 1.8, sol: true });
  for (const f of R.kicks) if (f.t > ev.explose + 0.4 && f.t < ev.explose + 3.5 && f.v < 1.5) out.push({ t: f.t, p: [0, 0.14, 8], c: Math.round(f.t * 7) % 2 ? "#FF2BD6" : "#19E6FF", R: 26 + 10 * f.v, dur: 0.9, sol: true });
  cacheA.set(ev, out);
  return out;
}

const Anneaux: React.FC<{ T: number; cam: V3; liste: Anneau[]; kai: V3 }> = ({ T, cam, liste, kai }) => (
  <>
    {liste.map((a, i) => {
      const u = (T - a.t) / a.dur;
      if (u < 0 || u > 1) return null;
      const p: V3 = a.p === "kai" ? [kai[0], 0.14, kai[2]] : a.p;
      const rr = a.R * (1 - Math.pow(1 - u, 2.4)) + 0.4;
      const o = (1 - u) * (1 - u) * 0.95;
      const d2 = (p[0] - cam[0]) ** 2 + (p[2] - cam[2]) ** 2;
      if (d2 > 160 * 160) return null;
      return (
        <React.Fragment key={i}>
          {a.sol && (
            <mesh position={[p[0], a.p === "kai" ? 0.14 : Math.min(p[1], 0.14), p[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={6}>
              <planeGeometry args={[(2 * rr) / 0.9, (2 * rr) / 0.9]} />
              <meshBasicMaterial map={texAnneau()} color={a.c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
            </mesh>
          )}
          {a.bill && (
            <sprite position={a.p === "kai" ? [p[0], 1.6, p[2]] : p} scale={[(2 * rr) / 0.9, (2 * rr) / 0.9, 1]} renderOrder={7}>
              <spriteMaterial map={texAnneau()} color={a.c} transparent opacity={o * 0.9} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} fog={false} />
            </sprite>
          )}
        </React.Fragment>
      );
    })}
  </>
);

// ------------------------------------------------------------------ Égaliseurs (LED instanciées)
const GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
const MAT_LED = new THREE.MeshBasicMaterial({ toneMapped: false });
const PAL_COL = PALETTES.map((p) => p.map((h) => new THREE.Color(h)));

function niveau(c: Colonne, S: Sig, T: number, b: number): number {
  const f = c.f;
  const idle = 0.5 + 0.5 * Math.sin(T * c.sp * S.vitesse + c.ph);
  const idle2 = 0.5 + 0.5 * Math.sin(T * c.sp * 2.3 * S.vitesse + c.ph * 1.7);
  const base = S.vol * (0.06 + 0.2 * idle * idle2);
  const bas = (1 - 0.55 * f) * (0.7 * S.K + 0.55 * S.B) * S.volK;
  const haut = (0.3 + 0.7 * f) * 0.75 * S.W * S.volK;
  const pb = 0.95 * S.Pb * S.pbGain * (0.55 + 0.45 * alea(c.id * 13 + Math.floor(T * 5)));
  return borne((base + bas + haut + pb) * b, 0, 1);
}

const Egaliseur: React.FC<{ cols: Colonne[]; T: number; S: Sig; ev: Record<string, number> }> = ({ cols, T, S, ev }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = cols.length * NS;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    let i = 0;
    for (const c of cols) {
      const b = brillance(c.z, T, ev);
      const L = niveau(c, S, T, b);
      const nb = Math.round(L * NS);
      const pal = PAL_COL[c.pal];
      for (let k = 0; k < NS; k++) {
        d.position.set(c.x, EQ_Y0 + k * SEG_P + SEG_H / 2, c.z);
        if (c.axe === "x") d.scale.set(0.42, SEG_H, c.w);
        else d.scale.set(c.w, SEG_H, 0.42);
        d.updateMatrix();
        m.setMatrixAt(i, d.matrix);
        const on = k < nb;
        const g = on ? (1 - S.sombre) * (0.75 + 0.35 * (k === nb - 1 ? 1 : 0)) : 0.05 + 0.05 * b;
        col.copy(pal[k]).multiplyScalar(g);
        m.setColorAt(i, col);
        i++;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[GEO_BOX, MAT_LED, n]} frustumCulled={false} />;
};

// ------------------------------------------------------------------ Enceintes, portes, enseignes
const Enceintes: React.FC<{ S: Sig; T: number; ev: Record<string, number> }> = ({ S, T, ev }) => (
  <>
    {ENCEINTES.map((e, i) => {
      const xf = e.x - e.cote * 1.6;
      const toward = -e.cote;
      const kk = i % 2 ? S.K : Math.max(S.K, S.B * 0.9);
      const b = brillance(e.z, T, ev);
      const pump = 1 + 0.16 * kk * (S.volK > 0 ? 1 : 0.4);
      return (
        <group key={i} position={[xf + toward * 0.08, 0, e.z]}>
          {[ENC_CONE.grand, ENC_CONE.petit].map((c, j) => (
            <group key={j} position={[toward * 0.1 * pump, c.y, 0]} rotation={[0, 0, (-toward * Math.PI) / 2]} scale={[pump, 1, pump]}>
              <mesh>
                <cylinderGeometry args={[c.r * 0.55, c.r, 0.5, 24]} />
                <meshBasicMaterial color="#05030A" />
              </mesh>
              <mesh position={[0, 0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[c.r * 0.5, c.r * 0.95, 28]} />
                <meshBasicMaterial color={j ? "#19E6FF" : "#FF2BD6"} transparent opacity={0.25 + 0.75 * kk * b} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[c.r * 0.28, 16]} />
                <meshBasicMaterial color={j ? "#0F5A66" : "#4A0F44"} toneMapped={false} />
              </mesh>
            </group>
          ))}
          <Lueur p={[toward * 1.2, ENC_CONE.grand.y, 0]} s={6 + 5 * kk} c="#FF2BD6" o={(0.15 + 0.5 * kk) * b} />
        </group>
      );
    })}
  </>
);

/** Porte d'immeuble qui claque : ouverte (lumière vive derrière), puis fermée d'un coup sur `tClaque`. */
const PorteBat: React.FC<{ cote: -1 | 1; z: number; T: number; tClaque: number; c: string }> = ({ cote, z, T, tClaque, c }) => {
  const ouv = 1.45;
  let a = ouv;
  if (T >= tClaque - 0.16) {
    const u = entre(T, tClaque - 0.16, tClaque);
    a = ouv * (1 - u * u * u);
    if (T > tClaque) a = 0.08 * Math.exp(-(T - tClaque) * 14) * Math.sin((T - tClaque) * 50);
  }
  const x = cote * (FACADE - 0.42);
  return (
    <group position={[x, 0, z - 1.25]} rotation={[0, -cote * a, 0]}>
      <mesh position={[0, 1.95, 1.25]}>
        <boxGeometry args={[0.14, 3.7, 2.5]} />
        <meshBasicMaterial color="#1A0E34" />
      </mesh>
      <mesh position={[-cote * 0.09, 1.95, 1.25]}>
        <boxGeometry args={[0.04, 3.4, 2.2]} />
        <meshBasicMaterial color={c} toneMapped={false} />
      </mesh>
    </group>
  );
};
const InterieurPorte: React.FC<{ cote: -1 | 1; z: number; c: string; o: number }> = ({ cote, z, c, o }) => (
  <>
    <mesh position={[cote * (FACADE - 0.34), 1.95, z]} rotation={[0, (-cote * Math.PI) / 2, 0]}>
      <planeGeometry args={[2.5, 3.5]} />
      <meshBasicMaterial color={c} toneMapped={false} transparent opacity={o} />
    </mesh>
    <Lueur p={[cote * (FACADE - 2), 2.4, z]} s={7} c={c} o={0.6 * o} />
  </>
);

const Enseignes: React.FC<{ T: number; ev: Record<string, number>; S: Sig }> = ({ T, ev, S }) => (
  <>
    {NEONS.map((n, i) => {
      const b = brillance(n.z, T, ev);
      const fl = 0.8 + 0.2 * Math.sin(T * (9 + i)) * Math.sin(T * 3.1 + i);
      const k = b * fl * (0.55 + 0.45 * Math.max(S.K, S.Pb * S.pbGain));
      return (
        <group key={i}>
          <mesh position={[n.x, n.y, n.z]} rotation={[0, (-n.cote * Math.PI) / 2, 0]} renderOrder={3}>
            <planeGeometry args={[n.w, n.h]} />
            <meshBasicMaterial map={texNeon(n.texte, n.c1, n.c2)} color={new THREE.Color().setScalar(0.25 + 0.75 * k)} transparent toneMapped={false} depthWrite={false} />
          </mesh>
          <Lueur p={[n.x - n.cote * 1.5, n.y, n.z]} s={n.w * 1.5} c={n.c1} o={0.45 * k} />
        </group>
      );
    })}
  </>
);

// ------------------------------------------------------------------ La rue
type Vis = { id: string; a: Acteur; d: number };
function acteursDe(data: DonneesConte, T: number, cam: V3, lieu: "rue" | "chambre", portee: number): Vis[] {
  const out: Vis[] = [];
  for (const h of data.habitants) {
    const a = evaluer(h, T, 0);
    if (!a || lieuDe(a.p) !== lieu) continue;
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}

type Retouche = { pose?: Pose; emotion?: Emotion; ry?: number };
function retoucheRue(id: string, a: Acteur, T: number, ev: Record<string, number>, R: Rythme, S: Sig): Retouche {
  const vit = bpmAt(T, R.g1) / BPM0;
  if (id === "kai") {
    const ph = T >= ev.explose ? beatAt(T, R.g2) : beatAt(T, R.g1);
    if (T >= ev.toux - 0.1 && T < ev.toux + 0.95) return { pose: poseToux(T, ev.toux - 0.1) };
    if (T >= ev.bruit - 0.15 && T < ev.plus - 0.1) return { pose: poseBruit(T) };
    if (T >= ev.tg && T < ev.toux - 0.1) return { pose: poseDansePhonk(ph, 0.55, 0, 0.3), emotion: "sourire" };
    if (T >= ev.plus - 0.1 && T < ev.part - 0.1) return { pose: poseDansePhonk(ph, 0.25 * vit, 1, 0.3), emotion: "inquiet" };
    if (T >= ev.arriveEcoute && T < ev.marche) return { pose: poseEcoute(T, lisse(entre(T, ev.bip0 - 0.4, ev.bip0 + 0.1))) };
    return {};
  }
  const m = /^n(\d)$/.exec(id);
  if (m) {
    const i = Number(m[1]);
    const dansant = T < ev.sortie0 + i * 0.1 - 0.15 ? T < ev.sortie0 : false;
    void dansant;
    const te = ev[`sortie${i}`];
    if (T < te - 0.12 || T >= ev.retour + 0.02) {
      const ph = T >= ev.explose ? beatAt(T, R.g2) : T >= ev.tg ? beatAt(T, R.g1) : (T * BPM0) / 60;
      let e: number;
      if (T < ev.tg) e = 0.1 + 0.8 * Math.max(S.K, S.B, S.W);
      else if (T < ev.fin1) e = (0.45 + 0.5 * Math.max(S.K, S.B * 0.8)) * (0.5 + 0.5 * vit);
      else if (T < te - 0.12) e = 0.05;
      else e = 1;
      return { pose: poseDansePhonk(ph + alea(i) * 0.3, borne(e, 0, 1), i, alea(i + 3)), emotion: T < ev.fin1 || T >= ev.explose ? "sourire" : "neutre" };
    }
    return {};
  }
  return {};
}

const teinteRue = (p: V3, S: Sig, b: number, T: number, ev: Record<string, number>): Teinte => {
  const w = lisse(entre(p[0], -5, 5));
  const g = T >= ev.explose ? 1.25 : 1;
  const pulse = 1 + 0.35 * Math.max(S.K, S.Pb * S.pbGain);
  const k = (0.42 + 0.58 * b) * pulse * g;
  return [mel(0.78, 1.3, w) * k, mel(1.05, 0.78, w) * k, mel(1.3, 1.15, w) * k];
};

/** Perso : Avatar + accessoires propres à chacun (capuche abaissée et écouteurs de Kaï, stéthoscope, bracelet…). */
const Perso: React.FC<{ id: string; a: Acteur; frame: number; t: Teinte; T: number; ombre: boolean }> = ({ id, a, frame, t, T, ombre }) => {
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const kai = id === "kai" || id === "kaiCh";
  const bracelet = id === "patient" ? (
    <>
      <Bloc p={[0, 0.12, 0]} s={[0.5, 0.1, 0.5]} c="#FFFFFF" />
      <Bloc p={[0, 0.12, 0.26]} s={[0.2, 0.08, 0.04]} c="#3DFF8A" brut />
    </>
  ) : undefined;
  return (
    <>
      <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx} mainG={bracelet}>
        <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
          {kai && (
            <>
              <Bloc p={[0, 1.06, -0.27]} s={[0.84, 0.24, 0.38]} c="#0D0D12" t={t} />
              <Bloc p={[0, 1.04, 0.06]} s={[0.7, 0.08, 0.6]} c="#2A2A36" t={t} />
              {[-1, 1].map((s) => (
                <React.Fragment key={s}>
                  <Bloc p={[s * 0.4, 0.96, 0.1]} s={[0.16, 0.3, 0.34]} c="#19E6FF" t={[1.2, 1.2, 1.2]} brut />
                  <Bloc p={[s * 0.14, 0.68, 0.26]} s={[0.035, 0.6, 0.03]} c="#F2F2F8" t={t} />
                </React.Fragment>
              ))}
              <Bloc p={[0, 0.3, 0.245]} s={[0.62, 0.3, 0.04]} c="#0A0A0E" t={t} />
            </>
          )}
          {id === "medecin" && (
            <>
              <Bloc p={[0, 1.04, 0.02]} s={[0.52, 0.07, 0.48]} c="#2B3338" t={t} />
              {[-1, 1].map((s) => (
                <Bloc key={s} p={[s * 0.13, 0.7, 0.25]} s={[0.04, 0.62, 0.03]} c="#2B3338" t={t} />
              ))}
              <Bloc p={[0.12, 0.34, 0.26]} s={[0.16, 0.16, 0.05]} c="#C9D2D6" t={t} />
            </>
          )}
          {id === "infirmiere" && <Bloc p={[0, 0.4, 0.246]} s={[0.5, 0.3, 0.03]} c="#7FC6BC" t={t} />}
        </group>
      </Avatar>
      {ombre && a.rx === 0 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.08} r={0.85 * a.echelle} o={0.42} etire={1.3} />}
      {void lacet}
      {void tang}
      {void T}
    </>
  );
};

const Fumee: React.FC<{ T: number }> = ({ T }) => {
  const pts: React.ReactNode[] = [];
  const tEmit0 = 4.9;
  for (let i = 0; i < 70; i++) {
    const te = tEmit0 + i * 0.045;
    const age = T - te;
    if (age < 0 || age > 2.4) continue;
    const car = etatVoiture(te);
    if (!car.vis || (te > 7.4 && i % 3)) continue;
    const dx = (alea(i * 3) - 0.5) * 2.4;
    const dz = (alea(i * 7) - 0.5) * 2.0;
    pts.push(<Lueur key={i} p={[car.p[0] + dx * (0.4 + age * 0.8), 0.5 + age * 1.1, car.p[2] + dz * (0.4 + age * 0.8) + 1.8 * Math.cos(car.ry)]} s={2.2 + age * 5} c="#B8A8E8" o={0.42 * (1 - age / 2.4)} />);
  }
  return <>{pts}</>;
};

const Voiture: React.FC<{ T: number; S: Sig; ev: Record<string, number> }> = ({ T, S, ev }) => {
  const car = etatVoiture(T);
  if (!car.vis) return null;
  const b = brillance(car.p[2], T, ev);
  const klax = Math.max(0, 1 - Math.abs(T - (ev.klaxon + 0.12)) / 0.14);
  const t: Teinte = [0.9 + 0.3 * S.K, 0.9, 1.25];
  const dir: V3 = [Math.sin(car.ry), -0.02, Math.cos(car.ry)];
  return (
    <group position={car.p} rotation={[0, car.ry, 0]}>
      <Bloc p={[0, 0.5, 0]} s={[2.0, 0.55, 4.4]} c="#C41C2E" t={t} />
      <Bloc p={[0, 0.98, -0.2]} s={[1.7, 0.5, 2.0]} c="#A0182A" t={t} />
      <Bloc p={[0, 1.0, 0.75]} s={[1.5, 0.36, 0.08]} c="#1A1230" t={t} />
      <Bloc p={[0, 1.02, -1.2]} s={[1.5, 0.36, 0.08]} c="#1A1230" t={t} />
      {[-1, 1].map((s) => (
        <React.Fragment key={s}>
          <Bloc p={[s * 0.98, 1.0, -0.2]} s={[0.04, 0.36, 1.7]} c="#1A1230" t={t} />
          {[-1.4, 1.4].map((z) => (
            <Bloc key={z} p={[s * 0.98, 0.34, z]} s={[0.32, 0.68, 0.68]} c="#0B0A12" t={t} />
          ))}
          <Bloc p={[s * 0.62, 0.62, 2.22]} s={[0.5, 0.2, 0.06]} c="#FFFFFF" brut />
          <Bloc p={[s * 0.62, 0.62, -2.22]} s={[0.5, 0.18, 0.06]} c="#FF2D3A" brut />
          <Bloc p={[s * 0.8, 1.4, -2.1]} s={[0.1, 0.55, 0.3]} c="#0B0A12" t={t} />
        </React.Fragment>
      ))}
      <Bloc p={[0, 1.7, -2.15]} s={[2.1, 0.1, 0.55]} c="#0B0A12" t={t} />
      <Bloc p={[0, 0.1, 0]} s={[1.8, 0.05, 3.9]} c="#FF2BD6" brut />
      <Lueur p={[0, 0.7, 2.6]} s={3.2 + 3 * klax} c="#FFF6D8" o={(0.7 + 0.3 * klax) * b} />
      <Faisceau p={[0, 0.7, 2.3]} dir={[0, -0.04, 1]} long={16} rayon={3.4} c="#FFF2C8" o={0.1 * b + 0.1 * klax * b} />
      <Lueur p={[0, 0.7, -2.5]} s={2.4} c="#FF2D3A" o={0.7} />
      {void dir}
    </group>
  );
};

const PorteBlanche: React.FC<{ T: number; ev: Record<string, number>; S: Sig }> = ({ T, ev, S }) => {
  const ouv = lisse(entre(T, ev.porteOuvre, ev.porteOuvre + 0.9));
  const ang = ouv * 1.75;
  const base = 0.05 + 0.6 * lisse(entre(T, ev.bip0, ev.vague1)) + 0.35 * S.Pb * S.pbGain;
  const lum = (T < ev.porteOuvre ? base : 1.2 + ouv * 0.8) * (T >= ev.explose ? 0.6 : 1);
  const w = PORTE_W / 2;
  return (
    <>
      {/* fond lumineux de l'embrasure */}
      <mesh position={[0, PORTE_H / 2, Z_FOND - 0.3]}>
        <planeGeometry args={[PORTE_W, PORTE_H]} />
        <meshBasicMaterial color={new THREE.Color().setScalar(0.35 + 0.65 * Math.min(1, lum))} toneMapped={false} fog={false} />
      </mesh>
      <group position={[-w, 0, Z_FOND + 0.12]} rotation={[0, ang, 0]}>
        <mesh position={[w, PORTE_H / 2, 0]}>
          <boxGeometry args={[PORTE_W - 0.1, PORTE_H - 0.05, 0.14]} />
          <meshBasicMaterial color={new THREE.Color().setScalar(0.62 + 0.38 * Math.min(1, lum))} toneMapped={false} />
        </mesh>
        <mesh position={[w + 1.5, PORTE_H / 2 - 0.2, 0.09]}>
          <boxGeometry args={[0.28, 0.14, 0.12]} />
          <meshBasicMaterial color="#9AA6B8" />
        </mesh>
      </group>
      <Lueur p={[0, PORTE_H / 2, Z_FOND + 0.8]} s={12 + 10 * Math.min(1.6, lum)} c="#FFFFFF" o={Math.min(1, 0.25 + 0.5 * lum)} />
      <Lueur p={[0, 1.2, Z_FOND + 2.4]} s={9} c="#F4F6FF" o={Math.min(0.8, 0.2 * lum)} />
      <Tache p={[0, 0.16, Z_FOND + 4.5]} s={[10, 10]} c="#FFFFFF" o={Math.min(0.9, 0.25 + 0.3 * lum)} />
      {ouv > 0.02 && (
        <>
          <Faisceau p={[0, 3.2, Z_FOND + 0.4]} dir={[0, -0.12, 1]} long={26} rayon={5.2} c="#FFFFFF" o={0.14 * ouv} />
          <Faisceau p={[-0.8, 3.0, Z_FOND + 0.4]} dir={[-0.32, -0.1, 1]} long={22} rayon={3.6} c="#F4F6FF" o={0.1 * ouv} />
          <Faisceau p={[0.8, 3.0, Z_FOND + 0.4]} dir={[0.32, -0.1, 1]} long={22} rayon={3.6} c="#F4F6FF" o={0.1 * ouv} />
          <Tache p={[0, 0.17, Z_FOND + 9]} s={[16, 20]} c="#FFFFFF" o={0.5 * ouv} />
        </>
      )}
    </>
  );
};

const Rue: React.FC<{ zones: ReturnType<typeof construireRue>; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const R = rythmeDe(ev);
  const S = signal(T, R, ev);
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "rue", 150);
  const kaiA = data.acteur("kai", T);
  const kai: V3 = kaiA ? kaiA.p : [0.5, 0, 5.6];
  const anneaux = anneauxDe(ev, R);
  // façades qui respirent : gauche sur le kick, droite sur la basse
  const rg = Math.max(S.K, S.volK > 0 ? S.B * 0.8 : 0);
  const rd = Math.max(S.B, S.K * 0.8);
  const k0 = T >= ev.fin1 && T < ev.explose ? 0.25 : 1;
  const sg: [number, number, number] = [1 + 0.007 * rg * k0, 1 + 0.018 * rg * k0, 1];
  const sd: [number, number, number] = [1 + 0.007 * rd * k0, 1 + 0.018 * rd * k0, 1];
  const exp = T >= ev.explose ? lisse(entre(T, ev.explose, ev.explose + 0.12)) : 0;
  const glowK = 0.12 + 0.5 * Math.max(S.K, S.B * 0.7) * S.volK + 0.5 * S.Pb * S.pbGain;
  const tint = (side: -1 | 1): Teinte => {
    const k = 0.9 + 0.5 * Math.max(S.K, S.B * 0.7) * (S.volK > 0 ? 1 : 0.2) + 0.25 * exp;
    return side < 0 ? [0.85 * k, 1.02 * k, 1.35 * k] : [1.3 * k, 0.85 * k, 1.2 * k];
  };
  const dk = Math.min(1, 0.6 + 0.4 * (T > ev.vague0 ? brillance(0, T, ev) : 1));
  const lampesOn = (p: V3) => brillance(p[2], T, ev);
  const portesCoul = (i: number) => (i % 2 ? "#FF2BD6" : "#19E6FF");
  void dk;
  void frame;
  return (
    <>
      <group position={[0, 0, 0]} scale={sg}>
        <Zone g={zones.gauche} t={tint(-1)} />
        <Egaliseur cols={COL_G} T={T} S={S} ev={ev} />
      </group>
      <group scale={sd}>
        <Zone g={zones.droite} t={tint(1)} />
        <Egaliseur cols={COL_D} T={T} S={S} ev={ev} />
      </group>
      <Zone g={zones.sol} t={[0.95 + 0.4 * S.K, 0.9 + 0.2 * S.K, 1.25 + 0.3 * S.K]} />
      <Egaliseur cols={COL_F} T={T} S={S} ev={ev} />

      <Enceintes S={S} T={T} ev={ev} />
      <Enseignes T={T} ev={ev} S={S} />

      {/* portes qui claquent : la 1re (côté droit) sur la première image, la 2e (côté gauche) sur « claque » */}
      <PorteBat cote={1} z={12} T={T} tClaque={ev.hook} c="#FF2BD6" />
      <InterieurPorte cote={1} z={12} c="#FF2BD6" o={T < ev.hook + 0.02 ? 0.85 : 0} />
      <PorteBat cote={-1} z={8} T={T} tClaque={ev.claque} c="#19E6FF" />
      <InterieurPorte cote={-1} z={8} c="#19E6FF" o={T < ev.claque + 0.02 ? 0.85 : 0} />

      {/* lumières : lampadaires, halos de façade, flaques de couleur au sol */}
      {LAMPES.map((p, i) => {
        if (Math.abs(p[2] - cam[2]) > 100) return null;
        const b = lampesOn(p);
        return <Lueur key={i} p={[p[0] - (p[0] < 0 ? -1 : 1) * 1.1, 6.5, p[2]]} s={6.5} c="#FFB0F0" o={0.55 * b} />;
      })}
      {[...GAUCHE.map((im) => ({ im, s: -1 as const })), ...DROITE.map((im) => ({ im, s: 1 as const }))].map(({ im, s }, i) => {
        const zc = (im.z0 + im.z1) / 2;
        if (Math.abs(zc - cam[2]) > 110) return null;
        const b = brillance(zc, T, ev);
        const pal = PALETTES[im.pal];
        return (
          <React.Fragment key={i}>
            <Lueur p={[s * (FACADE - 4), 11, zc]} s={(im.z1 - im.z0) * 1.5} c={pal[3]} o={Math.min(0.5, glowK * 0.5) * b} />
            <Tache p={[s * 8.2, 0.34, zc]} s={[(im.z1 - im.z0) * 0.9, 10]} c={pal[1]} o={Math.min(0.55, glowK * 0.6) * b} />
          </React.Fragment>
        );
      })}
      <Tache p={[0, 0.07, 6]} s={[13, 26]} c="#7A2CD8" o={0.18 + 0.3 * S.K} />

      <PorteBlanche T={T} ev={ev} S={S} />
      <Voiture T={T} S={S} ev={ev} />
      <Fumee T={T} />
      <Anneaux T={T} cam={cam} liste={anneaux} kai={kai} />

      {/* personnages */}
      {liste.slice(0, 14).map(({ id, a, d }) => {
        const r = retoucheRue(id, a, T, ev, R, S);
        const aa: Acteur = { ...a, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion, ry: r.ry ?? a.ry };
        const b = brillance(a.p[2], T, ev);
        return <Perso key={id} id={id} a={aa} frame={frame} T={T} t={teinteRue(a.p, S, b, T, ev)} ombre={d < 60} />;
      })}

      {/* ciel : étoiles et lune rouge dans le dos de la porte blanche */}
      <group position={[cam[0], 0, cam[2]]}>
        <Ciel lune={[-40, 70, -300]} rayonLune={46} couleurLune="#E02870" etoiles />
      </group>
    </>
  );
};

// ------------------------------------------------------------------ Moniteur : ligne verte tracée en temps réel
const NPT = 560;
const W_BAL = 3.2;
const GAP = 0.4;
function qrs(u: number, tb: number, amp: number): number {
  const g = (c: number, s: number, a: number) => a * Math.exp(-(((u - tb - c) / s) ** 2));
  return amp * (g(-0.2, 0.04, 0.13) + g(-0.045, 0.011, -0.14) + g(0, 0.012, 1.0) + g(0.04, 0.014, -0.3) + g(0.27, 0.065, 0.22));
}
function valeurECG(u: number, beats: number[], amp: (t: number) => number): number {
  let lo = 0;
  let hi = beats.length - 1;
  let idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (beats[mid] <= u + 0.3) {
      idx = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  let y = 0;
  for (let i = idx; i >= 0 && i > idx - 3; i--) y += qrs(u, beats[i], amp(beats[i]));
  return y + Math.sin(u * 37) * 0.004;
}
const LigneECG: React.FC<{ T: number; beats: number[]; ev: Record<string, number>; w: number; h: number }> = ({ T, beats, ev, w, h }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NPT * 2 * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < NPT - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    return g;
  }, []);
  const geoG = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NPT * 2 * 3), 3));
    g.setIndex(geo.getIndex()!);
    return g;
  }, [geo]);
  useLayoutEffect(() => {
    const amp = (t: number) => (t < ev.repart ? 0.7 : 1.0);
    const rempli = (g: THREE.BufferGeometry, ep: number) => {
      const att = g.getAttribute("position") as THREE.BufferAttribute;
      let px = -1;
      let py = 0;
      for (let i = 0; i < NPT; i++) {
        const u = T - (W_BAL - GAP) + (i / (NPT - 1)) * (W_BAL - GAP);
        const x = (((u % W_BAL) + W_BAL) % W_BAL) / W_BAL;
        let y = valeurECG(u, beats, amp);
        let X = (x - 0.5) * w * 0.74 - w * 0.08;
        let Y = y * h * 0.3 - h * 0.1;
        if (px >= 0 && x < px) {
          // retour de balayage : le ruban se coupe
          att.setXYZ(i * 2, X, Y + ep, 0);
          att.setXYZ(i * 2 + 1, X, Y - ep, 0);
          if (i > 0) {
            att.setXYZ(i * 2, att.getX(i * 2 - 2), att.getY(i * 2 - 2), 0);
            att.setXYZ(i * 2 + 1, att.getX(i * 2 - 1), att.getY(i * 2 - 1), 0);
          }
        } else {
          att.setXYZ(i * 2, X, Y + ep, 0);
          att.setXYZ(i * 2 + 1, X, Y - ep, 0);
        }
        px = x;
        py = y;
      }
      void py;
      att.needsUpdate = true;
    };
    rempli(geo, 0.011 * h);
    rempli(geoG, 0.032 * h);
  });
  return (
    <>
      <mesh geometry={geoG} frustumCulled={false} renderOrder={6}>
        <meshBasicMaterial color="#3DFF8A" transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} fog={false} />
      </mesh>
      <mesh geometry={geo} frustumCulled={false} renderOrder={7}>
        <meshBasicMaterial color="#7DFFB0" toneMapped={false} side={THREE.DoubleSide} depthWrite={false} fog={false} />
      </mesh>
    </>
  );
};

export function bpmAffiche(T: number, ev: Record<string, number>): number {
  return Math.round(mel(54, 122, lisse(entre(T, ev.repart, ev.repart + 1.6))));
}

const Moniteur: React.FC<{ T: number; R: Rythme; ev: Record<string, number> }> = ({ T, R, ev }) => {
  const m = MONITEUR;
  const pulse = enveloppe(R.bipsF, T, 0.12);
  const alarme = T > ev.repart - 0.05 && T < ev.repart + 0.5 ? 1 - entre(T, ev.repart - 0.05, ev.repart + 0.5) : 0;
  return (
    <group position={[CHAMBRE[0] + m.p[0], m.p[1], m.p[2]]} rotation={[0, m.ry, 0]}>
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[m.w, m.h]} />
        <meshBasicMaterial map={texEcran()} color={new THREE.Color().setScalar(0.85 + 0.15 * pulse)} toneMapped={false} fog={false} />
      </mesh>
      <group position={[0, 0, 0.012]}>
        <LigneECG T={T} beats={R.bips} ev={ev} w={m.w} h={m.h} />
      </group>
      <mesh position={[m.w * 0.4, -m.h * 0.05, 0.014]}>
        <planeGeometry args={[m.w * 0.22, m.w * 0.22]} />
        <meshBasicMaterial map={texChiffres(bpmAffiche(T, ev))} transparent toneMapped={false} depthWrite={false} fog={false} />
      </mesh>
      {alarme > 0 && (
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[m.w, m.h]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35 * alarme} toneMapped={false} depthWrite={false} fog={false} />
        </mesh>
      )}
      <Lueur p={[0, 0, 0.5]} s={3.4} c="#3DFF8A" o={0.12 + 0.28 * pulse} />
    </group>
  );
};

// ------------------------------------------------------------------ La chambre
const Chambre: React.FC<{ geo: THREE.BufferGeometry; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ geo, T, frame, e, data }) => {
  const ev = data.ev;
  const R = rythmeDe(ev);
  const S = signal(T, R, ev);
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "chambre", 80);
  const boom = T >= ev.explose ? Math.max(S.K, 0.25) : 0;
  const invasion = T >= ev.explose - 0.05 ? 1 : 0;
  const cx = CHAMBRE[0];
    const ouv = T < ev.porteOuvre + 0.2 ? lisse(entre(T, ev.porteOuvre, ev.porteOuvre + 0.8)) : 1;
  const goutte = ((T * 0.95) % 1 + 1) % 1;
  const tint: Teinte = [1.04 + 0.5 * boom * (alea(Math.floor(T * 7)) > 0.5 ? 1 : 0.2), 1.08, 1.12 + 0.4 * boom];
  const couleurVille = Math.round(T * 9) % 2 ? "#FF2BD6" : "#19E6FF";
  const pt = PORTE_CH;
  const portalC = T >= ev.explose ? couleurVille : "#2A0F4A";
  const main = lisse(entre(T, ev.main, ev.main + 0.75));
  void main;
  return (
    <>
      <group position={[cx, 0, 0]}>
        <Zone g={geo} t={tint} />
      </group>
      {/* fenêtre : jour pâle */}
      <mesh position={[cx - CH_W + 0.06, (FENETRE.y0 + FENETRE.y1) / 2, (FENETRE.z0 + FENETRE.z1) / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[FENETRE.z1 - FENETRE.z0, FENETRE.y1 - FENETRE.y0]} />
        <meshBasicMaterial color="#B5CDEB" toneMapped={false} fog={false} />
      </mesh>
      <Lueur p={[cx - CH_W + 1.2, 3.0, -2.5]} s={7} c="#CFE2FF" o={0.35} />
      <Faisceau p={[cx - CH_W + 0.3, 3.6, -2.5]} dir={[1, -0.55, 0.15]} long={9} rayon={2.4} c="#DCEBFF" o={0.06} />
      {/* luminaires */}
      {LUMINAIRES.map((l, i) => (
        <React.Fragment key={i}>
          <Lueur p={[cx + l[0], l[1] - 0.5, l[2]]} s={6} c="#F4FBFF" o={0.5} />
          <Tache p={[cx + l[0], 0.06, l[2]]} s={[8, 6]} c="#FFFFFF" o={0.2} />
        </React.Fragment>
      ))}
      {/* porte d'entrée : battant ouvert, noir violet derrière */}
      <mesh position={[cx + (pt.x0 + pt.x1) / 2, pt.h / 2, CH_D + 0.9]}>
        <planeGeometry args={[pt.x1 - pt.x0 + 0.2, pt.h + 0.1]} />
        <meshBasicMaterial color={portalC} toneMapped={false} fog={false} />
      </mesh>
      <group position={[cx + pt.x1, 0, CH_D - 0.05]} rotation={[0, -ouv * 1.7, 0]}>
        <mesh position={[-(pt.x1 - pt.x0) / 2, pt.h / 2, 0]}>
          <boxGeometry args={[pt.x1 - pt.x0 - 0.1, pt.h - 0.05, 0.12]} />
          <meshBasicMaterial color="#F2F7F8" />
        </mesh>
      </group>
      {invasion > 0 && (
        <>
          <Lueur p={[cx + (pt.x0 + pt.x1) / 2, 2.4, CH_D - 0.2]} s={9 + 5 * boom} c={couleurVille} o={0.35 + 0.5 * boom} />
          <Faisceau p={[cx + (pt.x0 + pt.x1) / 2, 2.6, CH_D - 0.2]} dir={[-0.1, -0.1, -1]} long={14} rayon={4.5} c={couleurVille} o={0.05 + 0.08 * boom} />
          <Tache p={[cx + 2.0, 0.07, 4]} s={[7, 10]} c={couleurVille} o={0.4 * (0.4 + boom)} />
        </>
      )}
      {/* perfusion : poche, chambre à goutte, goutte qui tombe */}
      <group position={[cx + PERFUSION[0], 0, PERFUSION[2]]}>
        <Bloc p={[0, 4.35, 0.15]} s={[0.7, 1.1, 0.26]} c="#CFEFF5" opacite={0.5} brut />
        <Bloc p={[0, 4.05, 0.15]} s={[0.6, 0.45, 0.2]} c="#8FD9E6" opacite={0.55} brut />
        <Bloc p={[0, 3.55, 0.15]} s={[0.2, 0.5, 0.2]} c="#F4FBFF" opacite={0.7} brut />
        <Bloc p={[0, 3.5 - goutte * 0.9, 0.15]} s={[0.07, 0.12, 0.07]} c="#BFEFFF" brut opacite={0.9} />
        <Bloc p={[0.2, 2.6, 0.5]} s={[0.04, 1.9, 0.04]} c="#E6F6F8" brut opacite={0.6} r={[0.4, 0, -0.1]} />
      </group>
      {/* moniteur */}
      <Moniteur T={T} R={R} ev={ev} />
      {/* personnages */}
      {liste.map(({ id, a, d }) => {
        let pose = a.pose;
        if (id === "patient") pose = posePatient(T, main);
        else if (id === "medecin") pose = posePenche(T, 0.35);
        else if (id === "infirmiere") pose = posePenche(T, 0.55 + 0.2 * Math.sin(T * 0.9));
        const aa: Acteur = { ...a, pose };
        return <Perso key={id} id={id} a={aa} frame={frame} T={T} t={tint} ombre={d < 50} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeBruitsphonk: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zonesRue = useMemo(() => construireRue(), []);
  const geoCh = useMemo(() => construireChambre(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  if (lieu === "chambre") return <Chambre geo={geoCh} T={T} frame={frame} e={e} data={data} />;
  return <Rue zones={zonesRue} T={T} frame={frame} e={e} data={data} />;
};
void COLONNES;
void LIT;
void PERIODE_BIP;
void halo;
void POSTES;
void PORTES_IMM;
void ROUTE;
void CH_H;
void poseBruit;
