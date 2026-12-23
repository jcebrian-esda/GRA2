"""acercamiento: del plano fijo al primer plano de cada objeto, sin cortes. La vuelta es el mismo recorrido al reves"""
import sys,time
sys.argv=[sys.argv[0]]+sys.argv[1:]
from sala1 import *
FPS=24;NF=34
S=lambda x:x*x*x*(x*(6*x-15)+10)
# camara final, punto al que mira, lente, desplazamiento (el objeto queda a la derecha del panel)
FI={'mapas':((-1.15,-2.9,1.75),(-2.05,-.05,1.12),30,-.27),'terminal':((.85,-3.30,1.74),(1.42,-1.05,1.33),30,-.372),'registro':((2.33,-2.07,1.80),(3.42,.62,1.70),30,-.395)}
def pon(c,q,u):
    p1,t1,l1,s1=FI[q];p0=Vector((0,-5.7,1.72));t0=Vector((0,0,1.22));q0=(t0-p0).to_track_quat('-Z','Y');q1=(Vector(t1)-Vector(p1)).to_track_quat('-Z','Y')
    c.location=p0.lerp(Vector(p1),u);c.rotation_mode='QUATERNION';c.rotation_quaternion=q0.slerp(q1,u);c.data.lens=27+(l1-27)*u;c.data.shift_x=s1*u
if __name__=='__main__':
    G,c=montar();s=bpy.context.scene;s.render.use_persistent_data=True;s.cycles.max_bounces=3
    if sys.argv[1]=='x':
        import cv2;R=[];s.render.resolution_x,s.render.resolution_y=640,360;s.cycles.samples=8
        for q in('terminal','registro'):
            for u in(.5,1.):pon(c,q,u);render(M+'x.png');R.append(cv2.imread(M+'x.png'))
        cv2.imwrite(M+'v.jpg',np.vstack([np.hstack(R[:2]),np.hstack(R[2:])]))
    else:
        os.makedirs(M+'ac',exist_ok=True)
        for q in FI:
            s.render.resolution_x,s.render.resolution_y=1280,720;s.cycles.samples=20;s.cycles.denoising_prefilter='ACCURATE';s.render.image_settings.file_format='PNG'
            if not os.path.exists(M+f'ac/{q}.png'):pon(c,q,1.);render(M+f'ac/{q}.png')
            s.render.resolution_x,s.render.resolution_y=960,540;s.cycles.samples=8;s.cycles.denoising_prefilter='FAST';s.cycles.max_bounces=3;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
            for i in range(1,NF):
                f=M+f'ac/{q}_{i:02d}.jpg'
                if os.path.exists(f):continue
                pon(c,q,S(i/NF));render(f+'.t.jpg');os.rename(f+'.t.jpg',f)
            print('LISTO',q,flush=True)
        print('FIN',flush=True)
