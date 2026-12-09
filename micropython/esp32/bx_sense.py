import utime
import bx
def _a(p,n=1):
 o=bx.pin(p)
 if n<2:
  return o.read_analog()
 t=0
 for _ in range(n):
  t+=o.read_analog()
 return t/n
def _cal(p):
 o=bx.pin(p)
 lo=1023
 hi=0
 t=0
 for _ in range(16):
  v=o.read_analog()
  t+=v
  if v<lo:
   lo=v
  if v>hi:
   hi=v
  utime.sleep_ms(5)
 t/=16
 return t if hi-lo<=20 and 0<t<1023 else-1
def _pct(p,lo,hi):
 v=bx.rnd((_a(p)-lo)*100/(hi-lo))
 return 0 if v<0 else 100 if v>100 else v
def level(p):
 return _pct(p,0,1023)
light=water_level=rotation=slider=level
def force(p):
 return _pct(p,0,800)
def object_near(p):
 return _pct(p,570,45)
def high_temp(p):
 v=_a(p)
 return-1 if v>=1020 else bx.rnd(v*0.39-1.8,1)
_soil={}
def soil_calibrate(p,ref):
 d=_soil.setdefault(p,[-1,-1])
 i=0 if str(ref)[0]=='d'else 1
 if i==0:
  d[0]=d[1]=-1
 else:
  d[1]=-1
 r=_cal(p)
 if r>0:
  d[i]=r
def soil(p):
 d=_soil.get(p)
 r=_a(p)
 if d is None or d[0]<0 or d[1]<0:
  return min(100,bx.rnd(r*100/550))
 if abs(d[1]-d[0])<20 or r<=0 or r>=1023:
  return-1
 v=(r-d[0])*100/(d[1]-d[0])
 return bx.rnd(v,1)if 0<=v<=100 else-1
def swing(p,n=50,gap=1000):
 o=bx.pin(p)
 hi=0
 lo=1023
 for _ in range(n):
  v=o.read_analog()
  if v>hi:
   hi=v
  if v<lo:
   lo=v
  utime.sleep_us(gap)
 return hi-lo
def vibration(p):
 return swing(p,50,1000)
def magnet(p):
 v=_a(p)
 return 'N'if v<436 else 'S'if v>496 else 'none'
_sp=None
_sn=0
_sh=[]
_sa=True
def spin(p):
 global _sp,_sn,_sh,_sa
 if p!=_sp:
  _sp=p
  _sn=0
  _sh=[]
  _sa=True
 v=_a(p)
 if 300<=v<=700:
  _sa=True
 if _sa and _sh:
  hi=max(_sh)
  lo=min(_sh)
  if hi>=800 and v<=200:
   _sn+=1
   _sa=False
   _sh=[]
  elif lo<=200 and v>=800:
   _sn-=1
   _sa=False
   _sh=[]
 _sh.append(v)
 if len(_sh)>10:
  del _sh[0]
 return _sn
def spin_reset():
 global _sn,_sh,_sa
 _sn=0
 _sh=[]
 _sa=True
_ln={}
def line_calibrate(p,ref):
 d=_ln.setdefault(p,[27,50])
 d[0 if str(ref)[0]=='w'else 1]=_a(p,10)
def line_black(p):
 d=_ln.get(p,(27,50))
 v=_a(p)
 m=(d[0]+d[1])/2
 return v>m if d[1]>=d[0]else v<m
_vc={}
def voltage_calibrate(p,volts):
 r=_cal(p)
 if r>=5 and 0.1<=volts<=25:
  _vc[p]=volts/r
 else:
  _vc.pop(p,None)
def voltage(p):
 r=_a(p,16)
 if r>=1023:
  return-1
 k=_vc.get(p)
 v=r*k if k else(r-15)/54.27
 return-1 if v>25 else bx.rnd(v if v>0 else 0,2)
def dust(sig,led,n=8):
 s=bx.pin(sig)
 l=bx.pin(led)
 l.read_digital()
 l.set_pull(l.NO_PULL)
 t=0
 k=0
 for _ in range(n*2):
  l.write_digital(0)
  t0=utime.ticks_us()
  utime.sleep_us(280)
  v=s.read_analog()
  d=utime.ticks_diff(utime.ticks_us(),t0)
  l.read_digital()
  if d<=600:
   t+=v
   k+=1
   if k>=n:
    break
  utime.sleep_ms(10)
 return bx.rnd(t/n)if k>=n else-1
