"""début et fin de chaque plan, en petit : python3 s083/bords.py sNNN…"""
import subprocess, sys
from PIL import Image
for ep in sys.argv[1:]:
    L = []
    for a in ("0.03", "0.97"):
        subprocess.run([sys.executable, "outils/vues.py", ep, a, "0.2"], check=True, stdout=subprocess.DEVNULL); i = Image.open(f"{ep}/sorties/vues.jpg").convert("RGB"); L.append(i.resize((1300, i.height * 1300 // i.width)))
    S = Image.new("RGB", (1300, sum(i.height for i in L))); y = 0
    for i in L: S.paste(i, (0, y)); y += i.height
    S.save(f"{ep}/sorties/bords.jpg", quality=80)
