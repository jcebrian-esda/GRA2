from film_h import *
import film,time
q,fase,paso=sys.argv[1],sys.argv[2],int(sys.argv[3])   # paso 2: fotogramas pares; 1: los que falten
if q=='rob':en0=film.montar('robotA');m=None
else:en0,m=montar_h()
s=bpy.context.scene;s.render.resolution_x,s.render.resolution_y=1280,720;s.cycles.use_denoising=True;s.cycles.denoising_prefilter='FAST';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=97
s.cycles.samples=9 if fase=='rev' else 7;s.cycles.max_bounces=2 if fase=='rev' else 1;s.cycles.use_light_tree=False;s.cycles.adaptive_threshold=.08;s.cycles.adaptive_min_samples=3;s.cycles.glossy_bounces=1;s.cycles.diffuse_bounces=1;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False
ZS=[(n,[x for x in mt.node_tree.nodes if x.type=='MAP_RANGE'][0]) for mt in bpy.data.materials if mt.node_tree for n in mt.node_tree.nodes if n.type=='VALUE' and n.label=='zs']
def en(t):
    en0(t)
    if .9<=t<4.7:
        z=max(.045,2.25-2.35*S(1.0,4.6,t));f=1-S(4.02,4.45,t)
        for n,r in ZS:n.outputs[0].default_value=z;r.inputs[3].default_value=3.2*f
idx=list(range(22,108)) if fase=='scan' else list(range(114,264 if q=='ali' else 224))
if fase=='rev':idx=[i for i in idx if (i%2==0)==(paso==2)]
t0=time.time();k=0
for i in idx:
    f=f'{M}ff/{q}_{i:04d}.jpg'
    if os.path.exists(f):continue
    t=i/FPS;en(t)
    if q=='ali':m.poner(S(E0,E1,t));camA(t)
    render(f+'.t.jpg');os.rename(f+'.t.jpg',f);k+=1
    if k in(4,20):print(q,fase,'s/f',round((time.time()-t0)/k,2),flush=True)
print(q,fase,paso,'fin',k,round(time.time()-t0),flush=True)
