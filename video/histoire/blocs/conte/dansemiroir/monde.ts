/**
 * « Danse miroir » — décors fixes en blocs (ombrage cuit par face). Identité : ville disco-pastel de nuit — damier lumineux
 * magenta / turquoise, immeubles candy aux fenêtres allumées, guirlandes d'ampoules, enceintes géantes, portique de scène
 * au bout de la rue où se tient le Reflet. Quatre lieux éloignés de plus de 400 unités :
 *   VILLE   (0, 0, 0)     place des danseurs (x ±36, z -38…26), rue principale vers le nord (z < 0) jusqu'à l'estrade du Reflet (z ≈ -67),
 *                         rue vers le sud (z > 26)
 *   MAISON  (-600, 0, 0)  chambre de la famille qui danse en dormant (mur sud absent : décor ouvert)
 *   SALLE   (600, 0, 0)   salle de danse de Maya : parquet clair, barre, grand miroir au NORD (z = -14), spots tièdes ; ouverte au sud
 *   VITRE   (0, 0, 800)   dernier plan : la vitre géante (z = 800), côté ville (z < 800) et côté salle (z > 800)
 * Repères : un adulte mesure ≈ 3 unités ; le Reflet ≈ 16 unités sur une estrade de 3,5.
 */
import * as THREE from "three";
import { Batisseur, versMonde, type V3 } from "../../geo";
import { MAISON, SALLE, VITRE } from "./histoire";

export const COUL = {
  mag: "#E3198A",
  magClair: "#FF5CB8",
  turq: "#10C8BE",
  turqClair: "#6CF2E6",
  violet: "#6A2BE0",
  violetSombre: "#2A0F5C",
  citron: "#FFE93B",
  blanc: "#FFFFFF",
  nuit: "#1B0A3A",
  immeubles: ["#FF9AD0", "#8FE8DE", "#C4A6FF", "#FFE08A", "#8FC4FF", "#FFB4A0", "#E6A8FF"],
  vitres: ["#FFE9A0", "#FF8AD0", "#7CF0E6", "#FFFFFF", "#FFC27A", "#B79BFF"],
};
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
function dans2(bs: Batisseur[], p: V3, ry: number, f: () => void) {
  if (!bs.length) return f();
  bs[0].dans(p, ry, () => dans2(bs.slice(1), p, ry, f));
}
const boiteUnite = () => new THREE.BoxGeometry(1, 1, 1);
/** Disque vertical (haut-parleur) dont la face regarde +z local. */
function disqueV(b: Batisseur, p: V3, r: number, ep: number, c: string, seg = 18) {
  const g = new THREE.CylinderGeometry(1, 1, 1, seg).toNonIndexed();
  b.geo(g, c, new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new THREE.Vector3(r, ep, r)));
  g.dispose();
}
void boiteUnite;

// ------------------------------------------------------------------ Immeuble candy (façade en z = 0 local, tournée vers +z)
type OptImmeuble = { w: number; h: number; d: number; mur: string; seed: number; lum?: number; store?: string; enseigne?: string };
/** Immeuble : rez-de-chaussée vitré avec auvent rayé, étages à fenêtres (allumées en couleurs), corniche, enseigne en toiture. */
function immeuble(b: Batisseur, L: Batisseur, p: V3, ry: number, o: OptImmeuble): V3[] {
  const sortie: V3[] = [];
  const { w, h, d } = o;
  dans2([b, L], p, ry, () => {
    ext(b, -w / 2, w / 2, 0, h, -d, 0, o.mur);
    // plinthe et rez-de-chaussée
    ext(b, -w / 2 - 0.1, w / 2 + 0.1, 0, 0.5, -d, 0.3, "#3A2A5E");
    const n = Math.max(2, Math.round(w / 3.3));
    const et = Math.max(2, Math.round((h - 4.6) / 3.8));
    const fy = (h - 4.6) / et;
    // vitrines allumées
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      const c = COUL.vitres[Math.floor(alea(o.seed * 5 + i * 3) * COUL.vitres.length)];
      ext(L, x - 1.15, x + 1.15, 0.7, 3.3, 0.0, 0.18, c, 1.45);
      ext(b, x - 1.25, x + 1.25, 0.6, 0.7, 0.0, 0.25, "#3A2A5E");
      ext(b, x - 1.25, x + 1.25, 3.3, 3.45, 0.0, 0.25, "#3A2A5E");
      ext(b, x - 0.04, x + 0.04, 0.7, 3.3, 0.18, 0.26, "#3A2A5E");
    }
    // auvent rayé (inclinaison faite de trois marches)
    const bandes = Math.max(4, Math.round(w / 1.4));
    for (let i = 0; i < bandes; i++) {
      const x0 = -w / 2 + (i * w) / bandes;
      const x1 = -w / 2 + ((i + 1) * w) / bandes;
      const c = i % 2 ? "#FFFFFF" : COUL.magClair;
      ext(b, x0, x1, 3.45, 3.75, 0.0, 0.9, c);
      ext(b, x0, x1, 3.2, 3.45, 0.7, 1.3, c);
    }
    // étages : fenêtres en grille, allumées ou sombres, balconnets
    for (let e = 0; e < et; e++) {
      const y0 = 4.6 + e * fy + 0.6;
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / n;
        const allume = alea(o.seed * 17 + e * 11 + i * 7) < (o.lum ?? 0.6);
        ext(b, x - 0.95, x + 0.95, y0 - 0.12, y0 + 2.12, 0.0, 0.16, "#FFFFFF");
        if (allume) {
          const c = COUL.vitres[Math.floor(alea(o.seed * 3 + e * 5 + i) * COUL.vitres.length)];
          ext(L, x - 0.8, x + 0.8, y0, y0 + 2.0, 0.0, 0.22, c, 1.5);
          ext(b, x - 0.03, x + 0.03, y0, y0 + 2.0, 0.2, 0.26, "#FFFFFF");
          sortie.push(versMonde(p, ry, [x, y0 + 1.0, 0.6]));
        } else {
          ext(b, x - 0.8, x + 0.8, y0, y0 + 2.0, 0.0, 0.2, "#2A1B4D");
        }
        if ((e + i + o.seed) % 3 === 0) {
          ext(b, x - 1.1, x + 1.1, y0 - 0.1, y0 + 0.1, 0.1, 0.9, "#FFFFFF");
          ext(b, x - 1.1, x + 1.1, y0 + 0.8, y0 + 0.9, 0.85, 0.95, COUL.turqClair);
        }
      }
      ext(b, -w / 2 - 0.1, w / 2 + 0.1, 4.6 + (e + 1) * fy - 0.25, 4.6 + (e + 1) * fy - 0.05, -d, 0.2, "#FFFFFF");
    }
    // corniche et toiture : enseigne lumineuse, antenne, réservoir
    ext(b, -w / 2 - 0.4, w / 2 + 0.4, h, h + 0.6, -d - 0.2, 0.5, "#FFFFFF");
    ext(b, -w / 2, w / 2, h + 0.6, h + 1.2, -d, 0.1, o.mur);
    const c = o.enseigne ?? COUL.vitres[Math.floor(alea(o.seed) * 4)];
    if (o.seed % 3 === 0) {
      ext(L, -w * 0.3, w * 0.3, h + 1.4, h + 3.2, -1.4, -1.1, c, 1.5);
      ext(b, -w * 0.3 - 0.2, w * 0.3 + 0.2, h + 1.2, h + 1.4, -1.6, -0.9, "#2A1B4D");
    }
    ext(b, w * 0.3, w * 0.3 + 0.12, h + 1.2, h + 5.0, -d * 0.6, -d * 0.6 + 0.12, "#3A2A5E");
    ext(L, w * 0.3 - 0.1, w * 0.3 + 0.22, h + 5.0, h + 5.3, -d * 0.6 - 0.1, -d * 0.6 + 0.22, "#FF3050", 1.6);
  });
  return sortie;
}

