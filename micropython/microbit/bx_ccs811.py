from microbit import sleep
import utime
import bx
_a=0
_at=None
_e=-1
_t=-1
_env=None
def _r(reg,n):
 return bx.i2c_r(_a,reg,n)or bx.i2c_r(_a,reg,n)
def _init():
 global _a
 for a in(0x5A,0x5B):
  i=bx.i2c_r(a,0x20,1)
  if not i or i[0]!=0x81:
   continue
  s=bx.i2c_r(a,0x00,1)
  if not s or not(s[0]&0x10)or(s[0]&1):
   continue
  if not(s[0]&0x80):
   if not bx.i2c_w(a,(0xF4,)):
    continue
   sleep(10)
   s=bx.i2c_r(a,0x00,1)
   if not s or not(s[0]&0x80)or(s[0]&1):
    continue
  if not bx.i2c_w(a,(0x01,0x10)):
   continue
  _a=a
  return True
 return False
def compensate(temp,hum):
 global _env
 if temp<-25 or temp>50 or hum<0 or hum>100:
  return
 _env=(0x05,int(hum*2+0.5),0,int((temp+25)*2+0.5),0)
def _update():
 global _a,_at,_e,_t,_env
 now=utime.ticks_ms()
 if _at is not None and utime.ticks_diff(now,_at)<100:
  return _e>=0
 _at=now
 if not _a and not _init():
  _e=_t=-1
  return False
 if _env:
  if bx.i2c_w(_a,_env):
   _env=None
 s=_r(0x00,1)
 if not s or(s[0]&0x80)==0 or(s[0]&1):
  if s and(s[0]&1):
   _r(0xE0,1)
  _a=0
  _e=_t=-1
  return False
 if s[0]&8:
  d=_r(0x02,8)
  if not d or(d[4]&1)or d[5]!=0 or not(d[4]&0x80):
   _a=0
   _e=_t=-1
   return False
  e=(d[0]<<8)|d[1]
  t=(d[2]<<8)|d[3]
  if e<400 or e>32768 or t>32768:
   _a=0
   _e=_t=-1
   return False
  _e=e
  _t=t
 return _e>=0
def eco2():
 return _e if _update()else-1
def tvoc():
 return _t if _update()else-1
