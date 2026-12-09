import utime
import bx
import bx_uart
_p=(bx.dp('ser')[1],bx.dp('ser')[0])
_v=(0,0,0)
_ok=False
_at=0
def pins(tx=bx.dp('ser')[0],rx=bx.dp('ser')[1]):
 global _p
 _p=(rx,tx)
def _take(ms):
 global _v,_ok,_at
 f=bx_uart.read_frame(b'BM',4,ms)
 if f is None:
  return None
 total=((f[2]<<8)|f[3])+4
 if total<24 or total>32:
  return False
 r=bx_uart.read_n(total-4,100)
 if r is None:
  return False
 f+=r
 if sum(f[:total-2])==((f[total-2]<<8)|f[total-1]):
  _v=((f[10]<<8)|f[11],(f[12]<<8)|f[13],(f[14]<<8)|f[15])
  _ok=True
  _at=utime.ticks_ms()
  return True
 return False
def _update():
 global _ok
 bx_uart.use(_p[0],_p[1],9600)
 now=utime.ticks_ms()
 if _ok and utime.ticks_diff(now,_at)<2500:
  return
 got=False
 r=_take(0)
 while r is not None:
  got=got or r
  r=_take(0)
 while not got and utime.ticks_diff(utime.ticks_ms(),now)<1500:
  r=_take(1500-utime.ticks_diff(utime.ticks_ms(),now))
  if r is None:
   break
  got=r
 if not got and _ok and utime.ticks_diff(utime.ticks_ms(),_at)>10000:
  _ok=False
def pm1():
 _update()
 return _v[0]if _ok else-1
def pm25():
 _update()
 return _v[1]if _ok else-1
def pm10():
 _update()
 return _v[2]if _ok else-1
