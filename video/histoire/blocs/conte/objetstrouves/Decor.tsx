/**
 * « Tout ce que tu trouves devient à toi » — décor dynamique : objets abandonnés qui scintillent puis disparaissent quand Sacha les ramasse,
 * vélo relevé, parapluie qui claque, voisins furieux, chambre aux trésors, ruelle des Brocanteurs qui se décolore en sépia
 * (fondu des couleurs de sommets), passants figés, vieil homme en larmes, montre posée sur la paume (couvercle qui s'ouvre sur la photo
 * du bébé), flashback au landau, aiguilles qui repartent. Seul le lieu où se trouve la caméra est dessiné (lieux à plus de 400 unités).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, poseDebout, type Pose, type Tenue, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Faisceau, Lueur, Ombre, Silhouette, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { alea, entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { poseSerre } from "../poses";
import {
  ARCHE_Z, CH_POILE_OR, COUL, ENSEIGNES, LANTERNES_RL, MONTRE_MURET, MONTRE_TB, OBJETS_RUE, RL, TB, RUELLE, construireChambre, construireRue, construireRuelle, construireTable, pointMontre, versSepia,
  type ObjetRue,
} from "./monde";
import { Ballon, Canne, Cles, Etincelle, Landau, Lunettes, Montre, MontreMain, Parapluie, Piece, Soulier, Velo } from "./objets";
import { poseAffaisse, poseAtteint, poseBerce, poseBrandit, poseCompare, poseCroise, poseCueille, poseGronde, poseHausse, posePointe, poseParapluie, poseSupplie, poseTientMontre, poseTriomphe } from "./poses";
import { texEnseigne, texPhoto } from "./toile";
import { LANDAU, T_VIEUX, boutMain } from "./histoire";

export const cielObjetstrouves = (e?: EtatConte) => e?.ciel ?? "#F5C27A";

type Lieu = "rue" | "chambre" | "ruelle" | "table";
export const lieuDe = (p: V3): Lieu => (p[2] > 300 ? "table" : p[0] < -250 ? "chambre" : p[0] > 250 ? "ruelle" : "rue");

const TEINTE_ZONE: Record<Lieu, Teinte> = { rue: [1.3, 1.16, 0.92], chambre: [1.26, 1.12, 0.9], ruelle: [1.22, 1.06, 0.84], table: [1.18, 0.98, 0.72] };
const TEINTE_ACTEUR: Record<Lieu, Teinte> = { rue: [1.18, 1.08, 0.92], chambre: [1.2, 1.1, 0.92], ruelle: [1.16, 1.04, 0.86], table: [1.12, 1.0, 0.8] };
const SEPIA_ZONE: Teinte = [1.16, 1.06, 0.92];
const SEPIA_ACTEUR: Teinte = [1.12, 1.04, 0.9];
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ Outils
const cache = new Map<string, unknown>();
function memo<T>(cle: string, f: () => T): T {
  if (!cache.has(cle)) cache.set(cle, f());
  return cache.get(cle) as T;
}
const addV = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
const rgb = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const hx = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
const mixHex = (a: string, b: string, k: number) => {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return `#${hx(mel(r1, r2, k))}${hx(mel(g1, g2, k))}${hx(mel(b1, b2, k))}`;
};
const CHAMPS_TENUE = ["peau", "haut", "bas", "chaussures", "cheveux", "bas2", "chapeau", "tablier", "casquette", "echarpe", "bandeau", "sac", "longs", "robe", "manteau", "capuche", "feutre", "lunettes"] as const;
/** Tenue passée à `k` (0 → 1) vers le sépia (les couleurs des vêtements se vident avec la rue). */
function tenueSepia(id: string, t: Tenue, k: number): Tenue {
  const q = Math.round(k * 12) / 12;
  if (q <= 0.01) return t;
  return memo(`ts-${id}-${q}`, () => {
    const r: Tenue = { ...t };
    for (const c of CHAMPS_TENUE) {
      const v = t[c];
      if (typeof v === "string") (r as any)[c] = mixHex(v, versSepia(v), q);
    }
    return r;
  });
}

const Plan: React.FC<{ p: V3; w: number; h: number; tex: THREE.Texture; ry?: number; o?: number }> = ({ p, w, h, tex, ry = 0, o = 1 }) => (
  <mesh position={p} rotation={[0, ry, 0]} renderOrder={2}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent={o < 1} opacity={o} toneMapped={false} depthWrite={o >= 1} />
  </mesh>
);

/** Zone en couleurs qui fond vers sa version sépia (même ordre de sommets) : k de 0 à 1. */
const ZoneSepia: React.FC<{ k: number; t: Teinte }> = ({ k, t }) => {
  const rl = memo("zone-ruelle", () => {
    const r = construireRuelle();
    return { ...r, base: new Float32Array(r.couleur.getAttribute("color").array as Float32Array), geo: r.couleur };
  });
  const q = Math.round(k * 24) / 24;
  const g = useMemo(() => {
    const attr = rl.geo.getAttribute("color") as THREE.BufferAttribute;
    const a = attr.array as Float32Array;
    for (let i = 0; i < a.length; i++) a[i] = rl.base[i] + (rl.sepia[i] - rl.base[i]) * q;
    attr.needsUpdate = true;
    return rl.geo;
  }, [q, rl]);
  return <Zone g={g} t={t} />;
};

