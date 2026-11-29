# Banda sonora del promo, sintetizada (sin samples): 100 BPM, La menor, 32 s.
# Compases de 2.4 s alineados con promo.html: intro 0-2, subida 2-3, golpe en 7.2 s,
# pelar 3-5, una capa por compás 5-10, respiro 10-11, cierre 11-.
import numpy as np, wave, sys
SR=44100; BEAT=0.6; BAR=2.4; DUR=32.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N)
def hz(m): return 440*2**((m-69)/12)
def add(sig,t,gain=1.0,pan=0.0):
    i=int(t*SR)
    if i>=N: return
    s=sig[:N-i]*gain; L[i:i+len(s)]+=s*np.sqrt((1-pan)/2); R[i:i+len(s)]+=s*np.sqrt((1+pan)/2)
def filt(x,lo=0,hi=1e9,soft=0.25):  # paso banda suave en frecuencia
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    m=1/(1+(f/max(hi,1))**8)
    if lo>0: m*=1-1/(1+(f/lo)**8)
    return np.fft.irfft(X*m,len(x))
def saw(f,d,det=0.0):
    t=np.arange(int(d*SR))/SR; return 2*((t*f*(1+det))%1)-1
def env(d,a=0.005,r=0.05,curve=None):
    n=int(d*SR); e=np.ones(n); ai=max(1,int(a*SR)); ri=max(1,int(r*SR))
    e[:ai]=np.linspace(0,1,ai); e[-ri:]*=np.linspace(1,0,ri)
    if curve: e*=np.exp(-np.arange(n)/SR*curve)
    return e
def kick():
    t=np.arange(int(0.32*SR))/SR; f=45+110*np.exp(-t*32)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*11)+0.3*rng.standard_normal(len(t))*np.exp(-t*400)
def clap():
    n=int(0.22*SR); t=np.arange(n)/SR
    return filt(rng.standard_normal(n),900,5000)*(np.exp(-t*26)+0.6*np.exp(-((t-0.012)*900)**2))
def hat(d=0.05):
    n=int(d*SR); t=np.arange(n)/SR; return filt(rng.standard_normal(n),7000)*np.exp(-t/d*5)
def pluck(m,d=0.32):
    f=hz(m); t=np.arange(int(d*SR))/SR
    return filt(saw(f,d)*0.6+np.sign(np.sin(2*np.pi*f*t))*0.25,0,2600)*np.exp(-t*13)*env(d,0.003,0.03)
def pad(notes,d):
    s=sum(saw(hz(m),d,dt) for m in notes for dt in (-0.004,0,0.005))
    return filt(s,120,1300)*env(d,0.5,0.6)/len(notes)
def bass(m,d):
    f=hz(m); t=np.arange(int(d*SR))/SR
    return (np.sin(2*np.pi*f*t)+0.35*filt(saw(f,d),0,420))*env(d,0.004,0.04,3)
def noise_sweep(d,up=True):
    n=int(d*SR); x=rng.standard_normal(n); t=np.linspace(0,1,n); out=np.zeros(n); bands=24
    for b in range(bands):  # barrido: suma de bandas con ventanas que avanzan
        c=b/(bands-1); w=np.exp(-((t if up else 1-t)-c)**2*40)
        out+=filt(x,300*2**(c*4.5),600*2**(c*4.5))*w
    return out*(t**2 if up else (1-t)**1.5)