// ------------------------------------------------------------------ Enceinte géante (colonne de trois caissons)
function enceinte(b: Batisseur, L: Batisseur, p: V3, ry: number, s = 1) {
  dans2([b, L], p, ry, () => {
    for (let k = 0; k < 3; k++) {
      const y0 = k * 5.2 * s;
      const w = (6.4 - k * 0.5) * s;
      ext(b, -w / 2, w / 2, y0, y0 + 5.1 * s, -2.4 * s, 2.4 * s, "#1C1430");
      ext(b, -w / 2 - 0.1, w / 2 + 0.1, y0, y0 + 0.3 * s, -2.5 * s, 2.5 * s, "#3B2B66");
      ext(b, -w / 2 - 0.1, w / 2 + 0.1, y0 + 4.8 * s, y0 + 5.1 * s, -2.5 * s, 2.5 * s, "#3B2B66");
      ext(L, -w / 2 + 0.2, w / 2 - 0.2, y0 + 0.35 * s, y0 + 0.5 * s, 2.4 * s, 2.5 * s, COUL.magClair, 1.2);
      disqueV(b, [0, y0 + 2.55 * s, 2.45 * s], 1.9 * s, 0.25 * s, "#0D0A18", 20);
      disqueV(b, [0, y0 + 2.55 * s, 2.58 * s], 1.0 * s, 0.2 * s, "#3A2E5E", 16);
      disqueV(L, [0, y0 + 2.55 * s, 2.64 * s], 0.34 * s, 0.1 * s, COUL.turqClair, 12);
    }
  });
}

// ------------------------------------------------------------------ La ville
export type DonneesVille = {
  fenetres: V3[];
  ampoules: Array<{ p: V3; c: string; k: number }>;
  enceintes: V3[];
  projecteurs: V3[];
  cracks: Array<{ a: [number, number]; b: [number, number]; d: number; w: number }>;
};
export const PLAZA = { x0: -36, x1: 36, z0: -38, z1: 26 };
export const RUE_L = 12;
export const ESTRADE = { x0: -16, x1: 16, z0: -76, z1: -58, h: 3.5 };
export const PANE_Z = -104;
export const PANE_CENTRE: V3 = [0, 56, PANE_Z];
const CASE = 2.6;

