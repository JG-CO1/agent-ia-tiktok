p="s067/plans.ts"; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:90]; s=s.replace(a,b,n)
r('bag([mel(x - 0.15, h[0], k), mel(1.05, h[1] + 0.04, k), mel(z - 0.35, h[2] - 0.08, k)], [0, 0.1, 0.1 + 0.25 * k]','bag([mel(x + 0.42, h[0], k), mel(1.12, h[1] + 0.04, k), mel(z - 0.3, h[2] - 0.08, k)], [0, 0.1, 0.5 - 0.15 * k]')
r('[0.055 * ch * Math.sin(PI * g), 0.09 * ch * Math.sin(PI * g), 0.055 * ch * Math.sin(PI * g)], "#efe6da", { e: 0.15 }','[0.03 * ch * Math.sin(PI * g), 0.08 * ch * Math.sin(PI * g), 0.03 * ch * Math.sin(PI * g)], "#e6d8c4"')
r('[-0.15, 0.22, 0.14]','[-0.17, 0.0, 0.14]'); r('[-0.2, 0.02, 0.1]]','[0.0, -0.03, 0.1]]')
r('[930, 560], [640, 660], -0.2, 1.0','[880, 560], [470, 850], 0.2, 1.0')
open(p,"w").write(s)
