p="s066/plans.ts"; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:90]; s=s.replace(a,b,n)
r('[x - mel(0.85, 1.25, k), 0.12','[x - mel(1.2, 1.5, k), 0.12'); r('e = 0.17 + D[2] / 2','e = 0.06 + D[2] / 2')
open(p,"w").write(s)
