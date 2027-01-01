"""Découpe un fichier de textes (### 002 …) en dossiers s002/texte.txt et vérifie chacun."""
import os, re, subprocess, sys
for b in re.split(r"^### ", open(sys.argv[1]).read(), flags=re.M)[1:]:
    n, t = b.split("\n", 1); d = f"s{n.strip()}"; os.makedirs(d, exist_ok=True); open(f"{d}/texte.txt", "w").write(t.strip() + "\n"); subprocess.run([sys.executable, "outils/texte.py", d], check=True)
