import numpy as np
from cuerpo import *
SK={}
def quads(G,g):return np.array([f if len(f)==4 else f+[f[-1]] for f in G[g]])
def guardar(n,U,G,extra=None):
    who=dom(len(U));J2={}
    for b in B:J2[b+'|h']=cabeza(U,b);J2[b+'|t']=cola(U,b)
    np.savez('m_'+n+'.npz',V=U,body=quads(G,'body'),tights=quads(G,'helper-tights'),hair=quads(G,'helper-hair'),eyeL=quads(G,'helper-l-eye'),eyeR=quads(G,'helper-r-eye'),who=np.array([w or '' for w in who]),**{'J_'+k:v for k,v in J2.items()},**(extra or {}))
def pose(ap=33,codo=14,pierna=5.5):
    P=pose_reposo(ap,codo)
    for s,k in(('L',-1),('R',1)):P[f'upperleg01.{s}']=rot([0,0,1],k*pierna);P[f'foot.{s}']=rot([0,0,1],-k*pierna)
    return P
for n,f in(('neutro',.5),('mujer',1.),('hombre',0.)):
    V,G=humano(f);guardar(n,posar(V,pose()),G)
# --- alien A: el mismo cuerpo, estirado
def alien(brazos=1.5,piernas=1.28,cuello=2.1,craneo=1.0,delgado=.72,dedos=2.0,enc=8):
    V,G=humano(.5)
    b=np.unique(np.concatenate([np.ravel(f) for g in('body','helper-tights') for f in G[g]]))
    X=V.copy()
    # adelgazar cada tramo hacia su hueso
    who=dom(len(V));fam={'upperarm':.7,'lowerarm':.66,'upperleg':.68,'lowerleg':.62,'spine':delgado,'root':.74,'pelvis':.74,'breast':delgado,'clavicle':.9,'shoulder':.85,'neck':.72}
    A=np.zeros_like(V);tot=np.zeros(len(V))
    for bn,l in W.items():
        k=next((v for p,v in fam.items() if bn.startswith(p)),1.)
        if not l:continue
        i=np.array([x[0] for x in l]);w=np.array([x[1] for x in l]);h=cabeza(V,bn);t=cola(V,bn)
        if bn.startswith(('spine','breast','root','pelvis','clavicle')):h=np.array([0,h[1],h[2]]);u=np.array([0,1.,0])
        else:u=(t-h)/np.linalg.norm(t-h)
        d=V[i]-h;par=(d@u)[:,None]*u;A[i]+=w[:,None]*(h+par+(d-par)*k);tot[i]+=w
    ok=tot>1e-6;X[ok]=A[ok]/tot[ok][:,None]
    P=pose(31,20,4.5);S={}
    for s in 'LR':
        for q in('upperarm01','upperarm02','lowerarm01','lowerarm02'):S[f'{q}.{s}']=brazos
        for q in('upperleg01','upperleg02','lowerleg01','lowerleg02'):S[f'{q}.{s}']=piernas
        for f in(2,3,4,5):
            for q in(1,2,3):S[f'finger{f}-{q}.{s}']=dedos
        P[f'upperleg01.{s}']=rot([1,0,0],-16)@P[f'upperleg01.{s}'];P[f'lowerleg01.{s}']=rot([1,0,0],34);P[f'foot.{s}']=rot([1,0,0],-18)
    for q in('neck01','neck02','neck03'):S[q]=cuello
    P['spine03']=rot([1,0,0],enc);P['spine01']=rot([1,0,0],enc);P['neck01']=rot([1,0,0],enc);P['head']=rot([1,0,0],-enc*2.4)
    U=posar(X,P,S)
    # craneo alargado hacia atras y arriba, mandibula estrecha
    hd=np.array([w is not None and (w in('head','jaw') or w.startswith(('special','levator','oculi','orbic','oris','temporalis','risorius','tongue','eye'))) for w in who])
    c=U[hd].mean(0);d=U-c;up=np.clip(d[:,1]+.35,0,None);m=hd.astype(float)
    U[:,1]+=m*craneo*.62*up;U[:,2]-=m*craneo*.85*up**1.25;U[:,0]*=1+m*(-.16+.13*np.clip(up,0,1.1))
    jw=np.clip(-(d[:,1]+.25),0,1);U[:,0]*=1-m*.38*jw
    ax=np.abs(U[:,0]);U[:,0]=np.where(hd&(ax>.60),np.sign(U[:,0])*(.60+.04*(ax-.60)),U[:,0])
    U[:,1]-=U[b][:,1].min()-(-8.19)
    return U,G
U,G=alien();guardar('alienA',U,G)
U,G=alien(1.25,1.12,1.35,.45,.8,1.5,5);guardar('alienB',U,G)
print('ok')
