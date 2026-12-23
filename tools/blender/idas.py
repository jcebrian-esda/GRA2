"""acercamientos de las salas 2, 3 y 4, con los encuadres de cercas.py"""
import sys,time
Q=sys.argv[1:];sys.argv=[sys.argv[0],'n']
from cercas import *
NF=34
for n in(Q or ['2','3','4']):
    falta=[q for q in FI[n] if not all(os.path.exists(M+f'ac/{q}_{i:02d}.jpg') for i in range(4,31))]
    if not falta:continue
    cache.clear();G,c=MO[n]();s=bpy.context.scene;s.render.use_persistent_data=True;s.cycles.max_bounces=3;s.cycles.diffuse_bounces=1;s.cycles.glossy_bounces=2;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False;s.cycles.samples=8;s.cycles.denoising_prefilter='FAST';s.render.resolution_x,s.render.resolution_y=960,540;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
    for q in falta:
        t=time.time()
        for i in range(4,31):   # los extremos casi no se mueven: se interpolan al montar
            f=M+f'ac/{q}_{i:02d}.jpg'
            if os.path.exists(f):continue
            pon(c,FI[n][q],S5(i/NF));render(f+'.t.jpg');os.rename(f+'.t.jpg',f)
        print('LISTO',q,round(time.time()-t),flush=True)
print('FIN',flush=True)
