import sys
f,p=sys.argv[1],sys.argv[2]; s=open(f).read()
for l in open(p).read().split("\n@@\n"):
    a,b=l.strip("\n").split("\n=>\n") if "\n=>\n" in l else (l.strip("\n")[:-3].rstrip("\n"),"")
    n=s.count(a)
    if n!=1: print("!!",n,a[:90]); 
    s=s.replace(a,b)
open(f,"w").write(s)
