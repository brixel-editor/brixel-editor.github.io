from microbit import sleep
import utime
import bx
_started=False
_ok=False
_beat=False
_polled=None
_red=0
_ir=0
_n=0
_last=0
_rates=[0,0,0,0]
_ri=0
_bpm=0
_t=0
_tat=None
_cur=0
_avg_reg=0
_acmax=20
_acmin=-20
_smax=0
_smin=0
_pos=0
_neg=0
_cbuf=[0]*32
_off=0
_FIR=(172,321,579,927,1360,1858,2390,2916,3391,3768,4012,4096)
def _s16(v):
 return((v+32768)&0xFFFF)-32768
def _check(sample):
 global _cur,_avg_reg,_acmax,_acmin,_smax,_smin,_pos,_neg,_off
 prev=_cur
 _avg_reg+=(((sample&0xFFFF)<<10)-_avg_reg)>>4
 din=_s16(sample-_s16(_avg_reg>>10))
 _cbuf[_off]=_s16(din)
 z=_FIR[11]*_cbuf[(_off-11)&31]
 for i in range(11):
  z+=_FIR[i]*(_cbuf[(_off-i)&31]+_cbuf[(_off-22+i)&31])
 _off=(_off+1)&31
 _cur=_s16(z>>15)
 beat=False
 if prev<0 and _cur>=0:
  _acmax=_smax
  _acmin=_smin
  _pos=1
  _neg=0
  _smax=0
  if 20<_acmax-_acmin<1000:
   beat=True
 if prev>0 and _cur<=0:
  _pos=0
  _neg=1
  _smin=0
 if _pos and _cur>prev:
  _smax=_cur
 if _neg and _cur<prev:
  _smin=_cur
 return beat
def _reset():
 global _bpm,_ri
 _bpm=0
 for i in range(4):
  _rates[i]=0
 _ri=0
def _sample(r,x):
 global _red,_ir,_n,_last,_ri,_bpm,_beat
 _red=r
 _ir=x
 _n+=1
 if x<50000:
  _reset()
  _last=_n
  return
 try:
  b=_check(x)
 except OverflowError:
  b=False
 if b:
  _beat=True
  d=_n-_last
  _last=_n
  v=60.0*50/d if d else 0
  if 20<v<255:
   _rates[_ri%4]=v
   _ri+=1
   s=0
   c=0
   for q in _rates:
    if q>0:
     s+=q
     c+=1
   _bpm=bx.rnd(s/c,0)if c else 0
 if _n-_last>150:
  _bpm=0
def _start():
 a=bx.i2c_r(0x57,0xFF,1)
 if not a or a[0]!=0x15:
  return False
 bx.i2c_w(0x57,(0x09,0x40))
 for _ in range(20):
  sleep(5)
  r=bx.i2c_r(0x57,0x09,1)
  if r and not(r[0]&0x40):
   break
 for r,v in((0x08,0x50),(0x09,0x03),(0x0A,0x2F),(0x0C,0x1F),(0x0D,0x1F),(0x10,0x1F),(0x11,0x21),(0x12,0x00),(0x04,0),(0x05,0),(0x06,0)):
  bx.i2c_w(0x57,(r,v))
 _reset()
 return True
def _update():
 global _started,_ok,_polled,_n
 if not _started:
  if not _start():
   _ok=False
   return False
  _started=True
 now=utime.ticks_ms()
 if _ok and _polled is not None and utime.ticks_diff(now,_polled)<20:
  return True
 _polled=now
 w=bx.i2c_r(0x57,0x04,1)
 r=bx.i2c_r(0x57,0x06,1)
 if not w or not r:
  _started=False
  _ok=False
  return False
 n=(w[0]-r[0])&0x1F
 if n==0:
  o=bx.i2c_r(0x57,0x05,1)
  if o and o[0]>0:
   n=32
 while n>0:
  k=10 if n>10 else n
  d=bx.i2c_r(0x57,0x07,k*6)or bx.i2c_r(0x57,0x07,k*6)
  if not d or len(d)<k*6:
   _started=False
   _ok=False
   return False
  for i in range(k):
   j=i*6
   _sample(((d[j]<<16)|(d[j+1]<<8)|d[j+2])&0x3FFFF,((d[j+3]<<16)|(d[j+4]<<8)|d[j+5])&0x3FFFF)
  n-=k
 _ok=True
 return True
def bpm():
 return _bpm if _update()else-1
def spo2():
 return-1
def celsius():
 global _t,_tat
 if _update():
  now=utime.ticks_ms()
  if _tat is None or utime.ticks_diff(now,_tat)>=1000:
   bx.i2c_w(0x57,(0x21,0x01))
   for _ in range(30):
    sleep(1)
    c=bx.i2c_r(0x57,0x21,1)
    if c and not(c[0]&1):
     break
   d=bx.i2c_r(0x57,0x1F,2)
   if d:
    i=d[0]-256 if d[0]>127 else d[0]
    _t=bx.rnd(i+d[1]*0.0625,1)
   _tat=now
 return _t
def red():
 return _red if _update()else-1
def ir():
 return _ir if _update()else-1
def finger():
 return _update()and _ir>50000
def beat():
 global _beat
 b=_update()and _beat
 _beat=False
 return b
