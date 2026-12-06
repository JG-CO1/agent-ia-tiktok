/**
 * Lieu « chambre » — décor dynamique : lumière dorée du couchant par la fenêtre (faisceaux, carreaux au sol, poussière), la boîte métallique (couvercle qui s'ouvre, lettres,
 * lueur), les dessins d'enfant au mur (ceux du narrateur pâlissent quand la mère se souvient de son frère), les dix cartes des règles, la lampe de bureau (allumée seulement
 * dans les souvenirs), la lampe du couloir qui s'éteint et la balle qui roule, la dernière enveloppe puis la dernière lettre tenues par le narrateur, et les souvenirs :
 * la mère qui écrit, le petit frère qui joue, le narrateur enfant (translucides, halo blanc-doré, voile flou) puis l'apparition mémorielle autour du narrateur en larmes.
 * Aucune lumière réelle : teintes de zones, sprites et plans additifs.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, Bloc, melPose, poseDebout, type Pose, type Teinte } from "../../../../avatar";
import { halo, type Emotion } from "../../../../textures";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Nuage } from "../../../faimmemoire/objets";
import { entre, lisse, mel } from "../../../../maths";
import { construireChambre, alea, C } from "./monde";
import { BALLE, BOITE, CHAISE, CHARNIERE, COULOIR, FEN, LAMPE_B, LAMPE_COULOIR, MUR_DESSINS, NAR_SOL, PORTE, SALLE, TRICYCLE } from "./repere";
import { texCarte, texDerniereEnveloppe, texDerniereLettre, texDessin, texFenetreSol } from "./toile";
import { opacites } from "./persos";

void [COULOIR, PORTE];
const PI = Math.PI;
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const dans = (T: number, a: number, b: number) => T >= a && T < b;
/** Courbe par morceaux entre des clés [t, valeur], adoucie (lisse). */
function courbe(cles: Array<[number, number]>, T: number): number {
  if (T <= cles[0][0]) return cles[0][1];
  for (let i = 1; i < cles.length; i++) {
    if (T <= cles[i][0]) return mel(cles[i - 1][1], cles[i][1], lisse(entre(T, cles[i - 1][0], cles[i][0])));
  }
  return cles[cles.length - 1][1];
}
const fenT = (T: number, a0: number, a1: number, b0: number, b1: number) => k01(T, a0, a1) * (1 - k01(T, b0, b1));

// ------------------------------------------------------------------ Poses
/** Assis par terre en tailleur (bassin à 0,5). */
function poseSol(T: number, tete: [number, number] = [0, 0.1], torse = 0.12): Pose {
  const r = Math.sin(T * 1.3) * 0.02;
  return { y: -0.45, torse, tete, jambeG: mb(-1.35, 0.55, 1.9), jambeD: mb(-1.35, -0.55, 1.9), brasG: mb(-0.5 + r, 0.12, -0.6), brasD: mb(-0.5 - r, 0.12, -0.6) };
}
/** Assise sur la chaise du bureau, penchée sur sa lettre (la main droite écrit). */
function poseEcrit(T: number, leve = 0): Pose {
  const w = Math.sin(T * 5.2) * 0.05 + Math.sin(T * 2.3) * 0.04;
  return { y: 0.27, torse: mel(0.42, 0.2, leve), tete: [Math.sin(T * 0.6) * 0.05, mel(0.3, -0.05, leve)], jambeG: mb(-1.45, 0.05, 1.3), jambeD: mb(-1.45, -0.05, 1.3), brasG: mb(-1.15, 0.12, -0.5), brasD: mb(-1.2 + w, -0.1, -0.55 + w) };
}
/** Debout, les mains jointes sur le cœur / ouvertes. */
function poseAccueil(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.03;
  return { ...poseDebout(T, 4), tete: [0, 0.1], brasG: mb(-0.55 + r, 0.28, -0.9), brasD: mb(-0.5 - r, -0.28, -0.9) };
}

// ------------------------------------------------------------------ Objets locaux
const Lettre: React.FC<{ p: V3; rx: number; ry?: number; rz?: number; s: number; tex: THREE.CanvasTexture; t: Teinte; w: number; h: number; o?: number }> = ({ p, rx, ry = 0, rz = 0, s, tex, t, w, h, o = 1 }) => (
  <group position={p} rotation={[rx, ry, rz]} scale={s}>
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} color={new THREE.Color(t[0], t[1], t[2])} transparent={o < 1} opacity={o} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0.04, -0.04, -0.015]}>
      <planeGeometry args={[w + 0.06, h + 0.06]} />
      <meshBasicMaterial color="#1B1008" transparent opacity={0.3 * o} />
    </mesh>
  </group>
);

/** Un dessin d'enfant punaisé. */
const Dessin: React.FC<{ p: V3; ry?: number; w: number; type: number; t: Teinte; rz?: number; o?: number }> = ({ p, ry = 0, w, type, t, rz = 0, o = 1 }) => (
  <group position={p} rotation={[0, ry, rz]}>
    <mesh>
      <planeGeometry args={[w, w * 1.3]} />
      <meshBasicMaterial map={texDessin(type)} color={new THREE.Color(t[0], t[1], t[2])} transparent opacity={o} />
    </mesh>
    <mesh position={[0, w * 0.62, 0.01]}>
      <planeGeometry args={[0.1, 0.1]} />
      <meshBasicMaterial color="#C9553A" transparent opacity={o} />
    </mesh>
  </group>
);