function ville(sA: Batisseur, sB: Batisseur, b: Batisseur, L: Batisseur): DonneesVille {
  const fenetres: V3[] = [];
  const ampoules: DonneesVille["ampoules"] = [];
  // ---- sol : damier magenta / turquoise (place, rue du nord, rue du sud) + trottoirs sombres
  const dalle = (x0: number, x1: number, z0: number, z1: number) => {
    const nx = Math.round((x1 - x0) / CASE);
    const nz = Math.round((z1 - z0) / CASE);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const cx = x0 + (i + 0.5) * CASE;
        const cz = z0 + (j + 0.5) * CASE;
        const cible = (i + j) % 2 ? sA : sB;
        cible.boite([cx, 0.02, cz], [CASE - 0.1, 0.12, CASE - 0.1], (i + j) % 2 ? COUL.mag : COUL.turq);
      }
  };
  b.disque([0, -0.3, 0], 420, "#14082C", 36);
  ext(b, -90, 90, -0.2, 0.0, -150, 150, "#1E0E42");
  dalle(PLAZA.x0, PLAZA.x1, PLAZA.z0, PLAZA.z1);
  dalle(-RUE_L, RUE_L, PLAZA.z0 - 38 - 0.2, PLAZA.z0 + 0.2);
  dalle(-RUE_L, RUE_L, PLAZA.z1 - 0.2, PLAZA.z1 + 90);
  // ---- estrade du Reflet : socle sombre, marches, dessus clair (le Reflet noir s'y détache), bandeaux lumineux
  const E = ESTRADE;
  ext(b, E.x0, E.x1, 0, E.h, E.z0, E.z1, "#2A1560");
  ext(b, E.x0 - 0.4, E.x1 + 0.4, E.h - 0.35, E.h, E.z0 - 0.4, E.z1 + 0.4, "#3C2486");
  ext(b, E.x0 + 0.3, E.x1 - 0.3, E.h, E.h + 0.1, E.z0 + 0.3, E.z1 - 0.3, "#E9DCFF");
  for (let k = 0; k < 4; k++) ext(b, -9 + k * 0.0, 9, k * 0.85, (k + 1) * 0.85, E.z1 + (3 - k) * 1.6, E.z1 + (4 - k) * 1.6, k % 2 ? "#4B2FA0" : "#3C2486");
  ext(L, E.x0 - 0.2, E.x1 + 0.2, 0.6, 0.85, E.z1 + 0.0, E.z1 + 0.35, COUL.turqClair, 1.4);
  ext(L, E.x0 - 0.2, E.x0 + 0.1, 0.6, 0.85, E.z0, E.z1, COUL.magClair, 1.4);
  ext(L, E.x1 - 0.1, E.x1 + 0.2, 0.6, 0.85, E.z0, E.z1, COUL.magClair, 1.4);
  for (let x = E.x0 + 1; x < E.x1; x += 2) ext(L, x, x + 0.9, E.h + 0.1, E.h + 0.14, E.z1 - 0.4, E.z1 - 0.25, x % 4 ? COUL.magClair : COUL.turqClair, 1.5);
  // portique de scène : deux pylônes treillis et poutre, tubes néon
  for (const s of [-1, 1]) {
    const x = s * 20.5;
    ext(b, x - 1.2, x + 1.2, 0, 34, -72.5, -69.5, "#241448");
    for (let y = 2; y < 34; y += 3) ext(b, x - 1.4, x + 1.4, y, y + 0.35, -72.7, -69.3, "#4B2FA0");
    ext(L, x - (s > 0 ? 1.45 : -1.2), x - (s > 0 ? 1.2 : -1.45), 0.5, 33.5, -72.6, -69.4, s > 0 ? COUL.magClair : COUL.turqClair, 1.5);
  }
  ext(b, -22, 22, 33.5, 36, -72.8, -69.2, "#241448");
  ext(L, -22, 22, 32.9, 33.5, -72.4, -69.6, COUL.turqClair, 1.5);
  ext(L, -22, 22, 36.0, 36.5, -72.4, -69.6, COUL.magClair, 1.5);
  // grand anneau néon derrière le Reflet
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    ext(L, Math.cos(a) * 15.5 - 0.35, Math.cos(a) * 15.5 + 0.35, 18 + Math.sin(a) * 15.5 - 0.35, 18 + Math.sin(a) * 15.5 + 0.35, -79.4, -79.0, i % 2 ? COUL.magClair : COUL.turqClair, 1.45);
  }
  // ---- immeubles : le long de la rue du nord, autour de la place, rue du sud
  let k = 0;
  const imm = (p: V3, ry: number, o: Omit<OptImmeuble, "seed">) => {
    k++;
    fenetres.push(...immeuble(b, L, p, ry, { ...o, seed: k }));
  };
  const mur = (i: number) => COUL.immeubles[i % COUL.immeubles.length];
  // rue du nord (les deux côtés)
  for (let i = 0; i < 6; i++) {
    const z = PLAZA.z0 - 4 - i * 11.5;
    const h = 22 + alea(i + 3) * 18;
    imm([-RUE_L - 0.4, 0, z + 5.6], Math.PI / 2, { w: 11, h, d: 12, mur: mur(i), lum: 0.7 });
    imm([RUE_L + 0.4, 0, z + 5.6], -Math.PI / 2, { w: 11, h: h * (0.8 + alea(i + 9) * 0.4), d: 12, mur: mur(i + 3), lum: 0.7 });
  }
  // côtés ouest et est de la place
  for (let i = 0; i < 6; i++) {
    const z = PLAZA.z0 + 5.5 + i * 11;
    imm([PLAZA.x0 - 0.5, 0, z], Math.PI / 2, { w: 10.5, h: 20 + alea(i + 14) * 16, d: 12, mur: mur(i + 1), lum: 0.65 });
    imm([PLAZA.x1 + 0.5, 0, z], -Math.PI / 2, { w: 10.5, h: 20 + alea(i + 24) * 16, d: 12, mur: mur(i + 4), lum: 0.65 });
  }
  // côté sud de la place (deux pans de part et d'autre de la rue du sud)
  for (let i = 0; i < 3; i++) {
    imm([-RUE_L - 5.5 - i * 10.5, 0, PLAZA.z1 + 0.5], Math.PI, { w: 10, h: 22 + alea(i + 31) * 14, d: 12, mur: mur(i + 2), lum: 0.65 });
    imm([RUE_L + 5.5 + i * 10.5, 0, PLAZA.z1 + 0.5], Math.PI, { w: 10, h: 22 + alea(i + 41) * 14, d: 12, mur: mur(i + 5), lum: 0.65 });
  }
  // rue du sud
  for (let i = 0; i < 6; i++) {
    const z = PLAZA.z1 + 6 + i * 12.5;
    imm([-RUE_L - 0.4, 0, z], Math.PI / 2, { w: 12, h: 20 + alea(i + 51) * 20, d: 12, mur: mur(i + 3), lum: 0.65 });
    imm([RUE_L + 0.4, 0, z], -Math.PI / 2, { w: 12, h: 20 + alea(i + 61) * 20, d: 12, mur: mur(i), lum: 0.65 });
  }
  // couronne lointaine : tours sombres (silhouettes) pour la profondeur
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const R = 150 + alea(i + 70) * 90;
    const x = Math.sin(a) * R;
    const z = Math.cos(a) * R * 1.25 - 30;
    if (Math.abs(x) < 44 && z < -120) continue;
    const w = 14 + alea(i + 80) * 14;
    const h = 40 + alea(i + 90) * 60;
    ext(b, x - w / 2, x + w / 2, 0, h, z - 8, z + 8, i % 2 ? "#3A2178" : "#2E1A66");
    for (let y = 6; y < h - 3; y += 6) if (alea(i * 7 + y) < 0.5) ext(L, x - w * 0.3, x + w * 0.3, y, y + 1.6, z + 8, z + 8.15, COUL.vitres[Math.floor(alea(i + y) * 6)], 1.2);
  }
  // ---- enceintes géantes aux quatre coins de la place
  const enc: V3[] = [[-30, 0, -33], [30, 0, -33], [-31, 0, 18], [31, 0, 18]];
  enc.forEach((p, i) => enceinte(b, L, p, i < 2 ? (i ? -0.5 : 0.5) : i === 2 ? 0.6 : -0.6, 1.15));
  // ---- poteaux de guirlandes et ampoules (deux jeux : elles clignotent en alternance)
  const poteaux: V3[] = [[-26, 0, -26], [26, 0, -26], [-26, 0, 2], [26, 0, 2], [-26, 0, 18], [26, 0, 18], [0, 0, 24]];
  for (const q of poteaux) {
    b.cylindre([q[0], 0, q[2]], 0.28, 17, "#3A2A5E", 6);
    ext(b, q[0] - 0.5, q[0] + 0.5, 16.6, 17.2, q[2] - 0.5, q[2] + 0.5, "#6A4AC0");
  }
  const guir = (a: V3, c: V3, n: number, sag: number) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      ampoules.push({ p: [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (c[2] - a[2]) * t], c: ["#FFE93B", "#FF5CB8", "#6CF2E6", "#FFFFFF", "#B79BFF"][i % 5], k: i % 2 });
    }
  };
  const h0: V3 = [0, 16.8, 0];
  const P = (q: V3): V3 => [q[0], h0[1], q[2]];
  guir(P(poteaux[0]), P(poteaux[1]), 28, 2.4);
  guir(P(poteaux[2]), P(poteaux[3]), 28, 2.4);
  guir(P(poteaux[4]), P(poteaux[5]), 28, 2.4);
  guir(P(poteaux[0]), P(poteaux[2]), 14, 1.8);
  guir(P(poteaux[1]), P(poteaux[3]), 14, 1.8);
  guir(P(poteaux[2]), P(poteaux[4]), 10, 1.6);
  guir(P(poteaux[3]), P(poteaux[5]), 10, 1.6);
  guir(P(poteaux[0]), [-RUE_L, 20, -40], 10, 1.4);
  guir(P(poteaux[1]), [RUE_L, 20, -40], 10, 1.4);
  for (let z = -46; z > -66; z -= 9) guir([-RUE_L, 22, z], [RUE_L, 22, z], 16, 2.2);
  for (let z = 36; z < 90; z += 10) guir([-RUE_L, 20, z], [RUE_L, 20, z], 16, 2.2);
  guir([-36, 20, -10], [-RUE_L, 22, -44], 14, 1.6);
  guir([36, 20, -10], [RUE_L, 22, -44], 14, 1.6);
  // projecteurs du portique (positions pour les faisceaux)
  const proj: V3[] = [[-16, 33, -71], [-8, 33, -71], [0, 33, -71], [8, 33, -71], [16, 33, -71]];
  // ---- fissures du ciel : arbre de segments (centre (0, 0) de la vitre), ordonnés du centre vers le bord
  const cracks: DonneesVille["cracks"] = [];
  const fissure = (x: number, y: number, ang: number, long: number, prof: number, d0: number, seed: number) => {
    let cx = x;
    let cy = y;
    let a = ang;
    let d = d0;
    const n = Math.max(3, Math.round(long / 7));
    for (let i = 0; i < n; i++) {
      a += (alea(seed * 13 + i * 5) - 0.5) * 0.55;
      const l = (long / n) * (0.7 + alea(seed + i) * 0.6);
      const nx = cx + Math.cos(a) * l;
      const ny = cy + Math.sin(a) * l;
      cracks.push({ a: [cx, cy], b: [nx, ny], d, w: Math.max(0.12, 0.55 - prof * 0.14 - i * 0.015) });
      d += l;
      cx = nx;
      cy = ny;
      if (prof < 3 && i > 0 && alea(seed * 7 + i * 3) < 0.4) fissure(cx, cy, a + (alea(seed + i * 9) < 0.5 ? 1 : -1) * (0.5 + alea(seed + i) * 0.7), long * (0.45 + alea(seed + i + 4) * 0.2), prof + 1, d, seed * 3 + i + 1);
    }
  };
  for (let i = 0; i < 13; i++) fissure(0, 0, (i / 13) * Math.PI * 2 + alea(i) * 0.3, 55 + alea(i + 5) * 55, 0, 0, i + 1);
  cracks.sort((u, v) => u.d - v.d);
  return { fenetres, ampoules, enceintes: enc, projecteurs: proj, cracks };
}

