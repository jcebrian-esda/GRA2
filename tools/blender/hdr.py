"""render de las claves en alta.  hdr.py 1|2|3|4 (fijas y acercamientos)   hdr.py 12|23|34 (trayectos)   hdr.py des"""
import sys;Q=sys.argv[1];SOLO=sys.argv[2:];sys.argv=['hd.py']
from hd import *
import cv2
J=json.load(open(HD+'claves.json'))
def tira(f,n,pre,esc=1.,borde=None):
    import bpy;from nave import render
    calidad(n,4);s=bpy.context.scene;s.cycles.denoising_prefilter=pre;s.render.resolution_x,s.render.resolution_y=round(W*esc),round(H*esc)
    if borde:s.render.use_border=True;s.render.use_crop_to_border=False;s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=borde
    else:s.render.use_border=False
    render(f+'.t.png');os.rename(f+'.t.png',f)
def clave(f,r,i,fija):
    """A: sin cristales; v: lo que anaden los cristales. Fija: ademas la imagen completa"""
    import bpy
    if os.path.exists(HD+f+'.ok'):return
    t0=time.time();vd=[o for o in bpy.data.objects if o.type=='MESH' and es_vidrio(o)]
    for o in vd:o.hide_render=True
    n,pre=(12,'ACCURATE') if fija else (4,'FAST');tira(HD+f+'.png',n,pre);A=cv2.imread(HD+f+'.png');q,d=r.vid(i);m=(q[::2,::2]>0)|(q[1::2,1::2]>0);B=A
    if m.mean()>.0004:
        ys,xs=np.nonzero(m);x0,x1,y0,y1=max(0,xs.min()-24),min(W,xs.max()+25),max(0,ys.min()-24),min(H,ys.max()+25)
        for o in vd:o.hide_render=False
        e=1. if fija else .5;tira(HD+f+'_c.png',n if fija else 6,pre,e,(x0/W,x1/W,1-y1/H,1-y0/H));c=cv2.imread(HD+f+'_c.png').astype(np.float32);a=cv2.resize(A,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32) if e<1 else A.astype(np.float32)
        k=cv2.resize(m.astype(np.uint8),(c.shape[1],c.shape[0]),interpolation=cv2.INTER_NEAREST).astype(np.float32);s=(3. if fija else 2.);v=cv2.GaussianBlur((c-a)*k[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(k,(0,0),s),.02)[...,None]
        if e<1:v=cv2.resize(v,(W,H),interpolation=cv2.INTER_LINEAR)
        cv2.imwrite(HD+f+'_v.png',np.clip(v+64,0,255).astype(np.uint8))
        if fija:g=cv2.GaussianBlur(m.astype(np.float32),(0,0),.7)[...,None];B=np.clip(A+g*(c-A),0,255).round().astype(np.uint8)
        os.remove(HD+f+'_c.png')
    if fija:cv2.imwrite(HD+f+'_b.png',B)
    open(HD+f+'.ok','w').write('');print('T',f,round(time.time()-t0),flush=True)
if __name__=='__main__':
    if Q in OBJ:
        f,c=abre_sala(Q);q0=OBJ[Q][0];tr=[('S'+Q,q0,0,True)]+[('C'+q,q,round(T_IDA*60),True) for q in OBJ[Q]]+[(f'i{q}_{k:04d}',q,k,False) for q in OBJ[Q] for k in J['i'+q][1:-1]]
        from cercas import S5
        for nom,q,k,fija in tr:
            if SOLO and nom not in SOLO:continue
            f(q,S5(k/round(T_IDA*60)));ancha(c);clave(nom,Rep('i'+q),k,fija)
    else:
        p,c,fin=abre_des() if Q=='des' else abre(Q);r=Rep(Q)
        for k in (J[Q][:-1] if Q=='des' else J[Q][1:-1]):                    # la primera y la ultima son las imagenes fijas de las salas
            if SOLO and str(k) not in SOLO:continue
            l,x=c.data.lens,c.data.shift_x;p(k/60);ancha(c);clave(f'{Q}_{k:04d}',r,k,False);c.data.lens,c.data.shift_x=l,x
    print('FIN',Q,flush=True)