/** Dessins du mur nord (propriétaire : n = narrateur, f = petit frère, m = famille/mère). */
const DESSINS_NORD: Array<{ x: number; y: number; type: number; rz: number; w: number; de: "n" | "f" | "m" }> = [
  { x: -3.3, y: 2.9, type: 0, rz: 0.04, w: 1.0, de: "n" },
  { x: -2.15, y: 3.1, type: 2, rz: -0.06, w: 0.95, de: "f" },
  { x: -1.0, y: 2.85, type: 4, rz: 0.03, w: 1.05, de: "n" },
  { x: 0.2, y: 3.05, type: 1, rz: -0.03, w: 1.15, de: "m" },
  { x: 1.4, y: 2.9, type: 7, rz: 0.07, w: 0.95, de: "f" },
  { x: 2.4, y: 3.1, type: 9, rz: -0.05, w: 0.95, de: "n" },
  { x: -3.0, y: 4.45, type: 3, rz: -0.04, w: 1.1, de: "m" },
  { x: -1.8, y: 4.6, type: 6, rz: 0.05, w: 0.95, de: "f" },
  { x: -0.6, y: 4.45, type: 5, rz: -0.03, w: 1.05, de: "n" },
  { x: 0.7, y: 4.65, type: 8, rz: 0.06, w: 0.95, de: "n" },
  { x: 1.9, y: 4.5, type: 2, rz: -0.07, w: 1.0, de: "f" },
  { x: 2.45, y: 4.95, type: 6, rz: 0.1, w: 0.7, de: "f" },
];
const DESSINS_LIT: Array<{ x: number; y: number; type: number; rz: number; w: number; de: "n" | "f" | "m" }> = [
  { x: 4.0, y: 3.9, type: 0, rz: 0.05, w: 1.0, de: "n" },
  { x: 5.2, y: 4.15, type: 2, rz: -0.05, w: 0.95, de: "f" },
  { x: 6.4, y: 3.85, type: 1, rz: 0.04, w: 1.1, de: "m" },
  { x: 4.6, y: 5.2, type: 7, rz: -0.06, w: 0.8, de: "f" },
  { x: 5.9, y: 5.2, type: 4, rz: 0.04, w: 0.85, de: "n" },
];

const Boite: React.FC<{ ang: number; t: Teinte; derniere: number; lueur: number }> = ({ ang, t, derniere, lueur }) => {
  const w = BOITE.dx + 0.1;
  const d = BOITE.dz + 0.1;
  const col = (c: string, k = 1) => new THREE.Color(parseInt(c.slice(1, 3), 16) / 255 * t[0] * k, parseInt(c.slice(3, 5), 16) / 255 * t[1] * k, parseInt(c.slice(5, 7), 16) / 255 * t[2] * k);
  void col;
  return (
    <>
      <group position={CHARNIERE} rotation={[-ang, 0, 0]}>
        <Bloc p={[0, 0.08, d / 2]} s={[w, 0.16, d]} c={C.metal} t={t} />
        <Bloc p={[0, 0.2, d / 2]} s={[w - 0.5, 0.06, d - 0.5]} c="#7C8C82" t={t} />
        <Bloc p={[0, 0.0, d - 0.04]} s={[0.6, 0.18, 0.12]} c="#C9A24A" t={t} />
        {/* taches de rouille */}
        <Bloc p={[-0.6, 0.235, 0.5]} s={[0.5, 0.01, 0.4]} c={C.rouille} t={t} />
        <Bloc p={[0.7, 0.235, 0.9]} s={[0.3, 0.01, 0.5]} c={C.rouille} t={t} />
        <Bloc p={[0.3, 0.235, 0.3]} s={[0.2, 0.01, 0.2]} c="#A8704A" t={t} />
      </group>
      {/* lettres empilées dans la boîte (visibles quand le couvercle se lève) */}
      {ang > 0.25 && (
        <group position={[BOITE.x, BOITE.h, BOITE.z]}>
          {Array.from({ length: 13 }, (_, i) => (
            <Bloc key={i} p={[(alea(i) - 0.5) * 1.3, 0.08 + (i % 4) * 0.07, (alea(i + 5) - 0.5) * 0.7]} s={[0.9, 0.07, 0.56]} c={["#EFE5C8", "#E8DCBC", "#F3EAD2", "#DDD0AA"][i % 4]} t={t} r={[(alea(i + 9) - 0.5) * 0.25, (alea(i + 2) - 0.5) * 0.9, (alea(i + 7) - 0.5) * 0.25]} />
          ))}
          {/* ruban rouge et dernière enveloppe qui dépasse */}
          <Bloc p={[0.1, 0.34, -0.1]} s={[0.12, 0.05, 0.9]} c="#B8423A" t={t} />
          {derniere < 1 && <Bloc p={[0.9, 0.5, 0.45]} s={[0.9, 0.05, 0.62]} c="#F5ECD2" t={t} r={[-0.5, 0.15, 0.1]} />}
          {derniere < 1 && <Bloc p={[0.9, 0.62, 0.7]} s={[0.2, 0.06, 0.2]} c="#8E2A28" t={t} r={[-0.5, 0.15, 0.1]} />}
        </group>
      )}
      {lueur > 0.01 && (
        <>
          <Lueur p={[BOITE.x, BOITE.h + 0.5, BOITE.z + 0.2]} s={6 * lueur + 2} c="#FFD890" o={0.55 * lueur} />
          <Lueur p={[BOITE.x, BOITE.h + 1.2, BOITE.z]} s={11 * lueur + 3} c="#FFE6B0" o={0.28 * lueur} />
        </>
      )}
    </>
  );
};

