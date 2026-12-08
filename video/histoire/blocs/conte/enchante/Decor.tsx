/**
 * « Règle n°5 » — décor dynamique : une petite ville pastel un matin lumineux (ciel et lumière par ambiance : aube, matin, doré, brume, souvenir, gris), enseignes, panneau de la règle (n°5, puis n°6),
 * cadran de la mairie, fumées de cheminées, pétales, valise lâchée, bulles « Enchanté ! », ronde des habitants, étincelles de bonheur autour de maman.
 * Ambiance : chaîne « a » ou « a>b@k » ; pilotée par le temps (voir `ambianceDe`) : matin lumineux, la place se fige et pâlit au silence, souvenirs dorés, la ville reprend sa couleur, montage de matins (scène 8), or final.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { halo } from "../../textures";
import type { Teinte } from "../../avatar";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import { CADRAN, ENSEIGNES, PANNEAU, construireVille, type Ville } from "./monde";
import { Foule, acteursDe, type ActeurAff } from "./persos";
import { BulleDial, Etincelles, ValiseSol, alea } from "./objets";
import { HUGO_G, planDe, souvenirDe } from "./histoire";
import { texCadran, texCiel, texEnseigne, texPanneau, type Ambiance } from "./toile";
import { PointsFn } from "../village/objets";

const PI = Math.PI;
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["aube", "matin", "dore", "brume", "souvenir", "gris"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "matin");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "matin") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
/** [brume d'horizon, fond au zénith] */
export const FOND: Record<Ambiance, [string, string]> = {
  aube: ["#FFD0A8", "#8FA8E8"],
  matin: ["#FFF0D0", "#5AA8F2"],
  dore: ["#FFE0A0", "#6CA0EA"],
  brume: ["#E8ECEF", "#9EB6D8"],
  souvenir: ["#F4D29A", "#8E6C52"],
  gris: ["#E4E0D8", "#86A0C4"],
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

/**
 * Ambiance à l'instant T :
 * matin lumineux (scènes 1-4) → la place se fige et pâlit au silence (gris) → souvenirs dorés → la ville reprend ses couleurs quand Hugo se présente (doré)
 * → montage de matins (scène 8 : aube, matin, aube, doré, brume, doré) → or final.
 */
export function ambianceDe(T: number, ev: Record<string, number>): string {
  const sv = souvenirDe(T, ev);
  if (sv) return "souvenir";
  if (T < 0.5) return chaine("aube", "matin", sm(T, 0.0, 0.6));
  if (T < ev.silence - 0.1) return "matin";
  if (T < ev.silence + 0.7) return chaine("matin", "gris", sm(T, ev.silence - 0.1, ev.silence + 0.7));
  if (T < ev.enchante7 + 0.2) return "gris";
  if (T < ev.sourit7 + 0.3) return chaine("gris", "dore", sm(T, ev.enchante7 + 0.2, ev.sourit7 + 0.3));
  if (T < ev.s8 + 0.0) return "dore";
  // scène 8 : les matins se succèdent (coupes calées sur les plans)
  if (T < ev.relit + 0.6) return chaine("dore", "aube", sm(T, ev.s8 - 0.05, ev.s8 + 0.15));
  if (T < ev.matin8 + 0.7) return chaine("aube", "matin", sm(T, ev.relit + 0.6, ev.matin8 + 0.7));
  if (T < ev.alors8) return "matin";
  if (T < ev.chaque8) return "aube";
  if (T < ev.je8) return chaine("aube", "dore", sm(T, ev.chaque8, ev.je8 - 0.1));
  if (T < ev.et8) return "dore";
  if (T < ev.elle8) return "brume";
  if (T < ev.fils8) return chaine("brume", "dore", sm(T, ev.elle8, ev.retombe));
  return "dore";
}

type Jeu = { ext: Teinte; lum: Teinte; ch: Teinte };
const TEINTES: Record<Ambiance, Jeu> = {
  aube: { ext: [1.1, 0.96, 0.9], lum: [1.5, 1.35, 1.05], ch: [1.08, 0.98, 0.94] },
  matin: { ext: [1.06, 1.03, 0.98], lum: [1.4, 1.3, 1.1], ch: [1.04, 1.0, 0.98] },
  dore: { ext: [1.2, 1.06, 0.86], lum: [1.6, 1.4, 1.05], ch: [1.14, 1.04, 0.9] },
  brume: { ext: [0.96, 0.99, 1.04], lum: [1.3, 1.25, 1.15], ch: [0.98, 1.0, 1.04] },
  souvenir: { ext: [1.18, 1.0, 0.8], lum: [1.5, 1.3, 0.95], ch: [1.12, 0.98, 0.84] },
  gris: { ext: [0.86, 0.92, 1.0], lum: [1.1, 1.1, 1.1], ch: [0.9, 0.94, 1.0] },
};
const tint = (m: Amb, f: keyof Jeu): Teinte => mixT(TEINTES[m.a][f], TEINTES[m.b][f], m.k);
/** Position du soleil par ambiance (centre ciel : x, y, z relatifs à la caméra) et force. */
const SOLEIL: Record<Ambiance, [number, number, number, number]> = {
  aube: [-300, 34, -260, 1.0],
  matin: [-210, 90, -250, 0.85],
  dore: [-150, 70, -270, 1.0],
  brume: [-120, 120, -280, 0.2],
  souvenir: [-210, 60, -250, 0.9],
  gris: [-120, 130, -280, 0.1],
};

// ------------------------------------------------------------------ Géométrie
let villeC: Ville | null = null;
const geoVille = () => (villeC ??= construireVille());

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => (
  <mesh position={[0, 120, 0]} renderOrder={ordre}>
    <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
  </mesh>
);
const CielMonde: React.FC<{ m: Amb; cam: V3 }> = ({ m, cam }) => {
  const sa = SOLEIL[m.a];
  const sb = SOLEIL[m.b];
  const s: [number, number, number, number] = [mel(sa[0], sb[0], m.k), mel(sa[1], sb[1], m.k), mel(sa[2], sb[2], m.k), mel(sa[3], sb[3], m.k)];
  const nuages = m.a === "brume" || m.b === "brume" ? 1 : 0.5;
  return (
    <group position={cam}>
      <Cylindre a={m.a} o={1} ordre={-30} />
      {m.k > 0.001 && m.b !== m.a && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      <mesh position={[s[0], s[1], s[2]]} renderOrder={-24}>
        <circleGeometry args={[26, 40]} />
        <meshBasicMaterial color="#FFF0C0" transparent opacity={s[3]} depthWrite={false} fog={false} />
      </mesh>
      <sprite position={[s[0], s[1], s[2] + 1]} scale={[340, 340, 1]} renderOrder={-25}>
        <spriteMaterial map={halo()} color="#FFC070" transparent opacity={0.7 * s[3]} depthWrite={false} fog={false} />
      </sprite>
      {Array.from({ length: 9 }, (_, i) => (
        <sprite key={i} position={[Math.sin(i * 1.4 + 0.5) * 300, 70 + alea(i) * 90, -250 - alea(i + 3) * 100]} scale={[150 + alea(i + 5) * 120, 24 + alea(i + 7) * 18, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={m.a === "brume" ? "#F0F2F4" : m.a === "dore" ? "#FFEAC0" : m.a === "aube" ? "#FFCBB0" : "#FFFFFF"} transparent opacity={0.45 * nuages} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Enseignes, panneau, cadran
const Enseignes: React.FC = () => {
  const tex = useMemo(() => ENSEIGNES.map((e) => texEnseigne(e.texte, e.fond, e.encre, e.taille)), []);
  return (
    <>
      {ENSEIGNES.map((e, i) => (
        <mesh key={i} position={e.p} rotation={[0, e.ry, 0]}>
          <planeGeometry args={[e.w, e.h]} />
          <meshBasicMaterial map={tex[i]} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeEnchante: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev));
  const ville = geoVille();
  const liste = acteursDe(data, T, cam, 170);
  const cadran = useMemo(() => texCadran(), []);
  const panneau = useMemo(() => ({ n5: texPanneau(5), n6: texPanneau(6) }), []);
  const tChar = (_p: V3, _a: ActeurAff): Teinte => mixT(tint(m, "ch"), [1, 1, 1], 0.15);
  const sv = souvenirDe(T, ev);
  const gel = T >= ev.silence && T < ev.enchante7 + 0.2 ? sm(T, ev.silence, ev.silence + 0.7) * (1 - sm(T, ev.enchante7 - 0.4, ev.enchante7 + 0.4)) : 0;
  const pl = planDe(ev);

  // ---- bulles « Enchanté ! »
  const bulles: Array<{ k: string; p: V3; texte: string; o: number; haut: number }> = [];
  for (const v of liste) {
    const l = pl.segs[v.id];
    if (!l) continue;
    for (const s of l) {
      if (!s.bulle || T < s.bulle.t || T > s.bulle.t + 1.15) continue;
      const o = Math.min(sm(T, s.bulle.t, s.bulle.t + 0.12), 1 - sm(T, s.bulle.t + 0.85, s.bulle.t + 1.15));
      const d = Math.hypot(v.a.p[0] - cam[0], v.a.p[1] - cam[1], v.a.p[2] - cam[2]);
      const haut = Math.min(2.6, 0.75 + d * 0.028);
      bulles.push({ k: `${v.id}-${s.t0.toFixed(2)}`, p: [v.a.p[0], v.a.p[1] + 3.35 * v.a.echelle + haut * 0.55, v.a.p[2]], texte: s.bulle.texte, o, haut });
    }
  }
  const maman = liste.find((v) => v.id === "maman");
  const n6 = T >= ev.regle9 + 0.2;
  const aube = m.a === "aube" ? 1 - m.k : m.b === "aube" ? m.k : 0;
  const dore = m.a === "dore" ? 1 - m.k : m.b === "dore" ? m.k : 0;

  return (
    <>
      <CielMonde m={m} cam={cam} />
      <Zone g={ville.ext} t={tint(m, "ext")} />
      <Zone g={ville.lum} t={tint(m, "lum")} />
      <Enseignes />
      {/* le panneau de la règle : n°5, puis n°6 */}
      <mesh position={PANNEAU.centre} renderOrder={1}>
        <planeGeometry args={[PANNEAU.w, PANNEAU.h]} />
        <meshBasicMaterial map={n6 ? panneau.n6 : panneau.n5} toneMapped={false} />
      </mesh>
      {/* le cadran de la mairie */}
      <mesh position={[CADRAN.p[0], CADRAN.p[1], CADRAN.p[2] + 0.08]}>
        <circleGeometry args={[CADRAN.r, 40]} />
        <meshBasicMaterial map={cadran} toneMapped={false} />
      </mesh>

      {/* lumière : taches dorées sur la place, faisceaux, poussière */}
      {liste.some((v) => v.id === "maman") && T >= ev.s7 && (
        <>
          <Faisceau p={[12.5, 20, 1]} dir={[-0.2, -1, 0.1]} long={22} rayon={4.2} c="#FFE2A0" o={0.1 + 0.07 * dore} />
          <Tache p={[11.2, 0.22, 2.6]} s={[9, 9]} c="#FFE2A0" o={0.3 + 0.2 * dore} />
        </>
      )}
      {/* les fumées de cheminées (douces) */}
      {ville.fumees.slice(0, 14).map((f, i) => (
        <PointsFn key={i} n={7} T={T} taille={1.1} couleur="#FFFFFF" opacite={0.32} additif={false} fn={(j, t, o) => {
          const u = (((t * 0.25 + j / 7 + alea(i) * 3) % 1) + 1) % 1;
          o[0] = f[0] + u * 2.6 + Math.sin(t + j) * 0.2;
          o[1] = f[1] + u * 4;
          o[2] = f[2] + Math.cos(t * 0.8 + j) * 0.2;
          return true;
        }} />
      ))}
      {/* pétales de cerisier et poussière dorée dans l'air */}
      <PointsFn n={60} T={T} taille={0.2} couleur={sv ? "#FFE9B0" : "#FFB8CC"} opacite={0.7} additif={false} fn={(i, t, o) => {
        const f = (t * (0.18 + alea(i) * 0.2) + alea(i * 5) * 9) % 9;
        o[0] = cam[0] + (alea(i * 3) - 0.5) * 36 + Math.sin(t * 0.7 + i * 1.7) * 1.4;
        o[1] = 9 - f - 0.2;
        o[2] = cam[2] + (alea(i * 7) - 0.5) * 36 + Math.cos(t * 0.5 + i * 1.3) * 1.4;
        return o[1] > 0.2;
      }} />
      <PointsFn n={50} T={T} taille={0.16} couleur="#FFE9B0" opacite={0.3 + 0.35 * (dore + (sv ? 1 : 0))} fn={(i, t, o) => {
        o[0] = cam[0] + (alea(i * 3) - 0.5) * 30 + Math.sin(t * 0.5 + i * 1.7) * 1.2;
        o[1] = 0.8 + alea(i * 5) * 7 + Math.sin(t * 0.8 + i) * 0.5;
        o[2] = cam[2] + (alea(i * 7) - 0.5) * 30 + Math.cos(t * 0.45 + i * 1.3) * 1.2;
        return true;
      }} />

      {/* la valise lâchée (scène 4) */}
      {T >= ev.craque + 0.1 && (
        <ValiseSol p={[HUGO_G[0] - 0.1, Math.max(0, 0.7 * (1 - sm(T, ev.craque + 0.1, ev.craque + 0.4)) ** 2), HUGO_G[2] + 0.75]} ry={0.5} couche={sm(T, ev.craque + 0.1, ev.craque + 0.5) > 0.9} />
      )}

      {/* tout le monde */}
      <Foule liste={liste} frame={frame} T={T} teinte={tChar} nbDetail={34} />
      {bulles.map((b) => (
        <BulleDial key={b.k} p={b.p} texte={b.texte} haut={b.haut} o={b.o} />
      ))}
      {maman && maman.a.joie !== undefined && maman.a.joie > 0.02 && <Etincelles p={[maman.a.p[0] - 0.2, maman.a.p[1] + 2.2, maman.a.p[2]]} T={T} k={Math.min(1, maman.a.joie)} r={1.4} n={9} />}
    </>
  );
};

export const cielEnchante = (e?: EtatConte) => e?.ciel ?? "#5AA8F2";
void [PI, CADRAN];
