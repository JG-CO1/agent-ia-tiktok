/** CIEL — la page : elle dessine l'image demandée et la rend en JPEG. */
import { creerMoteur, Moteur } from "../mer/moteur"; import * as PL from "./plans";
declare global { interface Window { demarrer: (ech: number, minutage: unknown) => Promise<string>; image: (n: number, q?: number) => string; plans: () => unknown } }
let m: Moteur, x: CanvasRenderingContext2D, e = 1; const W = 1080, H = 1920;
(window as Window).demarrer = async (ech, minutage) => { e = ech; await document.fonts.load("900 60px InterN"); const c = document.createElement("canvas"); m = creerMoteur(c, W, H, ech); const d = document.createElement("canvas"); d.width = m.w; d.height = m.h; x = d.getContext("2d", { willReadFrequently: true })!; PL.preparer(m, minutage as PL.Minutage); return "prêt"; };
(window as Window).image = (n, q = 0.96) => { const f = PL.flou(n / 30); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < f; i++) { PL.dessiner(m, n / 30 + (i / f) * (0.55 / 30)); x.globalAlpha = 1 / (i + 1); x.drawImage(m.r.domElement, 0, 0); } x.globalAlpha = 1; x.setTransform(e, 0, 0, e, 0, 0); PL.sousTitres(x, n / 30, W, H); return x.canvas.toDataURL("image/jpeg", q).slice(23); };
(window as Window).plans = () => PL.liste();
