"""Récit de la mini-série « Niveau 99 », épisode 1 (commande de Gabriel, 25 décembre 2026, 23 h 44) → histoires/recits/niveau99-ep1.json.
Hors lots, hors compteurs. C'est aussi le Short n°1 du film (docs/NIVEAU-99-FILM.md) : dernière phrase remplacée à la demande de Gabriel (23 h 49). Texte, titre, BIO et hashtags : ceux de Gabriel, MOT POUR MOT. Les nombres 61 et 99 sont écrits en chiffres pour que le
sous-titre montre le même nombre que celui qui brille au-dessus des têtes ; la voix, elle, dit « soixante et un » et « quatre-vingt-dix-neuf ».
Lancer : cd scripts/lots && python3 ../serie/recit_niveau99_ep1.py (depuis la racine : python3 scripts/serie/recit_niveau99_ep1.py)."""
import json, sys

sys.path.insert(0, "scripts/lots")
from base_recit import V, recit  # noqa: E402

ID, N, E = "niveau99-ep1", "nino", "elio"
recit(ID, "niveau99", "Mon frère était niveau 61… celui qui a sonné était niveau 99 (épisode 1)",
 {"bio": ["Mon frère était le plus fort du quartier. Hier soir, un niveau 99 a sonné chez nous.", "Pour le venger, j'ai donné un souvenir… et j'ai perdu le mauvais."],
  "question": "Toi, tu te rappelles comment il m'appelait ?", "rappel": "Écris-le. Le film complet est sur la chaîne. Abonne-toi, t'es ma sauvegarde.",
  "hashtags": ["#Shorts", "#Niveau99", "#InThisTown", "#Storytime", "#Suspense"]},
 [{"texte": "Mon frère était niveau 61. Celui qui a sonné chez nous était niveau 99.", "gardee": True}, {"texte": "Un niveau 99 a sonné chez nous."}, {"texte": "Ça a duré quatre secondes."},
  {"texte": "Dans ma ville, pour devenir fort, tu donnes tes souvenirs."}, {"texte": "J'ai donné un souvenir. J'ai perdu le mauvais."}],
 "Nino (11 ans, niveau 0, narrateur) vit dans une ville où l'on échange ses souvenirs contre des niveaux, à la Borne de la place. Son grand frère Elio, niveau 61, lui tend le poing tous les soirs : « T'es prêt, Minus ? — Né prêt. » Un soir, un niveau 99 sonne. En quatre secondes, il prend à Elio son dernier souvenir, le doré : Elio s'éteint, debout. Puis il voit Nino sous la table, tend la main, et se met à pleurer sans savoir pourquoi. Pour devenir fort, Nino donne son premier souvenir : un jour de pluie, son frère qui vient le chercher à l'école. Niveau un. Mais devant la photo, le poing tendu, il ne sait plus comment son frère l'appelait : c'était dans ce souvenir-là. Le spectateur, lui, l'a entendu deux fois.",
 ["61", "99", "souvenirs", "souvenir", "poing", "Borne", "sauvegarde"], [],
 {N: V("jsScnYkNNda9Q1NES5nn", 1.04, 0.34, 0.6, hauteur=1.08), E: V("OKpKhTrwN6S16IfQTHzZ", 1.0, 0.4, 0.55)},
 [("La porte", [(N, "Mon frère était niveau 61. Celui qui a sonné chez nous était niveau 99. Ça a duré quatre secondes.", 0.1)]),
  ("La Borne", [(N, "Dans ma ville, pour devenir fort, tu donnes tes souvenirs. Un souvenir, un niveau.", 0.45)]),
  ("Le boulanger", [(N, "Le boulanger, il porte son four sur le dos… mais il sait plus pourquoi il aimait le pain.", 0.35)]),
  ("Niveau zéro", [(N, "Moi, j'suis niveau zéro. J'arrive pas à oublier.", 0.4)]),
  ("Le poing", [(N, "Mon frère, il s'en fichait. Tous les soirs, il me tendait son poing.", 0.3), (E, "T'es prêt, Minus ?", 0.35), (N, "Né prêt.", 0.3)]),
  ("Hier soir", [(N, "Hier soir.", 0.8), (N, "Toc. Toc. Toc.", 0.35), (E, "Minus. Sous la table.", 0.45)]),
  ("Le manteau gris", [(N, "Un manteau gris. Une écharpe d'enfant, trop petite pour lui.", 0.7), (N, "99.", 0.45)]),
  ("Quatre secondes", [(N, "Une seconde : mon frère frappe.", 0.45), (N, "Deux : le mec bouge pas.", 0.35), (N, "Trois : il lui prend son dernier souvenir.", 0.35), (N, "Quatre : mon frère s'éteint. Debout.", 0.5)]),
  ("Il pleure", [(N, "Et là, il m'a vu.", 1.0), (N, "Il a tendu la main vers moi… et il s'est mis à pleurer. Il savait même pas pourquoi. Il est parti.", 0.5)]),
  ("Un jour de pluie", [(N, "Alors j'suis allé à la Borne. J'ai donné mon premier souvenir. Un jour de pluie, mon frère qui vient me chercher à l'école.", 0.6), (N, "Plus un.", 0.6)]),
  ("Le mur", [(N, "J'ai serré le poing. Le mur a craqué. Niveau un.", 0.45)]),
  ("La photo", [(N, "J'suis rentré. J'ai pris sa photo. J'ai tendu mon poing.", 0.7), (N, "T'es prêt…", 0.5), (N, "T'es prêt…", 0.6), (N, "Il m'appelait comment, déjà ?", 0.7)]),
  ("Toi", [(N, "Toi, t'étais là. Écris-le-moi.", 1.3), (N, "Le film entier est sur ma chaîne. Abonne-toi, t'es ma sauvegarde.", 0.3)])], 1.04, False)

# Ce que la fabrique commune des lots ne prévoit pas : question tenue à l'écran, fin plus longue (regard caméra), pas de rouge dans l'habillage.
p = f"histoires/recits/{ID}.json"
r = json.load(open(p))
r["serie"] = {"nom": "Niveau 99", "episode": 1, "publication": "NE PAS PUBLIER : épreuve pour Gabriel"}
# Ce que la voix DIT quand ce n'est pas ce qui s'affiche (même nombre de mots) : nombres en lettres, « Minus » et « Plus un » avec leur s qui s'entend.
DIT = {"61": "soixante-et-un", "99": "quatre-vingt-dix-neuf", "Minus": "Minusse", "Plus un": "Plusse un"}
for s in r["scenes"]:
    for q in s["repliques"]:
        d = q["texte"]
        for a, b in DIT.items(): d = d.replace(a, b)
        if d != q["texte"]: q["dit"] = d
r["cloture"], r["queue"] = "Il m'appelait comment, déjà ?", 2.0
json.dump(r, open(p, "w"), ensure_ascii=False, indent=2)
