import utime
import bx
import bx_uart
_p=(bx.dp('ser')[1],bx.dp('ser')[0])
_ok=False
_try=None
_HEAD=b'\xef\x01\xff\xff\xff\xff\x07'
def pins(tx=bx.dp('ser')[0],rx=bx.dp('ser')[1]):
 global _p
 _p=(rx,tx)
def _cmd(data,ms=600):
 bx_uart.use(_p[0],_p[1],57600)
 bx_uart.drain()
 n=len(data)+2
 body=bytes((1,n>>8,n&255))+bytes(data)
 s=sum(body)
 bx_uart.write(b'\xef\x01\xff\xff\xff\xff'+body+bytes((s>>8,s&255)))
 f=bx_uart.read_frame(_HEAD,9,ms)
 if f is None:
  return None
 ln=(f[7]<<8)|f[8]
 r=bx_uart.read_n(ln,200)
 return None if r is None else r[:ln-2]
def _ensure():
 global _ok,_try
 if _ok:
  return True
 now=utime.ticks_ms()
 if _try is not None and utime.ticks_diff(now,_try)<5000:
  return False
 _try=now
 r=_cmd((0x13,0,0,0,0))
 _ok=bool(r)and r[0]==0
 return _ok
def match():
 if not _ensure():
  return-1
 r=_cmd((1,))
 if not r or r[0]!=0:
  return 0
 r=_cmd((2,1))
 if not r or r[0]!=0:
  return 0
 r=_cmd((0x1B,1,0,0,0,0xA3))
 if not r or r[0]!=0:
  return 0
 return(r[1]<<8)|r[2]
def count():
 if not _ensure():
  return-1
 r=_cmd((0x1D,))
 if not r or r[0]!=0:
  return-1
 return(r[1]<<8)|r[2]
def _wait_finger(ms):
 t=utime.ticks_ms()
 while utime.ticks_diff(utime.ticks_ms(),t)<ms:
  r=_cmd((1,))
  if r and r[0]==0:
   return True
  utime.sleep_ms(50)
 return False
def _wait_removed(ms):
 utime.sleep_ms(300)
 t=utime.ticks_ms()
 while utime.ticks_diff(utime.ticks_ms(),t)<ms:
  r=_cmd((1,))
  if r and r[0]==2:
   return
  utime.sleep_ms(50)
def enroll(id):
 if id<1 or not _ensure():
  return False
 for step in(1,2):
  if not _wait_finger(10000):
   return False
  r=_cmd((2,step))
  if not r or r[0]!=0:
   return False
  if step==1:
   _wait_removed(10000)
 r=_cmd((5,))
 if not r or r[0]!=0:
  return False
 r=_cmd((6,1,id>>8,id&255))
 return bool(r)and r[0]==0
def remove(id):
 if id>=1 and _ensure():
  _cmd((0x0C,id>>8,id&255,0,1))
def clear():
 if _ensure():
  _cmd((0x0D,))
