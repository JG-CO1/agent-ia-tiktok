/**
 * LA GRANDE PORTE DE L'UNIVERSITÉ (chapitre 1, « c'est non ») — dessin isolé, à réutiliser TEL QUEL à la fin du film (lieu `lumiere` : la petite Maria
 * la pousse, et derrière son nom est écrit partout). PUR (aucun DOM sauf les textures). Aucune dépendance vers le reste du lieu `varsovie`.
 *
 * REPÈRE : la façade est dans le plan z = 0, la rue du côté +z, le hall du côté −z ; le milieu de la porte est en x = 0.
 *   - parvis (haut des marches) : y = `PORTE.seuil` (0,6), de z = 0 à z = 2,6 ; trois marches jusqu'à la rue (y = 0) à z = 3,6.
 *   - hauteur du sol pour `suit` / `plante` : `solPorte(x, z)`.
 *   - ouverture libre : 5,2 u de large (2 × `PORTE.l`), 9 u de haut (`PORTE.h`) : trois fois un adulte, quatre fois et demie la petite Maria (éch. 0,72).
 *
 * EMPLOI (exemple pour `lumiere`) :
 *   fixe   : `facade(L, { lum: 0.6 })` puis, si on voit derrière, `hall(L)` — ou votre propre « derrière » (mur de noms à z ≤ −3).
 *   mobile : `battants(L, k)` avec k = 0 (fermée) → 1 (grande ouverte, battants vers l'intérieur, 85°).
 *   Maria pousse : elle regarde vers −z (ry = π), pieds en `placePousse(k)` ; mains avec `saisir(p, ry, ech, pose, mainsPousse(k, ech))`.
 *   Un seul battant bouge si on donne `[kGauche, kDroit]` au lieu de k.
 *   lumière : rien n'est allumé ici ; mettre une lampe chaude derrière (ex. p = [0, 4, −3.5], c "#FFD9A0") pour le rai qui s'élargit.
 */
import type * as THREE from "three";
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { POLICE, ecrire, texture, user } from "../../../atelier/toile";
import { PI, pt, tr, type M4, type V3 } from "../../../fleurs/poses";

export const PORTE = { /** largeur d'un battant */ l: 2.6, /** hauteur de l'ouverture */ h: 9, /** hauteur du parvis */ seuil: 0.6, /** profondeur du parvis */ parvis: 2.6, /** angle maximal */ max: 1.48, ep: 0.34 };
/** Hauteur du sol : rue 0, trois marches de 0,2, parvis et hall à 0,6. */
export const solPorte = (x: number, z: number): number => {
  if (Math.abs(x) > 6.2) return 0;
  return z <= 2.6 ? 0.6 : z <= 3.1 ? 0.4 : z <= 3.6 ? 0.2 : 0;
};
const PIERRE = "#B9AE9C", CLAIR = "#CDC3B1", SOMBRE = "#8E8474", BOIS = "#5A3520", BOIS2 = "#6E4329", FER = "#2C2A2C", LAITON = "#C09A4A";

/** Inscription gravée du linteau : texte court, lettres creusées dans la pierre. */
export const texLinteau = (mot = "UNIVERSITÉ"): THREE.CanvasTexture => texture(`curie-linteau|${mot}`, 1024, 128, (c) => {
  c.fillStyle = "#C4B9A6"; c.fillRect(0, 0, 1024, 128);
  user(c, 1024, 128, 5, 0.7);
  const lettre = (dx: number, coul: string) => ecrire(c, mot.split("").join(" "), 512 + dx, 68 + dx, 940, 92, coul, undefined, POLICE);
  lettre(3, "#E6DCC8"); lettre(0, "#4A4034");
});

