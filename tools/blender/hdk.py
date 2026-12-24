import sys;Q=sys.argv[1:];sys.argv=['hd.py']
from hd import *
J=json.load(open(HD+'claves.json')) if os.path.exists(HD+'claves.json') else {}
for q in Q:
    t0=time.time();J[q]=elige(q,n=round(T_IDA*60)+1,paso=1.75,giro=26.,maxh=.6) if q[0]=='i' else elige(q,paso=1.3,giro=18.,maxh=.5);print(q,len(J[q]),J[q],round(time.time()-t0),'s',flush=True);json.dump(J,open(HD+'claves.json','w'))
