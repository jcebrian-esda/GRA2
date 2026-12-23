import cv2,numpy as np
_d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);_g=None
def medio(a,b):
    """imagen intermedia entre dos consecutivas, siguiendo el movimiento"""
    global _g
    h,w=a.shape[:2]
    if _g is None or _g[0].shape!=(h,w):_g=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    p,q=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in(a,b)]
    if cv2.absdiff(p,q).max()<3:return a
    f=_d.calc(p,q,None);r=_d.calc(q,p,None);x,y=_g
    A=cv2.remap(a,x-f[...,0]*.5,y-f[...,1]*.5,1,borderMode=1);B=cv2.remap(b,x-r[...,0]*.5,y-r[...,1]*.5,1,borderMode=1)
    # donde un sentido se sale del cuadro, manda el otro
    va=((x-f[...,0]*.5>0)&(x-f[...,0]*.5<w-1)).astype(np.float32);vb=((x-r[...,0]*.5>0)&(x-r[...,0]*.5<w-1)).astype(np.float32);s=np.maximum(va+vb,1e-3);wa=cv2.merge([np.where(va+vb>0,va/s,.5)]*3).astype(np.float32)
    return cv2.convertScaleAbs(A.astype(np.float32)*wa+B.astype(np.float32)*(1-wa))
def doblar(F):
    R=[]
    for a,b in zip(F,F[1:]):R+= [a,medio(a,b)]
    return R+[F[-1]]

def entre(a,b,k):
    """imagen a una fraccion k del camino entre a y b"""
    h,w=a.shape[:2];x,y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));p,q=[cv2.cvtColor(z,cv2.COLOR_BGR2GRAY) for z in(a,b)];f=_d.calc(p,q,None);r=_d.calc(q,p,None)
    return cv2.addWeighted(cv2.remap(a,x-f[...,0]*k,y-f[...,1]*k,1,borderMode=1),1-k,cv2.remap(b,x-r[...,0]*(1-k),y-r[...,1]*(1-k),1,borderMode=1),k,0)
