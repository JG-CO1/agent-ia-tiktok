"""propre.py 08 : prépare l'envoi propre d'un épisode (vidéo, miniature à utiliser, texte à copier) dans epNN/sorties/envoi/, et affiche le texte."""
import os, re, shutil, sys
for n in sys.argv[1:]:
    L = open(f"ep{n}/publication.txt").read().split("\n"); N = int(n); d = f"ep{n}/sorties/envoi"
    assert L[0].startswith(("VALIDÉ PAR GABRIEL", "À VALIDER PAR GABRIEL")), (n, L[0])
    titre = next(l for l in L if l.startswith("TITRE")).split(" : ", 1)[1]
    a = L.index("DESCRIPTION YOUTUBE :") + 1; b = next(i for i, l in enumerate(L) if l.startswith("#")); k = re.search(r"miniature_(\d)", "\n".join(L[b:]))[1]
    t = f"Épisode {N}\n\nTITRE\n{titre}\n\nDESCRIPTION\n" + "\n".join(L[a:b]).strip() + f"\n\nHASHTAGS\n{L[b]}\n"
    assert "roblox" not in t.lower()
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    os.link(f"ep{n}/sorties/film_final.mp4", f"{d}/Episode-{N}.mp4"); shutil.copy(f"ep{n}/miniatures/miniature_{k}.jpg", f"{d}/Episode-{N}-miniature.jpg"); open(f"{d}/Episode-{N}-texte.txt", "w").write(t)
    print(t, "\n---", k)
