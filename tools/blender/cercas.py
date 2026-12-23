"""primeros planos de los objetos de las salas 2, 3 y 4. x = prueba, r = calidad"""
import sys
MODO=sys.argv[1];CUAL=sys.argv[2:] or ['2','3','4']
from sala4 import *
FI={'2':{'taza':((-2.05,-2.55,1.36),(-1.95,-1.43,.93),42,-.335),'maqueta':((.96,-3.03,1.57),(1.40,-1.0,1.32),30,-.35),'arcon':((1.95,-3.85,1.30),(2.92,-.45,.35),30,-.36),'ventana2':((-2.3,-1.7,1.70),(-3.45,2.3,1.85),30,-.30),'diario2':((2.33,-2.07,1.90),(3.42,.62,1.80),30,-.395)},
'3':{'muestras':((-1.2,-3.85,1.48),(-2.25,-.15,.92),30,-.35),'banco':((1.15,-3.5,1.65),(2.18,-.40,.98),30,-.34),'diario3':((2.33,-2.07,2.04),(3.42,.62,1.94),30,-.395)},
'4':{'capsulas4':((-2.17,-2.1,1.72),(-3.25,2.1,1.72),30,-.36),'pertenencias':((-1.05,-3.45,1.18),(-1.75,-1.12,.52),30,-.29),'taquilla':((.81,-3.4,1.52),(1.36,-1.25,1.22),30,-.36),'registro_turnos':((2.46,-3.2,1.86),(3.75,1.35,1.88),30,-.36)}}
MO={'2':montar_s2,'3':montar_s3,'4':montar_s4}
S5=lambda x:x*x*x*(x*(6*x-15)+10)
def pon(c,F,u):
    p1,t1,l1,s1=F;p0=Vector((0,-5.7,1.72));t0=Vector((0,0,1.22));q0=(t0-p0).to_track_quat('-Z','Y');q1=(Vector(t1)-Vector(p1)).to_track_quat('-Z','Y')
    c.location=p0.lerp(Vector(p1),u);c.rotation_mode='QUATERNION';c.rotation_quaternion=q0.slerp(q1,u);c.data.lens=27+(l1-27)*u;c.data.shift_x=s1*u
if __name__=='__main__':
    os.makedirs(M+'ac',exist_ok=True);import cv2;R=[]
    for n in CUAL:
        cache.clear();G,c=MO[n]();s=bpy.context.scene;s.render.use_persistent_data=True;s.cycles.max_bounces=4 if MODO=='r' else 3
        for q,F in FI[n].items():
            if MODO=='x':
                s.render.resolution_x,s.render.resolution_y=480,270;s.cycles.samples=6;pon(c,F,1.);render(M+'x2.png');R.append(cv2.imread(M+'x2.png'))
            elif not os.path.exists(M+f'ac/{q}.png'):
                s.render.resolution_x,s.render.resolution_y=1280,720;s.cycles.samples=14;pon(c,F,1.);render(M+f'ac/{q}.t.png');os.rename(M+f'ac/{q}.t.png',M+f'ac/{q}.png');print('LISTO',q,flush=True)
    if MODO=='x':
        while len(R)%3:R.append(R[0]*0)
        cv2.imwrite(M+'v3.jpg',np.vstack([np.hstack(R[i:i+3]) for i in range(0,len(R),3)]))
    print('FIN',flush=True)
