from microbit import i2c,sleep
import utime
import bx
_a=0
_at=None
_ok=False
_t=0
_h=0
def _crc(b0,b1):
 c=0xFF
 for x in(b0,b1):
  c^=x
  for _ in range(8):
   c=((c<<1)^0x31)&0xFF if c&0x80 else(c<<1)&0xFF
 return c
def _read():
 for _ in range(2):
  if bx.i2c_w(_a,(0x24,0x00)):
   sleep(15)
   try:
    d=i2c.read(_a,6)
   except OSError:
    continue
   if _crc(d[0],d[1])==d[2]and _crc(d[3],d[4])==d[5]:
    return d
 return None
def _update():
 global _a,_at,_ok,_t,_h
 now=utime.ticks_ms()
 if _at is not None and utime.ticks_diff(now,_at)<1000:
  return _ok
 _at=now
 if not _a:
  _a=bx.i2c_find(0x44,0x45)
  if not _a:
   _ok=False
   return False
 d=_read()
 if d is None:
  _a=0
  _ok=False
  return False
 _t=bx.rnd(-45+175*((d[0]<<8)|d[1])/65535,1)
 _h=bx.rnd(100*((d[3]<<8)|d[4])/65535,1)
 _ok=True
 return True
def celsius():
 _update()
 return _t
def fahrenheit():
 _update()
 return bx.rnd(_t*9/5+32,1)
def humidity():
 return _h if _update()else-1
