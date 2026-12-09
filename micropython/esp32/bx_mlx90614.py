import bx
_last=[0,0,0,0]
def _get(i,reg,f):
 d=bx.i2c_r(0x5A,reg,3)or bx.i2c_r(0x5A,reg,3)
 if d:
  raw=d[0]|(d[1]<<8)
  if raw!=0xFFFF and not(raw&0x8000):
   v=raw*0.02-273.15
   if f:
    v=v*1.8+32
   if-100<v<400:
    _last[i]=bx.rnd(v,1)
 return _last[i]
def object_c():
 return _get(0,0x07,False)
def object_f():
 return _get(1,0x07,True)
def ambient_c():
 return _get(2,0x06,False)
def ambient_f():
 return _get(3,0x06,True)
