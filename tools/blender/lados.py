"""franjas laterales del despertar, lo que queda fuera de 16:9"""
import sys;sys.argv=['hd.py']
from hd import *
import cv2
p,c,_=abre_des();import bpy;from nave import render
s=bpy.context.scene;os.makedirs('/home/claude/m/dl',exist_ok=True);B=.105
fs=[k for k in sorted(int(f[:4]) for f in os.listdir('/home/claude/m/dp') if '.t.' not in f) if k<=182]
for k in fs:
    f=f'/home/claude/m/dl/{k:04d}'
    if os.path.exists(f+'.ok'):continue
    t0=time.time();l,x=c.data.lens,c.data.shift_x;p(k/24-DES0);ancha(c);calidad(5,3);s.render.resolution_x,s.render.resolution_y=1184,540;s.cycles.denoising_prefilter='FAST';s.render.use_border=True;s.render.use_crop_to_border=True;s.render.border_min_y,s.render.border_max_y=0,1
    for n,a,b in(('i',0,B),('d',1-B,1)):s.render.border_min_x,s.render.border_max_x=a,b;render(f+n+'.png')
    open(f+'.ok','w').write('');c.data.lens,c.data.shift_x=l,x
    if k in fs[:3]:print('T',k,round(time.time()-t0,1),flush=True)
print('FIN',flush=True)
