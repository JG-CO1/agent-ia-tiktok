"""Réunit les script.txt d'un lot : python3 scripts/lots/scripts-complets.py <lot> "<date>" <dossier_sortie> …  -> output/lot<N>_commun/scripts_complets.md"""
import sys
lot, date, *ds = sys.argv[1:]
t = f"# Lot {lot} — les {len(ds)} scripts complets ({date})\n\nCopie des fichiers `script.txt` de chaque dossier de sortie : texte intégral, dans l'ordre où il est dit.\n"
for d in ds:
    t += f"\n---\n\n## `output/{d}/script.txt`\n\n```text\n{open(f'output/{d}/script.txt').read().strip()}\n```\n"
open(f"output/lot{lot}_commun/scripts_complets.md", "w").write(t)
