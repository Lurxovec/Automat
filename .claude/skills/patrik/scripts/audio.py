import json,wave,numpy as np
SR=44100;T=json.load(open('timing.json'));N=int(T['end']*SR);mus=np.zeros(N);fx=np.zeros(N);vo=np.zeros(N);rng=np.random.default_rng(3)
def add(b,t,x,g=1):
    i=int(t*SR); 
    if i<0 or i>=N:return
    x=x[:N-i]; b[i:i+len(x)]+=x*g
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def lp(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/f)**4),len(x))
def bp(x,a,b): return lp(x,b)-lp(x,a)
def pluck(m,d=.5): t=tt(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+4*k))/k for k in(1,2,3,4))*np.minimum(1,t/.004)
def word(i,w): 
    s=next(s for s in T['segs'] if s['id']==i);return next(x['t'] for x in s['words'] if x['w'].startswith(w))
beat=60/112
chords=[(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])]
k=0;t=0
while t<T['end']:
    b,c=chords[(k//8)%4]; pat=[0,None,1,2,None,1,2,1]
    if k%4==0 or k%8==6: add(mus,t,pluck(b,.7),.5)
    p=pat[k%8]
    if p is not None: add(mus,t,pluck(c[p]+12*(k%16>11),.4),.26)
    if k%2: n=tt(.04);add(mus,t,(lambda z:z-lp(z,6000))(rng.standard_normal(len(n)))*np.exp(-n*120),.09)
    if k%8==0: n=tt(beat*4+.3);env=np.minimum(1,n/.4)*np.minimum(1,(n[-1]-n)/.4);add(mus,t,sum(np.sin(2*np.pi*hz(m)*n+np.sin(n*5)*.3) for m in c)*env,.05)
    k+=1;t+=beat/2
def whoosh(d=.35): n=tt(d);return bp(rng.standard_normal(len(n)),500,3500)*np.sin(np.pi*n/d)**2
def blip(f=900,d=.12): n=tt(d);return np.sin(2*np.pi*(f*n+f*2*n*n))*np.exp(-n*28)
def bell(ms,d=1.2): n=tt(d);return sum(np.sin(2*np.pi*hz(m)*np.maximum(0,n-i*.06))*np.exp(-np.maximum(0,n-i*.06)*5)*(n>i*.06) for i,m in enumerate(ms))
def tick(): n=tt(.03);return np.sin(2*np.pi*2400*n)*np.exp(-n*180)
for s in T['scenes'][1:]: add(fx,s['t']-.15,whoosh(),.35)
def noise(n): return rng.standard_normal(n)
def seq(items,d=2.5):
    b=np.zeros(int(d*SR))
    for t,x,g in items:
        i=int(t*SR); x=x[:len(b)-i]; b[i:i+len(x)]+=x*g
    return b
def thud(f=250): return lp(noise(9000),f)*np.exp(-np.arange(9000)/1700)
def thunder(): n=tt(2.6);b=lp(noise(len(n)),190)*np.exp(-n*1.6)*(1+.6*np.sin(n*23))*2.2;m=tt(.25);b[:len(m)]+=noise(len(m))*np.exp(-m*22)*.25;return b
def powerdown(): n=tt(.7);return np.sin(2*np.pi*(320*n-200*n*n))*np.exp(-n*3)*.22
def hum(): n=tt(1.5);return (np.sin(2*np.pi*100*n)+.5*np.sin(2*np.pi*200*n))*np.minimum(1,n/.1)*np.minimum(1,(1.5-n)/.1)*.06
def piano(): return seq([(i*.2,pluck(m,.8),.17) for i,m in enumerate([69,72,76,81,80,76,72,68])])
SFX={'stamp':lambda:thud(400)*1.6,'ticks':lambda:seq([(i*.15,tick(),.35) for i in range(5)]),'sparkle':lambda:bell([88,84,81,76])*.16,'thunder':thunder,'powerdown':powerdown,
'chime':lambda:bell([72,76,79,84])*.13,'reveal':lambda:bell([76,81,85,88])*.17,'stomps':lambda:seq([(i*.22,thud(),1.7) for i in range(3)]+[(i*.22,blip(600+i*150),.15) for i in range(3)]),
'pop':lambda:blip()*.2,'blips':lambda:seq([(i*.28,blip(700+i*200),.2) for i in range(3)]),'hum':hum,'piano':piano,'thud':lambda:thud()*1.7,'whoosh':lambda:whoosh()*.35}
for s in json.load(open('script.json')):
    for name,w,off in s.get('sfx',[]): add(fx,word(s['id'],w)+off,SFX[name]())
for s in T['segs']:
    w=wave.open(f"vo_{s['id']}.wav");r=w.getframerate();x=np.frombuffer(w.readframes(-1),'<i2')/32768
    add(vo,s['t'],np.interp(np.arange(int(len(x)*SR/r))*r/SR,np.arange(len(x)),x))
env=lp(np.abs(vo),6);duck=1-.5*np.clip(env/.08,0,1)
mix=vo*.95+mus*.42*duck+fx*.42*(1-.25*np.clip(env/.08,0,1)); f=int(.5*SR);mix[-f:]*=np.linspace(1,0,f)
mix=np.tanh(mix*1.1)*.93
w=wave.open('mix.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((mix*32000).astype('<i2').tobytes());w.close()
r=lambda a:round(20*np.log10(np.sqrt((a**2).mean())+1e-9),1);print('rms vo/mus/fx',r(vo),r(mus*.42*duck),r(fx*.42),'peak',abs(mix).max())
