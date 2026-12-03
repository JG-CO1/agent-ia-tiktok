/**
 * « Danse miroir » — la chorégraphie. Un seul « maître » M(T) (suite de poses sur un battement de 0,5 s = 120 BPM) pilote :
 *  - les danseurs de la ville (pose telle quelle) ;
 *  - le Reflet (pose en miroir : gauche et droite échangées) avec un retard qui diminue (1 s -> 0,5 s -> 0), puis zéro.
 * La ville se fige (« en pleine pose ») quand Maya s'arrête, puis repart.
 * Convention des bras (bible « blocs ») : x < 0 vers l'avant, z > 0 écarté vers l'extérieur ; z ≈ 2,75 = bras presque vertical levé.
 */
import { melPose, type Membre, type Pose } from "../../avatar";
import { borne, entre } from "../../maths";

export const BATTEMENT = 0.5;
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const lis = (x: number) => {
  const u = borne(x);
  return u * u * (3 - 2 * u);
};

type Bras = [number, number, number];
type Def = { y?: number; torse?: number; tete?: [number, number]; g: Bras; d: Bras; jg: Bras; jd: Bras };
const mk = (o: Def): Pose => ({
  y: o.y ?? 0,
  torse: o.torse ?? 0,
  tete: o.tete ?? [0, 0],
  brasG: mb(...o.g),
  brasD: mb(...o.d),
  jambeG: mb(...o.jg),
  jambeD: mb(...o.jd),
});
const BAS_B: Bras = [-0.25, 0.4, -0.5];
const JAMBES_BAS: Pick<Def, "jg" | "jd"> = { jg: [-0.12, 0.16, 0.5], jd: [-0.12, 0.16, 0.5] };
const JAMBES_HAUT: Pick<Def, "jg" | "jd"> = { jg: [0, 0.14, 0.08], jd: [0, 0.14, 0.08] };

/** Les pas du maître. */
export type Pas = "bas" | "haut" | "gHaut" | "dHaut" | "deuxHaut" | "croix" | "discoG" | "discoD" | "clap" | "squat" | "saut" | "fige0" | "fige1" | "fige2" | "fige3" | "ouvre";
export const PAS: Record<Pas, Pose> = {
  bas: mk({ y: -0.12, g: BAS_B, d: BAS_B, tete: [0.1, 0.08], ...JAMBES_BAS }),
  haut: mk({ y: 0.04, g: [-0.1, 0.5, -0.4], d: [-0.1, 0.5, -0.4], tete: [-0.1, -0.04], ...JAMBES_HAUT }),
  // un seul bras levé, presque vertical (lisible de loin) ; l'autre le long du corps
  gHaut: mk({ y: -0.02, torse: -0.04, g: [0, 2.78, 0], d: [-0.12, 0.28, -0.35], tete: [0.14, -0.12], jg: [0, 0.22, 0.12], jd: [-0.1, 0.2, 0.55] }),
  dHaut: mk({ y: -0.02, torse: -0.04, g: [-0.12, 0.28, -0.35], d: [0, 2.78, 0], tete: [-0.14, -0.12], jg: [-0.1, 0.2, 0.55], jd: [0, 0.22, 0.12] }),
  deuxHaut: mk({ y: -0.1, torse: -0.08, g: [0, 2.55, 0], d: [0, 2.55, 0], tete: [0, -0.3], jg: [-0.1, 0.2, 0.6], jd: [-0.1, 0.2, 0.6] }),
  croix: mk({ y: 0, g: [0, 1.5, 0], d: [0, 1.5, 0], tete: [0, -0.12], jg: [0, 0.25, 0.1], jd: [0, 0.25, 0.1] }),
  discoG: mk({ y: -0.04, torse: 0.02, g: [-0.35, 2.35, 0], d: [-0.2, 0.7, -1.55], tete: [0.25, -0.1], jg: [-0.25, 0.1, 0.6], jd: [0.1, 0.3, 0.1] }),
  discoD: mk({ y: -0.04, torse: 0.02, g: [-0.2, 0.7, -1.55], d: [-0.35, 2.35, 0], tete: [-0.25, -0.1], jg: [0.1, 0.3, 0.1], jd: [-0.25, 0.1, 0.6] }),
  clap: mk({ y: 0, torse: 0.05, g: [-1.35, 0.12, -1.35], d: [-1.35, 0.12, -1.35], tete: [0, 0.1], jg: [-0.15, 0.1, 0.3], jd: [-0.15, 0.1, 0.3] }),
  squat: mk({ y: -0.5, torse: 0.2, g: [-0.85, 0.15, -0.5], d: [-0.85, 0.15, -0.5], tete: [0, 0.05], jg: [-1.1, 0.25, 1.75], jd: [-1.1, 0.25, 1.75] }),
  saut: mk({ y: 0.3, torse: -0.1, g: [0, 2.3, 0], d: [0, 2.3, 0], tete: [0, -0.3], jg: [-0.3, 0.2, 1.1], jd: [-0.3, 0.2, 1.1] }),
  // quatre poses « en plein mouvement » pour la ville figée
  fige0: mk({ y: 0.28, torse: -0.1, g: [0, 2.4, 0], d: [0, 0.95, 0], tete: [0.35, -0.28], jg: [-0.2, 0.15, 0.9], jd: [-1.55, 0.1, 1.55] }),
  fige1: mk({ y: 0.34, torse: -0.15, g: [-2.6, 0.5, -0.1], d: [-2.6, -0.5, -0.1], tete: [0, -0.4], jg: [-0.45, 0.4, 1.2], jd: [0.35, 0.4, 1.0] }),
  fige2: mk({ y: -0.2, torse: 0.18, g: [-1.0, -0.35, -1.5], d: [-0.4, 1.9, 0], tete: [-0.4, 0.05], jg: [-0.8, 0.3, 1.2], jd: [0.4, 0.2, 0.4] }),
  fige3: mk({ y: 0.12, torse: -0.2, g: [0, 1.75, 0], d: [0, 1.75, 0], tete: [0.2, -0.45], jg: [0.2, 0.55, 0.3], jd: [-0.25, 0.3, 0.6] }),
  ouvre: mk({ y: 0.02, torse: -0.12, g: [0, 1.95, 0], d: [0, 1.95, 0], tete: [0, -0.25], jg: [0, 0.2, 0.1], jd: [0, 0.2, 0.1] }),
};