// ------------------------------------------------------------------ La chambre de la famille (MAISON)
export const CHB = { w: 10, d: 8, h: 8 };
export const LIT_PAPA = { x0: -9.6, x1: -2.8, z0: -3.4, z1: 0.8, matelas: 1.4 };
export const LIT_PETIT = { x0: 3.6, x1: 8.2, z0: -7.4, z1: -4.0, matelas: 1.1 };
const WIN = { x0: -3.2, x1: 1.8, y0: 2.6, y1: 6.6 };
export const FENETRE_MAISON = WIN;
function chambre(C: Batisseur, L: Batisseur, D: Batisseur) {
  dans2([C, L, D], MAISON, 0, () => {
    const { w, d, h } = CHB;
    // sol : parquet clair et tapis rond rose, plafond, murs bleu pervenche, plinthes
    ext(C, -w, w, -0.2, 0, -d, d, "#D9B98C");
    for (let z = -d; z < d; z += 1.0) ext(C, -w, w, 0, 0.02, z, z + 0.05, "#B8946A");
    ext(C, -5.2, 5.2, 0.02, 0.07, -1.2, 6.6, "#FF9AD0");
    ext(C, -4.4, 4.4, 0.07, 0.1, -0.6, 6.0, "#FFC2E4");
    C.quad([-w, h, -d], [-w, h, d], [w, h, d], [w, h, -d], "#B9C2F0");
    C.quad([-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d], "#B9C2F0");
    ext(C, -w - 0.6, -w, 0, h, -d - 0.6, d, "#9FB0F2");
    ext(C, w, w + 0.6, 0, h, -d - 0.6, d, "#9FB0F2");
    // mur du fond (nord) avec la fenêtre
    ext(C, -w, WIN.x0, 0, h, -d - 0.6, -d, "#A7B7F5");
    ext(C, WIN.x1, w, 0, h, -d - 0.6, -d, "#A7B7F5");
    ext(C, WIN.x0, WIN.x1, 0, WIN.y0, -d - 0.6, -d, "#A7B7F5");
    ext(C, WIN.x0, WIN.x1, WIN.y1, h, -d - 0.6, -d, "#A7B7F5");
    ext(C, WIN.x0 - 0.25, WIN.x1 + 0.25, WIN.y1, WIN.y1 + 0.3, -d - 0.1, -d + 0.4, "#FFFFFF");
    ext(C, WIN.x0 - 0.4, WIN.x1 + 0.4, WIN.y0 - 0.25, WIN.y0, -d - 0.1, -d + 0.8, "#FFFFFF");
    ext(C, WIN.x0 - 0.25, WIN.x0, WIN.y0, WIN.y1, -d - 0.1, -d + 0.4, "#FFFFFF");
    ext(C, WIN.x1, WIN.x1 + 0.25, WIN.y0, WIN.y1, -d - 0.1, -d + 0.4, "#FFFFFF");
    ext(C, (WIN.x0 + WIN.x1) / 2 - 0.1, (WIN.x0 + WIN.x1) / 2 + 0.1, WIN.y0, WIN.y1, -d - 0.05, -d + 0.35, "#FFFFFF");
    // rideaux
    ext(C, WIN.x0 - 0.9, WIN.x0 - 0.2, WIN.y0 - 0.2, WIN.y1 + 0.2, -d + 0.1, -d + 0.5, "#FF9AD0");
    ext(C, WIN.x1 + 0.2, WIN.x1 + 0.9, WIN.y0 - 0.2, WIN.y1 + 0.2, -d + 0.1, -d + 0.5, "#FF9AD0");
    // étoiles du papier peint
    for (let i = 0; i < 40; i++) {
      const x = -w + 0.2 + alea(i * 3) * (2 * w - 0.4);
      const y = 1.4 + alea(i * 5 + 1) * 5.6;
      if (x > WIN.x0 - 1.2 && x < WIN.x1 + 1.2 && y > WIN.y0 - 0.5) continue;
      ext(L, x - 0.14, x + 0.14, y - 0.14, y + 0.14, -d, -d + 0.05, "#FFE9A0", 1.2);
    }
    // lit de papa (tête à l'ouest) : cadre, matelas, tête de lit, oreiller, couette bleue repoussée
    const l = LIT_PAPA;
    ext(C, l.x0, l.x1, 0.4, 1.0, l.z0, l.z1, "#8A6A4E");
    ext(C, l.x0, l.x1, 1.0, l.matelas, l.z0 + 0.1, l.z1 - 0.1, "#F2EEFF");
    ext(C, l.x0, l.x0 + 0.35, 0.4, 3.8, l.z0, l.z1, "#8A6A4E");
    ext(C, l.x0 + 0.35, l.x0 + 1.9, l.matelas, l.matelas + 0.35, l.z0 + 0.45, l.z1 - 0.45, "#FFFFFF");
    ext(C, l.x1 - 0.25, l.x1, 0.4, 2.0, l.z0, l.z1, "#8A6A4E");
    ext(C, -5.4, l.x1 - 0.2, l.matelas, l.matelas + 0.55, l.z1 - 1.4, l.z1 + 0.15, "#6FB6F2");
    // lit du petit (coin nord-est) avec drap étoilé
    const m = LIT_PETIT;
    ext(C, m.x0, m.x1, 0.3, 0.8, m.z0, m.z1, "#9F7AE0");
    ext(C, m.x0, m.x1, 0.8, m.matelas, m.z0 + 0.1, m.z1 - 0.1, "#FFF6C8");
    ext(C, m.x1 - 0.3, m.x1, 0.3, 3.0, m.z0, m.z1, "#9F7AE0");
    ext(C, m.x0 + 0.2, m.x1 - 0.4, m.matelas, m.matelas + 0.3, m.z0 + 0.3, m.z1 - 0.3, "#FFC2E4");
    // table de nuit, veilleuse en forme d'étoile, armoire, coffre à jouets, poster de danseuse
    ext(C, -2.6, -1.0, 0, 1.8, -d + 0.1, -d + 1.7, "#FFFFFF");
    ext(L, -2.3, -1.3, 1.8, 2.6, -d + 0.4, -d + 1.4, "#FFE9A0", 1.3);
    ext(C, 5.0, 9.8, 0, 6.2, -d + 0.1, -d + 1.5, "#FFFFFF");
    ext(C, 5.0, 9.8, 0.2, 6.0, -d + 1.5, -d + 1.55, "#E0D4FF");
    ext(C, 7.3, 7.4, 0.2, 6.0, -d + 1.5, -d + 1.6, "#9FB0F2");
    ext(C, 5.0, 8.6, 0, 1.4, 2.8, 4.8, "#FFB4A0");
    ext(C, 5.0, 8.6, 1.4, 1.55, 2.8, 4.8, "#FFE0D6");
    ext(L, -9.9, -9.85, 3.8, 6.8, -7.2, -4.6, "#FFD4F0", 1.1);
    ext(C, -9.85, -9.8, 4.2, 6.4, -6.6, -5.2, "#FF5CB8");
    // dehors : la ville en fête vue par la fenêtre (silhouettes, faisceaux de scène)
    for (let i = 0; i < 30; i++) {
      const x = -60 + i * 4.3 + alea(i) * 2;
      const z = -d - 30 - alea(i + 11) * 40;
      const ww = 6 + alea(i + 3) * 6;
      const hh = 10 + alea(i + 5) * 26;
      ext(D, x - ww / 2, x + ww / 2, 0, hh, z - 4, z + 4, i % 2 ? "#3A2178" : "#2E1A66");
      for (let y = 3; y < hh - 2; y += 4) if (alea(i * 9 + y) < 0.5) ext(D, x - ww * 0.3, x + ww * 0.3, y, y + 1.4, z + 4, z + 4.1, COUL.vitres[Math.floor(alea(i + y) * 6)], 1.2);
    }
    ext(D, -150, 150, -0.5, 0, -150, -d - 4, "#1B0A3A");
  });
}

