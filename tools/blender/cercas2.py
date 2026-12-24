"""primeros planos y acercamientos de las salas 2, 3 y 4 con la nave en cruz.  cercas2.py x|r|i [salas]"""
import sys,time
MODO=sys.argv[1];CUAL=sys.argv[2:] or ['2','3','4'];sys.argv=[sys.argv[0],'n']
from nave import *
import cercas
from cercas import S5,pon
FI=dict(cercas.FI)
FI['2']={'taza':((-1.255,-2.15,1.36),(-1.155,-1.03,.93),41,-.338),'maqueta':((.745,-2.95,1.32),(1.185,-.75,.66),28,-.36),'arcon':((-.10,-3.3,1.25),(.05,-.2,.33),27.5,-.372),'ventana2':((.0,-2.6,1.72),(.0,4.3,1.80),27,-.255),'diario2':((2.20,.72,2.08),(2.71,3.57,1.98),30,-.395)}
FI['3']=dict(FI['3']);p,t,l,h=FI['3']['banco'];FI['3']['banco']=((p[0]+.035,)+p[1:],(t[0]+.035,)+t[1:],l,h)
def sala(n):
    limpio(.55 if n=='2' else .5);{'2':sala2b,'3':lab,'4':camarote}[n]();return cam_sala(0)
NF=34;D=M+'ac2/'
if __name__=='__main__':
    os.makedirs(D,exist_ok=True);import cv2;R=[]
    for n in CUAL:
        c=sala(n);s=bpy.context.scene;s.render.use_persistent_data=True;y=s.cycles
        for q,F in FI[n].items():
            if MODO=='x':
                y.max_bounces=3;s.render.resolution_x,s.render.resolution_y=480,270;y.samples=6
                for u in((.45,.75,1.) if n=='2' else(1.,)):pon(c,F,u);render(M+'x2.png');R.append(cv2.imread(M+'x2.png'))
            if MODO=='r' and not os.path.exists(D+q+'.png'):
                y.max_bounces=4;s.render.resolution_x,s.render.resolution_y=1280,720;y.samples=14;pon(c,F,1.);render(D+q+'.t.png');os.rename(D+q+'.t.png',D+q+'.png');print('LISTO',q,flush=True)
            if MODO=='i':
                y.max_bounces=3;y.diffuse_bounces=1;y.glossy_bounces=2;y.caustics_reflective=False;y.caustics_refractive=False;y.samples=8;y.denoising_prefilter='FAST';s.render.resolution_x,s.render.resolution_y=960,540;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95;t0=time.time()
                for i in range(4,31):
                    f=D+f'{q}_{i:02d}.jpg'
                    if os.path.exists(f):continue
                    pon(c,F,S5(i/NF));render(f+'.t.jpg');os.rename(f+'.t.jpg',f)
                print('LISTO',q,round(time.time()-t0),flush=True)
    if MODO=='x':
        while len(R)%3:R.append(R[0]*0)
        cv2.imwrite(M+'v5.jpg',np.vstack([np.hstack(R[i:i+3]) for i in range(0,len(R),3)]))
    print('FIN',flush=True)
