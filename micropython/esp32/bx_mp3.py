import utime
import bx
import bx_uart
_p=(bx.dp('ser')[1],bx.dp('ser')[0])
_begun=False
_last=0
def pins(tx=bx.dp('ser')[0],rx=bx.dp('ser')[1]):
 global _p
 _p=(rx,tx)
def _send(c,p):
 global _last
 bx_uart.use(_p[0],_p[1],9600)
 while utime.ticks_diff(utime.ticks_ms(),_last)<30:
  utime.sleep_ms(1)
 bx_uart.write(bytes((0x7E,0xFF,6,c,0,p>>8,p&255,0xEF)))
 _last=utime.ticks_ms()
def _cmd(c,p):
 global _begun
 if not _begun:
  _begun=True
  while utime.ticks_ms()<1500:
   utime.sleep_ms(10)
  _send(9,2)
  utime.sleep_ms(200)
  _send(6,20)
 _send(c,p)
def play(track):
 _cmd(3,max(1,min(65535,int(track))))
def next():
 _cmd(1,0)
def previous():
 _cmd(2,0)
def pause():
 _cmd(0x0E,0)
def resume():
 _cmd(0x0D,0)
def loop_all():
 _cmd(0x11,1)
def volume(percent):
 _cmd(6,int(max(0,min(100,percent))*30/100+0.5))
