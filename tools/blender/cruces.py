"""cruce entre dos salas: misma camara, mismos tiempos que el cruce 1-2 aprobado.  cruces.py <a> x|r"""
import sys,time
A_=sys.argv[1];MODO_=sys.argv[2];sys.argv=[sys.argv[0],'n']
import cercas
from sala4 import *
import cruce
from cruce import recorrido,poner,FPS,T_AB,T_AF,T_M
def montar_ab(a):
    G,c=(montar if a=='1' else cercas.MO[a])(*(() if a=='1' else (0,)))
    h=[o for o in bpy.data.objects if o.name.startswith(('Platforms/Door_DarkMetal','luzhoja'))]
    for y in(4,):pieza('Platforms/Platform_Simple2',(0,y,0));pieza('Platforms/Platform_Metal2',(0,y,3),volteo=True);pieza('Walls/WallAstra_Straight_Divided',(0,y,0));pieza('Walls/WallAstra_Straight',(0,y,0),180)
    pieza('Platforms/Door_Frame_SquareTall',(0,6,0));casco2(16)
    if a=='1':objetos2(16)
    elif a=='2':pieza('Walls/WallAstra_Straight_Flat',(-4,16,0),-90);objetos3(16)
    else:
        for o in pieza('Walls/WallAstra_Straight_Flat',(-4,16,0),-90):hueco(o,-3.74-1.15,-3.74+1.15,1.08,1.08+1.56)
        objetos4(16)
    punto((0,4,2.6),46,(.62,.80,1.));caja('pl',(0,4,2.93),(1.1,.16,.04),emis('plafon',(.7,.88,1.),4),0)
    return c,[(o,o.location.copy()) for o in h]
if __name__=='__main__':
    c,hojas=montar_ab(A_);pos,n,Tt=recorrido();s=bpy.context.scene;s.render.use_persistent_data=True;s.cycles.samples=7;s.cycles.max_bounces=2;s.cycles.diffuse_bounces=1;s.cycles.glossy_bounces=1;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False;s.cycles.denoising_prefilter='FAST';s.cycles.adaptive_threshold=.05;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
    s.cycles.transparent_max_bounces=6
    if MODO_=='x':
        import cv2;R=[];s.render.resolution_x,s.render.resolution_y=480,270
        for t in(.2,1.5,2.6,4.6,6.6,n/FPS):t0=time.time();poner(t,c,hojas,pos);render(M+'x5.jpg');R.append(cv2.imread(M+'x5.jpg'));print('T',t,round(time.time()-t0,1),flush=True)
        cv2.imwrite(M+f'cx{A_}.jpg',np.vstack([np.hstack(R[:3]),np.hstack(R[3:])]))
    else:
        D=M+f'cr{A_}/';os.makedirs(D,exist_ok=True);s.render.resolution_x,s.render.resolution_y=800,450
        for i in range(n):
            f=f'{D}{i:04d}.jpg';t=i/FPS
            if os.path.exists(f) or t<T_AB-.05 or t>T_M+Tt+.05 or (t<T_M-.05 and i%2):continue
            poner(t,c,hojas,pos);render(f+'.t.jpg');os.rename(f+'.t.jpg',f)
        print('FIN',n,flush=True)
