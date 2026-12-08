from microbit import i2c,sleep
import utime
import bx
import bx_store
_ok=False
_started=False
_at=None
_saved=None
def _crc(b0,b1):
 c=0xFF
 for x in(b0,b1):
  c^=x
  for _ in range(8):
   c=((c<<1)^0x31)&0xFF if c&0x80 else(c<<1)&0xFF
 return c
def _cmd(c0,c1,wait,n):
 for _ in range(2):
  if bx.i2c_w(0x58,(c0,c1)):
   if n==0:
    return b''
   sleep(wait)
   try:
    d=i2c.read(0x58,n)
   except OSError:
    continue
   for i in range(0,n,3):
    if _crc(d[i],d[i+1])!=d[i+2]:
     d=None
     break
   if d:
    return d
 return None
def _word(v):
 return bytes((v>>8,v&255,_crc(v>>8,v&255)))
def _update():
 global _ok,_started,_at,_saved,_e,_t,_t0
 bx_store.tick()
 now=utime.ticks_ms()
 if _started and utime.ticks_diff(now,_at)<1000:
  return _ok
 _at=now
 if not bx.i2c_has(0x58):
  _started=False
  _ok=False
  return False
 if not _started:
  if _cmd(0x20,0x03,10,0)is None:
   _ok=False
   return False
  sleep(10)
  e=bx_store.load(12,0)
  t=bx_store.load(13,0)
  if e>0 and t>0:
   bx.i2c_w(0x58,b'\x20\x1e'+_word(int(t))+_word(int(e)))
   sleep(10)
  _started=True
  _t0=now
 d=_cmd(0x20,0x08,12,6)
 _ok=d is not None
 if _ok:
  _e=(d[0]<<8)|d[1]
  _t=(d[3]<<8)|d[4]
  if utime.ticks_diff(now,_t0)>43200000 and(_saved is None or utime.ticks_diff(now,_saved)>=3600000):
   b=_cmd(0x20,0x15,10,6)
   if b:
    bx_store.save(12,(b[0]<<8)|b[1])
    bx_store.save(13,(b[3]<<8)|b[4])
    _saved=now
 return _ok
_e=0
_t=0
_t0=0
def eco2():
 return _e if _update()else-1
def tvoc():
 return _t if _update()else-1
