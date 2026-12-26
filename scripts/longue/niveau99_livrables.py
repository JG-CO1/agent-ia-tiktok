#!/usr/bin/env python3
"""Textes de livraison du film « Niveau 99 », version 2, calculés sur le minutage réel : script.txt, sous_titres.srt, publication.txt, et les images de coupe des 4 parties (parties.json).
  python3 scripts/longue/niveau99_livrables.py <plans.json> <dossier de livraison>     plans.json = [[nom du plan, début, durée], …]
Chaque chapitre et chaque partie commence sur un vrai changement de plan."""
import json, sys
from pathlib import Path

ID, PLANS, OUT = "longue-niveau99-v2", json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2]); S = Path("histoires/sorties") / ID
M = json.loads((S / "minutage.json").read_text(encoding="utf-8")); R = json.loads(Path(f"histoires/recits/{ID}.json").read_text(encoding="utf-8")); OUT.mkdir(parents=True, exist_ok=True)
FIN = round(M["duree"] * 30); mm = lambda t: f"{int(t // 60):02d}:{int(t % 60):02d}"; W = sorted(M["mots"], key=lambda m: m["debut"])
QUI = {"nino": "NINO", "elio": "ELIO", "n99": "CENDRE", "bako": "BAKO", "g40": "RAFALE", "g60": "MADAME SILENCE", "voisine": "LA VOISINE", "elioe": "ELIO", "n99z": "SACHA", "ninod": "NINO", "enfant": "L'ENFANT"}
def plan(vers):
    """Le changement de plan le plus proche de `vers` (secondes)."""
    p = min(PLANS, key=lambda p: abs(p[1] - vers)); assert abs(p[1] - vers) < .8, f"aucun plan ne commence vers {vers} s (le plus proche : {p})"; return p[1]
CH = [("Niveau 0", 0.0), ("La ville où on donne ses souvenirs", plan(M["scenes"][1]["debut"])), ("Toc. Toc. Toc.", plan(104.2)), ("La promesse", plan(M["trous"]["promesse"][0])),
      ("Bako Sans-Peur, niveau 20", plan(M["scenes"][2]["debut"])), ("Rafale et Madame Silence", plan(M["scenes"][3]["debut"])), ("Au-dessus des nuages", plan(539.33)), ("La bille dorée", plan(594.1))]
bornes = [t for _, t in CH] + [M["duree"]]; titre = R["titre"]; assert len(titre) <= 100

# ---------------------------------------------------------------- script.txt : tout ce qui est dit, dans l'ordre du film
L = ["NIVEAU 99, LE FILM COMPLET, VERSION 2 : texte intégral, avec les minutages réels"]; rep = sorted(M["repliques"], key=lambda r: r["debut"]); inconnus = {r["qui"] for r in rep} - set(QUI)
de = lambda m: [r for r in rep if r["debut"] <= m["debut"] + .02][-1]   # un mot appartient à la dernière réplique commencée (Nino coupe la parole à la 60)
for k, (nom, a) in enumerate(CH):
    b = bornes[k + 1]; L += ["", f"[{mm(a)}] {nom.upper()} ({b - a:.0f} s)", ""]
    for r in rep:
        if a - .1 <= r["debut"] < b - .1: L.append(f"{mm(r['debut'])}  {QUI.get(r['qui'], r['qui'].upper())} : " + " ".join(m["texte"] for m in W if de(m) is r))
L += ["", f"{len(W)} mots · durée totale {M['duree']:.1f} s ({mm(M['duree'])})."]; (OUT / "script.txt").write_text("\n".join(L) + "\n", encoding="utf-8")

# ---------------------------------------------------------------- sous_titres.srt : des phrases lisibles (YouTube), pas un mot par carton
def tc(t): t = max(0, t); return f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"
blocs, cour = [], []
for i, m in enumerate(W):
    cour.append(m); suiv = W[i + 1] if i + 1 < len(W) else None; txt = " ".join(x["texte"] for x in cour)
    if not suiv or m["texte"][-1] in ".!?…" and (len(txt) > 14 or suiv["debut"] - m["fin"] > .35) or suiv["debut"] - m["fin"] > .7 or len(txt) + len(suiv["texte"]) > 62 or (m["texte"][-1] in ",:" and len(txt) > 34): blocs.append((cour[0]["debut"], m["fin"], txt)); cour = []
srt = []
for i, (a, b, x) in enumerate(blocs):
    z = min(b + .45, blocs[i + 1][0] - .02) if i + 1 < len(blocs) else b + .6; srt.append(f"{i + 1}\n{tc(a)} --> {tc(max(z, a + .3))}\n{x}\n")
