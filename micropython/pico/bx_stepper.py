import utime
import bx
DEG=0
REV=1
STEP=2
A4988=0
BYJ=1
_MAXSPS=800
_SEQ=((1,0,1,0),(0,1,1,0),(0,1,0,1),(1,0,0,1))
_m={}
class _M:
 pass
def pins(n=1,kind=BYJ,p1=bx.dp('stp')[0],p2=bx.dp('stp')[1],p3=bx.dp('stp')[2],p4=bx.dp('stp')[3],spr=0):
 m=_M()
 m.k=kind
 if kind==A4988:
  m.p=(bx.pin(p2),bx.pin(p1))
  m.spr=spr if spr>0 else 200
 else:
  m.p=(bx.pin(p1),bx.pin(p3),bx.pin(p2),bx.pin(p4))
  m.spr=2048
 m.pos=m.tgt=0
 m.sp=0.0
 m.n=0.0
 m.cn=0.0
 m.iv=0.0
 m.dir=1
 m.last=0
 m.max=1.0
 m.acc=2.0
 m.c0=m.cmin=1.0
 m.on=False
 _m[n]=m
def _get(n):
 if n not in _m:
  if n==1:
   pins(1)
  else:
   raise ValueError('stepper %d'%n)
 return _m[n]
def _speed(m,rpm):
 if not rpm>0:
  rpm=10
 sps=rpm*m.spr/60
 sps=max(1,min(_MAXSPS,sps))
 m.max=sps
 m.acc=sps*2
 m.c0=0.676*(2/m.acc)**0.5*1000000
 m.cmin=1000000/sps
 if m.n>0:
  m.n=int((m.sp*m.sp)/(2*m.acc))
  _compute(m)
def _compute(m):
 d=m.tgt-m.pos
 stop=int((m.sp*m.sp)/(2*m.acc))
 if d==0 and stop<=1:
  m.iv=0
  m.sp=0.0
  m.n=0
  return
 if d>0:
  if m.n>0:
   if stop>=d or m.dir==-1:
    m.n=-stop
  elif m.n<0:
   if stop<d and m.dir==1:
    m.n=-m.n
 elif d<0:
  if m.n>0:
   if stop>=-d or m.dir==1:
    m.n=-stop
  elif m.n<0:
   if stop<-d and m.dir==-1:
    m.n=-m.n
 if m.n==0:
  m.cn=m.c0
  m.dir=1 if d>0 else-1
 else:
  m.cn=m.cn-(2*m.cn)/(4*m.n+1)
  if m.cn<m.cmin:
   m.cn=m.cmin
 m.n+=1
 m.iv=m.cn
 m.sp=1000000/m.cn*m.dir
def _coil(m,on=True):
 if m.k==A4988:
  if on:
   m.p[1].write_digital(1 if m.dir>0 else 0)
   m.p[0].write_digital(1)
   m.p[0].write_digital(0)
  return
 s=_SEQ[m.pos&3]if on else(0,0,0,0)
 for i in range(4):
  m.p[i].write_digital(s[i])
def _run1(m):
 if not m.on or m.iv==0:
  return
 now=utime.ticks_us()
 if utime.ticks_diff(now,m.last)>=m.iv:
  m.pos+=m.dir
  _coil(m)
  m.last=now
  _compute(m)
def run_all():
 for m in _m.values():
  _run1(m)
def delay(ms):
 t=utime.ticks_ms()
 while utime.ticks_diff(utime.ticks_ms(),t)<ms:
  run_all()
def go(n,amount,unit=DEG,absolute=False,rpm=10,wait=True):
 m=_get(n)
 if not m.on:
  m.on=True
 _speed(m,rpm)
 s=amount if unit==STEP else amount*m.spr if unit==REV else amount*m.spr/360
 s=int(s+0.5)if s>=0 else-int(-s+0.5)
 t=s if absolute else m.pos+s
 if t!=m.tgt:
  idle=m.iv==0
  m.tgt=t
  _compute(m)
  if idle and m.iv:
   m.last=utime.ticks_add(utime.ticks_us(),-int(m.iv))
 if wait:
  while m.tgt!=m.pos:
   run_all()
def stop(n=1):
 m=_get(n)
 m.tgt=m.pos
 m.sp=0.0
 m.n=0
 m.iv=0
def release(n=1):
 m=_get(n)
 stop(n)
 if m.on and m.k!=A4988:
  _coil(m,False)
 m.on=False
def zero(n=1):
 m=_get(n)
 m.pos=m.tgt=0
 m.sp=0.0
 m.n=0
 m.iv=0
def position_deg(n=1):
 m=_get(n)
 return bx.rnd(m.pos*360/m.spr,1)
def remaining_deg(n=1):
 run_all()
 m=_get(n)
 return bx.rnd((m.tgt-m.pos)*360/m.spr,1)
def moving(n=1):
 run_all()
 m=_get(n)
 return 1 if m.tgt!=m.pos else 0
