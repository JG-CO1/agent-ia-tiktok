/**
 * Lieu « terrain » — décor dynamique : ciel (nuit étoilée / aube dorée), poteaux d'éclairage qui s'éteignent un à un, projecteur du panier, six trophées qui s'allument,
 * clôture grillagée et portail (fermé + chaîne + cadenas la nuit, ouvert à l'aube), pluie (ambiance « pluie »), le garçon qui tire, la silhouette de Jordan (tenue pro),
 * l'ado de l'aube qui part vers le campus. Ambiances : « nuit » (défaut), « pluie », « aube ».
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Bloc, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Ciel, Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { construireTerrain } from "./monde";
import { Anneau, Balle, CielDeg, Persos, PI, PointsFn, Trophee, clignote, texCielDeg, texture, type Retouche } from "./outils";
import { BALLE_CENTRE, GATE_X0, GATE_X1, HOOP, LAMPE_PANIER, POTEAUX, SPOT, TROPHEES, Z_FENCE, etatAdo, etatGarcon, lampeEteinte, trophee } from "./histoire";
import { alea, k01, loc, poseAbattu, poseDebout, poseLente, ryVers, R_BALLE, melPose } from "./pure";
import { E_MJ_LYCEE } from "../../cast";

type Ev = Record<string, number>;
// textures créées à la demande (le module peut être importé hors navigateur, sans `document`)
const NUIT = () => texCielDeg("terrain-nuit", ["#030814", "#08142E", "#12305A", "#2B5486"]);
const AUBE = () => texCielDeg("terrain-aube", ["#5E83C4", "#D9A1B0", "#F6C48C", "#FFE8B6"]);

type Amb = { nom: "nuit" | "pluie" | "aube"; sol: Teinte; bat: Teinte; loin: Teinte; fen: Teinte; veg: Teinte; campus: Teinte };
const AMBS: Record<string, Amb> = {
  nuit: { nom: "nuit", sol: [0.3, 0.42, 0.78], bat: [0.42, 0.54, 0.9], loin: [0.5, 0.66, 1.1], fen: [1.8, 1.5, 1.0], veg: [0.26, 0.4, 0.62], campus: [0.4, 0.5, 0.9] },
  pluie: { nom: "pluie", sol: [0.26, 0.34, 0.5], bat: [0.34, 0.42, 0.62], loin: [0.4, 0.5, 0.75], fen: [1.5, 1.3, 0.9], veg: [0.2, 0.3, 0.42], campus: [0.4, 0.5, 0.9] },
  aube: { nom: "aube", sol: [1.18, 0.98, 0.8], bat: [1.22, 1.0, 0.84], loin: [1.2, 1.0, 0.92], fen: [1.2, 1.0, 0.8], veg: [1.18, 1.02, 0.78], campus: [1.3, 1.02, 0.84] },
};
export const ambDe = (e: EtatConte): Amb => AMBS[e.ambiance ?? "nuit"] ?? AMBS.nuit;

/** Teinte d'un personnage selon l'endroit : bleu nuit, chaud sous le projecteur du panier, doré près des trophées allumés. */
export function teinteAt(p: V3, T: number, ev: Ev, amb: Amb["nom"]): Teinte {
  if (amb === "aube") return [1.28, 1.04, 0.84];
  const base: Teinte = amb === "pluie" ? [0.5, 0.58, 0.8] : [0.58, 0.68, 1.0];
  const d = Math.hypot(p[0] - 10.5, p[2]);
  const k = Math.max(0, 1 - d / 9);
  const kt = Math.max(0, 1 - Math.hypot(p[0] + 16, p[2] * 0.25) / 8) * Math.max(0, ...TROPHEES.map((_, i) => trophee(T, i, ev)));
  return [base[0] + k * 0.6 + kt * 0.5, base[1] + k * 0.38 + kt * 0.28, base[2] - k * 0.1 - kt * 0.05];
}

// ------------------------------------------------------------------ Grillage
function grillage(cle: string, w: number, h: number): THREE.CanvasTexture {
  const t = texture(`grille-${cle}`, 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(205,214,226,0.9)";
    c.lineWidth = 2;
    for (let i = -128; i < 256; i += 32) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 128, 128);
      c.moveTo(i + 128, 0);
      c.lineTo(i, 128);
      c.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(w / 1.4, h / 1.4);
  return t;
}
const Grille: React.FC<{ p: V3; ry?: number; w: number; h: number; cle: string; tint: Teinte }> = ({ p, ry = 0, w, h, cle, tint }) => (
  <mesh position={p} rotation={[0, ry, 0]} renderOrder={4}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={grillage(cle, w, h)} transparent depthWrite={false} side={THREE.DoubleSide} color={new THREE.Color(tint[0], tint[1], tint[2])} />
  </mesh>
);

