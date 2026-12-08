from microbit import i2c,sleep
import bx
_on={}
def read_raw(addr=0x23):
 if not _on.get(addr):
  if not bx.i2c_w(addr,(0x01,)):
   return-1
  bx.i2c_w(addr,(0x10,))
  sleep(180)
  _on[addr]=True
 for _ in range(2):
  try:
   d=i2c.read(addr,2)
   return(d[0]<<8)|d[1]
  except OSError:
   pass
 _on[addr]=False
 return-1
def read_lux(addr=0x23):
 r=read_raw(addr)
 return-1 if r<0 else r*5//6