(OUT / "sous_titres.srt").write_text("\n".join(srt), encoding="utf-8")

# ---------------------------------------------------------------- Les 4 parties, et la publication
C = [0, round(CH[4][1] * 30), round(CH[5][1] * 30), round(CH[6][1] * 30), FIN]; (S / "parties.json").write_text(json.dumps(C)); d = lambda k: (lambda s: f"{int(s // 60)} min {int(s % 60):02d}")((C[k + 1] - C[k]) / 30)
TAGS = "#Roblox #Niveau99 #InThisTown #FilmComplet #Histoire"; ABO = "Abonne-toi, t'es ma sauvegarde."
P = f"""NE PAS PUBLIER : Gabriel regarde le film d'abord.

Format : 16:9, 1920×1080, 30 i/s, {int(M['duree'] // 60)} min {int(M['duree'] % 60):02d} s. Version 2 (la version 1 reste dans output/video_LONGUE_niveau99).

TITRE
{titre}

BIO (à placer sous la vidéo)
Dans ma ville, pour devenir fort, tu donnes tes souvenirs. Mon frère, c'était Elio Tonnerre, niveau 61. Celui qui a sonné chez nous, c'est Cendre, niveau 99. Il a mis quatre secondes. Moi, j'suis niveau 0, et ses quatre secondes, j'vais lui rendre. Le problème, c'est qu'à chaque niveau, j'oublie un bout de mon frère. Et toi, tu donnerais quel souvenir pour gagner un niveau ? {ABO} {TAGS}

CHAPITRES (à coller sous la bio)
""" + "\n".join(f"{mm(t)} {n}" for n, t in CH) + f"""

MINIATURES (1280×720)
miniature.jpg : Nino, niveau 97, fonce le poing en avant sur Cendre, au-dessus des nuages
miniature_b.jpg : Nino, tout petit, niveau 0, face à Cendre dans l'encadrement de la porte
(miniature_verticale.jpg et miniature_verticale_b.jpg : les mêmes, en 1080×1920)

À COCHER À LA MISE EN LIGNE
Contenu modifié ou généré par IA. Histoire inventée, personnages en blocs, voix de synthèse et animation générées par ordinateur.


LE FILM EN 4 PARTIES (16:9, coupé au début d'un chapitre)

PARTIE 1 : partie_1.mp4 ({d(0)})
Titre : Il a tué mon frère en 4 secondes… il est NIVEAU 99 (partie 1 sur 4)
Bio : Elio Tonnerre, niveau 61, le plus fort du quartier. Hier soir, Cendre a sonné chez nous. Quatre secondes. Et moi, j'suis niveau 0, et il a pas pu me toucher. Toi, tu donnerais quel souvenir pour le venger ? La partie 2 est sur la chaîne. {ABO} {TAGS}

PARTIE 2 : partie_2.mp4 ({d(1)})
Titre : Pour le venger, j'ai donné la voix de ma mère… (Niveau 99, partie 2 sur 4)
Bio : Le jour, j'donnais. La nuit, j'frappais. Premier étage de la tour : Bako Sans-Peur, niveau 20, il a jamais perdu. Moi, j'suis niveau 9. Mais mon frère m'avait dit : regarde ce qu'il a perdu. Toi, tu l'aurais rattrapé ? La partie 3 est sur la chaîne. {ABO} {TAGS}

PARTIE 3 : partie_3.mp4 ({d(2)})
Titre : Ce matin, une femme a pleuré en me voyant… (Niveau 99, partie 3 sur 4)
Bio : Rafale, niveau 40. Madame Silence, niveau 60. J'monte, et j'compte plus ce que j'donne. Sur ma photo, y'a deux personnes. Y'a moi. Et y'a un grand. Toi, tu sais qui c'est, le grand ? La partie 4, la dernière, est sur la chaîne. {ABO} {TAGS}

PARTIE 4 : partie_4.mp4 ({d(3)})
Titre : J'avais 97 niveaux dans les bras. Et j'ai pas pu frapper… (Niveau 99, partie 4 sur 4)
Bio : 97 contre 99, au-dessus des nuages. Un seul coup, et c'est fini. Mais dans sa main, y'a tout ce qu'il reste de mon frère. Toi, tu aurais frappé ? Le film complet est sur la chaîne. {ABO} {TAGS}
"""
(OUT / "publication.txt").write_text(P, encoding="utf-8")
print(f"{len(W)} mots, {len(blocs)} sous-titres ({max(len(b[2]) for b in blocs)} signes au plus), voix sans nom : {sorted(inconnus) or 'aucune'}"); print("chapitres :", " | ".join(f"{mm(t)} {n}" for n, t in CH)); print("parties :", C, [d(k) for k in range(4)])