// ------------------------------------------------------------------ Personnage
type EtatPerso = { pose: Pose; emotion: Emotion; objet?: string; ouvert?: boolean; larmes?: boolean; sansClin?: boolean };
type DonneesPerso = { id: string; a: Acteur; st: EtatPerso };

const MECHE_CLAIR = "#9A6B44";
const MECHE_FONCE = "#8A5E3A";

const Perso: React.FC<{ d: DonneesPerso; frame: number; T: number; t: Teinte; tenue: Tenue; ev: Record<string, number>; sep: number }> = ({ d, frame, T, t, tenue, ev, sep }) => {
  const { id, a, st } = d;
  const [lacet, tang] = st.pose.tete ?? [0, 0];
  const mc = (c: string) => mixHex(c, versSepia(c), sep);
  const objets: Record<string, React.ReactNode> = {
    piece: (
      <group position={[0, -0.22, 0.08]} rotation={[Math.PI / 2 + 0.25, 0, 0]}>
        <Piece p={[0, 0, 0]} T={T} echelle={0.62} />
      </group>
    ),
    cles: (
      <group position={[0, -0.16, 0]} rotation={[0.3, 0, 0]} scale={0.8}>
        <Cles p={[0, 0, 0]} T={T} />
      </group>
    ),
    lunettes: (
      <group position={[0, -0.2, 0.05]} rotation={[Math.PI / 2, 0, 0]} scale={0.9}>
        <Lunettes p={[0, 0, 0]} T={T} />
      </group>
    ),
    ballon: (
      <group position={[0, -0.5, 0.15]} scale={0.7}>
        <Ballon p={[0, 0, 0]} />
      </group>
    ),
    parapluieF: (
      <group rotation={[Math.PI, 0, 0]} position={[0, 0.1, 0]}>
        <Parapluie p={[0, 0, 0]} ouv={0} echelle={0.8} />
      </group>
    ),
    parapluieO: (
      <group rotation={[Math.PI, 0, 0]} position={[0, 0.1, 0]}>
        <Parapluie p={[0, 0, 0]} ouv={lisse(entre(T, ev.parapluie + 0.22, ev.parapluie + 0.42))} echelle={0.8} />
      </group>
    ),
    montre: <MontreMain ouvert={false} T={T} repart={null} />,
    montreOuverte: <MontreMain ouvert T={T} repart={T >= ev.repart ? ev.repart : null} />,
    canne: <Canne />,
  };
  const echV = id === "vieux" ? ([0.9, 1, 0.9] as [number, number, number]) : ([1, 1, 1] as [number, number, number]);
  return (
    <group position={a.p}>
      <group scale={echV}>
        <Avatar p={[0, 0, 0]} ry={a.ry} pose={st.pose} tenue={tenue} emotion={st.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={st.sansClin ?? a.sansClin} rx={a.rx} mainD={st.objet ? objets[st.objet] : undefined}>
          {id === "vieux" && (
            <>
              <Bloc p={[0, 0.58, 0]} s={[1.06, 1.12, 0.62]} c={T_VIEUX.manteau ?? "#6F7078"} t={t} />
              <Bloc p={[0, 0.07, 0]} s={[1.0, 0.14, 0.58]} c="#55565D" t={t} />
            </>
          )}
          <group position={[0, HANCHE + (st.pose.y ?? 0), 0]} rotation={[st.pose.torse ?? 0, 0, 0]}>
            <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
              {id === "sacha" && (
                <>
                  <Bloc p={[-0.2, 1.02, 0.1]} s={[0.26, 0.34, 0.26]} c={mc(MECHE_FONCE)} t={t} r={[0.2, 0, 0.4]} />
                  <Bloc p={[-0.33, 1.24, 0.05]} s={[0.2, 0.3, 0.2]} c={mc(MECHE_CLAIR)} t={t} r={[0.1, 0, 0.85]} />
                  <Bloc p={[-0.04, 1.04, 0.2]} s={[0.22, 0.26, 0.22]} c={mc(MECHE_FONCE)} t={t} r={[0.4, 0, 0.1]} />
                </>
              )}
              {st.larmes &&
                [-1, 1].map((s) =>
                  [0, 0.5].map((off) => {
                    const f = (T * 0.8 + off + (s > 0 ? 0.25 : 0)) % 1;
                    return <Bloc key={`${s}${off}`} p={[s * 0.2, 0.34 - f * 0.34, 0.425]} s={[0.07, 0.13, 0.03]} c="#BFE6FF" brut opacite={0.9 * (1 - f * 0.6)} />;
                  }),
                )}
            </group>
          </group>
        </Avatar>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ États des personnages (fonctions pures du temps)
function etatSacha(T: number, ev: Record<string, number>, a: Acteur, mot: (s: number, k: number) => number): EtatPerso {
  const dp = (s: number, k: number) => mot(s, k) - 0.06;
  let pose = a.pose;
  let emotion = a.emotion;
  let objet: string | undefined;
  let ouvert = false;

  // ---- scène 1 : accroupi sur la pièce, brandit, puis court de trouvaille en trouvaille
  if (T < ev.piece0 + 0.12) {
    pose = poseCueille(lisse(entre(T, ev.piece0 - 0.85, ev.piece0 - 0.05)));
    emotion = T > ev.piece0 - 0.2 ? "surpris" : "curieux";
  } else if (T < 4.95) {
    pose = melPose(poseCueille(1), poseBrandit(T), lisse(entre(T, ev.piece0 + 0.1, ev.piece0 + 0.5)));
    if (T > 4.75) pose = melPose(pose, a.pose, lisse(entre(T, 4.75, 4.98)));
    objet = "piece";
  }
  // ---- les ramassages (crouch + main sur l'objet) : k monte avant l'instant, retombe après
  const picks: Array<[number, string | undefined, number]> = [[ev.cles, "cles", 0.4], [ev.lunettes, "lunettes", 0.4], [ev.ballon, "ballon", 0.26], [ev.piece1, "piece", 0.5]];
  for (const [t0, o, dur] of picks) {
    const k = lisse(entre(T, t0 - 0.38, t0 - 0.04)) * (1 - lisse(entre(T, t0 + 0.06, t0 + 0.42)));
    if (k > 0.001) pose = melPose(pose === a.pose ? a.pose : pose, poseCueille(1), k);
    if (o && T >= t0 && T < t0 + dur) objet = o;
    if (o === "piece" && T >= t0 + 0.2 && T < t0 + dur) pose = melPose(pose, poseBrandit(T), lisse(entre(T, t0 + 0.2, t0 + 0.4)));
  }
  // ---- vélo : accroupi puis il le redresse, main sur le guidon
  {
    const k = lisse(entre(T, ev.velo - 0.4, ev.velo - 0.04)) * (1 - lisse(entre(T, ev.velo + 0.1, ev.velo + 0.5)));
    const apres = lisse(entre(T, ev.velo + 0.1, ev.velo + 0.5)) * (1 - lisse(entre(T, dp(1, 5) - 0.2, dp(1, 5))));
    if (T >= dp(1, 2) - 0.1 && T < dp(1, 5)) pose = melPose(melPose(a.pose, poseCueille(1), k), poseAtteint(1), apres);
  }
  // ---- parapluie : ramassé, puis ouvert d'un coup au-dessus de la tête
  if (T >= dp(1, 5) - 0.1 && T < dp(1, 6)) {
    const k = lisse(entre(T, ev.parapluie - 0.4, ev.parapluie - 0.04));
    const haut = lisse(entre(T, ev.parapluie + 0.05, ev.parapluie + 0.25));
    pose = melPose(melPose(a.pose, poseCueille(1), k * (1 - haut)), poseParapluie(T), haut);
    if (T >= ev.parapluie) objet = "parapluieO";
    emotion = T > ev.parapluie + 0.2 ? "sourire" : "curieux";
  }
  // ---- promenade devant les voisins : parapluie fermé sous le bras, haussement d'épaules, il serre sa trouvaille
  if (T >= dp(1, 6) && T < dp(1, 20)) {
    pose = a.pose;
    objet = "parapluieF";
    const h = lisse(entre(T, ev.regle - 0.1, ev.regle + 0.2)) * (1 - lisse(entre(T, ev.regle + 0.9, ev.regle + 1.2)));
    if (h > 0.01) pose = { ...pose, brasG: melPose(pose, poseHausse(T), h).brasG, brasD: melPose(pose, poseHausse(T), h).brasD, tete: [0.1 * h, 0] };
    const s = lisse(entre(T, ev.rends - 0.1, ev.rends + 0.25));
    if (s > 0.01) {
      const ps = poseSerre();
      pose = { ...pose, brasG: ps.brasG, brasD: ps.brasD, torse: 0.1 * s, tete: [Math.sin(T * 9) * 0.35 * s, 0.05] };
    }
    emotion = T > ev.rends - 0.1 ? "resolu" : "sourire";
  }
  // ---- chambre
  if (T >= dp(1, 20) && T < 14.9) {
    pose = poseTriomphe(T);
    emotion = "sourire";
  }
  // ---- ruelle : il tend la main vers la montre, la serre, se fige quand la rue se vide
  if (T >= 14.9) {
    const k = lisse(entre(T, ev.prise - 0.7, ev.prise - 0.03));
    if (T < ev.prise + 0.08) {
      if (T > ev.prise - 0.9) pose = melPose(a.pose, poseAtteint(1), k);
      emotion = T > ev.prise - 0.5 ? "curieux" : emotion;
    } else {
      const apres = lisse(entre(T, ev.prise + 0.08, ev.prise + 0.7));
      pose = melPose(poseAtteint(1), poseTientMontre(T), apres);
      objet = "montre";
      if (T >= ev.compare - 0.3) {
        pose = melPose(poseTientMontre(T), poseCompare(T), lisse(entre(T, ev.compare - 0.3, ev.compare + 0.2)));
        objet = undefined;
        ouvert = true;
      } else if (T < ev.arrive) {
        pose = { ...pose, tete: [Math.sin((T - ev.prise) * 2.1) * 0.5 * (1 - lisse(entre(T, ev.arrive - 1.2, ev.arrive - 0.4))), 0.08] };
      }
    }
    if (T >= ev.arrive - 0.3 && T < ev.compare - 0.3) pose = { ...poseTientMontre(T), tete: [0, 0.08] };
  }
  // ---- émotions du dénouement
  if (T >= ev.arrive - 0.4 && T < ev.refuse - 0.1) emotion = "inquiet";
  if (T >= ev.refuse - 0.1 && T < ev.refuse + 0.4) emotion = "resolu";
  if (T >= ev.refuse + 0.4 && T < ev.compare) emotion = "triste";
  if (T >= ev.compare) emotion = T < ev.moi ? "inquiet" : T < ev.moi + 1.0 ? "surpris" : T < ev.trouve - 0.2 ? "triste" : "larmes";
  return { pose, emotion, objet, ouvert, larmes: T >= ev.fils + 0.2 };
}

function etatVieux(T: number, ev: Record<string, number>, a: Acteur): EtatPerso {
  let pose = a.pose;
  let emotion: Emotion = a.emotion;
  let objet: string | undefined = "canne";
  if (T >= ev.arrive) {
    pose = poseAffaisse(T, 0.5);
    const s = lisse(entre(T, ev.supplie - 0.25, ev.supplie + 0.1)) * (1 - lisse(entre(T, ev.refuse + 0.1, ev.refuse + 0.7)));
    if (s > 0.001) pose = melPose(pose, poseSupplie(T), s);
    if (s > 0.2) objet = undefined;
    const o = lisse(entre(T, ev.ouvre0 - 0.3, ev.ouvre0)) * (1 - lisse(entre(T, ev.ouvre1 + 0.4, ev.ouvre1 + 1.0)));
    if (o > 0.001) pose = melPose(pose, { ...poseSupplie(T), brasG: { x: -1.0, z: 0.1, pli: -0.3 }, brasD: { x: -1.2, z: -0.1, pli: -0.1 } }, o);
    if (o > 0.2) objet = undefined;
  }
  emotion = T < ev.larmes ? "triste" : T < ev.souri ? "larmes" : T < ev.souri + 1.4 ? "apaise" : "larmes";
  if (T >= ev.fils - 0.3) emotion = "larmes";
  return { pose, emotion, objet, larmes: T >= ev.larmes + 0.2 };
}

function etatAutres(id: string, T: number, ev: Record<string, number>, a: Acteur): EtatPerso {
  const g = a.graine;
  if (id === "voisine" || id === "voisin" || id === "voisine2") {
    const actif = T > ev.voisins - 0.5 && T < ev.chambre;
    const pose = !actif ? poseDebout(T, g) : id === "voisine" ? poseGronde(T, g) : id === "voisin" ? poseCroise(T, g) : posePointe(T, g);
    return { pose, emotion: actif ? "colere" : "neutre" };
  }
  if (id === "ramasseur") {
    const k = lisse(entre(T, ev.ramasse - 0.55, ev.ramasse - 0.05)) * (1 - lisse(entre(T, ev.ramasse + 0.05, ev.ramasse + 0.5)));
    let pose = a.pose;
    if (T >= ev.ramasse - 0.7 && T < ev.ramasse + 0.55) pose = melPose(a.pose, { ...poseCueille(1), brasG: { x: -1.0, z: 0.05, pli: -0.2 }, brasD: { x: -1.0, z: -0.05, pli: -0.2 } }, k);
    if (T >= ev.ramasse + 0.45) pose = melPose(poseCueille(0), poseBerce(T), lisse(entre(T, ev.ramasse + 0.45, ev.ramasse + 0.9)));
    if (T >= ev.ramasse + 0.9) pose = { ...a.pose, brasG: poseBerce(T).brasG, brasD: poseBerce(T).brasD, tete: [0, 0.3] };
    return { pose, emotion: a.emotion };
  }
  return { pose: a.pose, emotion: a.emotion };
}

// ------------------------------------------------------------------ Composant principal
const Soleil: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <sprite position={[-110, 60, -320]} scale={[210, 210, 1]} renderOrder={-6}>
      <spriteMaterial map={halo()} color="#FFF4D0" transparent opacity={0.95 * o} depthWrite={false} fog={false} />
    </sprite>
    <sprite position={[-110, 60, -320]} scale={[520, 520, 1]} renderOrder={-7}>
      <spriteMaterial map={halo()} color="#FFB85A" transparent opacity={0.4 * o} depthWrite={false} fog={false} />
    </sprite>
  </>
);

/** Feuilles d'automne qui tombent (monde) et poussières dorées en suspension. */
const Feuilles: React.FC<{ T: number; centre: V3; n: number; largeur: number; haut: number }> = ({ T, centre, n, largeur, haut }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const f = (T * (0.12 + alea(i * 3) * 0.08) + alea(i * 7)) % 1;
      const x = centre[0] + (alea(i * 11 + 1) - 0.5) * largeur + Math.sin(T * 0.9 + i) * 0.9;
      const z = centre[2] + (alea(i * 13 + 2) - 0.5) * largeur * 2.6;
      const y = haut * (1 - f) + 0.2;
      return <Bloc key={i} p={[x, y, z]} s={[0.34, 0.03, 0.26]} c={COUL.feuilles[i % 5]} r={[T * 1.7 + i, T * 1.1 + i * 2, 0.3]} brut />;
    })}
  </>
);
const Poussieres: React.FC<{ T: number; centre: V3; n: number; r: number; c?: string; o?: number }> = ({ T, centre, n, r, c = "#FFE0A0", o = 0.55 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = centre[0] + (alea(i * 5 + 3) - 0.5) * r * 2 + Math.sin(T * 0.5 + i * 1.7) * 0.6;
      const y = centre[1] + alea(i * 9 + 4) * r * 0.7 + Math.sin(T * 0.7 + i) * 0.4;
      const z = centre[2] + (alea(i * 7 + 5) - 0.5) * r * 2 + Math.cos(T * 0.4 + i * 2.1) * 0.6;
      return <Lueur key={i} p={[x, y, z]} s={0.22 + alea(i) * 0.25} c={c} o={o * (0.4 + 0.6 * Math.abs(Math.sin(T * 1.3 + i)))} />;
    })}
  </>
);