/** Un souvenir : halo blanc-doré derrière le groupe, voile blanc devant (flou simulé), poussière dorée. */
const Souvenir: React.FC<{ p: V3; o: number; cam: V3; T: number; rayon?: number; haut?: number }> = ({ p, o, cam, T, rayon = 5.5, haut = 2.0 }) => {
  if (o < 0.02) return null;
  const dx = cam[0] - p[0];
  const dz = cam[2] - p[2];
  const d = Math.max(0.5, Math.hypot(dx, cam[1] - haut, dz));
  const dv = Math.min(2.4, d * 0.45);
  const vx = p[0] + ((dx / d) * dv);
  const vy = haut + (((cam[1] - haut) / d) * dv);
  const vz = p[2] + ((dz / d) * dv);
  const pulse = 1 + Math.sin(T * 1.7) * 0.04;
  // la caméra proche : on réduit les halos pour ne pas tout blanchir
  const loin = Math.min(1, Math.max(0.25, (d - 2.0) / 5));
  return (
    <>
      {/* halos derrière les personnages (dessinés avant eux : ils n'effacent pas leurs couleurs) */}
      <sprite position={[p[0], haut, p[2]]} scale={[rayon * 1.3 * pulse, rayon * 1.3 * pulse, 1]} renderOrder={-4}>
        <spriteMaterial map={halo()} color="#FFE2A2" transparent opacity={0.55 * o * loin} depthWrite={false} />
      </sprite>
      <sprite position={[p[0], haut, p[2]]} scale={[rayon * 0.6, rayon * 0.6, 1]} renderOrder={-3}>
        <spriteMaterial map={halo()} color="#FFFFFF" transparent opacity={0.22 * o * loin} depthWrite={false} />
      </sprite>
      <Tache p={[p[0], 0.07, p[2]]} s={[rayon * 1.2, rayon * 1.2]} c="#FFE8B8" o={0.3 * o} />
      <sprite position={[vx, vy, vz]} scale={[rayon * 0.9, rayon * 0.9, 1]} renderOrder={9}>
        <spriteMaterial map={halo()} color="#FFF4DC" transparent opacity={0.07 * o * loin} depthWrite={false} depthTest={false} />
      </sprite>
      <Nuage
        n={26}
        T={T}
        taille={0.14}
        couleur="#FFF0C4"
        opacite={0.8 * o}
        fn={(i, tt, out) => {
          const f = (tt * 0.12 + alea(i * 3)) % 1;
          out[0] = p[0] + (alea(i * 5) - 0.5) * 3.4 + Math.sin(tt * 0.6 + i) * 0.3;
          out[1] = 0.3 + f * 4.2;
          out[2] = p[2] + (alea(i * 7) - 0.5) * 3.0 + Math.cos(tt * 0.5 + i) * 0.3;
          return true;
        }}
      />
    </>
  );
};

/** Halo dessiné AVANT les personnages translucides (ils gardent leurs couleurs) ; s'atténue quand la caméra est tout près. */
const Halo: React.FC<{ p: V3; s: number; c: string; o: number; cam: V3; ordre?: number }> = ({ p, s, c, o, cam, ordre = -2 }) => {
  const d = Math.hypot(cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]);
  const k = Math.min(1, Math.max(0.2, (d - 1.5) / 5));
  return (
    <sprite position={p} scale={[s, s, 1]} renderOrder={ordre}>
      <spriteMaterial map={halo()} color={c} transparent opacity={o * k} depthWrite={false} />
    </sprite>
  );
};

// ------------------------------------------------------------------ Le monde
type Zones = ReturnType<typeof construireChambre>;

