from microbit import i2c,sleep
import bx
_A=0x39
_up=False
_ges=False
def w(reg,v):
 return bx.i2c_w(_A,(reg,v))
def _init(ges):
 for reg,v in((0x80,0),(0x81,219),(0x83,246),(0x8E,0x87),(0x9D,0),(0x9E,0),(0x8D,0x60),(0x8F,0x09),(0x89,0),(0x8B,50),(0x84,255),(0x85,255),(0x86,0),(0x87,0),(0x8C,0x11),(0x90,0x01),(0x9F,0),(0xA0,40),(0xA1,30),(0xA2,0x40),(0xA3,0x41),(0xA4,0),(0xA5,0),(0xA7,0),(0xA9,0),(0xA6,0xC9),(0xAA,0),(0xAB,0),(0x80,0x01),(0x80,0x03),(0x80,0x07)):
  if not w(reg,v):
   return False
 if ges:
  for reg,v in((0x83,0xFF),(0x8E,0x89),(0x90,0x31),(0xAB,0x01),(0x80,0x4F)):
   if not w(reg,v):
    return False
 return True
def start(ges=False):
 global _up,_ges
 if _up and(_ges or not ges):
  return True
 d=bx.i2c_r(_A,0x92,1)
 if d is None or d[0]not in(0xAB,0x9C,0xA8):
  _up=False
  return False
 if not _init(ges):
  _up=False
  return False
 _up=True
 _ges=ges
 sleep(120)
 return True
def stop():
 global _up
 _up=False
def _r(reg,n):
 if not start(_ges):
  return None
 d=bx.i2c_r(_A,reg,n)
 if d is None:
  stop()
 return d
def proximity():
 d=_r(0x9C,1)
 return-1 if d is None else d[0]
def _rd16(reg):
 d=_r(reg,2)
 return-1 if d is None else d[0]|(d[1]<<8)
def ambient():
 return _rd16(0x94)
def red():
 return _rd16(0x96)
def green():
 return _rd16(0x98)
def blue():
 return _rd16(0x9A)