/** Pluie : traits fins qui tombent (deux segments par goutte). */
const Pluie: React.FC<{ T: number; cam: V3 }> = ({ T, cam }) => {
  const n = 420;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    return g;
  }, []);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    const x = cam[0] + (alea(i * 3 + 1) - 0.5) * 46;
    const z = cam[2] + (alea(i * 3 + 2) - 0.5) * 46;
    const h = 18;
    const y = (((alea(i * 3 + 3) * h - T * (24 + 8 * alea(i + 9))) % h) + h) % h;
    pos.setXYZ(i * 2, x, y, z);
    pos.setXYZ(i * 2 + 1, x - 0.1, y + 1.5, z);
  }
  pos.needsUpdate = true;
  return (
    <lineSegments geometry={geo} frustumCulled={false} renderOrder={8}>
      <lineBasicMaterial color="#BFD4F2" transparent opacity={0.55} depthWrite={false} fog={false} />
    </lineSegments>
  );
};

// ------------------------------------------------------------------ Portail
const Portail: React.FC<{ ouvre: number; T: number; tint: Teinte }> = ({ ouvre, T, tint }) => {
  const L = (GATE_X1 - GATE_X0) / 2;
  const fer = "#6C7380";
  const feuille = (cote: 1 | -1) => (
    <group position={[cote === 1 ? GATE_X0 : GATE_X1, 0, Z_FENCE]} rotation={[0, cote === 1 ? -PI * 0.58 * ouvre : PI * 0.58 * ouvre, 0]}>
      <Bloc p={[cote * L * 0.5, 6.1, 0]} s={[L, 0.2, 0.2]} c={fer} t={tint} />
      <Bloc p={[cote * L * 0.5, 0.25, 0]} s={[L, 0.2, 0.2]} c={fer} t={tint} />
      <Bloc p={[cote * L * 0.5, 3.1, 0]} s={[L, 0.14, 0.14]} c={fer} t={tint} />
      <Bloc p={[cote * (L - 0.1), 3.1, 0]} s={[0.2, 6.0, 0.2]} c={fer} t={tint} />
      <Bloc p={[cote * 0.1, 3.1, 0]} s={[0.2, 6.0, 0.2]} c={fer} t={tint} />
      <Grille p={[cote * L * 0.5, 3.1, 0]} w={L} h={5.8} cle={`portail${cote}`} tint={tint} />
    </group>
  );
  const bal = Math.sin(T * 1.7) * 0.05;
  return (
    <>
      {feuille(1)}
      {feuille(-1)}
      {ouvre < 0.05 && (
        <group position={[(GATE_X0 + GATE_X1) / 2, 3.1, Z_FENCE + 0.35]}>
          {/* chaîne : trois maillons épais qui croisent les deux battants, cadenas doré */}
          {[-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => (
            <Bloc key={i} p={[x, i % 2 ? 0.16 : -0.16, 0]} s={[0.4, 0.2, 0.2]} c="#9AA2B0" t={tint} />
          ))}
          <group position={[0, -0.85 + bal * 0.2, 0.05]} rotation={[0, 0, bal]}>
            <Bloc p={[0, 0.35, 0]} s={[0.46, 0.5, 0.18]} c="#C9A050" t={tint} />
            <Bloc p={[0, 0.7, 0]} s={[0.3, 0.1, 0.12]} c="#8A9099" t={tint} />
            <Bloc p={[-0.12, 0.62, 0]} s={[0.06, 0.2, 0.12]} c="#8A9099" t={tint} />
            <Bloc p={[0.12, 0.62, 0]} s={[0.06, 0.2, 0.12]} c="#8A9099" t={tint} />
          </group>
        </group>
      )}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeTerrain: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireTerrain(), []);
  const ev = data.ev as Ev;
  const amb = ambDe(e);
  const nuit = amb.nom !== "aube";
  const cam = e.cam.pos;
  const tint = amb.bat;

  const garcon = etatGarcon(T, ev);
  const ado = etatAdo(T, ev);
  const tDep = ev.terrain_apres + 0.3;
  const adoTire = T < tDep;
  const swish = nuit ? garcon.swish : adoTire ? ado.swish : -1;
  const ouvre = nuit ? 0 : k01(T, ev.terrain_apres - 0.3, ev.terrain_apres + 1.4);

  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    const nuitT = t < ev.terrain_aube - 0.5;
    switch (id) {
      case "terrain.mj_pro":
        return { cache: !(nuitT && t < ev.terrain_defaites - 0.05), pose: poseDebout(t, 0.4), emotion: "resolu", ombre: false };
      case "terrain.mj_genou":
        return { cache: !(t >= ev.terrain_defaites - 0.05 && t < ev.terrain_retraite - 0.05), pose: poseAbattu(t), emotion: "triste", ry: PI / 2 + 0.25 };
      case "terrain.mj_retraite": {
        const vis = t >= ev.terrain_retraite - 0.05 && t < ev.terrain_voici + 0.5;
        const ph = Math.max(0, (t - ev.terrain_retraite) * 2.2) * 2.5;
        return { cache: !vis, pose: poseLente(ph), emotion: "triste", ry: -PI / 2 };
      }
      case "terrain.garcon":
        return { cache: !nuitT, pose: garcon.pose, emotion: garcon.emotion, p: garcon.p, ry: garcon.ry };
      case "terrain.garcon_portail":
        return { cache: !(t >= ev.terrain_refus - 0.05 && t < ev.terrain_defaites), pose: { ...poseDebout(t, 4), brasD: { x: -1.2, z: 0.1, pli: -0.2 }, brasG: { x: -0.2, z: 0.1, pli: 0 }, tete: [0, 0.15] }, emotion: "triste" };
      case "terrain.ado": {
        if (t < ev.terrain_aube - 0.1) return { cache: true };
        if (adoTire) return { pose: ado.pose, emotion: ado.emotion, p: ado.p, ry: ado.ry };
        return { emotion: "resolu" };
      }
    }
    return {};
  };

  // ballon : un seul à la fois
  let balle: V3 | null = null;
  if (nuit) {
    if (T < ev.terrain_aube - 0.5 && !(T >= ev.terrain_refus - 0.05 && T < ev.terrain_defaites)) balle = garcon.balle;
    if (T >= ev.terrain_defaites - 0.05 && T < ev.terrain_retraite - 0.05) balle = [-3.4, R_BALLE, 1.9];
    if (T >= ev.terrain_retraite - 0.05 && T < ev.terrain_voici) balle = BALLE_CENTRE;
    if (T >= ev.terrain_voici) balle = garcon.balle;
  } else if (adoTire) balle = ado.balle;
  else {
    const m = data.acteur("terrain.ado", T);
    if (m) balle = loc(m.p, m.ry, E_MJ_LYCEE, [-0.7, 1.1, 0.45]);
  }

  const lampes = nuit ? POTEAUX.map((_, i) => !lampeEteinte(T, i, ev)) : POTEAUX.map(() => false);
  const sansLumieres = nuit && T >= ev.terrain_voici - 0.3;
  const sol = amb.sol;
  const sunAube = !nuit;
  const clig = (i: number) => clignote(T, i);

  return (
    <>
      <CielDeg cam={cam} tex={nuit ? NUIT() : AUBE()} />
      {nuit ? (
        <>
          <Ciel etoiles lune={[cam[0] - 150, cam[1] + 150, cam[2] - 330]} rayonLune={13} couleurLune="#E6EEFF" />
          <sprite position={[cam[0] - 150, cam[1] + 150, cam[2] - 330]} scale={[150, 110, 1]} renderOrder={-26}>
            <spriteMaterial map={halo()} color="#6F9AD8" transparent opacity={0.35} depthWrite={false} fog={false} />
          </sprite>
        </>
      ) : (
        <>
          <sprite position={[330, 36, 120]} scale={[300, 300, 1]} renderOrder={-26}>
            <spriteMaterial map={halo()} color="#FFE6A0" transparent opacity={0.95} depthWrite={false} fog={false} />
          </sprite>
          <sprite position={[330, 36, 120]} scale={[900, 520, 1]} renderOrder={-27}>
            <spriteMaterial map={halo()} color="#FF9A5A" transparent opacity={0.55} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </>
      )}

      <Zone g={z.sol} t={sol} />
      <Zone g={z.bat} t={tint} />
      <Zone g={z.loin} t={amb.loin} />
      <Zone g={z.feuillage} t={amb.veg} />
      {!nuit && <Zone g={z.campus} t={amb.campus} />}
      {nuit && <Zone g={z.fenetres} t={amb.fen} />}

      {/* grillage : côtés nord et sud (avec le portail), extrémités */}
      <Grille p={[0, 3.1, -Z_FENCE]} w={42} h={6.0} cle="n" tint={amb.bat} />
      <Grille p={[(-21 + GATE_X0) / 2, 3.1, Z_FENCE]} w={21 + GATE_X0} h={6.0} cle="s1" tint={amb.bat} />
      <Grille p={[(21 + GATE_X1) / 2, 3.1, Z_FENCE]} w={21 - GATE_X1} h={6.0} cle="s2" tint={amb.bat} />
      <Grille p={[-21, 3.1, 0]} ry={PI / 2} w={25} h={6.0} cle="o" tint={amb.bat} />
      <Grille p={[21, 3.1, 0]} ry={PI / 2} w={25} h={6.0} cle="e" tint={amb.bat} />
      <Portail ouvre={ouvre} T={T} tint={amb.bat} />

      {/* anneau et filet du panier est ; anneau ouest */}
      <Anneau p={HOOP} swish={swish} />

      {/* trophées : six socles, qui s'allument un à un */}
      {nuit &&
        TROPHEES.map((p, i) => {
          const a = trophee(T, i, ev);
          return (
            <group key={i}>
              <Trophee p={p} allume={a} t={amb.bat} echelle={1.12} />
              {a > 0.05 && (
                <>
                  <Tache p={[p[0] + 2.6, 0.1, p[2]]} s={[9, 6.5]} c="#FFCC66" o={0.4 * a} />
                  <Faisceau p={[p[0] + 0.2, 14, p[2]]} dir={[0, -1, 0]} long={13.5} rayon={2.6} c="#FFD27A" o={0.07 * a} />
                </>
              )}
            </group>
          );
        })}
      {!nuit && TROPHEES.map((p, i) => <Trophee key={i} p={p} allume={0} t={amb.bat} echelle={1.12} />)}

      {/* poteaux d'éclairage et projecteur du panier */}
      {nuit &&
        POTEAUX.map(([x, zz], i) => {
          const on = lampes[i] && !sansLumieres;
          const dz = zz < 0 ? 1.8 : -1.8;
          return (
            <group key={i}>
              {on && (
                <>
                  <Lueur p={[x, 13.3, zz + dz]} s={10 * clig(i)} c="#FFE8B8" o={0.5} />
                  <Lueur p={[x, 13.3, zz + dz]} s={3} c="#FFFFFF" o={0.95} />
                  <Faisceau p={[x, 13.3, zz + dz]} dir={[0.1, -1, zz < 0 ? 0.5 : -0.5]} long={18} rayon={5.4} c="#FFF0C8" o={0.045} />
                  <Tache p={[x + 0.5, 0.1, zz + (zz < 0 ? 7 : -7)]} s={[18, 18]} c="#FFEBC0" o={0.22} />
                </>
              )}
            </group>
          );
        })}
      {nuit && (
        <>
          <Lueur p={[LAMPE_PANIER[0] - 0.4, LAMPE_PANIER[1] - 0.2, LAMPE_PANIER[2]]} s={12 * clig(7)} c="#FFE2A8" o={0.6} />
          <Lueur p={[LAMPE_PANIER[0] - 0.4, LAMPE_PANIER[1] - 0.2, LAMPE_PANIER[2]]} s={3.4} c="#FFFFFF" o={0.95} />
          <Faisceau p={[LAMPE_PANIER[0] - 0.4, LAMPE_PANIER[1] - 0.2, LAMPE_PANIER[2]]} dir={[-0.55, -1, 0]} long={17} rayon={7.6} c="#FFE9B8" o={0.06} />
          <Tache p={[10.5, 0.1, 0]} s={[26, 22]} c="#FFE6B0" o={0.34} />
        </>
      )}
      {nuit && amb.nom === "pluie" && <Pluie T={T} cam={cam} />}
      {sunAube && <Tache p={[2, 0.08, 4]} s={[44, 26]} c="#FFD79A" o={0.14} />}
      {sunAube && (
        <PointsFn n={140} T={T} taille={0.2} couleur="#FFE6B0" opacite={0.5} fn={(i, t, o) => {
          o[0] = -18 + alea(i + 3) * 40 + Math.sin(t * 0.3 + i) * 0.6;
          o[1] = 0.6 + ((alea(i + 80) * 8 - t * 0.12) % 8 + 8) % 8;
          o[2] = -10 + alea(i + 33) * 26;
          return true;
        }} />
      )}

      <Persos lieu="terrain" data={data} T={T} frame={frame} cam={cam} teinte={(p) => teinteAt(p, T, ev, amb.nom)} retouche={retouche} />
      {balle && <Balle p={balle} T={T} />}
      {/* halo doré derrière la silhouette de Jordan (lumière des trophées) */}
      {nuit && T < ev.terrain_defaites - 0.05 && <Lueur p={[-13.2, 3.5, 0.4]} s={22 * Math.max(0, ...TROPHEES.map((_, i) => trophee(T, i, ev)))} c="#FFC866" o={0.28} />}
    </>
  );
};
void melPose;
void ryVers;
void SPOT;
