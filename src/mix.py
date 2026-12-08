import sys
import numpy as np,subprocess as sp,wave
s=48000
n=int(46.2*s)
a=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-stream_loop','-1','-i',sys.argv[1],'-t','46.2','-ar','48000','-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2)[:n].astype(float)
a*=np.interp(np.arange(n)/s,[0,17.8,19.6,20.13,20.37,20.43,21.1,39.46,40.35,45.45,46.2],[.67,.67,.52,.11,.07,.78,.68,.68,.43,.43,0])[:,None]
rng=np.random.default_rng(293)
def add(k,x,pan=0):
 j=round(k*s);a[j:j+len(x)]+=x[:,None]*np.array([1-pan,1+pan])
t=np.arange(s)/s
for k in [2.9,5,6.64,8,9.8,12.15,14.85,17.72,20.43,23.94,27.66,30.55,33.37,36.45,39.46]:
 add(k,(.33 if k==20.43 else .14)*np.sin(2*np.pi*(49*t+2.55*(1-np.exp(-38*t))))*np.exp(-8*t))
for k in [2.9,8,12.15,14.85,17.72,20.43,21.25,27.66,33.37,39.46]:
 x=np.convolve(rng.normal(size=s),np.ones(22)/22,'same')
 add(k-.54,(.53 if k==20.43 else .26)*x*np.exp(-((t-.50)/.13)**2))
for j,k in enumerate([3,3.13,3.26,10,10.13,10.26,10.39,15,15.17,15.34,20.43,20.55,20.67,24.12,24.28,24.44]):
 add(k,.045*np.sin(2*np.pi*[660,825,990][j%3]*t)*np.exp(-t*(6 if k>=20 and k<21 else 33))*(1-np.exp(-t*580)),.22*(-1)**j)
with wave.open(sys.argv[2],'wb') as f:
 f.setparams((2,2,s,0,'NONE','NONE'));f.writeframes((np.clip(a,-.98,.98)*32767).astype('<i2').tobytes())
