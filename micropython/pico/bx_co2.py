import utime
import bx
import bx_uart
_p=(bx.dp('ser')[1],bx.dp('ser')[0])
_begun=False
_ok=False
_ppm=0
_t=0
_fail=0
_at=None
def pins(tx=bx.dp('ser')[0],rx=bx.dp('ser')[1]):
 global _p
 _p=(rx,tx)
def _cmd(c,b3):
 p=bytearray((0xFF,1,c,b3,0,0,0,0,0))
 p[8]=(0xFF-(sum(p[1:8])&0xFF)+1)&0xFF
 bx_uart.use(_p[0],_p[1],9600)
 bx_uart.drain()
 bx_uart.write(bytes(p))
def _ensure():
 global _begun
 if not _begun:
  _begun=True
  _cmd(0x79,0xA0)
  utime.sleep_ms(20)
def _update():
 global _ok,_ppm,_t,_fail,_at
 _ensure()
 if _at is not None and utime.ticks_diff(utime.ticks_ms(),_at)<2000:
  return
 _at=utime.ticks_ms()
 _cmd(0x86,0)
 r=bx_uart.read_frame(b'\xff\x86',9,200)
 if r is not None and((0xFF-(sum(r[1:8])&0xFF)+1)&0xFF)==r[8]:
  _ppm=r[2]*256+r[3]
  _t=r[4]-40
  _ok=True
  _fail=0
  return
 _fail+=1
 if _fail>=3:
  _ok=False
def ppm():
 _update()
 return _ppm if _ok else-1
def temperature():
 _update()
 return _t
def zero():
 _ensure()
 _cmd(0x87,0)
def auto_calibration(on):
 _ensure()
 _cmd(0x79,0xA0 if on else 0)
