"""Planche de relecture du chef : miniature, 5 premières images, puis un plan par vignette.   python3 outils/relire.py sNNN [sNNN…]"""
import subprocess, sys
from PIL import Image
for ep in sys.argv[1:]:
    L = []
    for a in (["im", "-1,0,20,50,90,130", "0.3"], ["0.6", "0.3"]):
        subprocess.run([sys.executable, "outils/vues.py", ep, *a], check=True, stdout=subprocess.DEVNULL); L.append(Image.open(f"{ep}/sorties/vues.jpg").convert("RGB"))
    L = [i.resize((1500, i.height * 1500 // i.width)) for i in L]; S = Image.new("RGB", (1500, sum(i.height for i in L))); y = 0
    for i in L: S.paste(i, (0, y)); y += i.height
    S.save(f"{ep}/sorties/relire.jpg", quality=82); print(ep, S.size)
if len(sys.argv) == 3:   # deux Shorts côte à côte, pour relire vite
    A = [Image.open(f"{e}/sorties/relire.jpg") for e in sys.argv[1:]]; S = Image.new("RGB", (2000, max(i.height for i in A) * 2 // 3)); [S.paste(i.resize((1000, i.height * 2 // 3)), (1000 * k, 0)) for k, i in enumerate(A)]; S.save("paire.jpg", quality=84)
