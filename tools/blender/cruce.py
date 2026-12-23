from sala2 import *
import time
FPS=24;Y0,Y1=-5.7,10.3;T_AB,T_AF=.5,2.5;T_M=2.35;V=2.35;AC=1.3
S=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1.,max(0.,(t-a)/(b-a))))
def recorrido():
    """perfil de velocidad de paso: arranca y frena suave"""
    L=Y1-Y0;Tt=L/V+AC;n=int(math.ceil((T_M+Tt+.6)*FPS));v=lambda t:V*S(0,AC,t)*(1-S(Tt-AC,Tt,t));dt=1/960;p=[0.];
    for i in range(int((Tt+1)*960)):p.append(p[-1]+v(i*dt)*dt)
    k=L/p[-1];return (lambda t:Y0+k*p[min(len(p)-1,int(max(0,t-T_M)*960))]),n,Tt
def montar2():
    G,c=montar();h=[o for o in bpy.data.objects if o.name.startswith(('Platforms/Door_DarkMetal','luzhoja2'))]
    # las hojas interactuables son las de la sala 1
    for y in(4,):pieza('Platforms/Platform_Simple2',(0,y,0));pieza('Platforms/Platform_Metal2',(0,y,3),volteo=True);pieza('Walls/WallAstra_Straight_Divided',(0,y,0));pieza('Walls/WallAstra_Straight',(0,y,0),180)
    pieza('Platforms/Door_Frame_SquareTall',(0,6,0))
    casco2(16);objetos2(16)
    punto((0,4,2.6),46,(.62,.80,1.));caja('pl',(0,4,2.93),(1.1,.16,.04),emis('plafon',(.7,.88,1.),4),0)
    return G,c,[(o,o.location.copy()) for o in h]
def poner(t,c,hojas,pos):
    z=3.02*S(T_AB,T_AF,t)
    for o,l in hojas:o.location=l+Vector((0,0,z))
    y=pos(t);u=S(Y0,Y0+3.5,y)*(1-S(Y1-4.0,Y1,y));c.location=(0,y,1.72);c.rotation_euler=(Vector((0,y+5.7,1.22+.36*u))-c.location).to_track_quat('-Z','Y').to_euler()
if __name__=='__main__':
    G,c,hojas=montar2();pos,n,Tt=recorrido();s=bpy.context.scene;s.render.resolution_x,s.render.resolution_y=800,450;s.render.use_persistent_data=True
    s.cycles.samples=7;s.cycles.max_bounces=2;s.cycles.diffuse_bounces=1;s.cycles.glossy_bounces=1;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False;s.cycles.denoising_prefilter='FAST';s.cycles.adaptive_threshold=.05;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
    print('DUR',n/FPS,n,flush=True)
    if sys.argv[1]=='x':
        import cv2;R=[]
        for t in(1.5,2.6,4.6,5.6,6.6,n/FPS):t0=time.time();poner(t,c,hojas,pos);render(M+'x.jpg');R.append(cv2.imread(M+'x.jpg'));print('T',t,round(pos(t),2),round(time.time()-t0,1),flush=True)
        cv2.imwrite(M+'v.jpg',np.vstack([np.hstack(R[:3]),np.hstack(R[3:])]))
    else:
        os.makedirs(M+'cr',exist_ok=True)
        for i in range(n):
            f=f'{M}cr/{i:04d}.jpg';t=i/FPS
            if os.path.exists(f) or t<T_AB-.05 or t>T_M+Tt+.05 or (t<T_M-.05 and i%2):continue
            poner(t,c,hojas,pos);render(f+'.t.jpg');os.rename(f+'.t.jpg',f)
        print('FIN',flush=True)
