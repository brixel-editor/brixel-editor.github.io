from microbit import uart
import micropython
import utime
import bx
_cur=None
_buf=b''
def _kbd(n):
 try:
  micropython.kbd_intr(n)
 except Exception:
  pass
def use(tx,rx,baud=9600):
 global _cur,_buf
 k=(tx,rx,baud)
 if _cur!=k:
  _kbd(-1)
  uart.init(baud,tx=bx.pin(tx),rx=bx.pin(rx))
  _cur=k
  _buf=b''
def release():
 global _cur,_buf
 _cur=None
 _buf=b''
 uart.init(115200)
 _kbd(3)
def write(b):
 uart.write(b)
def _pull():
 global _buf
 if uart.any():
  d=uart.read()
  if d:
   _buf+=d
def read():
 global _buf
 _pull()
 d=_buf
 _buf=b''
 return d
def drain():
 global _buf
 _buf=b''
 while uart.any():
  uart.read()
def read_frame(head,n,ms=150):
 global _buf
 t=utime.ticks_ms()
 while True:
  _pull()
  i=_buf.find(head)
  if i>=0:
   if len(_buf)>=i+n:
    f=_buf[i:i+n]
    _buf=_buf[i+n:]
    return f
   _buf=_buf[i:]
  else:
   _buf=_buf[max(0,len(_buf)-len(head)+1):]
  if utime.ticks_diff(utime.ticks_ms(),t)>=ms:
   return None
  utime.sleep_ms(2)
def read_n(n,ms=150):
 global _buf
 t=utime.ticks_ms()
 while True:
  _pull()
  if len(_buf)>=n:
   f=_buf[:n]
   _buf=_buf[n:]
   return f
  if utime.ticks_diff(utime.ticks_ms(),t)>=ms:
   return None
  utime.sleep_ms(2)
