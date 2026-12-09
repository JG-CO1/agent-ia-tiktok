/**
 * Lieu « trophees » — textures dessinées au canevas (aucune image externe).
 * Seuls textes autorisés : chiffres et libellés factuels PRONONCÉS dans le récit (années, numéros de rang 1 / 2 / 3, nombres du palmarès, « Hall of Fame », la question finale).
 * Aucun nom de joueur ni d'équipe, aucun logo.
 */
import * as THREE from "three";
import { POLICE, rr, texture } from "./outils";

type Ligne = { t: string; taille: number; couleur: string; y: number; espace?: number };
/** Texte centré (contour sombre) sur fond transparent. */
function texte(cle: string, lignes: Ligne[], w: number, h: number): THREE.CanvasTexture {
  return texture(cle, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    for (const l of lignes) {
      c.font = `900 ${l.taille}px ${POLICE}`;
      const ls = c as unknown as { letterSpacing: string };
      if (l.espace !== undefined) ls.letterSpacing = `${l.espace}px`;
      c.lineWidth = Math.max(5, l.taille * 0.09);
      c.strokeStyle = "rgba(0,0,0,0.6)";
      c.strokeText(l.t, w / 2, l.y);
      c.fillStyle = l.couleur;
      c.fillText(l.t, w / 2, l.y);
      if (l.espace !== undefined) ls.letterSpacing = "0px";
    }
  });
}

// ------------------------------------------------------------------ Draft 1984
/** Grand panneau du fond de scène : « DRAFT » et l'année. */
export const texPanneauDraft = () => texte("tro-draft", [{ t: "DRAFT", taille: 150, couleur: "#FFFFFF", y: 140, espace: 14 }, { t: "1984", taille: 260, couleur: "#FFD54A", y: 340 }], 1024, 512);
/** Plaque d'un pupitre : chiffre 1, 2 ou 3 (le « 3 » s'allume dans Decor). `allume` = doré, sinon éteint. */
export const texPlaque = (n: number, allume: boolean) =>
  texture(`tro-plaque-${n}-${allume ? 1 : 0}`, 256, 256, (c) => {
    c.fillStyle = allume ? "#F5C940" : "#1A2048";
    rr(c, 8, 8, 240, 240, 34);
    c.fill();
    c.lineWidth = 10;
    c.strokeStyle = allume ? "#FFF2B8" : "#59607E";
    rr(c, 8, 8, 240, 240, 34);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 190px ${POLICE}`;
    c.fillStyle = allume ? "#5A3A06" : "#8E96B8";
    c.fillText(String(n), 128, 140);
  });

// ------------------------------------------------------------------ Palmarès : cartes du panneau (nombres réellement prononcés)
export type Carte = "pal" | "titres" | "mvpf" | "mvps" | "marq" | "allstar" | "def" | "moy";
export const CARTES: Carte[] = ["pal", "titres", "mvpf", "mvps", "marq", "allstar", "def", "moy"];
const TXT: Record<Exclude<Carte, "pal">, { n: string; l1: string; l2?: string; bas?: string }> = {
  titres: { n: "6", l1: "CHAMPIONNATS NBA" },
  mvpf: { n: "6", l1: "TROPHÉES DE MVP", l2: "DES FINALES" },
  mvps: { n: "5", l1: "TROPHÉES DE MVP", l2: "DE SAISON RÉGULIÈRE" },
  marq: { n: "10", l1: "TITRES DE", l2: "MEILLEUR MARQUEUR" },
  allstar: { n: "14", l1: "SÉLECTIONS AU", l2: "ALL-STAR GAME" },
  def: { n: "1", l1: "TITRE DE MEILLEUR", l2: "DÉFENSEUR DE L'ANNÉE" },
  moy: { n: "30,1", l1: "POINTS PAR MATCH", l2: "EN SAISON RÉGULIÈRE", bas: "LA PLUS ÉLEVÉE DE L'HISTOIRE DE LA NBA" },
};
/** Carte du panneau (1536×864) : fond marine sobre, liseré doré, grand nombre doré, libellé blanc. */
export const texCarte = (k: Carte) =>
  texture(`tro-carte-${k}`, 1536, 864, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 864);
    g.addColorStop(0, "#111B4A");
    g.addColorStop(1, "#070B26");
    c.fillStyle = g;
    c.fillRect(0, 0, 1536, 864);
    c.strokeStyle = "#E5B53A";
    c.lineWidth = 12;
    rr(c, 22, 22, 1492, 820, 34);
    c.stroke();
    c.strokeStyle = "rgba(229,181,58,0.35)";
    c.lineWidth = 4;
    rr(c, 46, 46, 1444, 772, 22);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    const ls = c as unknown as { letterSpacing: string };
    if (k === "pal") {
      c.font = `900 210px ${POLICE}`;
      ls.letterSpacing = "16px";
      c.fillStyle = "#FFD54A";
      c.fillText("PALMARÈS", 768, 432);
      ls.letterSpacing = "0px";
      return;
    }
    const d = TXT[k];
    const gros = d.n.length > 2 ? 400 : 470;
    c.font = `900 ${gros}px ${POLICE}`;
    c.lineWidth = 16;
    c.strokeStyle = "rgba(60,36,0,0.85)";
    c.strokeText(d.n, 768, d.l2 ? 255 : 300);
    c.fillStyle = "#FFD54A";
    c.fillText(d.n, 768, d.l2 ? 255 : 300);
    c.fillStyle = "#FFFFFF";
    c.font = `900 104px ${POLICE}`;
    c.fillText(d.l1, 768, d.l2 ? 540 : 590);
    if (d.l2) c.fillText(d.l2, 768, 650);
    if (d.bas) {
      c.font = `800 52px ${POLICE}`;
      c.fillStyle = "#C9D2FF";
      c.fillText(d.bas, 768, 760);
    }
  });

// ------------------------------------------------------------------ Hall of Fame 2009
/** Bandeau doré au-dessus de la scène : « HALL OF FAME » et « 2009 ». */
export const texBandeauHof = () => texte("tro-hof", [{ t: "HALL OF FAME", taille: 170, couleur: "#FFE08A", y: 150, espace: 10 }, { t: "2009", taille: 250, couleur: "#FFFFFF", y: 360 }], 1536, 512);

// ------------------------------------------------------------------ Dernier plan : question et trois années
export const texQuestion = () =>
  texte("tro-question", [{ t: "QUEL EST SON MOMENT", taille: 112, couleur: "#FFFFFF", y: 160, espace: 4 }, { t: "LE PLUS IMPRESSIONNANT ?", taille: 112, couleur: "#FFD54A", y: 370, espace: 4 }], 2048, 540);
export const texAnnee = (a: string) => texte(`tro-annee-${a}`, [{ t: a, taille: 250, couleur: "#FFFFFF", y: 160 }], 768, 320);
export const texPoint = () => texte("tro-point", [{ t: "·", taille: 260, couleur: "#FFD54A", y: 160 }], 256, 320);
/** Voile sombre doux (dégradé vertical symétrique, bords transparents) derrière la question finale. */
export const texVoile = () =>
  texture("tro-voile", 8, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(4,6,20,0)");
    g.addColorStop(0.2, "rgba(4,6,20,0.62)");
    g.addColorStop(0.8, "rgba(4,6,20,0.62)");
    g.addColorStop(1, "rgba(4,6,20,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
