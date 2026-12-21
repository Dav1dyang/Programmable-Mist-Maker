"""Relative light study only. Periodic cylinder convolution of wall/mandrel flux.
No material measurements. In mm, radians. One filament. No modification to release files."""
import numpy as np, math, json
from scipy import fft,ndimage
from functools import lru_cache
L=292.5
def bands(d):
 return [(49.6,65.6),(80.8,96.8),(112,128),(143.2,159.2)] if not d else [(47.2,62.2),(76.6,91.6),(106,121)]
def path(d,r,a,start,end,s,phase=0.,theta=np.pi/2):
 # Arc-length formulation: end-to-end derivative norm is 1
 n=4-d//40;w=2*np.pi*n/L;h=end-start
 x=np.linspace(0,L,2401)
 vz=h/L+a*w*np.cos(w*x+phase);assert np.max(abs(vz))<.999
 v=np.sqrt(1-vz*vz)
 ang=np.r_[0,np.cumsum(v[1:]+v[:-1])*L/4800/r]+theta
 al=np.interp(s,x,ang)
 z=start+h*s/L+a*(np.sin(w*s+phase)-np.sin(phase))
 z=np.where(s<0,start+vz[0]*s,z)
 X=r*np.cos(al)-np.sin(theta)*np.minimum(0,s)*v[0]
 Y=r*np.sin(al)+np.cos(theta)*np.minimum(0,s)*v[0]
 return np.stack([X,Y,z],axis=-1)
def shape(P):
 q=path(*P,np.linspace(0,L,2926));v=np.diff(q,axis=0)
 t=np.unwrap(np.arctan2(q[:,1],q[:,0]))
 return dict(turns=float((t[-1]-t[0])/(2*np.pi)),Rmin=float(.01/np.max(np.linalg.norm(np.diff(v,axis=0),axis=1))),zlow=float(path(*P,np.array([-7.5]))[0,2]),high=float(q[-1,2]))
R=14.82
def grids(H,W,dz):
 z=np.arange(H)*dz-10;ang=np.arange(W)*2*np.pi/W
 return z,ang
@lru_cache(maxsize=14)
def kernels(r,H,W,dz,front):
 c=r-1.0
 z,ang=grids(H,W,dz)
 C=np.cos(ang)[None,:];D=(np.fft.fftfreq(H)*H*dz)[:,None]**2
 # flux exchange for cylindrical surfaces. Flux per source bin, not radiant intensity.
 def k(a,b,pt=False):
  dist2=(a-b)**2+2*a*b*(1-C)+D
  direct=(C >= np.cos(np.arccos(c/a)+np.arccos(c/b)))
  receive=np.maximum(0,(b-a*C)*(1 if b==R else -1))
  if pt:emit=(1+front*(b*C-a)/np.sqrt(dist2))/4
  else:emit=np.maximum(0,(b*C-a)*(1 if a==c else -1))/np.sqrt(np.maximum(1e-15,dist2))
  return direct*emit*receive/(np.maximum(1e-15,dist2)**1.5)*2*b*dz/W
 o,i=k(r,R,True),k(r,c,True)
 oi,oo,io=k(R,c),k(R,R),k(c,R)
 n=o.sum()+i.sum();m=oi.sum()+oo.sum()
 assert .94<n<1.08 and .94<m<1.08 and .94<io.sum()<1.08,(n,m,io.sum())
 return tuple(fft.rfft2(f)for f in (o/n,i/n,oi/m,oo/m,io/io.sum()))