export const MondeChambre: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const zones = useMemo<Zones>(() => construireChambre(), []);
  const ev = data.ev;
  const cam = e.cam.pos as V3;
  const op = opacites(T, ev);

  // lumière : couchant doré, plus chaud et plus ample à mesure que la conclusion avance
  const chaud = k01(T, ev["chambre.oublie1"], ev["chambre.attendu"]);
  const tInt: Teinte = [mel(1.12, 1.4, chaud), mel(0.96, 1.1, chaud), mel(0.8, 0.78, chaud)];
  const tIntL: Teinte = [1.9, 1.6, 1.1];
  const tAv: Teinte = [mel(1.18, 1.35, chaud), mel(1.02, 1.1, chaud), mel(0.84, 0.84, chaud)];
  const tGhost: Teinte = [1.3, 1.2, 1.0];

  // lampe de bureau : allumée seulement quand la mère écrit
  const lampe = Math.min(1, op.mere * 1.2) * (1 + Math.sin(T * 8.1) * 0.015);
  // lampe du couloir : allumée pendant le souvenir du petit frère, vacille et s'éteint avec « accident »
  const lcAllume = fenT(T, ev["chambre.frere0"] - 0.6, ev["chambre.frere0"] + 0.4, ev["chambre.lampe"], ev["chambre.lampe"] + 0.7);
  const vac = T > ev["chambre.lampe"] - 1.4 && T < ev["chambre.lampe"] ? 0.55 + 0.45 * Math.sin(T * 38) * Math.sin(T * 17 + 1) : 1;
  const lc = lcAllume * Math.max(0, vac);

  // boîte : le couvercle s'ouvre à « J'ai ouvert la boîte » ; la lueur monte, puis retombe
  const ang = mel(0, 1.85, k01(T, ev["chambre.boite"] - 0.1, ev["chambre.boite"] + 1.5));
  const lueurBoite = k01(T, ev["chambre.boite"] + 0.4, ev["chambre.boite"] + 1.8) * (0.55 + 0.45 * (1 - k01(T, ev["chambre.derniere0"] + 1, ev["chambre.derniere0"] + 3)));
  const derniere = k01(T, ev["chambre.derniere0"] + 0.5, ev["chambre.derniere0"] + 1.4);

  // dessins du narrateur qui pâlissent (la mère oublie une partie de lui)
  const oubli = k01(T, ev["chambre.oublie0"] + 0.5, ev["chambre.oublie1"]);
  // dix cartes (les règles)
  const carteO = (i: number) => k01(T, ev["chambre.cartes0"] + 0.2 + i * 0.26, ev["chambre.cartes0"] + 0.55 + i * 0.26) * (1 - k01(T, ev["chambre.brise"] - 0.4, ev["chambre.brise"] + 0.9));
  const glowCartes = k01(T, ev["chambre.cartes1"] - 0.2, ev["chambre.cartes1"] + 0.6) * (1 - k01(T, ev["chambre.brise"] - 0.5, ev["chambre.brise"] + 0.9));

  // acteurs
  const nar = data.acteur("chambre.nar", T);
  const mere = data.acteur("chambre.mere", T);
  const frere = data.acteur("chambre.frere", T);
  const enfant = data.acteur("chambre.nar_enfant", T);

  // pose du narrateur : marche, puis assis par terre devant la boîte
  const auSol = T >= ev["chambre.boite"] - 0.4;
  const poseNar = (): Pose => {
    if (!nar) return poseDebout(T, 2);
    if (!auSol) {
      const marche = nar.pose.jambeG.x !== 0 || (nar.pose.y ?? 0) !== 0;
      if (!marche) {
        const versMur = dans(T, ev["chambre.mur"] + 3, ev["chambre.boite"] - 0.4);
        return { ...poseDebout(T, 2), tete: [Math.sin(T * 0.7) * 0.3, versMur ? -0.1 : 0.05], brasG: mb(-0.1, 0.06, -0.2) };
      }
      return { ...nar.pose, tete: [Math.sin(T * 0.8) * 0.18, 0] };
    }
    const sit = k01(T, ev["chambre.boite"] - 0.4, ev["chambre.boite"] + 0.6);
    let cible: Pose;
    if (T < ev["chambre.derniere0"]) {
      // les mains dans la boîte, puis une poignée de lettres
      const lire = T > ev["chambre.lettres"] + 1.5;
      cible = { ...poseSol(T, [0, tilt], lire ? 0.2 : 0.32), brasD: mb(-1.25 + Math.sin(T * 1.1) * 0.05, -0.05, -0.35), brasG: mb(lire ? -1.0 : -1.2, 0.05, lire ? -1.0 : -0.4) };
    } else if (T < ev["chambre.ouvre"] - 0.8) {
      // il tend la main vers la dernière lettre, puis la lève devant lui
      const k = k01(T, ev["chambre.derniere0"] + 0.4, ev["chambre.derniere0"] + 2.4);
      cible = melPose({ ...poseSol(T, [0, tilt], 0.3), brasD: mb(-1.35, -0.05, -0.3) }, { ...poseSol(T, [0, tilt], 0.1), brasG: mb(-1.15, 0.1, -1.05), brasD: mb(-1.15, -0.1, -1.05) }, k);
    } else {
      // la lettre dépliée entre les mains ; la tête relevée vers elle puis, à la phrase brisée, le visage qui tremble
      const trem = k01(T, ev["chambre.brise"], ev["chambre.brise"] + 1) * Math.sin(T * 11) * 0.012;
      const kh = Math.min(1, Math.max(0, (hy - 0.95) / 0.95));
      cible = { ...poseSol(T, [Math.sin(T * 0.5) * 0.04, tilt + trem * 4], 0.08 + trem), brasG: mb(mel(-0.9, -1.2, kh) + trem, 0.1, mel(-0.45, -1.0, kh)), brasD: mb(mel(-0.9, -1.2, kh) - trem, -0.1, mel(-0.45, -1.0, kh)) };
    }
    return melPose(nar.pose, cible, sit);
  };

  // hauteur de la lettre tenue : levée pour la lire, abaissée sur les genoux quand on filme le visage
  const hy = courbe(
    [
      [0, 1.9],
      [ev["chambre.lire"] - 0.9, 1.9], [ev["chambre.lire"] - 0.1, 0.95],
      [ev["chambre.phrase"] - 0.9, 0.95], [ev["chambre.phrase"] - 0.1, 1.9],
      [ev["chambre.tranquille"] - 0.9, 1.9], [ev["chambre.tranquille"] - 0.1, 0.95],
      [ev["chambre.souvenir"] - 0.9, 0.95], [ev["chambre.souvenir"] - 0.1, 1.9],
      [ev["chambre.comprendre"] - 0.9, 1.9], [ev["chambre.comprendre"] - 0.1, 0.95],
    ],
    T,
  );
  // inclinaison de la tête du narrateur : baissée pour lire, relevée quand on filme son visage
  const tilt = courbe(
    [
      [0, 0.3],
      [ev["chambre.boite"], 0.3], [ev["chambre.lettres"] + 1.5, 0.45], [ev["chambre.frere0"] - 0.3, 0.45], [ev["chambre.frere0"] + 0.6, 0.1],
      [ev["chambre.vide"] - 0.3, 0.1], [ev["chambre.preserver"], 0.1], [ev["chambre.preserver"] + 1.0, 0.4], [ev["chambre.oublie1"], 0.4],
      [ev["chambre.regles"] + 0.5, 0.15], [ev["chambre.creation"], 0.3], [ev["chambre.derniere0"], 0.4], [ev["chambre.ouvre"] - 1, 0.35],
      [ev["chambre.lire"] - 0.5, 0.3], [ev["chambre.lire"] + 0.5, 0.15], [ev["chambre.brise"], 0.1], [ev["chambre.phrase"] - 0.5, 0.3],
      [ev["chambre.tranquille"] - 0.5, 0.3], [ev["chambre.tranquille"], 0.08], [ev["chambre.souvenir"] - 0.5, 0.1], [ev["chambre.souvenir"], 0.3],
      [ev["chambre.comprendre"] - 0.6, 0.3], [ev["chambre.comprendre"], -0.02], [ev["chambre.attendu"], 0.0],
    ],
    T,
  );
  // tapis de lumière de la fenêtre
  const lumFen = 1 + Math.sin(T * 0.4) * 0.03;
  const lettreTenue = T >= ev["chambre.derniere0"] + 0.5;
  const ouverte = T >= ev["chambre.ouvre"];
  const hold = k01(T, ev["chambre.derniere0"] + 0.8, ev["chambre.derniere0"] + 3.4);
  const depl = k01(T, ev["chambre.ouvre"], ev["chambre.ouvre"] + 1.6);
  const posEnv: V3 = [mel(BOITE.x + 0.9, 0.45, hold), mel(BOITE.h + 0.55, hy, hold) + Math.sin(T * 1.3) * 0.012, mel(BOITE.z + 0.5, 2.95, hold)];

  return (
    <>
      <Zone g={zones.int} t={tInt} />
      <Zone g={zones.intL} t={tIntL} />

      {/* ---------------------------------------------------- Lumière du couchant par la fenêtre */}
      <Lueur p={[SALLE.x0 + 0.3, 3.6, FEN.z]} s={15 * lumFen} c="#FFD27A" o={0.5} />
      <Lueur p={[SALLE.x0 + 1.2, 3.6, FEN.z]} s={26} c="#FFB45A" o={0.18} />
      {[-2.0, 0, 2.0].map((z, i) => (
        <Faisceau key={i} p={[SALLE.x0 + 0.1, 4.4 - Math.abs(z) * 0.1, z]} dir={[1, -0.46, 0.1]} long={16} rayon={1.35} c="#FFCB7A" o={0.075 + 0.015 * Math.sin(T * 0.5 + i)} />
      ))}
      <mesh position={[-2.6, 0.07, 1.0]} rotation={[-PI / 2, 0, -0.1]} renderOrder={2}>
        <planeGeometry args={[7.0, 7.0]} />
        <meshBasicMaterial map={texFenetreSol()} color="#FFD58A" transparent opacity={0.62 * lumFen} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <Tache p={[-1.8, 0.1, 1.0]} s={[16, 14]} c="#FFB05A" o={0.28 + 0.2 * chaud} />
      {/* lueur du mur nord au-dessus du lit (la lumière rasante) et fond sombre des coins */}
      <Lueur p={[3.2, 4.0, -6.2]} s={9} c="#FFC070" o={0.2} />
      <Lueur p={[-7.4, 4.8, 6.4]} s={9} c="#1A0E06" o={0.5} />
      <Lueur p={[7.4, 5.0, 6.4]} s={9} c="#1A0E06" o={0.5} />
      <Lueur p={[7.4, 5.2, -6.4]} s={8} c="#1A0E06" o={0.3} />

      {/* poussière dans les faisceaux (monte lentement) et poussière générale */}
      <Nuage
        n={90}
        T={T}
        taille={0.1}
        couleur="#FFE8B8"
        opacite={0.6}
        fn={(i, tt, o) => {
          const f = (tt * (0.012 + alea(i) * 0.016) + alea(i * 3)) % 1;
          const s = f * 12;
          o[0] = SALLE.x0 + 0.6 + s + Math.sin(tt * 0.3 + i) * 0.3;
          o[1] = 4.4 - s * 0.46 + Math.sin(tt * 0.45 + i * 2) * 0.35 + (alea(i * 7) - 0.5) * 1.2;
          o[2] = (alea(i * 5) - 0.5) * 6 + s * 0.1 + Math.cos(tt * 0.35 + i) * 0.3;
          return o[1] > 0.2;
        }}
      />
      <Nuage
        n={40}
        T={T}
        taille={0.07}
        couleur="#E8D6A8"
        opacite={0.4}
        fn={(i, tt, o) => {
          o[0] = (alea(i * 11) - 0.5) * 15 + Math.sin(tt * 0.2 + i) * 0.6;
          o[1] = 0.6 + ((alea(i * 13) * 5 + tt * 0.03) % 5);
          o[2] = (alea(i * 17) - 0.5) * 13 + Math.cos(tt * 0.17 + i) * 0.6;
          return true;
        }}
      />

      {/* ---------------------------------------------------- Dessins d'enfant au mur */}
      {DESSINS_NORD.map((d, i) => (
        <Dessin key={`n${i}`} p={[d.x, d.y, MUR_DESSINS.z]} w={d.w} type={d.type} t={tInt} rz={d.rz} o={d.de === "n" ? 1 - 0.88 * oubli : 1} />
      ))}
      {DESSINS_LIT.map((d, i) => (
        <Dessin key={`l${i}`} p={[d.x, d.y, MUR_DESSINS.z]} w={d.w} type={d.type} t={tInt} rz={d.rz} o={d.de === "n" ? 1 - 0.88 * oubli : 1} />
      ))}
      <Dessin p={[SALLE.x1 - 0.06, 5.0, -2.0]} ry={-PI / 2} w={0.9} type={5} t={tInt} rz={0.05} o={1 - 0.88 * oubli} />
      <Dessin p={[SALLE.x1 - 0.06, 4.2, 0.2]} ry={-PI / 2} w={0.85} type={2} t={tInt} rz={-0.06} />
      <Dessin p={[SALLE.x0 + 0.06, 4.9, 4.2]} ry={PI / 2} w={0.9} type={6} t={tInt} rz={0.05} />
      <Dessin p={[SALLE.x0 + 0.06, 5.0, 5.6]} ry={PI / 2} w={0.8} type={9} t={tInt} rz={-0.05} o={1 - 0.88 * oubli} />
      {/* ruban de dessins reliés par une ficelle : on ajoute un halo de lumière quand la mère les « oublie » */}
      {oubli > 0.02 && oubli < 0.98 && <Lueur p={[-0.4, 3.7, -6.6]} s={14} c="#FFE0A0" o={0.35 * Math.sin(oubli * PI)} />}

      {/* ---------------------------------------------------- Dix cartes de règles (la mère les crée) */}
      {Array.from({ length: 10 }, (_, i) => {
        const o = carteO(i);
        if (o < 0.02) return null;
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x = -7.2 + col * 0.95;
        const y = 4.9 - row * 1.25;
        return (
          <group key={i} position={[x, y, -6.9]} rotation={[0, 0, (alea(i) - 0.5) * 0.12]} scale={mel(0.2, 1, o)}>
            <Lueur p={[0, 0, 0.05]} s={2.4 + glowCartes * 2.4} c="#FFE0A0" o={(0.25 + 0.6 * glowCartes) * o} />
            <mesh>
              <planeGeometry args={[0.7, 0.93]} />
              <meshBasicMaterial map={texCarte(i)} color={new THREE.Color(tInt[0], tInt[1], tInt[2])} transparent opacity={o} />
            </mesh>
          </group>
        );
      })}

      {/* ---------------------------------------------------- Lampes : bureau (souvenirs), couloir (s'éteint) */}
      <mesh position={[LAMPE_B[0] + 0.75, 2.75, LAMPE_B[2]]}>
        <cylinderGeometry args={[0.18, 0.18, 0.18, 8]} />
        <meshBasicMaterial color={new THREE.Color(mel(0.3, 1.8, lampe), mel(0.28, 1.55, lampe), mel(0.24, 1.0, lampe))} />
      </mesh>
      {lampe > 0.02 && (
        <>
          <Halo p={[LAMPE_B[0] + 0.75, 2.6, LAMPE_B[2] + 0.2]} s={8 * lampe} c="#FFD590" o={0.55 * lampe} cam={cam} />
          <Halo p={[LAMPE_B[0] + 0.75, 2.6, LAMPE_B[2] + 0.2]} s={18 * lampe} c="#FFB65A" o={0.18 * lampe} cam={cam} />
          <Tache p={[-5.6, 1.82, -5.9]} s={[6, 4]} c="#FFE0A0" o={0.5 * lampe} />
          <Tache p={[-5.4, 0.1, -4.5]} s={[11, 11]} c="#FFB660" o={0.24 * lampe} />
        </>
      )}
      <mesh position={[LAMPE_COULOIR[0], LAMPE_COULOIR[1] - 0.2, LAMPE_COULOIR[2]]}>
        <cylinderGeometry args={[0.4, 0.3, 0.45, 8]} />
        <meshBasicMaterial color={new THREE.Color(mel(0.18, 1.8, lc), mel(0.16, 1.45, lc), mel(0.14, 0.9, lc))} />
      </mesh>
      {lc > 0.02 && (
        <>
          <Lueur p={[LAMPE_COULOIR[0], LAMPE_COULOIR[1] - 0.4, LAMPE_COULOIR[2] - 0.3]} s={9 * lc} c="#FFD590" o={0.65 * lc} />
          <Lueur p={[3.8, 2.4, 9.5]} s={13 * lc} c="#FFB660" o={0.25 * lc} />
          <Tache p={[3.8, 0.06, 10.5]} s={[6, 12]} c="#FFC470" o={0.4 * lc} />
          <Tache p={[3.8, 0.08, 6.0]} s={[7, 5]} c="#FFC470" o={0.3 * lc} />
        </>
      )}

      {/* le tricycle (déjà dans le décor) reçoit un reflet ; la balle roule toute seule dans le couloir sombre */}
      {(() => {
        const roule = k01(T, ev["chambre.lampe"] + 0.4, ev["chambre.lampe"] + 9);
        const bz = mel(BALLE[2], 7.9, roule);
        const bxx = mel(BALLE[0], 4.2, roule);
        return (
          <group position={[bxx, BALLE[1], bz]} rotation={[-roule * 9, 0, 0]}>
            <mesh>
              <icosahedronGeometry args={[0.5, 1]} />
              <meshBasicMaterial color={new THREE.Color(mel(0.9, 1.35, lc) * tInt[0], mel(0.2, 0.35, lc) * tInt[1], mel(0.18, 0.3, lc) * tInt[2])} />
            </mesh>
            <mesh position={[0, 0.35, 0.25]} scale={[1, 0.3, 0.8]}>
              <icosahedronGeometry args={[0.28, 0]} />
              <meshBasicMaterial color={new THREE.Color(0.95 * tInt[0], 0.85 * tInt[1], 0.7 * tInt[2])} />
            </mesh>
          </group>
        );
      })()}
      <Tache p={[TRICYCLE[0], 0.06, TRICYCLE[2]]} s={[4, 4]} c="#2A1608" o={0.35} />

      {/* ---------------------------------------------------- La boîte, la lettre */}
      <Boite ang={ang} t={tInt} derniere={derniere} lueur={lueurBoite} />
      {lettreTenue && !ouverte && <Lettre p={posEnv} rx={-0.3 * hold - 0.9 * (1 - hold)} ry={0.5 * hold} rz={mel(0.2, 0, hold)} s={mel(0.45, 0.62, hold)} tex={texDerniereEnveloppe()} t={tInt} w={2.6} h={1.73} />}
      {ouverte && (
        <Lettre p={[posEnv[0], posEnv[1] + 0.05 + depl * 0.1, posEnv[2] + 0.02]} rx={-0.3} ry={0.5} s={mel(0.4, 0.67, depl)} tex={texDerniereLettre()} t={tInt} w={2.25} h={3.0} />
      )}
      {lettreTenue && hold > 0.5 && <Lueur p={[posEnv[0], posEnv[1], posEnv[2] - 0.2]} s={mel(3.4, 6.5, chaud) + (ouverte ? 1.5 * (1 - depl) : 0)} c="#FFE8B0" o={0.3 + 0.25 * chaud + (ouverte ? 0.3 * (1 - depl) : 0)} />}

      {/* ---------------------------------------------------- Souvenirs : halo blanc-doré, voile flou */}
      <Souvenir p={[CHAISE[0] + 0.2, 0, CHAISE[2] - 1.0]} o={op.mere * (T < ev["chambre.porte0"] - 0.8 ? 1 : 0)} cam={cam} T={T} rayon={6.5} haut={2.2} />
      <Souvenir p={[-1.8, 0, 1.3]} o={Math.max(op.frere, op.enfant) * (dans(T, ev["chambre.frere0"] - 1, ev["chambre.accident0"] + 3) || dans(T, ev["chambre.oublie0"] - 1, ev["chambre.oublie1"] + 1.5) || dans(T, ev["chambre.enfant0"] - 1, ev["chambre.cartes0"]) ? 1 : 0)} cam={cam} T={T} rayon={6.5} haut={1.4} />
      <Souvenir p={[3.6, 0, 5.4]} o={Math.max(op.mere, op.enfant) * (dans(T, ev["chambre.porte0"] - 1, ev["chambre.comprendre"] + 1.5) ? 1 : 0)} cam={cam} T={T} rayon={7} haut={2.0} />
      <Souvenir p={[NAR_SOL[0], 0, NAR_SOL[2] - 1.3]} o={Math.min(op.mere, op.frere) * 1.1} cam={cam} T={T} rayon={11} haut={2.1} />

      {/* ---------------------------------------------------- Personnages */}
      {nar && (
        <>
          <Avatar
            p={nar.p}
            ry={nar.ry}
            pose={poseNar()}
            tenue={nar.tenue}
            emotion={nar.emotion as Emotion}
            frame={frame}
            graine={2}
            echelle={nar.echelle}
            teinte={tAv}
            mainG={T > ev["chambre.lettres"] + 1.2 && T < ev["chambre.derniere0"] ? <Bloc p={[0, -0.1, 0.0]} s={[0.7, 0.14, 0.5]} c="#EFE5C8" r={[0.5, 0.2, 0]} /> : undefined}
          />
          <Ombre x={nar.p[0]} z={nar.p[2]} r={1.1} o={0.3} />
        </>
      )}
      {mere && op.mere > 0.02 && (
        <Avatar
          p={mere.p}
          ry={mere.ry}
          pose={T < ev["chambre.porte0"] - 0.6 || (T > ev["chambre.brise"] + 0.4 && T < ev["chambre.porte0"]) ? poseEcrit(T, k01(T, ev["chambre.terrible"] - 0.3, ev["chambre.terrible"] + 0.4) * (1 - k01(T, ev["chambre.oublie0"] + 3, ev["chambre.oublie0"] + 4))) : T < ev["chambre.comprendre"] + 1 ? { ...poseDebout(T, 4), tete: [0, 0.05], brasG: mb(-0.15, 0.1, -0.2), brasD: mb(-0.15, 0.1, -0.2) } : poseAccueil(T)}
          tenue={mere.tenue}
          emotion={dans(T, ev["chambre.terrible"], ev["chambre.oublie0"] + 3) ? "inquiet" : T < ev["chambre.oublie1"] ? "apaise" : (mere.emotion as Emotion)}
          frame={frame}
          graine={5}
          echelle={mere.echelle}
          teinte={tGhost}
          opacite={0.93 * op.mere}
        />
      )}
      {frere && op.frere > 0.02 && (
        <Avatar
          p={frere.p}
          ry={frere.ry}
          pose={frere.pose.jambeG.x !== 0 ? frere.pose : dans(T, ev["chambre.frere0"] - 1, ev["chambre.accident0"] + 0.2) || dans(T, ev["chambre.oublie0"] - 1, ev["chambre.oublie1"] + 1) ? { ...poseSol(T, [0, 0.5], 0.3), brasG: mb(-0.9, 0.1, -0.6), brasD: mb(-0.9 + Math.sin(T * 3) * 0.1, -0.1, -0.6) } : poseAccueil(T)}
          tenue={frere.tenue}
          emotion={frere.emotion as Emotion}
          frame={frame}
          graine={11}
          echelle={frere.echelle}
          teinte={tGhost}
          opacite={0.95 * op.frere}
        />
      )}
      {enfant && op.enfant > 0.02 && (
        <Avatar
          p={enfant.p}
          ry={enfant.ry}
          pose={enfant.pose.jambeG.x !== 0 ? enfant.pose : dans(T, ev["chambre.oublie0"] - 1, ev["chambre.oublie1"] + 1) ? { ...poseSol(T, [0, 0.5], 0.3), brasG: mb(-0.9, 0.1, -0.6), brasD: mb(-0.9 + Math.sin(T * 2.4) * 0.1, -0.1, -0.6) } : { ...poseDebout(T, 3), tete: [0, 0.15] }}
          tenue={enfant.tenue}
          emotion={enfant.emotion as Emotion}
          frame={frame}
          graine={3}
          echelle={enfant.echelle}
          teinte={tGhost}
          opacite={0.92 * op.enfant}
        />
      )}
      {/* feuilles de dessin du souvenir sur le tapis */}
      {(op.frere > 0.02 || op.enfant > 0.02) && dans(T, ev["chambre.oublie0"] - 1, ev["chambre.oublie1"] + 1.2) && (
        <>
          <Bloc p={[-1.9, 0.07, 1.0]} s={[0.9, 0.02, 1.2]} c="#F4ECD4" t={tGhost} opacite={op.frere} />
          <Bloc p={[-1.4, 0.07, 2.1]} s={[0.9, 0.02, 1.2]} c="#F4ECD4" t={tGhost} opacite={op.frere} />
        </>
      )}
      <Lueur p={[NAR_SOL[0], 2.4, NAR_SOL[2] - 0.4]} s={7 + 7 * chaud} c="#FFE0A0" o={0.1 + 0.4 * chaud * (T > ev["chambre.comprendre"] ? 1 : 0.3)} />
    </>
  );
};
