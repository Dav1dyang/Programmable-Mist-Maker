from photometry import *
from layout import *
results={}
for d in (0,40):
 print('Computing',d,flush=True)
 for name,p in [('V4',v4(d)),('Wide',(d,11.7,*design(d)[2:])),('Even',(d,9.5,0.,*design(d)[3:])),('Nested',design(d))]:
  key=name+str(d)
  results[key]=obj={'path':p,'curve':shape(p),'clip_stations':clips(p).round(2).tolist()}
  for typ,kw in [('central',{}),('low scatter',dict(sig=.3,white=.25,core=.35,orange=.2)),('high scatter',dict(sig=2,white=.65,core=.8,orange=.48)),('outward',dict(front=.55)),('clip loss',dict(atten=.4)),('short glow',dict(span=(10.,280.))),('direct',dict(bounces=0,sig=0))]:
   fields=field(p,**{'bounces':8,**kw},fine=True)
   obj[typ]=stats(fields)
   if typ=='central':np.savez(key+'.npz',**{'b'+str(i):v for i,v in enumerate(fields)})
  print(key, obj['central'],flush=True)
open('Optics.json','w').write(json.dumps(results,indent=2))
