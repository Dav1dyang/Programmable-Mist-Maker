from photometry import path,L,np,bands
def design(d):return (0,9.5,5.,43.5,168.3) if not d else (40,9.5,2.,40.2,127.7)
def clips(P):
 # Snap stations keep the dry service groove open. Orient saddles normal to the local tangent.
 s=np.arange(3,291,.2);v=path(*P,s);az=np.arctan2(v[:,1],v[:,0])
 good=s[abs(az)>.45];ss=[]
 for t in np.linspace(4,288,26):
  x=float(good[np.argmin(abs(good-t))])
  if ss and x-ss[-1]<7:continue
  ss.append(x)
 return np.array(ss)
if __name__=='__main__':
 for d in (0,40):
  P=design(d)
  s=clips(P);print(s,np.diff(s).max());print(path(*P,np.array([-7.5])))
