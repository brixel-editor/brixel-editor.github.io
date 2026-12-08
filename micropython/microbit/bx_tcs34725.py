import utime
from microbit import sleep
import bx
import bx_store
RED=1
GREEN=2
BLUE=3
YELLOW=4
CYAN=5
MAGENTA=6
_started=False
_ok=False
_begun=False
_at=None
_kr=1.0
_kb=1.0
_raw=(0,0,0)
_r=_g=_b=_h=_s=0.0
def _ensure():
 global _begun,_kr,_kb
 bx_store.tick()
 if _begun:
  return
 _begun=True
 a=bx_store.load(16,0)
 b=bx_store.load(17,0)
 if 0.25<=a<=4 and 0.25<=b<=4:
  _kr=a
  _kb=b
def _calc():
 global _r,_g,_b,_h,_s
 r0,g0,b0=_raw
 r=r0*_kr
 g=g0
 b=b0*_kb
 s0=r0+g0+b0
 s1=r+g+b
 if s1>0:
  k=s0/s1
  r*=k
  g*=k
  b*=k
 _r=min(r,255)
 _g=min(g,255)
 _b=min(b,255)
 mx=max(r,g,b)
 mn=min(r,g,b)
 d=mx-mn
 h=0
 _s=d/mx if mx>0 else 0
 if d>0:
  if r==mx:
   h=(g-b)/d
  elif g==mx:
   h=2+(b-r)/d
  else:
   h=4+(r-g)/d
  h*=60
  if h<0:
   h+=360
 _h=h
def _word(reg):
 d=bx.i2c_r(0x29,0x80|reg,2)or bx.i2c_r(0x29,0x80|reg,2)
 return(d[0]|(d[1]<<8))if d else 0
def _update():
 global _started,_ok,_at,_raw
 _ensure()
 now=utime.ticks_ms()
 if _at is not None and utime.ticks_diff(now,_at)<150:
  return _ok
 _at=now
 i=bx.i2c_r(0x29,0x80|0x12,1)
 if not i or i[0]not in(0x44,0x4D):
  _started=False
  _ok=False
  return False
 if not _started:
  bx.i2c_w(0x29,(0x80|0x00,0x01))
  bx.i2c_w(0x29,(0x80|0x01,0xC0))
  bx.i2c_w(0x29,(0x80|0x0D,0x00))
  bx.i2c_w(0x29,(0x80|0x0F,0x02))
  bx.i2c_w(0x29,(0x80|0x00,0x03))
  sleep(160)
  _started=True
 c=_word(0x14)
 if c==0:
  _raw=(0,0,0)
 else:
  _raw=(int(_word(0x16)*255/c),int(_word(0x18)*255/c),int(_word(0x1A)*255/c))
 _calc()
 _ok=True
 return True
def red():
 return bx.rnd(_r,0)if _update()else-1
def green():
 return bx.rnd(_g,0)if _update()else-1
def blue():
 return bx.rnd(_b,0)if _update()else-1
def hue():
 return bx.rnd(_h,0)if _update()else-1
def saturation():
 return bx.rnd(_s*100,0)if _update()else-1
def is_color(c):
 if not _update()or _s<=0:
  return False
 if c==RED:
  return _h>=315 or _h<45
 if c==YELLOW:
  return 45<_h<75
 if c==GREEN:
  return 75<_h<165
 if c==CYAN:
  return 165<_h<195
 if c==BLUE:
  return 195<_h<285
 if c==MAGENTA:
  return 285<_h<315
 return False
def calibrate_white():
 global _kr,_kb,_at
 _ensure()
 _at=None
 if not _update():
  return
 r0,g0,b0=_raw
 if r0<20 or g0<20 or b0<20:
  return
 kr=g0/r0
 kb=g0/b0
 if kr<0.25 or kr>4 or kb<0.25 or kb>4:
  return
 _kr=kr
 _kb=kb
 bx_store.save(16,kr)
 bx_store.save(17,kb)
 _calc()
def reset_calibration():
 global _kr,_kb
 _ensure()
 _kr=_kb=1.0
 bx_store.forget(16)
 bx_store.forget(17)
 if _ok:
  _calc()
