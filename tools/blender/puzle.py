import random,sys
from collections import deque
exec(open('gen.py').read().split("x=B['bfi2s'];pag(")[0].replace("def pag","def _pag"))
def vec(c):x,y=c;return[(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
def laberinto(nx,ny,ini,sal,buena,sem):
    """arbol completo y despues un tabique por cada salida falsa: solo una llega"""
    r=random.Random(sem);V={ini};P=set();pila=[ini]
    while pila:
        c=pila[-1];o=[v for v in vec(c) if 0<=v[0]<nx and 0<=v[1]<ny and v not in V]
        if not o:pila.pop();continue
        v=r.choice(o);P.add(frozenset((c,v)));V.add(v);pila.append(v)
    def ruta(a,b):
        pa={a:None};q=deque([a])
        while q:
            c=q.popleft()
            if c==b:break
            for v in vec(c):
                if frozenset((c,v)) in P and v not in pa:pa[v]=c;q.append(v)
        if b not in pa:return None
        R=[b]
        while pa[R[-1]] is not None:R.append(pa[R[-1]])
        return R[::-1]
    B=ruta(ini,sal[buena]);eb={frozenset(e) for e in zip(B,B[1:])};info={}
    for k,s in sal.items():
        if k==buena:continue
        R=ruta(ini,s)
        if R is None:info[k]=0;continue
        cand=[(i,e) for i,e in enumerate(zip(R,R[1:])) if frozenset(e) not in eb]
        if not cand:return None
        n=int(len(cand)*.45);P.discard(frozenset(cand[n][1]));info[k]=cand[n][0]
    ok=[k for k in sal if ruta(ini,sal[k])];return P,B,info,ok
def dibuja(nx,ny,P,sal,lado,ini,C=36,m=46):
    W,H=nx*C+2*m,ny*C+2*m;L=[];X=lambda x:m+x*C;Y=lambda y:m+y*C;ab={(sal[k],lado[k]) for k in sal}
    for x in range(nx):
        for y in range(ny):
            for d,(a,b,v) in {'d':((x+1,y),(x+1,y+1),(x+1,y)),'b':((x,y+1),(x+1,y+1),(x,y+1)),'i':((x,y),(x,y+1),(x-1,y)),'a':((x,y),(x+1,y),(x,y-1))}.items():
                den=0<=v[0]<nx and 0<=v[1]<ny
                if den and (d in 'ia' or frozenset(((x,y),v)) in P):continue
                if not den and ((x,y),d) in ab:continue
                L.append(f'M{X(a[0])} {Y(a[1])}L{X(b[0])} {Y(b[1])}')
    dv={'d':(1,0),'i':(-1,0),'a':(0,-1),'b':(0,1)};E_=''
    for k,s in sal.items():
        cx,cy=X(s[0]+.5),Y(s[1]+.5);a,b=dv[lado[k]];px,py=cx+a*(C/2+24),cy+b*(C/2+24);E_+=f'<circle cx={px} cy={py} r=17 fill="#0F151E" stroke="#FFB45C" stroke-width=3 /><text x={px} y={py+7} text-anchor=middle font-size=20 font-weight=700 fill="#FFB45C">{k}</text>'
    ix,iy=X(ini[0]+.5),Y(ini[1]+.5);nav=f'<circle cx={ix} cy={iy} r=11 fill="#FFB45C"/><circle cx={ix} cy={iy} r=5 fill="#0A121B"/>'
    return f'<svg viewBox="0 0 {W} {H}" class=lab><defs><clipPath id=c><rect x={m} y={m} width={nx*C} height={ny*C} /></clipPath></defs><rect x={m} y={m} width={nx*C} height={ny*C} fill="#0A121B"/><image href="../geo/mapa_pantalla.png" x={m} y={m} width={nx*C} height={ny*C} preserveAspectRatio="xMidYMid slice" opacity=.13 clip-path="url(#c)"/><path d="{"".join(L)}" stroke="#7FE3F0" stroke-width=4 stroke-linecap=round fill=none />{nav}{E_}</svg>'
def cuerdas(buena):
    """cuatro cabos que se cruzan; solo uno termina en el nudo naranja"""
    W,H=700,372;ys=[52,142,232,322];xs=[66,178,290,402,514,622];K='ABCD'
    # fila de cada cabo en cada columna
    F={'A':[0,2,3,1,0,2],'B':[1,0,1,3,2,3],'C':[2,3,0,2,3,1],'D':[3,1,2,0,1,0]}
    for c in range(6):assert sorted(F[k][c] for k in K)==[0,1,2,3]
    s='';fin={k:F[k][-1] for k in K}
    for k in 'BDAC':
        P=[(x,ys[f]) for x,f in zip(xs,F[k])];d=f'M{P[0][0]} {P[0][1]}'
        for (a,b),(c,e) in zip(P,P[1:]):h=(c-a)*.5;d+=f'C{a+h} {b} {c-h} {e} {c} {e}'
        s+=f'<path d="{d}" stroke="#0A121B" stroke-width=21 fill=none /><path d="{d}" stroke="#8E7A55" stroke-width=13 fill=none /><path d="{d}" stroke="#D9C79C" stroke-width=9 fill=none /><path d="{d}" stroke="#A8936A" stroke-width=9 stroke-dasharray="2 7" fill=none />'
    for k in K:
        y=ys[F[k][0]];s+=f'<circle cx=38 cy={y} r=19 fill="#0F151E" stroke="#FFB45C" stroke-width=3 /><text x=38 y={y+7} text-anchor=middle font-size=20 font-weight=700 fill="#FFB45C">{k}</text>'
        y=ys[fin[k]];x=622
        if k==buena:
            for q in(-1,1):s+=f'<path d="M{x+8} {y}C{x+8+q*18} {y-46} {x+8+q*62} {y-30} {x+8+q*40} {y-4}C{x+8+q*30} {y+8} {x+8+q*14} {y+6} {x+8} {y}M{x+8} {y}C{x+8+q*8} {y+18} {x+8+q*24} {y+24} {x+8+q*22} {y+44}" stroke="#FF8A2A" stroke-width=9 fill=none stroke-linecap=round />'
            s+=f'<circle cx={x+8} cy={y} r=11 fill="#FF8A2A"/>'
        else:s+=f'<path d="M{x} {y-13}V{y+13}" stroke="#D9C79C" stroke-width=9 stroke-linecap=round />'
    return f'<svg viewBox="0 0 {W} {H}" class=lab><rect x=0 y=0 width={W} height={H} rx=6 fill="#0A121B"/>{s}</svg>',fin
CSS+='''.z{flex:1;display:flex;gap:26px;min-height:0;margin-top:12px}.lab{flex:1;min-width:0;height:100%}.lab text{font-family:JB}.l{width:216px;display:flex;flex-direction:column;justify-content:center;gap:12px}.l div{border:2px solid #5B7088;border-radius:6px;background:#141C27;font-size:20px;font-weight:700;min-height:56px;display:flex;align-items:center;justify-content:center;gap:10px}'''
def pag2(n,img,tit,ins,svg,nom):
    ops=''.join(f'<div>{nom} {k}</div>' for k in 'ABCD')
    open(n+'.html','w').write(f'<!doctype html><html lang=es><meta charset=utf-8><style>{CSS}</style><div class=f style="background-image:url({img})"></div><section class=p><div class=c><b>{tit}</b><span>Pasatiempo, no puntúa</span></div><p class=i style="font-size:18px">{ins}</p><div class=z>{svg}<div class=l>{ops}</div></div><div class=a><button class=v>Volver a la sala</button></div></section>')
nx,ny=17,9;ini=(8,4);sal={'A':(3,0),'B':(16,2),'C':(12,8),'D':(0,6)};lado={'A':'a','B':'d','C':'b','D':'i'};mej=None
for sem in range(4000):
    q=laberinto(nx,ny,ini,sal,'C',sem)
    if not q:continue
    P,B,info,ok=q
    if ok!=['C'] or not 26<=len(B)<=34 or min(info.values())<7:continue
    p=min(info.values())
    if mej is None or p>mej[0]:mej=(p,sem,P,B,info)
print('laberinto: semilla',mej[1],'camino',len(mej[3]),'pasos; corte de las falsas',mej[4])
pag2('lab','cerca_mapas.png','Mapas','Una sonda está dentro de un cañón del planeta. Sólo una de las cuatro salidas comunica con ella. ¿Cuál es?',dibuja(nx,ny,mej[2],sal,lado,ini),'Salida')
svg,fin=cuerdas('D');print('cabos acaban en',fin);pag2('cue','cerca_pert.png','Pertenencias','Cuatro cabos salen de debajo de la lona. Sólo uno llega al nudo naranja. ¿Cuál es?',svg,'Cabo')
