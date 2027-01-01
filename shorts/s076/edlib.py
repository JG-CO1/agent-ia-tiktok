import sys
class E:
    def __init__(s,f): s.f=f; s.s=open(f).read()
    def r(s,a,b): assert s.s.count(a)>=1,("absent",a[:90]); s.s=s.s.replace(a,b,1)
    def l(s,d,n):
        L=s.s.split("\n"); i=[k for k,x in enumerate(L) if x.strip().startswith(d)]; assert len(i)==1,(d,len(i)); L[i[0]]="    "+n; s.s="\n".join(L)
    def fin(s): open(s.f,"w").write(s.s)