const axe = (cote: -1 | 1, k: number): M4 => tr(null, [cote * PORTE.l, PORTE.seuil, 0], [0, -cote * PORTE.max * k, 0]);
const deux = (k: number | [number, number]): [number, number] => (typeof k === "number" ? [k, k] : k);
/** Les deux battants, k = 0 fermée … 1 ouverte (vers l'intérieur). À mettre dans `mobile` : ils sont solides (nom « battant »). */
export function battants(L: ListeO, k: number | [number, number]): void {
  const q = deux(k), { l, h, ep } = PORTE;
  ([-1, 1] as const).forEach((s, i) => {
    const M = axe(s, q[i]), x = (u: number) => -s * u; // u = distance à la charnière
    bx(L, [x(l / 2), h / 2 + 0.01, -ep / 2], [l - 0.02, h - 0.04, ep], BOIS, "bois", undefined, M, undefined, "battant");
    for (const f of [0, 1]) { // les deux faces : rue (f = 0) et hall (f = 1)
      const z = f ? -ep - 0.03 : 0.03, d = f ? -1 : 1;
      for (const [y0, y1] of [[0.55, 2.35], [2.75, 5.35], [5.75, 8.5]]) {
        bx(L, [x(l / 2), (y0 + y1) / 2, z], [l * 0.74, y1 - y0, 0.07], BOIS2, "bois", undefined, M, undefined, false);
        bx(L, [x(l / 2), (y0 + y1) / 2, z + d * 0.04], [l * 0.54, y1 - y0 - 0.42, 0.06], BOIS, "bois", undefined, M, undefined, false);
        for (const a of [-1, 1]) { bx(L, [x(l / 2) + a * l * 0.37, (y0 + y1) / 2, z + d * 0.03], [0.07, y1 - y0 + 0.07, 0.08], "#7E5236", "bois", undefined, M, undefined, false); bx(L, [x(l / 2), a > 0 ? y1 : y0, z + d * 0.03], [l * 0.78, 0.07, 0.08], "#7E5236", "bois", undefined, M, undefined, false); }
      }
      for (const y of [0.3, 2.55, 5.55, 8.72]) { // pentures de fer et leurs clous
        bx(L, [x(l * 0.46), y, z + d * 0.03], [l * 0.9, 0.17, 0.06], FER, "metal", undefined, M, undefined, false);
        for (let n = 0; n < 7; n++) sp(L, [x(0.2 + n * 0.34), y, z + d * 0.07], [0.09, 0.09, 0.07], "#4A4648", "metal", undefined, M);
      }
      // plaque et gros anneau de laiton, à hauteur d'adulte
      bx(L, [x(l - 0.34), 2.02, z + d * 0.05], [0.34, 0.7, 0.05], LAITON, "metal", undefined, M, undefined, false);
      sp(L, [x(l - 0.34), 2.2, z + d * 0.12], [0.16, 0.16, 0.16], LAITON, "metal", undefined, M);
      for (let n = 0; n < 10; n++) { const a = (n * 2 * PI) / 10; bx(L, [x(l - 0.34) + Math.sin(a) * 0.17, 2.0 + Math.cos(a) * 0.17, z + d * 0.14], [0.115, 0.05, 0.05], LAITON, "metal", [0, 0, -a], M, undefined, false); }
    }
    bx(L, [x(l - 0.03), h / 2, 0.04], [0.12, h - 0.1, 0.12], "#7E5236", "bois", undefined, M, undefined, false); // battement central
  });
}
/** Point du monde sur la face rue d'un battant, à `u` de la charnière (0..2,6) et à la hauteur `y` au-dessus du parvis. */
export const surBattant = (cote: -1 | 1, k: number, u: number, y: number): V3 => pt(axe(cote, k), [-cote * u, y, 0.09]);
/** Où poser les pieds de quelqu'un qui pousse les deux battants au milieu (il regarde vers −z, `ry` = π). */
export const placePousse = (k: number, ech = 0.72): V3 => [0, PORTE.seuil, surBattant(1, k, PORTE.l - 0.55, 1)[2] + 0.62 * ech + 0.12];
/** Points à saisir : main gauche sur un battant, main droite sur l'autre (repère du personnage tourné de π : sa gauche est vers −x). */
export const mainsPousse = (k: number, ech = 0.72): { g: V3; d: V3 } => ({ g: surBattant(-1, k, PORTE.l - 0.45, 1.95 * ech), d: surBattant(1, k, PORTE.l - 0.45, 1.95 * ech) });