# Am F C G  /  más oscuro al final: Am F Dm E
CH=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)]; ROOT=[45,41,36,43]
def chord(b): return CH[b%4], ROOT[b%4]
NB=int(np.ceil(DUR/BAR))
for b in range(NB):
    t0=b*BAR; notes,root=chord(b)
    full = 5<=b<10; groove = 3<=b<10
    # colchón siempre (más flojo en intro, se abre en el cierre)
    add(pad([n+12 for n in notes]+[notes[0]],BAR+0.5),t0,0.20 if b<3 else 0.26)
    # arpegio en semicorcheas
    if b>=1 and b!=10:
        seq=[notes[0],notes[1],notes[2],notes[1]+12,notes[2],notes[0]+12,notes[1],notes[2]+12]
        step=BEAT/2 if b<3 else BEAT/4
        for k in range(int(BAR/step)):
            if b>=11 and k%2: continue
            m=seq[k%8]+12; g=(0.10 if b<3 else 0.15)*(1.0 if k%4==0 else 0.7)
            add(pluck(m),t0+k*step,g,pan=0.5*np.sin(k*1.3))
            add(pluck(m),t0+k*step+0.45,g*0.35,pan=-0.6*np.sin(k*1.3))   # eco
    if groove:
        for k in range(4):
            add(kick(),t0+k*BEAT,0.95)
            add(bass(root,BEAT*0.5),t0+k*BEAT+BEAT/2,0.42)      # bajo a contratiempo
            if full: add(bass(root+12,BEAT*0.22),t0+k*BEAT+BEAT*0.75,0.2)
        for k in range(8): add(hat(0.04 if k%2==0 else 0.09),t0+k*BEAT/2,0.10 if k%2==0 else 0.16,pan=0.25)
        if full:
            for k in (1,3): add(clap(),t0+k*BEAT,0.42)
            for k in range(16):
                if k%4!=0: add(hat(0.025),t0+k*BEAT/4,0.05,pan=-0.3)
    if full:  # entrada en cada capa: barrido + "ping" (una nota de melodía por capa)
        add(noise_sweep(0.5),t0-0.5,0.22)
        lead=[76,77,79,76,81][b-5]
        for j,(dt,g) in enumerate(((0,0.22),(0.45,0.09),(0.9,0.04))):
            t=np.arange(int(0.9*SR))/SR
            add(np.sin(2*np.pi*hz(lead)*t)*np.exp(-t*5)+0.3*np.sin(2*np.pi*hz(lead+12)*t)*np.exp(-t*9),t0+dt,g,pan=(-1)**j*0.5)
# intro: latido grave
for k in range(8): add(kick(),k*BEAT+ (0 if k%2==0 else 0.0),0.0 if k%2 else 0.35)
# subida hacia el golpe (compás 2) + redoble
add(noise_sweep(BAR),2*BAR,0.26)
t=np.arange(int(BAR*SR))/SR; add(np.sin(2*np.pi*np.cumsum(110*2**(t/BAR*2.2))/SR)*(t/BAR)**2,2*BAR,0.12)
for k in range(16): add(kick(),2*BAR+BAR*(1-0.5**(k/5.0))*1.02 if k<15 else 2*BAR+BAR-0.15,0.12+0.022*k)
# golpes: al entrar (7.2), al resumen (24) y al cierre (26.4)
def impact(g,t0):
    t=np.arange(int(2.2*SR))/SR
    add(np.sin(2*np.pi*(38+30*np.exp(-t*6))*t)*np.exp(-t*2.2),t0,g)
    add(filt(rng.standard_normal(len(t)),200,6000)*np.exp(-t*3.5),t0,g*0.35)
    add(noise_sweep(1.6,up=False),t0,g*0.3)
impact(1.0,3*BAR); impact(0.6,10*BAR); impact(0.9,11*BAR)
add(noise_sweep(1.2),11*BAR-1.2,0.35)
# cierre: acorde final sostenido con brillo
add(pad([57,64,69,72,76],5.5),11*BAR,0.5)
for j,m in enumerate([81,84,88,93]): add(pluck(m,0.9),11*BAR+0.3+j*0.3,0.16,pan=(-1)**j*0.6)

# "sidechain" suave con el bombo, máster y fundidos
mix=np.stack([L,R],1)
mix[:,0]=filt(mix[:,0],28); mix[:,1]=filt(mix[:,1],28)
mix=np.tanh(mix*1.25)
fo=np.ones(N); n=int(1.8*SR); fo[-n:]=np.linspace(1,0,n)**1.5; fi=int(0.05*SR); fo[:fi]=np.linspace(0,1,fi)
mix*=fo[:,None]; mix*=0.89/np.abs(mix).max()
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix*32767).astype('<i2').tobytes()); w.close()
print('ok',sys.argv[1],'peak',round(float(np.abs(mix).max()),3),'rms',round(float(np.sqrt((mix**2).mean())),3))
