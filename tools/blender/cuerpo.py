# Malla humana neutra (MakeHuman, CC0) + pose + deformaciones. Unidades: dm, Y arriba.
import numpy as np, json
D='mh/makehuman/data/'
def load():
    V=[];G={};g=None
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '):g=l.split()[1];G.setdefault(g,[])
        elif l.startswith('f '):G[g].append([int(x.split('/')[0])-1 for x in l.split()[1:]])
    return np.array(V),G
def tgt(V,name,w):
    for l in open(D+'targets/macrodetails/'+name+'.target'):
        p=l.split()
        if len(p)==4 and p[0]!='#':V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
def humano(f=.5,musculo=0.0):
    V,G=load()
    for sx,w in(('female',f),('male',1-f)):
        if w<=0:continue
        for e in('caucasian','asian','african'):tgt(V,f'{e}-{sx}-young',w/3)
        tgt(V,f'universal-{sx}-young-averagemuscle-averageweight',w*(1-musculo))
        if musculo:tgt(V,f'universal-{sx}-young-maxmuscle-averageweight',w*musculo)
    return V,G
R=json.load(open(D+'rigs/default.mhskel'));B=R['bones'];J=R['joints']
W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
def jp(V,n):return V[J[n]].mean(0)
def cabeza(V,b):return jp(V,B[b]['head'])
def cola(V,b):return jp(V,B[b]['tail'])
def rot(ax,deg):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);a=np.radians(deg);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]])
    return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def posar(V,P,S=None):
    """P: hueso->matriz 3x3 en mundo; S: hueso->escala a lo largo del hueso (alarga y arrastra a los hijos)"""
    S=S or {};M={}
    def m(b):
        if b in M:return M[b]
        p=B[b].get('parent');A=m(p) if p else np.eye(4)
        h=cabeza(V,b);t=cola(V,b);L=np.eye(4)
        r=P.get(b,np.eye(3))
        if b in S:
            u=(t-h)/np.linalg.norm(t-h);r=r@(np.eye(3)+(S[b]-1)*np.outer(u,u))
        L[:3,:3]=r;L[:3,3]=h-r@h
        M[b]=A@L;return M[b]
    for b in B:m(b)
    # la escala no debe deformar a los hijos: se hereda solo el desplazamiento del extremo
    if S:
        M.clear()
        def m2(b):
            if b in M:return M[b][0]
            p=B[b].get('parent');A=m2(p) if p else np.eye(4)
            h=cabeza(V,b);t=cola(V,b);r=P.get(b,np.eye(3));L=np.eye(4);L[:3,:3]=r;L[:3,3]=h-r@h;own=A@L
            if b in S:
                u=(t-h)/np.linalg.norm(t-h);E=np.eye(3)+(S[b]-1)*np.outer(u,u);e=np.eye(4);e[:3,:3]=E;e[:3,3]=h-E@h
                d=np.eye(4);d[:3,3]=(S[b]-1)*(t-h);M[b]=(own@d,own@e)
            else:M[b]=(own,own)
            return M[b][0]
        for b in B:m2(b)
        T={b:M[b][1] for b in B}
    else:T=M
    O=np.zeros((len(V),4));Vh=np.c_[V,np.ones(len(V))];tot=np.zeros(len(V))
    for b,l in W.items():
        if not l:continue
        i=np.array([x[0] for x in l]);w=np.array([x[1] for x in l]);O[i]+=w[:,None]*(Vh[i]@T[b].T);tot[i]+=w
    ok=tot>1e-6;out=V.copy();out[ok]=O[ok][:,:3]/tot[ok][:,None];return out
def dom(n):
    """hueso dominante de cada vertice"""
    best=np.zeros(n);who=np.empty(n,object)
    for b,l in W.items():
        for i,w in l:
            if w>best[i]:best[i]=w;who[i]=b
    return who
def pose_reposo(ap=27,codo=10):
    P={}
    for s,k in(('L',-1),('R',1)):
        P[f'upperarm01.{s}']=rot([0,0,1],k*ap);P[f'lowerarm01.{s}']=rot([1,0,0],-codo)
        P[f'upperleg01.{s}']=rot([0,0,1],k*1.5)
        for f in(2,3,4,5):
            P[f'finger{f}-1.{s}']=rot([0,0,1],k*14);P[f'finger{f}-2.{s}']=rot([0,0,1],k*16)
    return P
if __name__=='__main__':
    V,G=humano();print(len(V),{k:len(f) for k,f in G.items() if not k.startswith('joint')})
    b=np.unique(np.concatenate([np.ravel(f) for f in G['body']]));print('altura',V[b].min(0),V[b].max(0))
    for n in('upperarm01.L','upperleg01.L','head'):print(n,cabeza(V,n),cola(V,n))
    U=posar(V,pose_reposo());print('posado',U[b].min(0),U[b].max(0))
    import cv2
    im=np.full((900,900,3),255,np.uint8)
    for k,(X,o) in enumerate(((V,250),(U,650))):
        for g,c in(('helper-tights',(200,150,80)),('body',(60,60,60))):
            for f in G[g]:cv2.polylines(im,[np.int32(np.c_[X[f][:,0]*44+o,450-X[f][:,1]*44])],True,c,1)
    cv2.imwrite('chk.jpg',im)
