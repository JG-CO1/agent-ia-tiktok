/** « Sapin » — textures dessinées (canevas, aucune image externe, aucun logo) : tickets du tirage, papier peint, cadran, éphéméride, étiquettes, reflets. Texte mesuré. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
import { texVisage, type VisageSpec } from "../rires/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Ticket du tirage au sort, écrit au feutre. */
export const texTicket = (nom = "KENZA", g = 0): THREE.CanvasTexture =>
  texture(`sa-tic|${nom}|${g}`, 512, 224, (c) => {
    c.fillStyle = ["#FFFFFF", "#FFF6DC", "#F4FAFF"][g % 3]; c.fillRect(0, 0, 512, 224);
    c.strokeStyle = "rgba(90,70,60,0.25)"; c.lineWidth = 5; c.beginPath(); c.moveTo(256, 0); c.lineTo(256, 224); c.stroke();
    c.save(); c.translate(256, 118); c.rotate(-0.03 + 0.05 * al(g)); ecrire(c, nom, 0, 0, 440, 158, ["#C81E3A", "#1E3A8A", "#1A1A22"][g % 3], undefined, MAIN); c.restore();
  });
/** Papier peint rétro : fond framboise, losanges et petites étoiles crème (répété). */
export const texPapierPeint = (fond: string, c1: string, c2: string, rep: [number, number]): THREE.CanvasTexture =>
  texture(`sa-pp|${fond}|${c1}|${c2}`, 256, 256, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, 256, 256);
    const los = (x: number, y: number, a: number, b: number, k: string) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, y - b); c.lineTo(x + a, y); c.lineTo(x, y + b); c.lineTo(x - a, y); c.closePath(); c.fill(); };
    for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) { los(x, y, 74, 96, c1); los(x, y, 48, 64, fond); los(x, y, 22, 32, c2); }
    for (const [x, y] of [[128, 0], [128, 256], [0, 128], [256, 128]]) for (let k = 0; k < 4; k++) { c.save(); c.translate(x, y); c.rotate((k * Math.PI) / 4); c.fillStyle = c2; c.fillRect(-3, -17, 6, 34); c.restore(); }
  }, rep);
/** Étiquette de cadeau. */
export const texNom = (nom: string, fond = "#FFFFFF", encre = "#B01E34"): THREE.CanvasTexture =>
  texture(`sa-nom|${nom}|${fond}`, 512, 256, (c) => {
    c.fillStyle = fond; rr(c, 6, 6, 500, 244, 34); c.fill(); c.strokeStyle = encre; c.lineWidth = 12; rr(c, 14, 14, 484, 228, 30); c.stroke();
    c.fillStyle = "rgba(60,40,40,0.55)"; ecrire(c, "POUR", 256, 66, 300, 50, "#6A5A58"); ecrire(c, nom, 256, 154, 430, 112, encre, undefined, MAIN);
  });
/** Cadran d'horloge (aiguilles en volume). */
export const texCadran = (): THREE.CanvasTexture =>
  texture("sa-cad", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); c.fillStyle = "#FFF7E4"; c.beginPath(); c.arc(256, 256, 250, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#8A5A2A"; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 240, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, l = i % 5 ? 12 : 26; c.strokeStyle = "#2A1E22"; c.lineWidth = i % 5 ? 4 : 9; c.beginPath(); c.moveTo(256 + Math.sin(a) * 228, 256 - Math.cos(a) * 228); c.lineTo(256 + Math.sin(a) * (228 - l), 256 - Math.cos(a) * (228 - l)); c.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; ecrire(c, String(i), 256 + Math.sin(a) * 176, 256 - Math.cos(a) * 176 + 4, 80, 54, i === 12 ? "#C81E3A" : "#2A1E22"); }
  });
