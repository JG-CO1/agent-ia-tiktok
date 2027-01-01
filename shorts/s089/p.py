import sys
f=sys.argv[1]; s=open(f).read()
for b in open(sys.argv[2]).read().strip("\n").split("\n@@\n"):
    a,c=b.split("\n=>\n"); n=s.count(a)
    if n!=1: print("!!",n,a[:90])
    s=s.replace(a,c)
open(f,"w").write(s)
