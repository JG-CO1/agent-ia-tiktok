/**
 * Lieu « olympique » — textures dessinées au canevas (aucune image externe) : textes sobres du tableau d'affichage (titre, « 8 – 0 », « +44 »), années des deux médailles.
 * Seuls textes autorisés : chiffres et libellés factuels tirés du récit (années, nom de ville).
 */
import * as THREE from "three";
import { POLICE, rr, texture } from "./outils";

/** Texte centré (contour sombre) sur fond transparent. */
function texte(cle: string, lignes: Array<{ t: string; taille: number; couleur: string; y: number; espace?: number }>, w = 1024, h = 512): THREE.CanvasTexture {
  return texture(cle, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    for (const l of lignes) {
      c.font = `900 ${l.taille}px ${POLICE}`;
      if (l.espace !== undefined) (c as unknown as { letterSpacing: string }).letterSpacing = `${l.espace}px`;
      c.lineWidth = Math.max(4, l.taille * 0.08);
      c.strokeStyle = "rgba(0,0,0,0.55)";
      c.strokeText(l.t, w / 2, l.y);
      c.fillStyle = l.couleur;
      c.fillText(l.t, w / 2, l.y);
      if (l.espace !== undefined) (c as unknown as { letterSpacing: string }).letterSpacing = "0px";
    }
  });
}

/** Face du tableau : fond sombre à liseré doré (sans texte). */
export const texFondTableau = () =>
  texture("olym-fond", 1024, 480, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, "#101A44");
    g.addColorStop(1, "#070B24");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 480);
    c.strokeStyle = "#E5B53A";
    c.lineWidth = 10;
    rr(c, 14, 14, 996, 452, 26);
    c.stroke();
    c.strokeStyle = "rgba(229,181,58,0.35)";
    c.lineWidth = 3;
    rr(c, 32, 32, 960, 416, 18);
    c.stroke();
  });
export const texTitreVille = () => texte("olym-titre", [{ t: "BARCELONE", taille: 150, couleur: "#FFFFFF", y: 170, espace: 6 }, { t: "1992", taille: 190, couleur: "#FFD54A", y: 340 }], 1024, 480);
export const texHuitZero = () => texte("olym-80", [{ t: "8 – 0", taille: 250, couleur: "#7CF29A", y: 256 }], 1024, 512);
export const texPlus44 = () => texte("olym-p44", [{ t: "+44", taille: 280, couleur: "#FFD54A", y: 256 }], 1024, 512);
export const texEcartMoyen = () => texte("olym-ecart", [{ t: "POINTS D'ÉCART EN MOYENNE", taille: 70, couleur: "#FFFFFF", y: 70, espace: 2 }], 1400, 140);
/** Année gravée sur la face d'une médaille (fond transparent : s'applique à un disque doré). */
export const texAnneeMedaille = (annee: string) =>
  texture(`olym-medaille-${annee}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 150px ${POLICE}`;
    c.lineWidth = 8;
    c.strokeStyle = "rgba(255,246,200,0.8)";
    c.strokeText(annee, 256, 262);
    c.fillStyle = "#8A5A12";
    c.fillText(annee, 256, 262);
    c.strokeStyle = "#8A5A12";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(256, 256, 218, 0, Math.PI * 2);
    c.stroke();
  });
/** Étiquette d'année sous une médaille (texte clair sur fond transparent). */
export const texAnneeEtiquette = (annee: string) => texte(`olym-etiq-${annee}`, [{ t: annee, taille: 190, couleur: "#FFD54A", y: 140 }], 640, 280);