def field(P,sig=1.0,core=.65,white=.48,orange=.32,front=0.,fine=False,bounces=6,atten=0.,span=(3.,288.)):
 d,r,a,start,end=P
 H,W,dz=(1024,320,.3)if fine else (384,96,.75)
 z,ang=grids(H,W,dz)
 B=bands(d);n=len(B)
 masks=[(z>=i)&(z<j)for i,j in B]
 lit=np.any(masks,axis=0);on=((z>=34.6)&(z<(164-d if a==0 and start==42.2 else end+2.6)))
 # Surface reflected fraction. Remaining flux is either lost or exits. No light leaks from the orange surface.
 refl=on[:,None]*np.where(lit,white,orange)[:,None]
 o,i,oi,oo,io=kernels(r,H,W,dz,front)
 S=np.zeros((H,W));s=np.linspace(span[0],span[1],2400)-7.5
 pts=path(*P,s)
 f=(pts[:,2]+10)/dz;t=np.arctan2(pts[:,1],pts[:,0])*W/(2*np.pi)
 # Conservative local shadow sensitivity, with paired 3.36 mm arc retainers.
 weight=np.ones(len(s))
 if atten:
  from layout import clips
  for loc in clips(P):weight[abs(s-loc)<1.68]*=1-atten
 for l in [0,1]:
  a0=np.floor(f).astype(int)+l
  for m in [0,1]:
   b0=np.floor(t).astype(int)+m
   np.add.at(S,(a0,b0%W),(1-abs(f-a0))*(1-abs(t-b0))*weight/len(s))
 F=fft.rfft2(S);O=fft.irfft2(o*F);I=fft.irfft2(i*F);E=O.copy()
 for _ in range(bounces):
  A=fft.rfft2(O*refl);B2=fft.rfft2(I*(core*on[:,None]))
  O=fft.irfft2(A*oo+B2*io);I=fft.irfft2(A*oi)
  E+=O
 # Approximate lateral diffusion within the milky wall. End the spread at each orange boundary.
 maps=[]
 for mask in masks:
  ii=E[mask]
  if sig:ii=ndimage.gaussian_filter(ii,(sig/dz,sig*W/(2*np.pi*R)),mode=('reflect','wrap'))
  maps.append(ii/(2*np.pi*R*dz/W))
 return np.array(maps,dtype=object)if len({v.shape for v in maps})>1 else np.array(maps)
def stats(fields):
 bands=np.array([t.mean() for t in fields]);tot=bands.mean()
 vert=np.array([t.mean(0)for t in fields]);allp=np.concatenate(list(fields))
 return dict(mean=float(tot),band_means=(bands/tot).round(4).tolist(),band_ratio=float(bands.min()/bands.max()),around_cv=float(np.std(vert)/tot),worst_side=float(vert.min()/tot),pixel_cv=float(np.std(allp)/tot),p10_p90=float(np.quantile(allp,.10)/np.quantile(allp,.90)),p95=float(np.quantile(allp,.95)/tot))
def v4(d):return (d,9.5,0,42.2,163.6-d)
def pick(d,r=9.8,a=3.4,shift=0,grow=0):return(d,r,a,(42 if not d else 39.95)+shift-grow,(166.8 if not d else 128.15)+shift+grow)
def cases(d,r):
 for a in (0.,1.,2.,3.,4.,4.6,5.0) if not d else (0.,1.,2.,3.,4.,4.2):
  for shift in (-1.5,0,1.5,3.0):
   for grow in (-6,-4,-2,0,2):
    P=pick(d,r,a,shift,grow)
    if P[3]<39.8 or P[4]>168.6-d:continue
    sh=shape(P)
    if sh['Rmin']<6 or sh['zlow']<36:continue
    st=stats(field(P))
    score=st['pixel_cv']+.60*st['around_cv']-.35*st['worst_side']-.08*st['band_ratio']
    yield (round(score,5),P,{k:round(st[k],4)for k in ['pixel_cv','around_cv','worst_side','band_ratio','p10_p90']},sh)
if __name__=='__main__':
 for d in (0,40):
  print('baseline',v4(d),stats(field(v4(d))),flush=True)
  for r in (9.05,9.5,9.8,10.1,10.5,10.9,11.7):
   tab=sorted(cases(d,r))
   print(d,r,tab[0][:3],'constant', min(x for x in tab if x[1][2]==0)[:3],flush=True)
