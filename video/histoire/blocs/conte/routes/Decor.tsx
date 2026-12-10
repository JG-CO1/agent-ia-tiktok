/**
 * « Règle n°7 » (routes) — décor dynamique : une petite ville labyrinthe au crépuscule (ciel pêche → violet, soleil couchant), rues pavées, canal, lanternes, forêt de poteaux à flèches qui pivotent,
 * traînées lumineuses derrière les passants, boutique qui s'efface à la craie, panneaux « HIER / AVANT / TROP TARD », rue d'enfance dorée et ses cartes de craie, souvenirs (lumière chaude),
 * silhouette lumineuse de la mère qui se fond dans les traces de pas, portique « RÈGLE N°8 ». Tout est fonction du temps T = image / 30.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, teinter, type Teinte } from "../../avatar";
import { Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../lib";
import { alea, entre, lisse, mel } from "../../maths";
import { PointsFn } from "../village/objets";
import { ARCHE, CANAL, ECOLE, MAISON, MAT, PORTIQUE, RUELLE, construireMonde, type Monde } from "./monde";
import { Foule, acteursDe, type ActeurAff } from "./persos";
import { BARQUES_QUAI, Barque, Bascules, Boutique, Craies, Eau, EcranTexte, Fleches, Plaque, Trainee } from "./objets";
import { type Ev, Y_BARQUE, coupe, revelation, souvenir, tracesLumineuses, traitSouvenir, zBarque } from "./histoire";
import { texCadran, texCiel, texEau, texEnseigne, texPanneauRegle, texPave, texPortique } from "./toile";

const PI = Math.PI;
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, Math.min(1, Math.max(0, k))).getHexString()}`;
}
/** Direction du soleil couchant (horizontale, normalisée) : est-nord-est du repère. */
export const SOLEIL: [number, number] = [0.894, -0.447];
/** Brume et fond selon la direction regardée (`vers` : 1 = vers le soleil, 0 = dos au soleil), l'or de la rue d'enfance (`or`) et le souvenir. */
export function fondDe(vers: number, or: number, sv: boolean): { brouillard: string; ciel: string } {
  const base = hexMix("#8E7CB4", "#F0A888", vers);
  const dore = hexMix("#E8B078", "#FFCB8A", vers);
  const b = hexMix(base, dore, or);
  return { brouillard: sv ? hexMix(b, "#FFD9A0", 0.45) : b, ciel: "#3C3C84" };
}
/** Part d'or (0 → 1) de l'endroit où se trouve la caméra : la rue d'enfance, après l'arche. */
export function orDe(p: V3): number {
  return lisse(entre(-p[2], -ARCHE - 6, -ARCHE + 3)) * (1 - lisse(entre(p[0], 8, 26)));
}

let monde: Monde | null = null;
const geoMonde = () => (monde ??= construireMonde());

// ------------------------------------------------------------------ Sols pavés
const Pave: React.FC<{ x0: number; x1: number; z0: number; z1: number; t: Teinte; y?: number }> = ({ x0, x1, z0, z1, t, y = 0 }) => {
  const g = useMemo(() => {
    const k = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    k.rotateX(-PI / 2);
    const uv = k.getAttribute("uv") as THREE.BufferAttribute;
    for (let v = 0; v < uv.count; v++) uv.setXY(v, (uv.getX(v) * (x1 - x0)) / 7, (uv.getY(v) * (z1 - z0)) / 7);
    return k;
  }, [x0, x1, z0, z1]);
  return (
    <mesh position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} geometry={g}>
      <meshBasicMaterial map={texPave()} color={teinter("#FFFFFF", t)} />
    </mesh>
  );
};

// ------------------------------------------------------------------ Le trait que la mère trace au sol (souvenir)
const ptTrait = (u: number): V3 => [-0.2 - 1.3 * u + 0.36 * Math.sin(u * 9), 0.075, -133.6 + 3.9 * u + 0.22 * Math.sin(u * 13)];
const TraitSol: React.FC<{ k: number }> = ({ k }) => {
  const N = 46;
  const n = Math.floor(N * k);
  const bout = ptTrait(n / N);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = ptTrait(i / N);
        const b = ptTrait((i + 1) / N);
        const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
        return <Bloc key={i} p={[(a[0] + b[0]) / 2, 0.075, (a[2] + b[2]) / 2]} s={[0.09, 0.03, l + 0.05]} r={[0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]} c="#FFFDF4" brut />;
      })}
      <Lueur p={[bout[0], 0.25, bout[2]]} s={1.6} c="#FFF6DC" o={0.55} />
    </>
  );
};