// ------------------------------------------------------------------ La salle de danse de Maya (SALLE)
export const SB = { w: 16, d: 14, h: 11 };
export const MIROIR = { x0: -13, x1: 13, y0: 0.9, y1: 9.8, z: -SB.d + 0.1 };
export const BOOMBOX: V3 = [3.6, 0, -6.6];
function salle(S: Batisseur, L: Batisseur, D: Batisseur, avecMiroir: boolean) {
  dans2([S, L, D], [0, 0, 0], 0, () => {
    const { w, d, h } = SB;
    // parquet : lames alternées
    ext(S, -w, w, -0.3, 0, -d, d, "#7A5436");
    for (let i = 0, z = -d; z < d; z += 0.95, i++) ext(S, -w, w, 0, 0.04, z, z + 0.9, i % 3 === 0 ? "#D6A972" : i % 3 === 1 ? "#CC9F68" : "#DDB27C");
    for (let i = 0; i < 24; i++) ext(S, -w + 1 + alea(i * 3) * 2 * (w - 1), -w + 1.4 + alea(i * 3) * 2 * (w - 1), 0.04, 0.05, -d + alea(i * 5) * 2 * d, -d + 0.04 + alea(i * 5) * 2 * d, "#B88A58");
    // plafond (face vers le bas) et dalles lumineuses
    S.quad([-w, h, -d], [-w, h, d], [w, h, d], [w, h, -d], "#F6EEF8");
    S.quad([-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d], "#F6EEF8");
    for (const x of [-9, 0, 9]) for (const z of [-7, 1, 8]) ext(L, x - 2.0, x + 2.0, h - 0.12, h - 0.04, z - 1.0, z + 1.0, "#FFF2DA", 1.2);
    // murs : ouest (barre), est (fenêtres), nord (miroir), sud (porte et affiches)
    ext(S, -w - 0.6, -w, 0, h, -d - 0.6, d + 0.6, "#E3D8EE");
    ext(S, -w, -w + 0.15, 0, 0.9, -d, d, "#8A6A55");
    ext(S, -w, w, 0, 0.9, d, d + 0.15, "#8A6A55");
    ext(S, -w - 0.6, w + 0.6, 0, h, d, d + 0.6, "#E6DCF0");
    ext(S, -w, w, h - 0.5, h, -d, -d + 0.4, "#FFFFFF");
    // est : trois grandes fenêtres sur la nuit disco (lueur colorée)
    ext(S, w, w + 0.6, 0, h, -d - 0.6, d + 0.6, "#E3D8EE");
    for (const z of [-8, 0, 8]) {
      ext(D, w + 0.05, w + 0.15, 2.2, 8.4, z - 2.4, z + 2.4, "#3A2178", 1.1);
      ext(L, w + 0.07, w + 0.2, 4.0, 8.2, z - 2.2, z - 0.4, COUL.magClair, 0.7);
      ext(L, w + 0.07, w + 0.2, 3.0, 5.5, z + 0.4, z + 2.2, COUL.turqClair, 0.6);
      ext(S, w - 0.3, w + 0.05, 2.0, 2.2, z - 2.6, z + 2.6, "#FFFFFF");
      ext(S, w - 0.3, w + 0.05, 8.4, 8.6, z - 2.6, z + 2.6, "#FFFFFF");
      ext(S, w - 0.3, w + 0.05, 2.2, 8.4, z - 2.6, z - 2.4, "#FFFFFF");
      ext(S, w - 0.3, w + 0.05, 2.2, 8.4, z + 2.4, z + 2.6, "#FFFFFF");
      ext(S, w - 0.45, w - 0.05, 2.2, 8.4, z - 0.05, z + 0.05, "#FFFFFF");
    }
    // barre de danse (ouest) : tube de bois et supports
    ext(S, -w + 0.1, -w + 0.55, 3.55, 3.8, -11, 11, "#B07A44");
    for (const z of [-10.5, -5, 0, 5, 10.5]) ext(S, -w + 0.1, -w + 0.45, 0.9, 3.55, z - 0.08, z + 0.08, "#7C5B3A");
    // affiches au sud, une porte, un sac, une bouteille, une serviette, une béquille appuyée au mur
    ext(S, -3.5, 3.5, 0, 7.4, d - 0.1, d, "#C9B0E8");
    ext(S, -3.0, 3.0, 0.1, 7.0, d - 0.12, d - 0.05, "#FFF8F0");
    ext(S, 6, 8.6, 3.4, 7.2, d - 0.1, d, "#FF9AD0");
    ext(S, -9.6, -7.0, 3.6, 7.0, d - 0.1, d, "#6CF2E6");
    ext(S, -7.5, -5.6, 0, 1.2, 3.4, 5.4, "#FF5CB8");
    ext(S, -7.5, -5.6, 1.2, 1.4, 3.4, 5.4, "#FFC2E4");
    S.cylindre([-4.6, 0, -3.0], 0.22, 1.1, "#6CF2E6", 8);
    ext(S, -6.4, -4.8, 0, 0.12, -6.0, -4.6, "#FFFFFF");
    S.boite([-12.6, 2.6, -2.6], [0.18, 5.6, 0.18], "#B07A44", [0.16, 0, 0.1]);
    S.boite([-12.2, 5.4, -2.6], [0.9, 0.16, 0.2], "#B07A44", [0, 0, 0.1]);
    // chaîne : la source de la musique (haut-parleur sur pied devant le miroir)
    const bx = BOOMBOX;
    ext(S, bx[0] - 1.3, bx[0] + 1.3, 0, 1.4, bx[2] - 0.55, bx[2] + 0.55, "#241A3A");
    ext(S, bx[0] - 1.3, bx[0] + 1.3, 1.4, 1.55, bx[2] - 0.55, bx[2] + 0.55, "#4B2FA0");
    ext(S, bx[0] - 0.4, bx[0] + 0.4, 1.55, 1.95, bx[2] - 0.12, bx[2] + 0.12, "#241A3A");
    disqueV(S, [bx[0] - 0.7, 0.72, bx[2] + 0.58], 0.4, 0.1, "#0D0A18", 14);
    disqueV(S, [bx[0] + 0.7, 0.72, bx[2] + 0.58], 0.4, 0.1, "#0D0A18", 14);
    ext(L, bx[0] - 0.3, bx[0] + 0.3, 1.0, 1.25, bx[2] + 0.55, bx[2] + 0.62, COUL.turqClair, 1.4);
    if (avecMiroir) {
      // cadre du grand miroir (nord) : montants et traverses ; la glace est dessinée par Decor
      const M = MIROIR;
      ext(S, M.x0 - 0.6, M.x1 + 0.6, M.y0 - 0.5, M.y0, -d, -d + 0.5, "#5B3A24");
      ext(S, M.x0 - 0.6, M.x1 + 0.6, M.y1, M.y1 + 0.5, -d, -d + 0.5, "#5B3A24");
      for (const x of [M.x0 - 0.6, -6.5, 0, 6.5, M.x1 + 0.1]) ext(S, x, x + 0.5, M.y0 - 0.5, M.y1 + 0.5, -d, -d + 0.5, "#5B3A24");
      ext(S, -w, M.x0 - 0.6, 0, h, -d, -d + 0.2, "#E3D8EE");
      ext(S, M.x1 + 0.6, w, 0, h, -d, -d + 0.2, "#E3D8EE");
      ext(S, M.x0, M.x1, 0, M.y0 - 0.5, -d, -d + 0.2, "#E3D8EE");
      ext(S, M.x0, M.x1, M.y1 + 0.5, h, -d, -d + 0.2, "#E3D8EE");
    }
  });
}

