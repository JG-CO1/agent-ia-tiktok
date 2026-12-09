/**
 * « Règle n°6 » (immeuble) — décor dynamique : l'immeuble géant en coupe (21 tranches de 5 étages qui s'éteignent du haut vers le bas, puis se rallument du bas vers le haut), sa ville et son ciel
 * (jour → soir → nuit → doré), la plaque de la règle, la balance du hall, les ascenseurs (portes, indicateurs, « le mien »), lustres, fissures, gravats, voiture soulevée, cerceaux du cousin,
 * pouvoirs (flammes, éclairs, ondes, lévitation), le sous-sol interdit (balance géante, cadran, empreinte) et l'immeuble qui penche pendant la secousse.
 * Ambiance : chaîne « a » ou « a>b@k » (voir `ambianceDe`).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { halo } from "../../textures";
import type { Teinte } from "../../avatar";
import { Zone, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import { ASC_H, ASC_X, BAL, BALANCE_HALL, BY, DOCK, EMPREINTE, H, MIEN, NCH, PLAQUE, Y50, Y80, Y100, ZF, construireImmeuble, construireSous, yE, type Immeuble, type Sous } from "./monde";
import { Foule, acteursDe, acteurAff, type ActeurAff } from "./persos";
import { Afficheur, Anneau, BulleDial, CadranGeant, Cerceau, Empreinte, Eclairs, Fissures, Flammes, Gerbe, Gravats, Indic, Lueur, Lustre, PointsFn, PorteAsc, PorteMien, PorteQuai, Poussiere, Rayons, Voiture, alea, fissure, type SegFiss } from "./objets";
import { cerceaux, lumTranche, ouvAsc, ouvMien, ouvQuai, secousseNiv, tRetour, voitureV } from "./histoire";
import { texCiel, texEtages, texRegle, texRegle7, texZero, type Ambiance } from "./toile";

const PI = Math.PI;
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["jour", "soir", "nuit", "dore"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "jour");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "jour") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
/** [brume d'horizon, fond au zénith] */
export const FOND: Record<Ambiance, [string, string]> = {
  jour: ["#FFEFCB", "#4C9AEA"],
  soir: ["#FFB878", "#46386E"],
  nuit: ["#343A72", "#10163C"],
  dore: ["#FFDF9E", "#7FA6E8"],
};
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}
export const fondDe = (amb?: string): { brouillard: string; ciel: string } => {
  const m = parseAmb(amb);
  return { brouillard: hexMix(FOND[m.a][0], FOND[m.b][0], m.k), ciel: hexMix(FOND[m.a][1], FOND[m.b][1], m.k) };
};
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const chaine = (a: Ambiance, b: Ambiance, k: number) => (k <= 0.001 ? a : k >= 0.999 ? b : `${a}>${b}@${k.toFixed(3)}`);

/** Ambiance à l'instant T : jour → soir (le séisme) → nuit (la panne) → doré (la balance s'allume). */
export function ambianceDe(T: number, ev: Record<string, number>): string {
  if (T < ev.soir - 0.2) return "jour";
  if (T < ev.soir + 1.0) return chaine("jour", "soir", sm(T, ev.soir - 0.2, ev.soir + 1.0));
  if (T < ev.pouvoirs - 0.3) return "soir";
  if (T < ev.pouvoirs + 1.2) return chaine("soir", "nuit", sm(T, ev.pouvoirs - 0.3, ev.pouvoirs + 1.2));
  if (T < ev.allume) return "nuit";
  if (T < ev.allume + 1.2) return chaine("nuit", "dore", sm(T, ev.allume, ev.allume + 1.2));
  return "dore";
}
/** Inclinaison de l'immeuble (rad autour de l'axe z, pivot au sol) : il penche pendant la secousse, se redresse à « se redresse ». */
export function tiltDe(T: number, ev: Record<string, number>): number {
  const lean = -0.05 * sm(T, ev.tremble, ev.fissurent + 0.6) * (1 - sm(T, ev.immeuble7 - 0.1, ev.redresse + 0.9));
  const wob = Math.sin(T * 27) * 0.0025 * secousseNiv(T, ev) + (T > ev.redresse && T < ev.redresse + 1.6 ? Math.sin((T - ev.redresse) * 14) * 0.004 * (1 - sm(T, ev.redresse, ev.redresse + 1.6)) : 0);
  return lean + wob;
}