export const MondeObjetstrouves: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const cam = e.cam.pos;
  const lieu = lieuDe(cam);
  const ev = data.ev;
  const mot = data.mot;
  const dp = (s: number, k: number) => mot(s, k) - 0.06;
  const desat = lisse(entre(T, ev.decolore0, ev.decolore1));
  const sep = lieu === "ruelle" ? desat : 0;
  const tZone: Teinte = lieu === "ruelle" ? mixT(TEINTE_ZONE.ruelle, SEPIA_ZONE, desat) : TEINTE_ZONE[lieu];
  const tActeur: Teinte = lieu === "ruelle" ? mixT(TEINTE_ACTEUR.ruelle, SEPIA_ACTEUR, desat) : TEINTE_ACTEUR[lieu];
  const portee = lieu === "ruelle" ? 120 : 90;
  const liste = visibles(data, T, cam, portee);
  const memoZones = memo("zones", () => ({} as Record<string, THREE.BufferGeometry>));
  const geoZone = (k: "rue" | "chambre" | "table") => {
    if (!memoZones[k]) memoZones[k] = k === "rue" ? construireRue() : k === "chambre" ? construireChambre() : construireTable();
    return memoZones[k];
  };

  // personnages : états, puis rendu détaillé pour les plus proches et silhouette pour les autres
  const persos: DonneesPerso[] = liste.map(({ id, a }) => {
    const st = id === "sacha" ? etatSacha(T, ev, a, mot) : id === "vieux" ? etatVieux(T, ev, a) : etatAutres(id, T, ev, a);
    return { id, a, st };
  });
  const sacha = persos.find((p) => p.id === "sacha");
  const nbDetail = lieu === "ruelle" ? 16 : 14;
  const rendPersos = (sepK: number, ombreAngle = Math.PI / 2, ombreDecal = 0.9) => (
    <>
      {liste.map(({ id, a, d }, i) => {
        const p = persos[i];
        const tenue = tenueSepia(id, a.tenue, sepK);
        if (i < nbDetail) {
          return (
            <group key={id}>
              <Perso d={p} frame={frame} T={T} t={tActeur} tenue={tenue} ev={ev} sep={sepK} />
              {d < 45 && a.rx === 0 && <Ombre x={a.p[0] + ombreDecal * a.echelle} z={a.p[2]} y={a.p[1] + 0.075} r={0.8 * a.echelle} o={0.42} etire={1.9} angle={ombreAngle} />}
            </group>
          );
        }
        return <Silhouette key={id} a={{ ...a, tenue }} t={tActeur} />;
      })}
    </>
  );

  // ================================================================ RUE
  if (lieu === "rue") {
    const sa = sacha?.a;
    const mainS = sacha ? boutMain({ p: sacha.a.p, ry: sacha.a.ry, pose: sacha.st.pose, echelle: sacha.a.echelle }, -1) : ([0, 1, 0] as V3);
    void mainS;
    const objets = OBJETS_RUE.map((o: ObjetRue) => {
      const tp = o.pris ? ev[o.pris] : Infinity;
      if (T >= tp && o.genre !== "velo") return null;
      const c = o.id;
      switch (o.genre) {
        case "piece":
          return <Piece key={c} p={o.p} ry={o.ry} T={T} />;
        case "lunettes":
          return <Lunettes key={c} p={o.p} ry={o.ry} T={T} />;
        case "cles":
          return <Cles key={c} p={o.p} ry={o.ry} T={T} />;
        case "ballon":
          return <Ballon key={c} p={o.p} />;
        case "soulier":
          return <Soulier key={c} p={o.p} ry={o.ry} />;
        case "parapluie":
          return <Parapluie key={c} p={[o.p[0], 0.17, o.p[2]]} ry={o.ry} ouv={0} rot={[0, 0, Math.PI / 2]} />;
        case "parapluieOuvert":
          return <Parapluie key={c} p={o.p} ry={o.ry} ouv={1} c={c === "u1" ? "#C8372D" : "#2B6E9C"} rot={[0.5, 0, 0.9]} />;
        case "velo": {
          if (c === "v1") return <Velo key={c} p={[o.p[0], 0, o.p[2]]} ry={o.ry} couche={1} c="#C4451C" />;
          // le vélo du montage : couché, redressé par Sacha, puis poussé à côté de lui pendant la promenade
          const tr = lisse(entre(T, ev.velo - 0.1, ev.velo + 0.5));
          if (T >= dp(1, 20)) return null;
          let p: V3 = [mel(o.p[0], -3.9, tr), 0, mel(o.p[2], -5.3, tr)];
          let ry = mel(o.ry, Math.PI / 2, tr);
          if (T >= dp(1, 6) && sa) {
            p = [sa.p[0] + 1.7, 0, sa.p[2] - 0.2];
            ry = Math.PI / 2;
          }
          return <Velo key={c} p={p} ry={ry} couche={1 - tr} c="#2BB5A8" />;
        }
      }
      return null;
    });
    return (
      <>
        <group position={cam}>
          <Soleil />
        </group>
        <Zone g={geoZone("rue")} t={tZone} />
        {objets}
        {/* rayons de soleil bas à travers les érables + flaques de lumière dorée */}
        {[28, 6, -16, -38].map((z) => (
          <group key={z}>
            <Faisceau p={[-16, 13, z]} dir={[1, -0.62, 0.05]} long={40} rayon={5.5} c="#FFD27A" o={0.055} />
            <Tache p={[-1.5, 0.2, z - 6]} s={[11, 16]} c="#FFD27A" o={0.2} />
          </group>
        ))}
        <Feuilles T={T} centre={[0, 0, 12]} n={46} largeur={22} haut={9} />
        <Poussieres T={T} centre={[0, 0.6, cam[2] - 4]} n={26} r={9} />
        {rendPersos(0)}
      </>
    );
  }

  // ================================================================ CHAMBRE
  if (lieu === "chambre") {
    const po = RL([0, 0, 0]);
    void po;
    return (
      <>
        <Zone g={geoZone("chambre")} t={tZone} />
        {/* lumière de la fenêtre : halo, faisceau, flaque au sol */}
        <Lueur p={addV(CHAMBRE_O, [0, 5.0, -7.2])} s={9} c="#FFE2A0" o={0.5} />
        <Faisceau p={addV(CHAMBRE_O, [0, 6.6, -7.6])} dir={[0.18, -0.75, 1]} long={15} rayon={3.2} c="#FFD27A" o={0.085} />
        <Faisceau p={addV(CHAMBRE_O, [-1.2, 6.2, -7.6])} dir={[0.5, -0.65, 1]} long={14} rayon={2.4} c="#FFD27A" o={0.065} />
        <Tache p={addV(CHAMBRE_O, [0, 0.12, -2])} s={[9, 8]} c="#FFD27A" o={0.34} />
        {/* le tas d'or scintille */}
        <Lueur p={addV(CHAMBRE_O, [CH_POILE_OR[0], 1.4, CH_POILE_OR[2]])} s={6.5} c="#FFC94A" o={0.38} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <Etincelle key={i} p={addV(CHAMBRE_O, [CH_POILE_OR[0] + (alea(i * 3) - 0.5) * 4.4, 0.9 + alea(i * 5) * 1.3, CH_POILE_OR[2] + (alea(i * 7) - 0.5) * 4.4])} s={1.0} T={T} ph={i * 0.77} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Piece key={i} p={addV(CHAMBRE_O, [-3 + i * 1.4 + (i % 2) * 0.4, 0.12, 5 - (i % 3) * 1.6])} ry={i} T={T} />
        ))}
        <Poussieres T={T} centre={addV(CHAMBRE_O, [0, 2, -2])} n={30} r={7} />
        {rendPersos(0, 0.4, 0.3)}
      </>
    );
  }

  // ================================================================ TABLE
  if (lieu === "table") {
    const ouv = lisse(entre(T, ev.ouvre0, ev.ouvre1));
    const repart = T >= ev.repart ? ev.repart : null;
    const s = MONTRE_TB.s;
    const enMain = T >= ev.prise - 0.1;
    const p0: V3 = enMain ? MONTRE_TB.p : [MONTRE_TB.p[0], 0.2 * s + 0.03, MONTRE_TB.p[2]];
    // doigts du vieil homme : ils soulèvent le bord du couvercle puis s'écartent
    const bord = pointMontre([0, 0.0, 1.0], true, ouv);
    const doigtsDehors = lisse(entre(T, ev.ouvre0 - 0.5, ev.ouvre0)) * (1 - lisse(entre(T, ev.ouvre1 + 0.2, ev.ouvre1 + 0.8)));
    const doigt: V3 = [mel(bord[0] - 0.3, bord[0], 1), mel(p0[1] + 0.2, bord[1], 1), mel(p0[2] + 3.4, bord[2] + 0.2, 1)];
    const lueur = 0.12 + 0.5 * lisse(entre(T, ev.repart - 0.1, ev.repart + 0.8));
    return (
      <>
        <Zone g={geoZone("table")} t={tZone} />
        {/* paume de Sacha, qui porte la montre (manche olive, poignet, doigts repliés derrière) */}
        {enMain && (
        <group>
          <Bloc p={addV(p0, [0, -0.5, 0.2])} s={[4.0, 0.7, 3.8]} c="#E6B98F" />
          <Bloc p={addV(p0, [0, -0.55, 4.8])} s={[2.6, 0.9, 5.6]} c="#E6B98F" r={[0.08, 0, 0]} />
          <Bloc p={addV(p0, [0, -0.5, 8.6])} s={[3.0, 1.3, 3.2]} c="#6E7B3A" r={[0.1, 0, 0]} />
          {[-1.45, -0.5, 0.5, 1.45].map((x, i) => (
            <Bloc key={i} p={addV(p0, [x, -0.28, -2.1 - (i % 3 === 1 ? 0.2 : 0)])} s={[0.82, 0.7, 2.0]} c="#E6B98F" r={[0.35, 0, 0]} />
          ))}
          <Bloc p={addV(p0, [-2.35, -0.2, -0.2])} s={[0.9, 0.7, 2.2]} c="#E6B98F" r={[0, 0.5, 0]} />
        </group>
        )}
        <group position={p0} scale={s}>
          <Montre ouv={ouv} T={T} repart={repart} chaine lueur={lueur * 0.6} />
        </group>
        {/* main du vieil homme : manche gris, pouce et index sur le couvercle */}
        {doigtsDehors > 0.01 && (
          <group>
            <Bloc p={addV(doigt, [0.7, 0.3, 0.25])} s={[1.3, 0.45, 0.55]} c="#D9AE8B" r={[0, 0, 0.1]} />
            <Bloc p={addV(doigt, [0.6, -0.15, 0.55])} s={[1.1, 0.4, 0.5]} c="#D9AE8B" r={[0, 0, -0.1]} />
            <Bloc p={addV(doigt, [2.4, 0.2, 0.8])} s={[3.0, 1.5, 1.5]} c="#D9AE8B" />
            <Bloc p={addV(doigt, [5.6, 0.3, 1.0])} s={[3.4, 2.0, 2.0]} c="#6F7078" />
          </group>
        )}
        {/* lueurs de fond (bokeh) et poussières dorées */}
        {[[-14, 6, -14, 9], [-9, 4, -15, 6], [10, 5, -14, 8], [16, 7, -13, 11], [4, 3, -15, 5]].map(([x, y, z, sz], i) => (
          <Lueur key={i} p={addV(TB([0, 0, 0]), [x, y, z])} s={sz} c={i % 2 ? "#FFB347" : "#FFD27A"} o={0.45} />
        ))}
        <Lueur p={addV(p0, [0, 4, -2])} s={22} c="#FFCB6A" o={0.16} />
        <Poussieres T={T} centre={addV(p0, [0, 2, 0])} n={34} r={6} o={0.7} />
        {lueur > 0.3 && <Etincelle p={addV(p0, [1.2, 2.2, -0.8])} s={3.2} T={T} ph={0.4} o={lueur} />}
      </>
    );
  }

  // ================================================================ RUELLE
  const souvenir = T >= ev.souvenir0 && T < ev.souvenir1;
  const avantPrise = T < ev.prise;
  const mp = RL(MONTRE_MURET);
  const lampes = LANTERNES_RL.map((p) => RL(p)).filter((p) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 70);
  const lanternes = (
    <>
      {lampes.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={4.4} c={mixHex("#FFB454", "#E8CC9A", desat)} o={(0.7 - 0.28 * desat) * (0.92 + 0.08 * Math.sin(T * 7 + i * 2.3))} />
          <Tache p={[p[0], 0.1, p[2]]} s={[8, 8]} c={mixHex("#FFB454", "#D8B87A", desat)} o={0.22} />
        </group>
      ))}
    </>
  );
  const rayons = [18, 2, -14, -26].map((z) => <Faisceau key={z} p={RL([-6.5, 11, z])} dir={[0.55, -1, 0.12]} long={17} rayon={2.4} c={mixHex("#FFD27A", "#E8D2A8", desat)} o={0.07 * (1 - 0.35 * desat)} />);
  const faceEnseigne = (tex: (s: boolean) => THREE.Texture, p: V3, ry: number, w: number, h: number) => (
    <>
      <Plan p={p} w={w} h={h} tex={tex(false)} ry={ry} />
      {desat > 0.01 && <Plan p={[p[0] + Math.sin(ry) * 0.02, p[1], p[2] + Math.cos(ry) * 0.02]} w={w} h={h} tex={tex(true)} ry={ry} o={desat} />}
    </>
  );
  const bebe = T < ev.ramasse - 0.02;
  return (
    <>
      <group position={cam}>
        <Soleil o={0.0} />
      </group>
      <ZoneSepia k={desat} t={tZone} />
      {ENSEIGNES.map((s, i) => {
        const w0 = 1024;
        const h0 = Math.round((1024 * s.h) / s.w);
        return (
          <group key={i}>
            {faceEnseigne((sp) => (sp ? texEnseigne(s.texte, versSepia(s.fond), versSepia(s.encre), w0, h0) : texEnseigne(s.texte, s.fond, s.encre, w0, h0)), RL(s.p), s.ry, s.w, s.h)}
          </group>
        );
      })}
      {lanternes}
      {rayons}
      {/* la montre arrêtée sur le muret : seule chose qui brille dans la ruelle */}
      {avantPrise && T >= ev.montre0 - 3 && (
        <group>
          <group position={mp} rotation={[0, 0.4, 0]} scale={0.46}>
            <Montre ouv={0} T={T} repart={null} chaine lueur={0.5} />
          </group>
          <Lueur p={addV(mp, [0, 0.5, 0])} s={3.4} c="#FFD27A" o={0.5 + 0.2 * Math.sin(T * 4)} />
          <Etincelle p={addV(mp, [0.1, 0.8, 0.1])} s={1.9} T={T} ph={0.3} />
        </group>
      )}
      {/* flashback : le landau vide au fond de la ruelle (et le bébé jusqu'à ce que quelqu'un le ramasse) */}
      {souvenir && (
        <>
          <Landau p={LANDAU} ry={0.3} bebe={bebe} t={tActeur} sep={sep} />
          {bebe && <Lueur p={addV(LANDAU, [0, 3, 0.4])} s={4} c="#FFE2A0" o={0.3} />}
        </>
      )}
      {/* le paquet dans les bras de celui qui ramasse */}
      {(() => {
        const r = persos.find((p) => p.id === "ramasseur");
        if (!r || T < ev.ramasse - 0.02) return null;
        const a = r.a;
        const f = (v: V3): V3 => [a.p[0] + v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry), a.p[1] + v[1], a.p[2] - v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)];
        const q = f([0, 1.75, 0.8]);
        const k = lisse(entre(T, ev.ramasse, ev.ramasse + 0.7));
        const p0: V3 = addV(LANDAU, [0, 1.8, 0.3]);
        const pp: V3 = [mel(p0[0], q[0], k), mel(p0[1], q[1], k), mel(p0[2], q[2], k)];
        return (
          <group position={pp}>
            <Bloc s={[0.9, 0.5, 1.2]} c="#F2E8CF" t={tActeur} />
            <Bloc p={[0, 0.4, 0.5]} s={[0.55, 0.55, 0.55]} c="#E9BE96" t={tActeur} />
            <Bloc p={[-0.15, 0.78, 0.5]} s={[0.2, 0.28, 0.2]} c={mixHex("#8A5E3A", versSepia("#8A5E3A"), sep)} t={tActeur} r={[0, 0, 0.35]} />
          </group>
        );
      })()}
      {/* la photo du bébé tenue à côté du visage de Sacha : même taille que sa tête, même mèche relevée */}
      {(() => {
        const s = persos.find((p) => p.id === "sacha");
        if (!s || T < ev.compare - 0.1 || T >= ev.repart + 3) return null;
        const a = s.a;
        const h = boutMain({ p: a.p, ry: a.ry, pose: s.st.pose, echelle: a.echelle }, -1);
        const k = lisse(entre(T, ev.compare - 0.1, ev.compare + 0.2));
        const droite: V3 = [-Math.cos(a.ry), 0, Math.sin(a.ry)];
        const devant: V3 = [Math.sin(a.ry), 0, Math.cos(a.ry)];
        const c: V3 = [h[0] + droite[0] * 0.8 + devant[0] * 0.18, h[1] + 0.02, h[2] + droite[2] * 0.8 + devant[2] * 0.18];
        return (
          <group position={c} rotation={[0, a.ry + 0.16, 0]} scale={0.5 + 0.5 * k}>
            <mesh position={[0, 0, -0.03]}>
              <planeGeometry args={[1.66, 1.66]} />
              <meshBasicMaterial color="#D9A82A" />
            </mesh>
            <mesh>
              <planeGeometry args={[1.5, 1.5]} />
              <meshBasicMaterial map={texPhoto()} toneMapped={false} />
            </mesh>
            <Etincelle p={[0.6, 0.7, 0.15]} s={1.0} T={T} ph={1.3} />
          </group>
        );
      })()}
      <Poussieres T={T} centre={[cam[0], 3, cam[2] - 4]} n={30} r={7} c={mixHex("#FFE0A0", "#E8D2A8", desat)} o={0.5} />
      {rendPersos(sep, 0.0, 0.5)}
    </>
  );
};

const CHAMBRE_O: V3 = [-500, 0, 0];
void RUELLE;
void Canne;
void ARCHE_Z;
void COUL;
void poseDebout;