// ------------------------------------------------------------------ La vitre (dernier plan)
export const VITRE_W = { x0: -9, x1: 9, y0: 0, y1: 9 };
function vitre(Z: Batisseur, L: Batisseur) {
  // côté ville (z < 0, local) : damier ; côté salle (z > 0) : parquet
  for (let i = -5; i < 6; i++)
    for (let j = 0; j < 8; j++) {
      const cx = i * CASE;
      const cz = -(j + 0.5) * CASE;
      Z.boite([cx, 0.02, cz], [CASE - 0.1, 0.12, CASE - 0.1], (i + j) % 2 ? COUL.mag : COUL.turq);
    }
  for (let i = 0, z = 0; z < 20; z += 0.95, i++) ext(Z, -14, 14, 0, 0.1, z + 0.02, z + 0.9, i % 3 === 0 ? "#D6A972" : i % 3 === 1 ? "#CC9F68" : "#DDB27C");
  ext(Z, -14, 14, -0.3, 0, -20, 20, "#2A1560");
  // montants du cadre de la vitre, petits socles lumineux
  const V = VITRE_W;
  ext(Z, V.x0 - 0.6, V.x0, 0, V.y1 + 0.6, -0.35, 0.35, "#4B2FA0");
  ext(Z, V.x1, V.x1 + 0.6, 0, V.y1 + 0.6, -0.35, 0.35, "#4B2FA0");
  ext(Z, V.x0 - 0.6, V.x1 + 0.6, V.y1, V.y1 + 0.6, -0.35, 0.35, "#4B2FA0");
  ext(L, V.x0 - 0.1, V.x0 + 0.02, 0.2, V.y1, -0.45, -0.38, COUL.magClair, 1.4);
  ext(L, V.x1 - 0.02, V.x1 + 0.1, 0.2, V.y1, -0.45, -0.38, COUL.turqClair, 1.4);
  // fonds : à gauche (ville) les guirlandes et immeubles lointains ; à droite (salle) le mur chaud
  for (let i = 0; i < 14; i++) {
    const x = -34 + i * 5.2;
    const hh = 12 + alea(i + 3) * 22;
    ext(Z, x - 2.2, x + 2.2, 0, hh, -26, -22, i % 2 ? "#3A2178" : "#2E1A66");
    for (let y = 3; y < hh - 2; y += 3.4) if (alea(i * 7 + y) < 0.6) ext(L, x - 1.4, x + 1.4, y, y + 1.3, -21.9, -21.8, COUL.vitres[Math.floor(alea(i + y) * 6)], 1.2);
  }
  ext(Z, -30, 30, 0, 20, 17, 18, "#E8DEF2");
  ext(Z, -30, 30, 0, 1.0, 16.8, 17.1, "#8A6A55");
  ext(Z, -14, -13.6, 3.55, 3.8, 0, 17, "#B07A44");
  ext(L, -9, 9, 18, 18.3, 16.0, 16.6, "#FFF2DA", 1.3);
}