type Jeu = { ext: Teinte; lum: Teinte; ch: Teinte };
const TEINTES: Record<Ambiance, Jeu> = {
  jour: { ext: [1.06, 1.03, 0.98], lum: [1.15, 1.1, 1.0], ch: [1.04, 1.0, 0.98] },
  soir: { ext: [1.08, 0.84, 0.8], lum: [1.5, 1.25, 0.95], ch: [1.05, 0.85, 0.82] },
  nuit: { ext: [0.66, 0.74, 1.12], lum: [1.8, 1.5, 1.1], ch: [0.7, 0.78, 1.1] },
  dore: { ext: [1.22, 1.06, 0.84], lum: [1.6, 1.4, 1.05], ch: [1.14, 1.04, 0.9] },
};
const tint = (m: Amb, f: keyof Jeu): Teinte => mixT(TEINTES[m.a][f], TEINTES[m.b][f], m.k);
const poidsNuit = (m: Amb) => (m.a === "nuit" ? 1 - m.k : m.b === "nuit" ? m.k : 0);
const poidsDore = (m: Amb) => (m.a === "dore" ? 1 - m.k : m.b === "dore" ? m.k : 0);

// ------------------------------------------------------------------ Géométries (une fois)
let immC: Immeuble | null = null;
let sousC: Sous | null = null;
const geoImm = () => (immC ??= construireImmeuble());
const geoSous = () => (sousC ??= construireSous());

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => (
  <mesh position={[0, 450, 0]} renderOrder={ordre}>
    <cylinderGeometry args={[620, 620, 1500, 24, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
  </mesh>
);
const CielMonde: React.FC<{ m: Amb; cam: V3 }> = ({ m, cam }) => {
  const nuit = poidsNuit(m);
  const soleil = 1 - nuit;
  return (
    <>
      <group position={[cam[0], 0, cam[2]]}>
        <Cylindre a={m.a} o={1} ordre={-30} />
        {m.k > 0.001 && m.b !== m.a && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      </group>
      <group position={cam}>
        {/* étoiles et lune la nuit ; soleil bas au soir et au doré */}
        {nuit > 0.02 && (
          <PointsFn n={110} T={0} taille={3.4} couleur="#FFFFFF" opacite={0.9 * nuit} fog={false} fn={(i, _t, o) => {
            const a = alea(i * 3) * PI * 2;
            const e = 0.12 + alea(i * 5) * 1.0;
            o[0] = Math.sin(a) * Math.cos(e) * 500;
            o[1] = Math.sin(e) * 500;
            o[2] = -Math.cos(a) * Math.cos(e) * 500;
            return true;
          }} />
        )}
        {nuit > 0.02 && (
          <mesh position={[-180, 300, -480]} renderOrder={-24}>
            <circleGeometry args={[34, 40]} />
            <meshBasicMaterial color="#F0F4FF" transparent opacity={nuit} depthWrite={false} fog={false} />
          </mesh>
        )}
        {soleil > 0.02 && (
          <sprite position={[170, 40 + 60 * poidsDore(m), -520]} scale={[320, 320, 1]} renderOrder={-25}>
            <spriteMaterial map={halo()} color={m.a === "soir" || m.b === "soir" ? "#FF9A5A" : "#FFD27A"} transparent opacity={0.6 * soleil} depthWrite={false} fog={false} />
          </sprite>
        )}
        {Array.from({ length: 7 }, (_, i) => (
          <sprite key={i} position={[Math.sin(i * 1.7 + 0.5) * 420, 90 + alea(i) * 140, -400 - alea(i + 3) * 120]} scale={[220 + alea(i + 5) * 160, 34 + alea(i + 7) * 24, 1]} renderOrder={-26}>
            <spriteMaterial map={halo()} color={m.a === "soir" ? "#FFB09A" : m.a === "nuit" ? "#3A3E7A" : "#FFFFFF"} transparent opacity={0.4} depthWrite={false} fog={false} />
          </sprite>
        ))}
      </group>
    </>
  );
};

// ------------------------------------------------------------------ Fissures de la façade du fond (précalculées)
const ETAGES_FISS = [0, 0, 1, 2, 3, 4, 6, 8, 11, 15, 20, 27, 35, 44, 50, 55, 63, 72, 80, 88, 95];
function fissuresImmeuble(): SegFiss[][] {
  return ETAGES_FISS.map((n, i) => {
    const hall = i < 3;
    const x = hall ? [-0.3, -7.8, 8.2][i] : -27 + alea(i * 7 + 2) * 54;
    const y0 = hall ? 0.5 : yE(n) + 0.6;
    return fissure(x, y0, hall ? ZF + 0.66 : ZF + 0.12, 5.4 + alea(i) * 3, i * 11 + 3, alea(i + 9) > 0.5 ? 1 : -1, "mur");
  });
}
const FISS_DALLE: SegFiss[][] = [-16, -4, 8, 21].map((x, i) => fissure(x, -12 + alea(i + 20) * 6, 0.12, 6.4, i * 5 + 40, i % 2 ? 1 : -1, "dalle"));

// ------------------------------------------------------------------ Le monde
export const MondeImmeuble: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev));
  const imm = geoImm();
  const sous = geoSous();
  const fiss = useMemo(() => fissuresImmeuble(), []);
  const etages = useMemo(() => texEtages(), []);
  const bas = cam[1] < -20;
  // dans le sous-sol (hors de la tour), les acteurs ne subissent pas l'inclinaison
  const tilt = bas ? 0 : tiltDe(T, ev);
  const quake = secousseNiv(T, ev);
  const nuitP = poidsNuit(m);
  const dore = poidsDore(m);
  const extT = tint(m, "ext");
  const lumT = tint(m, "lum");
  // ---- acteurs
  const liste = acteursDe(data, T, cam, 260);
  const tCh = (p: V3, _a: ActeurAff): Teinte => {
    if (p[1] < -20) {
      const al = sm(T, ev.allume, ev.allume + 1.0);
      return mixT([0.62, 0.7, 0.98], [1.2, 1.08, 0.88], al);
    }
    const c = Math.min(NCH - 1, Math.max(0, Math.floor(p[1] / (H * 5))));
    const l = lumTranche(c, T, ev);
    const base = tint(m, "ch");
    return mixT(mixT(base, [base[0] * 0.55, base[1] * 0.6, base[2] * 0.9], nuitP), base, l);
  };
  const aff = (id: string) => acteurAff(data, id, T);
  const maman = aff("maman");
  const zero = aff("zero");
  const voisine = aff("voisine");
  const cousin = aff("cousin");

  // ---- état de la balance géante
  const flash = Math.max(0, 1 - Math.abs(T - ev.lu - 0.5) / 1.0) * (T > ev.lu - 0.5 && T < ev.trop ? 1 : 0);
  const lueur0 = flash * 0.6;
  const igni = sm(T, ev.allume, ev.allume + 0.9);
  const allumeBal = Math.max(lueur0, igni);
  const aiguille = (() => {
    const fl = sm(T, ev.lu - 0.1, ev.pouvoir5 - 0.1) * (1 - sm(T, ev.trop + 0.4, ev.gardes));
    const ig = sm(T, ev.allume + 0.05, ev.allume + 0.8);
    return Math.max(fl * 100, ig * 100);
  })();
  const tOr: Teinte = mixT([0.2, 0.17, 0.12], [1.9, 1.6, 1.0], Math.max(allumeBal, lueur0 * 0.9));
  const tLumBas: Teinte = mixT([0.5, 0.62, 0.8], [1.5, 1.35, 1.1], igni);
  const tExtBas: Teinte = mixT([0.55, 0.6, 0.85], [1.1, 1.0, 0.8], igni);

  // ---- hall : ascenseurs
  const ouv = [0, 1, 2, 3].map((i) => ouvAsc(i, T, ev));
  const panne = T >= ev.arretent - 0.2 && T < ev.allume;
  const indic = (i: number): { txt: string; c: string } => {
    if (panne) return { txt: "--", c: "#FF4A3A" };
    return [{ txt: "RDC", c: "#7DF0B0" }, { txt: "3", c: "#7DF0B0" }, { txt: "27", c: "#7DF0B0" }, { txt: "64", c: "#7DF0B0" }][i];
  };
  // ---- voiture, cerceaux
  const car = voitureV(T, ev);
  const ringsL = lumTranche(16, T, ev);
  const rings = cerceaux();
  const urg = sm(T, ev.noir + 0.9, ev.noir + 1.4) * (1 - sm(T, ev.allume + 0.1, ev.allume + 0.5)) * (0.75 + 0.25 * Math.sin(T * 7));
  const mienGlow = sm(T, ev.sauf - 0.5, ev.sauf + 0.4) * (1 - sm(T, ev.allume + 0.5, ev.allume + 1.5));
  // ---- plaque et afficheur de la balance du hall
  const regle7 = T >= ev.sept - 0.1;
  const aff0 = (() => {
    if (T < ev.naissance) return { txt: "?", c: "#7DF0B0" };
    if (T < ev.pouvoir + 0.1) return { txt: String(10 + Math.floor(alea(Math.floor(T * 14)) * 89)), c: "#7DF0B0" };
    if (T < ev.pouvoir + 2.2) return { txt: "64", c: "#7DF0B0" };
    if (T < ev.balance) return { txt: "?", c: "#7DF0B0" };
    if (T < ev.zero) return { txt: String(10 + Math.floor(alea(Math.floor(T * 14) + 50) * 89)), c: "#7DF0B0" };
    return { txt: "0", c: "#FF5A4A" };
  })();
  const plaq = useMemo(() => ({ n6: texRegle(), n7: texRegle7() }), []);
  // ---- bulles de rire
  const rires: Array<{ k: string; p: V3; texte: string; o: number; haut: number; accent?: string }> = [];
  if (T > ev.rit && T < ev.papa) {
    const L = [["f1", "HA HA !"], ["f3", "HI HI !"], ["f4", "HA HA HA"], ["f2", "HO HO !"], ["f6", "HA !"]];
    L.forEach(([id, texte], i) => {
      const t0 = ev.rit + 0.05 + i * 0.22;
      const a = liste.find((v) => v.id === id);
      if (!a || T < t0 || T > t0 + 0.85) return;
      const o = Math.min(sm(T, t0, t0 + 0.1), 1 - sm(T, t0 + 0.6, t0 + 0.85));
      const d = Math.hypot(a.a.p[0] - cam[0], a.a.p[1] - cam[1], a.a.p[2] - cam[2]);
      const haut = Math.min(3.2, 0.8 + d * 0.03);
      rires.push({ k: id, p: [a.a.p[0], a.a.p[1] + 3.2 * a.a.echelle + haut * 0.6, a.a.p[2]], texte, o, haut });
    });
    if (T >= ev.zeroCri - 0.05 && T < ev.zeroCri + 1.15) {
      const d = Math.hypot(-5.6 - cam[0], 3 - cam[1], -10 - cam[2]);
      const haut = Math.min(3.8, 1.1 + d * 0.04);
      rires.push({ k: "zero", p: [-6.0, 7.6, -10.5], texte: "ZÉRO !", o: Math.min(sm(T, ev.zeroCri - 0.05, ev.zeroCri + 0.08), 1 - sm(T, ev.zeroCri + 0.9, ev.zeroCri + 1.15)), haut, accent: "#E8405A" });
    }
  }
  const cent1 = Math.min(sm(T, ev.etage5 - 0.1, ev.etage5 + 0.25), 1 - sm(T, ev.s7 + 0.2, ev.s7 + 0.9));
  const cent2 = Math.min(sm(T, ev.etage8 - 0.1, ev.etage8 + 0.3), 1 - sm(T, ev.abonne - 0.2, ev.abonne + 0.3));
  const cent = Math.max(cent1, cent2);
  const camHall = cam[1] < 30 && !bas;
  const camY50 = Math.abs(cam[1] - Y50) < 40;
  const camY80 = Math.abs(cam[1] - Y80) < 40;
  const flame = (a: ActeurAff | null, k: number) => (a ? <Flammes p={a.p} T={T} k={k} r={0.5} haut={2.4} n={26} /> : null);

  return (
    <>
      <CielMonde m={m} cam={cam} />

      {/* le sol, la ville autour */}
      <Zone g={imm.sol} t={extT} />
      <Zone g={imm.ville} t={mixT(extT, [0.8, 0.85, 1.0], 0.2)} />
      <Zone g={imm.villeLum} t={mixT(lumT, [1, 1, 1], 0.1)} />

      {/* l'immeuble penche pendant la secousse (pivot au pied de l'immeuble) */}
      <group position={[0, 0, -6]}>
        <group rotation={[0, 0, tilt]}>
          <group position={[0, 0, 6]}>
            {imm.tranches.map((tr, c) => {
              const l = lumTranche(c, T, ev);
              const extC = mixT([extT[0] * (1 - 0.32 * nuitP), extT[1] * (1 - 0.32 * nuitP), extT[2] * (1 - 0.2 * nuitP)], extT, l);
              const lumC = mixT([0.1, 0.12, 0.2], lumT, l);
              return (
                <React.Fragment key={c}>
                  <Zone g={tr.ext} t={extC} />
                  <Zone g={tr.lum} t={lumC} />
                </React.Fragment>
              );
            })}
            <mesh geometry={imm.labels} renderOrder={1}>
              <meshBasicMaterial map={etages} color={new THREE.Color(extT[0] * 1.05, extT[1] * 1.05, extT[2] * 1.05)} toneMapped={false} />
            </mesh>
            {urg > 0.01 && <Zone g={imm.urgence} t={[1.4 * urg, 0.9 * urg, 0.9 * urg]} />}

            {/* le hall : plaque de la règle, afficheur de la balance, ascenseurs, lustres, fissures */}
            <mesh position={[PLAQUE.p[0], PLAQUE.p[1], ZF + 0.28]} renderOrder={1}>
              <planeGeometry args={[PLAQUE.w, PLAQUE.h]} />
              <meshBasicMaterial map={regle7 ? plaq.n7 : plaq.n6} toneMapped={false} />
            </mesh>
            <Afficheur p={[BALANCE_HALL.x + 3.6, 5.7, BALANCE_HALL.z + 0.29]} txt={aff0.txt} couleur={aff0.c} w={3.7} />
            {[0, 1, 2, 3].map((i) => (
              <React.Fragment key={i}>
                <PorteAsc x={ASC_X[i]} ouv={ouv[i]} />
                <Indic x={ASC_X[i]} txt={indic(i).txt} couleur={indic(i).c} />
              </React.Fragment>
            ))}
            <Indic x={MIEN.x} txt="0" couleur="#FFD27A" y={ASC_H + 1.35} />
            <PorteMien ouv={ouvMien(T, ev)} />
            {mienGlow > 0.01 && (
              <>
                <Lueur p={[MIEN.x, 3.2, ZF - 0.6]} s={12} c="#7DF0B0" o={0.55 * mienGlow * (0.8 + 0.2 * Math.sin(T * 5))} />
                <Lueur p={[MIEN.x, 2.2, ZF + 2.0]} s={9} c="#FFD27A" o={0.4 * mienGlow} />
              </>
            )}
            {[-17, 0, 17].map((x, i) => (
              <Lustre key={i} p={[x, H - 0.8, -5]} T={T} amp={0.15 + 1.6 * quake} allume={lumTranche(0, T, ev)} />
            ))}
            {fiss.map((s, i) => {
              const k = sm(T, ev.murs - 0.1 + (i % 5) * 0.14, ev.eteignent + 0.3) * (1 - sm(T, ev.etage7b, ev.redresse + 0.7));
              const dist = Math.abs(cam[1] - (ETAGES_FISS[i] * H + 3.5));
              return k > 0.01 && (dist < 90 || ETAGES_FISS[i] < 20 || cam[1] > 150) ? <Fissures key={i} segs={s} k={k} /> : null;
            })}
            {FISS_DALLE.map((s, i) => {
              const k = sm(T, ev.murs, ev.eteignent + 0.5) * (1 - sm(T, ev.etage7b, ev.redresse + 0.7));
              return k > 0.01 && camHall ? <Fissures key={i} segs={s} k={k} /> : null;
            })}
            {camHall && <Gravats centre={[0, 4.4, -8]} demi={[30, 3.4, 8]} T={T} k={quake} n={70} />}
            {camHall && <Poussiere centre={[-6, 3.5, -8]} demi={[26, 3, 8]} T={T} o={0.22 + 0.18 * dore} n={46} couleur={dore > 0.3 ? "#FFE2A0" : "#E8DCC8"} taille={0.17} />}

            {/* étage 50 : la voiture de la voisine (soulevée, lâchée) et les ondes de son pouvoir */}
            <Voiture p={car.p} ry={car.ry} rx={car.rx} rz={car.rz} />
            {voisine && voisine.pouvoir !== undefined && voisine.pouvoir > 0.05 && (
              <>
                <Gerbe p={[voisine.p[0], voisine.p[1] + 3.0 * voisine.echelle, voisine.p[2]]} T={T} k={voisine.pouvoir} r={1.8} n={11} couleur="#C9A8FF" taille={0.5} />
                {[0, 1, 2].map((i) => {
                  const u = (((T * 0.9 + i / 3) % 1) + 1) % 1;
                  return <Anneau key={i} c={[car.p[0], Y50 + 0.2, car.p[2]]} r={2.5 + u * 8} couleur="#B58AFF" o={0.7 * (1 - u) * (voisine.pouvoir ?? 0)} />;
                })}
                {car.niv > 0.1 && <Eclairs p={[car.p[0], car.p[1] + 0.4, car.p[2]]} T={T} k={0.6 * car.niv * (voisine.pouvoir ?? 0)} r={3.2} n={3} couleur="#E6D4FF" />}
              </>
            )}
            {camY50 && <Gravats centre={[0, Y50 + 7, -8]} demi={[30, 6, 8]} T={T} k={quake} n={60} />}

            {/* étage 80 : cerceaux d'envol, traînée de flammes et de lumière du cousin */}
            {rings.map((r, i) => (
              <Cerceau key={i} p={r.p} ry={r.ry} r={4.6} c={hexMix("#4A3A22", "#FFD27A", ringsL)} o={T < ev.cousin - 0.3 ? 0 : 1} />
            ))}
            {cousin && cousin.pouvoir !== undefined && cousin.pouvoir > 0.05 && (
              <>
                {flame(cousin, 0.9 * cousin.pouvoir)}
                <Gerbe p={[cousin.p[0], cousin.p[1] + 1.2, cousin.p[2]]} T={T} k={cousin.pouvoir} r={2.6} n={12} couleur="#FFC66A" taille={0.7} vit={1.2} />
                {T > ev.allume && <Eclairs p={[cousin.p[0], cousin.p[1] + 1.4, cousin.p[2]]} T={T} k={0.7 * cousin.pouvoir} r={2.6} n={3} />}
              </>
            )}
            {camY80 && <Gravats centre={[0, Y80 + 7, -8]} demi={[30, 6, 8]} T={T} k={quake} n={60} />}

            {/* le toit : la couronne dorée rayonne quand l'immeuble se rallume */}
            {T > ev.allume + 2.0 && <Rayons p={[0, Y100 + 12.5, -4]} s={170} c="#FFE9A8" o={0.55 * sm(T, ev.allume + 2.0, ev.allume + 3.0)} rot={T * 0.15} />}
            {T > ev.allume + 2.0 && <Lueur p={[0, Y100 + 12.5, -4]} s={90} c="#FFE2A0" o={0.5 * sm(T, ev.allume + 2.0, ev.allume + 3.0)} />}

            {/* tous les habitants */}
            <Foule liste={liste} frame={frame} T={T} teinte={tCh} nbDetail={36} />
            {rires.map((b) => (
              <BulleDial key={b.k} p={b.p} texte={b.texte} haut={b.haut} o={b.o} accent={b.accent} />
            ))}

            {/* « étage cent » : le médaillon d'or flotte au-dessus de maman */}
            {maman && cent > 0.01 && (
              <>
                <sprite position={[maman.p[0], maman.p[1] + 3.4 * maman.echelle + 1.5, maman.p[2]]} scale={[2.2 * cent, 2.2 * cent, 1]} renderOrder={9}>
                  <spriteMaterial map={texZero(true)} transparent opacity={cent} depthWrite={false} fog={false} toneMapped={false} />
                </sprite>
                <Gerbe p={[maman.p[0], maman.p[1] + 2.4, maman.p[2]]} T={T} k={cent} r={2.2} n={12} couleur="#FFE29A" taille={0.5} />
                <Lueur p={[maman.p[0], maman.p[1] + 2.4, maman.p[2]]} s={9} c="#FFD27A" o={0.5 * cent} />
              </>
            )}
            {/* les pouvoirs reviennent dans le hall : étincelles aux mains des habitants */}
            {T > ev.pouvoirs7 && T < ev.etage7b + 1.5 && camHall &&
              liste.slice(0, 6).map((v, i) =>
                v.id.startsWith("f") ? (
                  i % 3 === 0 ? <Flammes key={v.id} p={[v.a.p[0], v.a.p[1] + 2.2 * v.a.echelle, v.a.p[2]]} T={T} k={0.8} r={0.4} haut={1.8} n={20} /> : i % 3 === 1 ? <Eclairs key={v.id} p={[v.a.p[0], v.a.p[1] + 2.4 * v.a.echelle, v.a.p[2]]} T={T} k={0.8} r={1.8} n={3} /> : <Gerbe key={v.id} p={[v.a.p[0], v.a.p[1] + 2.0, v.a.p[2]]} T={T} k={0.9} r={1.6} n={9} couleur="#9AE8FF" />
                ) : null,
              )}
          </group>
        </group>
      </group>

      {/* le sous-sol interdit : la balance géante */}
      {(bas || cam[1] < 40) && (
        <>
          <Zone g={sous.ext} t={tExtBas} />
          <Zone g={sous.lum} t={tLumBas} />
          <Zone g={sous.or} t={tOr} />
          <PorteQuai ouv={ouvQuai(T, ev)} />
          <CadranGeant aiguille={aiguille} allume={allumeBal} />
          <Empreinte allume={sm(T, ev.balance6 + 0.1, ev.allume + 0.3)} pose={bosse(T, ev.balance6, ev.allume, ev.allume + 1.2)} />
          {allumeBal > 0.05 && (
            <>
              <Lueur p={[BAL.x, BY + 12, BAL.z + 2]} s={36 * (0.4 + 0.6 * allumeBal)} c="#FFD27A" o={0.35 * allumeBal} />
              <Lueur p={[EMPREINTE.p[0], BY + 3, EMPREINTE.p[2]]} s={16 * allumeBal} c="#FFE9A8" o={0.55 * allumeBal} />
              <Lueur p={[BAL.x + BAL.plateau, BY + 3, BAL.z]} s={14 * allumeBal} c="#FFD27A" o={0.4 * allumeBal} />
            </>
          )}
          {T >= ev.allume && T < ev.allume + 2.4 && (
            <>
              {[0, 1, 2].map((i) => {
                const u = (T - ev.allume - i * 0.28) / 1.6;
                return u > 0 && u < 1 ? <Anneau key={i} c={[EMPREINTE.p[0], BY + 1.6, EMPREINTE.p[2]]} r={3 + u * 46} couleur="#FFE29A" o={0.9 * (1 - u)} /> : null;
              })}
              <Rayons p={[EMPREINTE.p[0], BY + 5, EMPREINTE.p[2] + 3]} s={60} c="#FFE9A8" o={0.8 * (1 - sm(T, ev.allume + 0.8, ev.allume + 2.4))} rot={T * 0.4} />
            </>
          )}
          {T >= ev.allume && <Gerbe p={[EMPREINTE.p[0], BY + 1.8, EMPREINTE.p[2]]} T={T} k={1} r={3.4} n={14} couleur="#FFE29A" taille={0.9} />}
          <Poussiere centre={[-4, BY + 8, -8]} demi={[26, 7, 18]} T={T} o={0.2 + 0.3 * igni} n={50} couleur={igni > 0.3 ? "#FFE2A0" : "#8AA0C8"} taille={0.22} />
          {T > ev.pouvoir5 - 1.0 && T < ev.trop + 0.8 && <Gerbe p={[BAL.x, BY + 18, BAL.z + 2]} T={T} k={0.6} r={5} n={10} couleur="#FFD27A" taille={0.7} />}
          {/* souvenir de maman : une traînée dorée va de sa poitrine vers la balance quand elle dit « j'ai donné le mien » */}
          {maman && T > ev.donne && T < ev.tout5 + 0.6 && (
            <PointsFn n={36} T={T} taille={0.5} couleur="#FFD27A" opacite={0.9} fn={(i, t, o) => {
              const u = (((t * 0.9 + i / 36) % 1) + 1) % 1;
              const from: V3 = [maman.p[0], maman.p[1] + 2.4, maman.p[2]];
              const to: V3 = [BAL.x - 7, BY + 8, BAL.z + 2];
              o[0] = mel(from[0], to[0], u) + Math.sin(i * 2.3 + t * 3) * 0.6;
              o[1] = mel(from[1], to[1], u) + Math.sin(u * PI) * 3;
              o[2] = mel(from[2], to[2], u) + Math.cos(i * 1.7) * 0.6;
              return true;
            }} />
          )}
        </>
      )}
    </>
  );
};

const bosse = (T: number, a: number, b: number, c: number) => sm(T, a, b) * (1 - sm(T, b, c));
export const cielImmeuble = (e?: EtatConte) => e?.ciel ?? "#4C9AEA";
void [DOCK, tRetour, texEtages];