/** Boucle de base : 16 temps (8 s). */
const BOUCLE: Pas[] = ["bas", "haut", "gHaut", "haut", "bas", "haut", "dHaut", "haut", "clap", "clap", "squat", "saut", "croix", "bas", "deuxHaut", "haut"];

export type Calage = { stop: number; repart: number };
type Cle = { t: number; pas: Pas };
type Variante = number;

/** Fabrique la partition (liste de pas calés) à partir des instants clés du récit. */
export function partition(ev: Record<string, number>): Cle[] {
  const fin = 64;
  const cles: Cle[] = [];
  for (let i = 0; i < fin / BATTEMENT; i++) cles.push({ t: i * BATTEMENT, pas: BOUCLE[i % 16] });
  const poser = (t: number, pas: Pas) => {
    const i = Math.round(t / BATTEMENT);
    if (cles[i]) cles[i] = { t: i * BATTEMENT, pas };
  };
  const suite = (t0: number, pas: Pas[]) => pas.forEach((p, k) => poser(t0 + k * BATTEMENT, p));
  // scène 2 : deux gestes bien asymétriques que la silhouette répète une seconde plus tard
  suite(9.0, ["bas", "haut", "gHaut", "gHaut", "bas", "dHaut", "dHaut", "bas", "haut", "gHaut", "gHaut", "bas"]);
  // scène 3 : le retard diminue — gestes lents et alternés, nets
  suite(14.5, ["bas", "gHaut", "gHaut", "bas", "dHaut", "dHaut", "bas", "gHaut", "gHaut", "bas", "dHaut", "dHaut", "bas", "deuxHaut", "deuxHaut", "bas", "gHaut", "gHaut", "bas", "dHaut", "dHaut", "bas"]);
  // scène 5 : « Quand sa main droite se lève, ma main gauche monte » — deux levers de la main gauche, tenus
  const k = Math.round(ev.droite / BATTEMENT) * BATTEMENT;
  suite(k - 1.0, ["bas", "haut", "gHaut", "bas", "gHaut", "gHaut", "gHaut", "gHaut", "gHaut", "gHaut", "gHaut", "haut", "bas"]);
  // scène 6 : la ville s'emballe puis se fige en pleine pose
  const f = Math.floor((ev.stop - 0.2) / BATTEMENT) * BATTEMENT;
  suite(f - 1.5, ["squat", "saut", "croix", "fige0"]);
  poser(f, "fige0");
  // après la reprise : la ville rouvre les bras
  const o = Math.round(ev.ouvre / BATTEMENT) * BATTEMENT;
  suite(ev.repart, ["haut", "gHaut", "dHaut", "saut", "bas", "haut", "haut"]);
  suite(o - 0.5, ["haut", "ouvre", "ouvre", "ouvre", "ouvre", "saut", "croix", "ouvre", "ouvre", "ouvre"]);
  return cles;
}

