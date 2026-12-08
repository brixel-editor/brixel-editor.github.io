from microbit import i2c
import bx
_addr=0x63
def address(a):
 global _addr
 _addr=a
def _frame():
 try:
  d=i2c.read(_addr,3)
 except OSError:
  return None
 if len(d)==3 and d[0]==0xFF and not(d[1]==0xFF and d[2]==0xFF):
  return d
 return None
def weight():
 d=_frame()
 return-1 if d is None else(d[1]<<8)|d[2]
def available():
 return bx.i2c_has(_addr)
def raw(index=0):
 d=_frame()
 return-1 if d is None or index<0 or index>2 else d[index]