// ------------------------------------------------------------------ Construction
export type ZonesDansemiroir = {
  solA: THREE.BufferGeometry;
  solB: THREE.BufferGeometry;
  ville: THREE.BufferGeometry;
  villeLum: THREE.BufferGeometry;
  chambre: THREE.BufferGeometry;
  chambreLum: THREE.BufferGeometry;
  dehors: THREE.BufferGeometry;
  salle: THREE.BufferGeometry;
  salleLum: THREE.BufferGeometry;
  salleDehors: THREE.BufferGeometry;
  salleNue: THREE.BufferGeometry;
  salleNueLum: THREE.BufferGeometry;
  salleNueDehors: THREE.BufferGeometry;
  vitre: THREE.BufferGeometry;
  vitreLum: THREE.BufferGeometry;
  donnees: DonneesVille;
  ampoulesGeo: THREE.BufferGeometry[];
};
export function construireDansemiroir(): ZonesDansemiroir {
  const sA = new Batisseur(false);
  const sB = new Batisseur(false);
  const V = new Batisseur(false);
  const VL = new Batisseur(false);
  const donnees = ville(sA, sB, V, VL);
  const C = new Batisseur(true);
  const CL = new Batisseur(false);
  const CD = new Batisseur(false);
  chambre(C, CL, CD);
  const S = new Batisseur(true);
  const SL = new Batisseur(false);
  const SD = new Batisseur(false);
  salle(S, SL, SD, true);
  const N = new Batisseur(true);
  const NL = new Batisseur(false);
  const ND = new Batisseur(false);
  salle(N, NL, ND, false);
  const Z = new Batisseur(false);
  const ZL = new Batisseur(false);
  vitre(Z, ZL);
  // ampoules : deux jeux (k = 0 ou 1), un point par ampoule, couleur par sommet
  const ampoulesGeo = [0, 1].map((k) => {
    const liste = donnees.ampoules.filter((a) => a.k === k);
    const pos = new Float32Array(liste.length * 3);
    const col = new Float32Array(liste.length * 3);
    liste.forEach((a, i) => {
      pos.set(a.p, i * 3);
      const c = new THREE.Color(a.c);
      col.set([c.r, c.g, c.b], i * 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  });
  return {
    solA: sA.construire(),
    solB: sB.construire(),
    ville: V.construire(),
    villeLum: VL.construire(),
    chambre: C.construire(),
    chambreLum: CL.construire(),
    dehors: CD.construire(),
    salle: S.construire(),
    salleLum: SL.construire(),
    salleDehors: SD.construire(),
    salleNue: N.construire(),
    salleNueLum: NL.construire(),
    salleNueDehors: ND.construire(),
    vitre: Z.construire(),
    vitreLum: ZL.construire(),
    donnees,
    ampoulesGeo,
  };
}
export { SALLE, VITRE };
