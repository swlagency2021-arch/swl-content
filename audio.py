import sys,json,numpy as np,wave
out,dur,seed,cuts=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),json.loads(sys.argv[4])
R=44100;n=int(dur*R);m=np.zeros(n);g=np.random.default_rng(seed);beat=60/[96,104,112][seed%3]
def add(t,s,v=1):
    i=int(t*R)
    if i<n: s=s[:n-i]; m[i:i+len(s)]+=s*v
def tone(f,d,dec,h=(1,.35,.12)):
    x=np.arange(int(d*R))/R; return sum(a*np.sin(2*np.pi*f*(k+1)*x) for k,a in enumerate(h))*np.exp(-x*dec)*np.minimum(1,x*200)
root=[196,220,174.6][seed%3];ch=[[0,3,7,10],[-4,0,3,7],[3,7,10,14],[-2,2,5,9]]
b=0;t=0
while t<dur:
    c=ch[(b//4)%4]
    if b%4==0:
        x=np.arange(int(4*beat*R))/R;e=np.minimum(1,x*2)*np.minimum(1,(4*beat-x)*3)
        for s in c: add(t,np.sin(2*np.pi*root/1*2**(s/12)*x+.3*np.sin(x*5))*e,.035)
        add(t,tone(root/2*2**(c[0]/12),beat*3,1.2),.16)
    x=np.arange(int(.28*R))/R;add(t,np.sin(2*np.pi*(48*x+9*(1-np.exp(-x*30))))*np.exp(-x*14),.42 if b%2==0 else .2)
    for h in (0,.5):
        k=g.normal(size=int(.05*R));k=np.diff(k,prepend=0);add(t+h*beat,k*np.exp(-np.arange(len(k))/R*90),.03+.03*h)
    for h in (0,.5): add(t+h*beat,tone(root*2*2**(c[g.integers(4)]/12),.5,8),.07)
    b+=1;t=b*beat
for c in cuts:
    L=int(.6*R);x=np.linspace(0,1,L);s=np.convolve(g.normal(size=L),np.ones(24)/24,'same');add(max(c-.15,0),s*np.sin(np.pi*x)**2,.5)
m*=np.minimum(1,(n-np.arange(n))/R/1.2);m=np.tanh(m*1.3);m*=.7/np.abs(m).max()
w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((m*32767).astype('<i2').tobytes())