export type OptFacade = { /** fenêtres : 0 éteintes … 1 allumées */ lum?: number; /** neige sur les corniches et les marches */ neige?: boolean; /** texture du linteau (ratio 8 : 1) ; null = pierre nue */ linteau?: THREE.Texture | null; /** couleur du sol de la rue */ rue?: string };
/** Façade, colonnes, fronton, marches et rue. Fixe : à mettre dans `fixe`. */
export function facade(L: ListeO, o: OptFacade = {}): void {
  const { l, h, seuil: s } = PORTE, H = 15.5, W = 16, blanc = "#D3DCEA";
  const B = (p: V3, t: V3, c: string, k: Parameters<typeof bx>[4] = "pierre", r?: V3, nom: string | false = false) => bx(L, p, t, c, k, r, null, undefined, nom);
  B([0, -0.15, 13], [44, 0.3, 26], o.rue ?? "#8E96A6", o.neige ? "neige" : "pave", undefined, "sol");
  // parvis et marches
  B([0, s / 2, 1.3], [12.4, s, 2.6], SOMBRE, "pierre", undefined, "parvis"); B([0, 0.2, 2.85], [12.4, 0.4, 0.5], CLAIR, "pierre", undefined, "marche"); B([0, 0.1, 3.35], [12.4, 0.2, 0.5], CLAIR, "pierre", undefined, "marche");
  for (const i of [-1, 0, 1]) B([i * 4.14, s - 0.03, 2.58], [4.15, 0.08, 0.1], CLAIR);
  // murs autour de l'ouverture
  for (const q of [-1, 1]) {
    B([q * (l + (W - l) / 2 + 0.0), H / 2, -0.5], [W - l, H, 1.0], PIERRE, "pierre", undefined, "facade");
    B([q * (l + (W - l) / 2), 0.7, 0.05], [W - l, 1.4, 0.2], SOMBRE);
    // montants moulurés de la porte
    B([q * (l + 0.24), s + h / 2, 0.12], [0.5, h, 0.34], CLAIR, "pierre", undefined, "montant"); B([q * (l + 0.56), s + h / 2, 0.04], [0.2, h + 0.3, 0.2], SOMBRE);
    // colonnes engagées : base, fût cannelé, chapiteau
    for (const x of [4.15, 7.3]) {
      B([q * x, s + 0.32, 0.55], [1.36, 0.64, 1.1], CLAIR, "pierre", undefined, "socle"); cy(L, [q * x, s + 0.78, 0.5], [1.22, 0.3, 1.22], CLAIR, "pierre", undefined, null, undefined, false);
      cy(L, [q * x, s + 5.4, 0.5], [0.96, 9.2, 0.96], CLAIR, "pierre", undefined, null, undefined, "colonne");
      for (let n = 0; n < 7; n++) { const a = -1.3 + n * 0.433; B([q * x + Math.sin(a) * 0.48, s + 5.4, 0.5 + Math.cos(a) * 0.48], [0.07, 8.9, 0.05], SOMBRE, "pierre", [0, a, 0]); }
      cy(L, [q * x, s + 10.1, 0.5], [1.16, 0.26, 1.16], CLAIR, "pierre", undefined, null, undefined, false); B([q * x, s + 10.4, 0.5], [1.5, 0.36, 1.3], CLAIR);
      for (const e of [-1, 1]) cy(L, [q * x + e * 0.56, s + 10.12, 1.05], [0.42, 0.2, 0.42], CLAIR, "pierre", [PI / 2, 0, 0], null, undefined, false);
    }
    // hautes fenêtres à croisillons
    for (const x of [5.75, 9.6]) for (const [y, t] of [[4.4, 3.6], [9.6, 2.6]]) {
      const on = o.lum ?? 0;
      B([q * x, y, 0.02], [1.7, t + 0.4, 0.14], CLAIR);
      bx(L, [q * x, y, 0.08], [1.3, t, 0.06], on > 0.05 ? "#FFC878" : "#46536A", on > 0.05 ? "lum" : "lisse", undefined, null, 0.35 + 0.6 * on, false);
      for (const d of [-0.33, 0, 0.33]) B([q * x + d, y, 0.13], [0.06, t, 0.05], "#EAE2D2", "bois");
      for (let n = 1; n < 4; n++) B([q * x, y - t / 2 + (n * t) / 4, 0.13], [1.3, 0.06, 0.05], "#EAE2D2", "bois");
      B([q * x, y - t / 2 - 0.28, 0.2], [1.9, 0.18, 0.4], CLAIR); if (o.neige) B([q * x, y - t / 2 - 0.15, 0.22], [1.8, 0.1, 0.38], blanc, "neige");
    }
    // lanternes de part et d'autre
    tube(L, [q * 3.35, s + 5.0, 0.2], [q * 3.35, s + 5.2, 0.9], 0.08, FER, "metal"); bx(L, [q * 3.35, s + 4.7, 0.9], [0.36, 0.56, 0.36], "#FFD488", "lum", undefined, null, 0.55 + 0.6 * (o.lum ?? 0), false); B([q * 3.35, s + 5.04, 0.9], [0.48, 0.12, 0.48], FER, "metal"); B([q * 3.35, s + 4.4, 0.9], [0.44, 0.08, 0.44], FER, "metal");
  }
  // au-dessus de la porte : linteau gravé, arc à rayons, entablement, fronton
  B([0, s + h + (H - h) / 2 - s / 2, -0.5], [2 * l + 0.02, H - h - s, 1.0], PIERRE, "pierre", undefined, "facade");
  B([0, s + h + 0.2, 0.16], [2 * l + 1.3, 0.42, 0.42], CLAIR); B([0, s + h + 0.98, 0.1], [2 * l + 1.0, 1.1, 0.3], CLAIR); B([0, s + h + 1.62, 0.2], [2 * l + 1.5, 0.2, 0.5], SOMBRE);
  if (o.linteau !== null) pq(L, [0, s + h + 0.98, 0.27], [2 * l + 0.6, (2 * l + 0.6) / 8], o.linteau ?? texLinteau(), { rug: 0.95 });
  B([0, 12.0, 0.35], [2 * W, 0.7, 1.5], CLAIR); B([0, 12.5, 0.5], [2 * W + 0.4, 0.3, 1.9], SOMBRE); for (let n = -14; n <= 14; n++) B([n * 0.62, 11.52, 1.0], [0.3, 0.26, 0.24], CLAIR);
  for (let n = 0; n < 7; n++) B([0, 12.85 + n * 0.42, 0.35], [18 - n * 2.5, 0.42, 1.2], n % 2 ? PIERRE : CLAIR);
  for (const q of [-1, 1]) B([q * 4.6, 14.25, 0.6], [10.0, 0.34, 1.7], SOMBRE, "pierre", [0, 0, -q * 0.325]);
  if (o.neige) { B([0, 12.72, 0.55], [2 * W + 0.3, 0.16, 1.8], blanc, "neige"); for (const q of [-1, 1]) { B([q * 4.6, 14.5, 0.6], [9.8, 0.2, 1.66], blanc, "neige", [0, 0, -q * 0.325]); B([q * 4.75, s + 0.03, 1.6], [2.6, 0.08, 1.8], blanc, "neige"); B([q * 4.9, 0.43, 2.86], [2.4, 0.07, 0.46], blanc, "neige"); B([q * 4.9, 0.23, 3.36], [2.4, 0.07, 0.46], blanc, "neige"); } }
}
/** Le hall derrière la porte (dallage, colonnes, grand escalier au fond). Le sol est au niveau du parvis. À omettre si vous dessinez votre propre « derrière ». */
export function hall(L: ListeO): void {
  const s = PORTE.seuil, B = (p: V3, t: V3, c: string, k: Parameters<typeof bx>[4] = "pierre", nom: string | false = false) => bx(L, p, t, c, k, undefined, null, undefined, nom);
  B([0, s - 0.15, -8], [16, 0.3, 14], "#A89C88", "carrelage", "sol"); for (let i = 0; i < 5; i++) B([0, s + 0.006, -2 - i * 2.4], [2.6, 0.012, 1.7], "#7A3E3A", "laine");
  for (const q of [-1, 1]) { B([q * 7.8, 6.5, -8], [0.4, 13, 14], "#A3937C", "platre", "mur"); for (let i = 0; i < 4; i++) { cy(L, [q * 4.4, s + 5, -3.2 - i * 3], [0.9, 10, 0.9], "#C9BDA8", "pierre", undefined, null, undefined, "colonne"); B([q * 4.4, s + 0.3, -3.2 - i * 3], [1.3, 0.6, 1.3], "#A89C88", "pierre", "socle"); } }
  B([0, 6.5, -15], [16, 13, 0.4], "#97876F", "platre", "mur"); for (let i = 0; i < 6; i++) B([0, s + 0.15 + i * 0.3, -11.4 - i * 0.5], [6.4, 0.3, 0.6], "#BDB19C", "pierre", "marche");
  bx(L, [0, 7.4, -14.7], [3.4, 4.6, 0.1], "#FFDFA8", "lum", undefined, null, 0.9, false); for (const x of [-0.85, 0, 0.85]) B([x, 7.4, -14.6], [0.1, 4.6, 0.1], "#6A5A44", "bois"); for (let i = 0; i < 4; i++) B([0, 5.9 + i * 1.05, -14.6], [3.4, 0.09, 0.1], "#6A5A44", "bois");
}