export const MondeRoutes: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const M = geoMonde();
  const sv = souvenir(T, ev);
  const liste = acteursDe(data, T, cam, 175);
  const flick = 1 + 0.03 * Math.sin(T * 9.3) + 0.02 * Math.sin(T * 14.1);
  const rev = revelation(T, ev);
  // teintes : crépuscule rosé ; rue d'enfance dorée ; souvenir chaud
  const tVille: Teinte = sv ? [1.14, 0.95, 0.8] : [1.02, 0.83, 0.85];
  const tLum: Teinte = [1.6 * flick, 1.3 * flick, 0.88 * flick];
  const tOr: Teinte = sv ? [1.22, 1.05, 0.8] : [mel(1.05, 1.24, 0.35 + 0.65 * rev), mel(0.88, 1.05, 0.35 + 0.65 * rev), mel(0.82, 0.76, 0.35 + 0.65 * rev)];
  const tLoin: Teinte = sv ? [0.95, 0.8, 0.8] : [0.8, 0.66, 0.86];
  const tSol: Teinte = sv ? [1.08, 0.9, 0.78] : [0.95, 0.78, 0.84];
  const CH: Teinte = [1.07, 0.92, 0.92];
  const CH_OR: Teinte = [1.2, 1.05, 0.84];
  const CH_SV: Teinte = [1.16, 1.03, 0.88];
  const tChar = (p: V3, _a?: ActeurAff): Teinte => (sv ? CH_SV : mixT(CH, CH_OR, orDe(p)));
  const tFleche = (p: V3): Teinte => (sv ? [1.1, 0.98, 0.84] : mixT([1.05, 0.9, 0.9], [1.18, 1.04, 0.84], orDe(p)));

  // ---- lanternes proches (halo + flaque de lumière au sol)
  const lanternes = useMemo(() => [...M.lanternes, ...M.lanternesEnfance], [M]);
  const proches = lanternes
    .map((p) => ({ p, d: Math.hypot(p[0] - cam[0], p[2] - cam[2]) }))
    .filter((l) => l.d < 85)
    .sort((a, b) => a.d - b.d)
    .slice(0, 30);

  // ---- traînées lumineuses : le sol garde un instant la trace de qui passe
  const tl = sv ? 0 : tracesLumineuses(T, ev);
  const trainees: Array<{ id: string; pts: V3[]; c: string; o: number; s: number }> = [];
  for (const { id, a, d } of liste) {
    if (d > 75 || id === "voisine" || id === "lueur" || id === "vieux" || id === "dame") continue;
    const moi = id === "moi";
    if (moi && T < coupe(ev.dans)) continue;
    const long = moi && tl > 0.01 ? 18 : 9;
    const dt = moi && tl > 0.01 ? 0.26 : 0.2;
    const pts: V3[] = [];
    let prec = a.p;
    for (let j = 1; j <= long; j++) {
      const b = data.acteur(id, T - j * dt);
      if (!b || Math.hypot(b.p[0] - prec[0], b.p[2] - prec[2]) > 2.6) break;
      if (Math.hypot(b.p[0] - prec[0], b.p[2] - prec[2]) > 0.12) pts.push(b.p);
      prec = b.p;
    }
    if (pts.length) trainees.push({ id, pts, c: moi ? hexMix("#FFD9B0", "#FFE9A8", tl) : sv ? "#FFF2D0" : "#FFE6C4", o: moi ? 0.5 + 0.4 * tl : 0.42, s: moi ? 1.4 + 0.5 * tl : 1.2 });
  }

  // ---- la silhouette lumineuse qui se fond dans les traces de pas
  const fonte = T >= ev.detours - 0.1 && T < ev.detours + 2.6;
  const mere = fonte ? data.acteur("lueur", Math.min(T, coupe(ev.s8) - 0.03)) : null;
  const moiFonte = fonte ? data.acteur("moi", Math.min(T, coupe(ev.s8) - 0.03)) : null;

  // ---- texte de l'accroche
  const oTitre = sm(T, 0.02, 0.16) * (1 - sm(T, ev.route + 0.1, ev.route + 0.38));
  const oRegle = sm(T, 0.3, 0.46) * (1 - sm(T, ev.route + 0.1, ev.route + 0.38));
  const pop = (t0: number) => 1 + 0.16 * Math.exp(-(Math.max(0, T - t0)) * 9) * Math.cos((T - t0) * 16);

  const zb = zBarque(T);
  const craieVisible = sv === 2 || T >= ev.des6 - 0.3;

  return (
    <>
      {/* ciel de crépuscule (suit la caméra) */}
      <group position={[cam[0], 0, cam[2]]}>
        <mesh position={[0, 150, 0]} renderOrder={-30}>
          <cylinderGeometry args={[400, 400, 500, 48, 1, true]} />
          <meshBasicMaterial map={texCiel(false)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
        </mesh>
        {(sv > 0 || rev > 0.01) && (
          <mesh position={[0, 150, 0]} renderOrder={-29}>
            <cylinderGeometry args={[398, 398, 500, 48, 1, true]} />
            <meshBasicMaterial map={texCiel(true)} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} transparent opacity={sv ? 0.9 : 0.55 * rev * orDe(cam)} />
          </mesh>
        )}
      </group>

      {/* sols pavés (le canal reste ouvert), eau */}
      <Pave x0={-420} x1={CANAL.x0} z0={-520} z1={380} t={tSol} />
      <Pave x0={CANAL.x1} x1={480} z0={-520} z1={380} t={tSol} />
      <Pave x0={CANAL.x0} x1={CANAL.x1} z0={-520} z1={CANAL.z0} t={tSol} />
      <Pave x0={CANAL.x0} x1={CANAL.x1} z0={CANAL.z1} z1={380} t={tSol} />
      <Eau tex={texEau()} T={T} />

      {/* la ville, la rue d'enfance, les lointains */}
      <Zone g={M.ville.ext} t={tVille} />
      <Zone g={M.ville.lum} t={tLum} />
      <Zone g={M.enfance.ext} t={tOr} />
      <Zone g={M.enfance.lum} t={tLum} />
      <Zone g={M.loin.ext} t={tLoin} />
      <Zone g={M.loin.lum} t={tLum} />

      {/* panneau de la règle, école, portique */}
      <Plaque p={MAT.panneau} s={[MAT.w, MAT.hp]} tex={texPanneauRegle()} t={[1.04, 0.96, 0.92]} />
      <Plaque p={[0, 6.7, ECOLE.facade - 0.62]} r={[0, PI, 0]} s={[4.4, 1.0]} tex={texEnseigne("ÉCOLE", "#F4E8D2", "#3A2E52", 560, 128)} t={tVille} />
      <Plaque p={[ECOLE.horloge[0], ECOLE.horloge[1], ECOLE.horloge[2] - 0.3]} r={[0, PI, 0]} s={[3.0, 3.0]} tex={texCadran()} t={[1.05, 0.98, 0.92]} decoupe />
      <Plaque p={[PORTIQUE.x + 0.05, PORTIQUE.y, RUELLE.z]} r={[0, -PI / 2, 0]} s={[PORTIQUE.w, PORTIQUE.h]} tex={texPortique()} t={[1.08, 1.0, 0.94]} />
      <Lueur p={[PORTIQUE.x - 1.2, PORTIQUE.y + 0.2, RUELLE.z]} s={11} c="#FFD9A0" o={0.22} />

      {/* halos des lanternes */}
      {proches.map(({ p, d }, i) => (
        <group key={`${p[0]}|${p[2]}|${p[1]}`}>
          <Lueur p={p} s={3.4 + 0.2 * Math.sin(T * 6 + i)} c="#FFC878" o={0.5} />
          {d < 55 && p[1] < 6.6 && <Tache p={[p[0], 0.085, p[2]]} s={[8, 8]} c="#FFC070" o={0.2} />}
        </group>
      ))}
      {/* la rue d'enfance baigne dans l'or */}
      {[-124, -133, -142, -151, -160, -169, -177].map((z, i) => (
        <Tache key={z} p={[0, 0.1, z]} s={[17, 17]} c="#FFD88A" o={(sv ? 0.3 : 0.12 + 0.24 * rev) * (0.9 + 0.1 * Math.sin(T * 0.9 + i))} />
      ))}
      <Lueur p={[0, 5, ARCHE - 5]} s={26} c="#FFD080" o={sv ? 0 : 0.2 + 0.25 * rev} />
      <Lueur p={[MAISON.x, 3.5, MAISON.facade + 1]} s={16} c="#FFD890" o={0.3} />
      <Tache p={[14, 0.1, RUELLE.z]} s={[20, 9]} c="#FFD88A" o={sv ? 0.1 : 0.16 + 0.12 * tl} />

      {/* flèches, panneaux à bascule, boutique, craie */}
      <Fleches T={T} ev={ev} cam={cam} teinte={tFleche} />
      <Bascules T={T} ev={ev} t={tFleche([0, 0, -100])} />
      <Boutique T={sv ? 0 : T} ev={ev} t={tVille} tLum={tLum} />
      {craieVisible && <Craies T={T} ev={ev} tout={sv === 2} />}
      {sv === 2 && T < coupe(ev.elle7) && <TraitSol k={traitSouvenir(T, ev)} />}

      {/* barques */}
      <Barque p={[CANAL.xc, CANAL.eau, zb]} T={T} t={tVille} g={1} />
      {BARQUES_QUAI.map(([x, z, ry], i) => (
        <Barque key={i} p={[x, CANAL.eau, z]} ry={ry} T={T} t={tVille} g={i + 3} lanterne={i % 2 === 0} />
      ))}
      {/* reflets des lanternes sur l'eau */}
      {proches.filter(({ p }) => p[0] > CANAL.x0 - 3 && p[0] < CANAL.x1 + 3).map(({ p }, i) => (
        <Tache key={`r${i}`} p={[p[0] < CANAL.xc ? CANAL.x0 + 1.6 : CANAL.x1 - 1.6, CANAL.eau + 0.03, p[2]]} s={[2.2, 6 + Math.sin(T * 2 + i) * 0.8]} c="#FFC070" o={0.42} />
      ))}

      {/* traînées lumineuses */}
      {trainees.map((tr) => (
        <Trainee key={tr.id} pts={tr.pts} c={tr.c} o={tr.o} s={tr.s} />
      ))}

      {/* poussières dorées de la rue d'enfance */}
      <PointsFn n={150} T={T} taille={0.2} couleur="#FFE9B0" opacite={0.75} fn={(i, t, o) => {
        o[0] = -4.2 + alea(i * 3.1) * 8.4 + Math.sin(t * 0.4 + i) * 0.5;
        o[1] = 0.3 + ((alea(i * 5.7) * 5 + t * (0.1 + alea(i) * 0.15)) % 5.2);
        o[2] = -121 - alea(i * 7.3) * 58 + Math.cos(t * 0.3 + i * 2) * 0.5;
        return true;
      }} />
      {/* lucioles du crépuscule, au-dessus du canal et des rues */}
      <PointsFn n={90} T={T} taille={0.26} couleur="#FFD9A0" opacite={0.6} fn={(i, t, o) => {
        o[0] = cam[0] - 30 + alea(i * 2.3) * 60 + Math.sin(t * 0.5 + i) * 1.2;
        o[1] = 0.6 + alea(i * 4.9) * 7 + Math.sin(t * 0.8 + i * 3) * 0.4;
        o[2] = cam[2] - 45 + alea(i * 6.1) * 70 + Math.cos(t * 0.4 + i) * 1.2;
        return Math.sin(t * 1.7 + i * 5) > -0.3;
      }} />

      {/* la silhouette se défait en lumière et se pose dans ses pas */}
      {fonte && mere && moiFonte && (
        <PointsFn n={240} T={T} taille={0.3} couleur="#FFE6A8" opacite={0.95 * (1 - sm(T, ev.detours + 1.6, ev.detours + 2.6))} fn={(i, _t, o) => {
          const u = (T - (ev.detours - 0.05) - alea(i * 3.3) * 0.55) / 0.85;
          if (u <= 0) return false;
          const k = lisse(Math.min(1, u));
          const ox = mere.p[0] + (alea(i * 5.1) - 0.5) * 0.9;
          const oy = 0.25 + alea(i * 7.7) * 2.7;
          const oz = mere.p[2] + (alea(i * 9.3) - 0.5) * 0.6;
          const cx = moiFonte.p[0] - alea(i * 2.7) * 6.5;
          const cz = moiFonte.p[2] + (alea(i * 4.1) - 0.5) * 0.7;
          o[0] = mel(ox, cx, k) + Math.sin(u * 5 + i) * 0.15 * (1 - k);
          o[1] = mel(oy, 0.12, k) + Math.sin(k * PI) * 0.7;
          o[2] = mel(oz, cz, k);
          return true;
        }} />
      )}

      {/* tout le monde */}
      <Foule liste={liste} frame={frame} T={T} teinte={tChar} nbDetail={sv ? 8 : 16} />

      {/* accroche : la règle, à l'écran */}
      {oTitre > 0.01 && <EcranTexte cam={e.cam} cle="titre" lignes={[[["RÈGLE N°7", "#FFC46B"]]]} tailles={[1.2]} sy={0.145} o={oTitre} pop={pop(0.02)} larg={0.74} />}
      {oRegle > 0.01 && <EcranTexte cam={e.cam} cle="regle" lignes={[[["NE REPRENDS JAMAIS", "#FFFFFF"]], [["DEUX FOIS ", "#FFC46B"], ["LA MÊME ROUTE", "#FFFFFF"]]]} tailles={[0.72, 0.72]} sy={0.262} o={oRegle} pop={pop(0.3)} />}
    </>
  );
};

export const cielRoutes = (e?: EtatConte) => e?.ciel ?? "#3C3C84";
void [Y_BARQUE];
