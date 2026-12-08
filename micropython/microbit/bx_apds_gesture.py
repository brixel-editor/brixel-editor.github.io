import utime
from microbit import sleep
import bx
import bx_apds9960 as a
LEFT=1
RIGHT=2
UP=3
DOWN=4
NEAR=5
FAR=6
_NAMES=('NONE','LEFT','RIGHT','UP','DOWN','NEAR','FAR')
_last=0
_at=0
_s=[0]*8
def _reset():
 for i in range(8):
  _s[i]=0
def _div(x,y):
 return int(x/y)
def _process(rows):
 if len(rows)<=4:
  return False
 f=l=None
 for r in rows:
  if r[0]>10 and r[1]>10 and r[2]>10 and r[3]>10:
   f=r
   break
 if f is None:
  return False
 for r in reversed(rows):
  if r[0]>10 and r[1]>10 and r[2]>10 and r[3]>10:
   l=r
   break
 ud=_div((l[0]-l[1])*100,l[0]+l[1])-_div((f[0]-f[1])*100,f[0]+f[1])
 lr=_div((l[2]-l[3])*100,l[2]+l[3])-_div((f[2]-f[3])*100,f[2]+f[3])
 s=_s
 s[0]+=ud
 s[1]+=lr
 s[2]=1 if s[0]>=50 else(-1 if s[0]<=-50 else 0)
 s[3]=1 if s[1]>=50 else(-1 if s[1]<=-50 else 0)
 small=abs(ud)<20 and abs(lr)<20
 if s[2]==0 and s[3]==0:
  if small:
   if ud==0 and lr==0:
    s[4]+=1
   else:
    s[5]+=1
   if s[4]>=10 and s[5]>=2:
    if ud==0 and lr==0:
     s[6]=1
    elif ud!=0 and lr!=0:
     s[6]=2
    return True
 elif small:
  if ud==0 and lr==0:
   s[4]+=1
  if s[4]>=10:
   s[2]=s[3]=s[0]=s[1]=0
 return False
def _decode():
 s=_s
 if s[6]==1:
  s[7]=NEAR
  return
 if s[6]==2:
  s[7]=FAR
  return
 u=s[2]
 h=s[3]
 vert=abs(s[0])>abs(s[1])
 if u==-1 and h==0:
  s[7]=UP
 elif u==1 and h==0:
  s[7]=DOWN
 elif u==0 and h==1:
  s[7]=RIGHT
 elif u==0 and h==-1:
  s[7]=LEFT
 elif u==-1 and h==1:
  s[7]=UP if vert else RIGHT
 elif u==1 and h==-1:
  s[7]=DOWN if vert else LEFT
 elif u==-1 and h==-1:
  s[7]=UP if vert else LEFT
 elif u==1 and h==1:
  s[7]=DOWN if vert else RIGHT
def _valid():
 d=bx.i2c_r(0x39,0xAF,1)
 return d is not None and(d[0]&1)==1
def read():
 if not a.start(True)or not _valid():
  return 0
 _reset()
 while True:
  sleep(30)
  g=bx.i2c_r(0x39,0xAF,1)
  if g is None:
   _reset()
   return 0
  if g[0]&1:
   n=bx.i2c_r(0x39,0xAE,1)
   if n is None:
    _reset()
    return 0
   n=min(n[0],32)
   if n>0:
    b=bx.i2c_r(0x39,0xFC,n*4)
    if b is None:
     _reset()
     return 0
    rows=[(b[i],b[i+1],b[i+2],b[i+3])for i in range(0,n*4,4)]
    if _process(rows):
     _decode()
  else:
   sleep(30)
   _decode()
   m=_s[7]
   _reset()
   return m
def available():
 return _valid()
def gesture(d):
 global _last,_at
 if not a.start(True):
  return False
 if _valid():
  m=read()
  if m!=0:
   _last=m
   _at=utime.ticks_ms()
 if _last!=0 and utime.ticks_diff(utime.ticks_ms(),_at)>1000:
  _last=0
 if _last==d:
  _last=0
  return True
 return False
def name(d):
 return _NAMES[d]if 0<=d<=6 else 'NONE'
