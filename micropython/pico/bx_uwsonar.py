import utime
import bx
import bx_uart
_p=bx.dp('ser')
_mm=False
_begun=False
_last=-1
_at=None
def pins(rx=bx.dp('ser')[0],tx=bx.dp('ser')[1],mm=False):
 global _p,_mm
 _p=(rx,tx)
 _mm=mm
def _measure():
 global _begun,_last,_at
 bx_uart.use(_p[0],_p[1],115200)
 if not _begun:
  _begun=True
  while utime.ticks_ms()<600:
   utime.sleep_ms(10)
 if _at is not None and utime.ticks_diff(utime.ticks_ms(),_at)<20:
  return _last
 for _ in(0,1):
  while _at is not None and utime.ticks_diff(utime.ticks_ms(),_at)<20:
   utime.sleep_ms(1)
  bx_uart.drain()
  bx_uart.write(b'\x55')
  _at=utime.ticks_ms()
  f=bx_uart.read_frame(b'\xff',4,150)
  if f is not None and((0xFF+f[1]+f[2])&0xFF)==f[3]:
   mm=(f[1]<<8)|f[2]
   if mm>0:
    mm+=10
   _last=mm
   return mm
 _last=-1
 return-1
def distance():
 mm=_measure()
 if mm<0:
  return-1
 return mm if _mm else bx.rnd(mm/10,1)