/** Pose du maître à l'instant T (sans gel). */
export function pasMaitre(cles: Cle[], T: number): Pose {
  const i = Math.max(0, Math.floor(T / BATTEMENT));
  const c = cles[Math.min(i, cles.length - 1)];
  const prec = cles[Math.max(0, Math.min(i, cles.length - 1) - 1)];
  const k = lis((T - c.t) / 0.2);
  return melPose(PAS[prec.pas], PAS[c.pas], k);
}

/** Retard de la silhouette sur les danseurs (s) : 1 s, puis 0,5 s, puis plus rien (scène 3). */
export function retard(T: number, ev: Record<string, number>): number {
  const a = lis(entre(T, ev.retard1 - 0.5, ev.retard1 + 0.5));
  const b = lis(entre(T, ev.retard0 - 1.0, ev.retard0 + 0.2));
  return 1 - 0.5 * a - 0.5 * b;
}

/** Horloge de la danse : s'arrête net quand Maya s'arrête (la ville se fige), repart ensuite. */
export function horloge(T: number, ev: Record<string, number>): number {
  return T < ev.stop ? T : T < ev.repart ? ev.stop : T;
}
/** Variante de pose figée (quatre attitudes). */
export const FIGE: Pas[] = ["fige0", "fige1", "fige2", "fige3"];

/**
 * Pose d'un danseur de la ville : maître à l'horloge gelée ; à l'arrêt, attitude figée propre au danseur ; à la reprise,
 * il repart en fondu. Renvoie aussi un décalage vertical (saut figé en l'air).
 */
export function poseDanseur(cles: Cle[], T: number, ev: Record<string, number>, v: Variante, amp = 1): { pose: Pose; dy: number } {
  const Th = horloge(T, ev);
  const base = pasMaitre(cles, Th);
  // lancement dans l'attitude figée : dans les 0,25 s qui précèdent l'arrêt
  const figee = PAS[FIGE[v % 4]];
  const kf = lis(entre(T, ev.stop - 0.28, ev.stop));
  let pose = melPose(base, figee, kf);
  let dy = 0;
  if (T >= ev.stop) {
    if (T < ev.repart) {
      pose = figee;
      dy = figee.y && figee.y > 0.2 ? 0.45 : 0.0;
    } else {
      const kr = lis(entre(T, ev.repart, ev.repart + 0.3));
      pose = melPose(figee, base, kr);
      dy = (figee.y && figee.y > 0.2 ? 0.45 : 0) * (1 - kr);
    }
  } else {
    dy = (figee.y && figee.y > 0.2 ? 0.45 : 0) * kf;
  }
  if (amp !== 1) pose = melPose(PAS.haut, pose, amp);
  return { pose, dy };
}

/** Miroir d'une pose : gauche et droite échangées (la tête tourne de l'autre côté). */
export function miroir(p: Pose): Pose {
  const t = p.tete ?? [0, 0];
  return { y: p.y, torse: p.torse, tete: [-t[0], t[1]], brasG: p.brasD, brasD: p.brasG, jambeG: p.jambeD, jambeD: p.jambeG };
}

/** Pose du Reflet : miroir de la pose maîtresse retardée ; il se fige et repart avec la ville. */
export function poseReflet(cles: Cle[], T: number, ev: Record<string, number>): { pose: Pose; dy: number } {
  const d = retard(T, ev);
  const Th = horloge(T, ev);
  const Tr = T < ev.stop ? Th - d : Th;
  const base = pasMaitre(cles, Math.max(0, Tr));
  const figee = PAS.fige0;
  const kf = lis(entre(T, ev.stop - 0.28, ev.stop));
  let pose = melPose(base, figee, kf);
  let dy = 0.45 * kf;
  if (T >= ev.stop) {
    if (T < ev.repart) {
      pose = figee;
      dy = 0.45;
    } else {
      const kr = lis(entre(T, ev.repart, ev.repart + 0.3));
      pose = melPose(figee, base, kr);
      dy = 0.45 * (1 - kr);
    }
  }
  return { pose: miroir(pose), dy: dy * 0.3 };
}