/** Feuille d'éphéméride. */
export const texJour = (jour: string, mois: string, rouge = false): THREE.CanvasTexture =>
  texture(`sa-jour|${jour}|${mois}|${rouge}`, 512, 640, (c) => {
    c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 512, 640); c.fillStyle = rouge ? "#C81E3A" : "#2E6A8A"; c.fillRect(0, 0, 512, 148);
    ecrire(c, mois, 256, 80, 440, 96, "#FFFFFF"); ecrire(c, jour, 256, 396, 430, 400, rouge ? "#C81E3A" : "#22242E");
    c.strokeStyle = "rgba(60,40,40,0.35)"; c.lineWidth = 8; c.strokeRect(4, 4, 504, 632);
  });
/** Légende de photo : l'année. */
export const texAnnee = (a: string): THREE.CanvasTexture =>
  texture(`sa-an|${a}`, 384, 128, (c) => { c.fillStyle = "#F2C84A"; c.fillRect(0, 0, 384, 128); c.strokeStyle = "#8A5A1A"; c.lineWidth = 10; c.strokeRect(8, 8, 368, 112); ecrire(c, a, 192, 68, 320, 96, "#3A2010"); });
/** Visage reflété dans une boule : cercle bombé, teinté de la couleur de la boule. */
export const texReflet = (s: VisageSpec, teinte: string): THREE.CanvasTexture =>
  texture(`sa-ref|${JSON.stringify(s)}|${teinte}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); c.save(); c.beginPath(); c.arc(256, 256, 250, 0, Math.PI * 2); c.clip();
    c.fillStyle = teinte; c.fillRect(0, 0, 512, 512);
    const im = texVisage(s).image as CanvasImageSource;
    // bombé : bandes de plus en plus écrasées vers les bords
    for (let i = 0; i < 64; i++) { const a = -1 + i / 32, b = a + 1 / 32, y0 = 256 + Math.sin((a * Math.PI) / 2) * 200, y1 = 256 + Math.sin((b * Math.PI) / 2) * 200, l = 190 * Math.cos((a * Math.PI) / 2.7) + 10; c.drawImage(im, 0, ((a + 1) / 2) * 512, 512, 9, 256 - l, y0, 2 * l, y1 - y0 + 1.5); }
    c.globalAlpha = 0.34; c.fillStyle = teinte; c.fillRect(0, 0, 512, 512); c.globalAlpha = 1;
    const g = c.createRadialGradient(180, 150, 20, 256, 256, 260); g.addColorStop(0, "rgba(255,255,255,0.65)"); g.addColorStop(0.25, "rgba(255,255,255,0.05)"); g.addColorStop(0.75, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(20,0,10,0.75)"); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    c.restore();
  });
/** « ATCHOUM ! » : seule onomatopée affichée, le temps de l'explosion. */
export const texAtchoum = (): THREE.CanvasTexture =>
  texture("sa-atch", 1024, 420, (c) => {
    c.clearRect(0, 0, 1024, 420);
    const lettres = "ATCHOUM !".split(""), x0 = 74, dx = 110;
    lettres.forEach((l, i) => { if (l === " ") return; c.save(); c.translate(x0 + dx * i - (i === 8 ? 40 : 0), 214 + (i % 2 ? 26 : -22)); c.rotate((i % 2 ? 1 : -1) * 0.09); ecrire(c, l, 0, 0, 200, 214, i % 2 ? "#FFFFFF" : "#FFE03A", ["#0B0B10", 40]); c.restore(); });
  });
/** Façade d'immeuble gris de janvier (taches, coulures). */
export const texAffiche = (titre: string, lignes: string[], fond: string, encre: string): THREE.CanvasTexture =>
  texture(`sa-aff|${titre}|${lignes.join()}|${fond}`, 512, 680, (c: Ctx) => { c.fillStyle = fond; c.fillRect(0, 0, 512, 680); user(c, 512, 680, titre.length); ecrire(c, titre, 256, 130, 440, 120, encre, undefined, POLICE); lignes.forEach((l, i) => ecrire(c, l, 256, 300 + i * 130, 440, 92, encre)); });
