# saca del generador el laberinto y los cabos, con el recorrido de cada opcion
import sys,json,os,shutil
os.chdir('/home/claude/m/ui');src=open('puzle.py').read().split("print('laberinto")[0];exec(src)
P,B,info=mej[2],mej[3],mej[4]
from collections import deque
def comp(a):
    pa={a:None};q=deque([a])
    while q:
        c=q.popleft()
        for v in vec(c):
            if frozenset((c,v)) in P and v not in pa:pa[v]=c;q.append(v)
    return pa
# para las falsas: desde la salida hasta la celda de su zona mas proxima al tabique que la corta
q0=laberinto(nx,ny,ini,sal,'C',mej[1])
r=random.Random(mej[1]);pilaP=set();V={ini};pila=[ini]
while pila:
    c=pila[-1];o=[v for v in vec(c) if 0<=v[0]<nx and 0<=v[1]<ny and v not in V]
    if not o:pila.pop();continue
    v=r.choice(o);pilaP.add(frozenset((c,v)));V.add(v);pila.append(v)
cortes=pilaP-P;R={}
for k,s in sal.items():
    pa=comp(s)
    if k=='C':fin=ini
    else:
        c=[x for e in cortes for x in e if x in pa]
        # el extremo que toca un tabique y esta mas lejos de la salida
        def lon(x):
            n=0
            while pa[x] is not None:x=pa[x];n+=1
            return n
        fin=max(c,key=lon)
    t=[fin]
    while pa[t[-1]] is not None:t.append(pa[t[-1]])
    R[k]=t[::-1]
C,m=36,46;dv={'a':(0,-1),'d':(1,0),'b':(0,1),'i':(-1,0)};cam={}
for k,t in R.items():
    p=[(m+(x+.5)*C,m+(y+.5)*C) for x,y in t];a,b=dv[lado[k]];p=[(p[0][0]+a*C/2,p[0][1]+b*C/2)]+p;cam[k]='M'+'L'.join('%g %g'%q for q in p)
print({k:len(t) for k,t in R.items()},'cortes',len(cortes))
lab=dibuja(nx,ny,P,sal,lado,ini).replace(' class=lab','').replace('../geo/mapa_pantalla.png','mapa.jpg').replace('id=c>','id="cl">').replace('url(#c)','url(#cl)')
cu,fin=cuerdas('D');cu=cu.replace(' class=lab','')
import re
ds=re.findall(r'<path d="(M66[^"]+)" stroke="#D9C79C" stroke-width=9 fill=none />',cu);cc=dict(zip('BDAC',ds));assert len(ds)==4
json.dump(dict(lab=lab,cam=cam,cue=cu,cab=cc),open('/home/claude/m/prot/d.json','w'))
from PIL import Image
O='/home/claude/m/prot/'
for a,b in(('../sala1.png','sala1.jpg'),('../sala4.png','sala4.jpg'),('cerca_mapas.png','mapas.jpg'),('cerca_pert.png','pert.jpg'),('../geo/mapa_pantalla.png','mapa.jpg')):
    I=Image.open(a).convert('RGB');I.save(O+b,quality=86) if b!='mapa.jpg' else I.resize((800,430)).save(O+b,quality=80)
for w in(400,700):shutil.copy('jetbrains-mono-%d.woff2'%w,O)
