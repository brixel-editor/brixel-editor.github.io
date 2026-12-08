from microbit import sleep
import utime
import math
import bx
_a=0
_at=0
_off=(0.0,0.0,0.0)
_gx=_gy=_gz=0.0
_ax=_ay=_az=0.0
_tc=0.0
_agz=0.0
_anx=_any=0.0
_pre=0
def _s16(d,i):
 v=(d[i]<<8)|d[i+1]
 return v-65536 if v>32767 else v
def _is_mpu(a):
 w=bx.i2c_r(a,0x75,1)
 return bool(w)and w[0]in(0x68,0x70,0x71,0x72,0x73,0x98)
def _raw():
 d=bx.i2c_r(_a,0x3B,14)or bx.i2c_r(_a,0x3B,14)
 return d if d and len(d)==14 else None
def _read(first=False):
 global _ax,_ay,_az,_tc,_gx,_gy,_gz,_agz,_anx,_any,_pre
 d=_raw()
 if d is None:
  return False
 _tc=(_s16(d,6)+12412.0)/340.0
 _ax=_s16(d,0)/16384.0
 _ay=_s16(d,2)/16384.0
 _az=_s16(d,4)/16384.0
 cx=math.atan2(_ay,_az+abs(_ax))*57.29578
 cy=-math.atan2(_ax,_az+abs(_ay))*57.29578
 _gx=_s16(d,8)/65.5-_off[0]
 _gy=_s16(d,10)/65.5-_off[1]
 _gz=_s16(d,12)/65.5-_off[2]
 now=utime.ticks_ms()
 if first:
  _agz=0.0
  _anx,_any=cx,cy
 else:
  dt=utime.ticks_diff(now,_pre)*0.001
  _agz+=_gz*dt
  _anx=0.98*(_anx+_gx*dt)+0.02*cx
  _any=0.98*(_any+_gy*dt)+0.02*cy
 _pre=now
 return True
def _begin():
 global _pre
 for r,v in((0x19,0),(0x1A,0),(0x1B,0x08),(0x1C,0),(0x6B,0x01)):
  bx.i2c_w(_a,(r,v))
 _pre=utime.ticks_ms()
 _read(True)
 _pre=utime.ticks_ms()
def _calibrate():
 global _off
 _off=(0.0,0.0,0.0)
 sx=sy=sz=0.0
 n=0
 for _ in range(200):
  if _read():
   sx+=_gx
   sy+=_gy
   sz+=_gz
   n+=1
  sleep(2)
 if n:
  _off=(sx/n,sy/n,sz/n)
 _begin()
def _update():
 global _a,_at
 if not _a:
  a=0x68 if _is_mpu(0x68)else(0x69 if _is_mpu(0x69)else 0)
  if not a:
   return
  _a=a
  _begin()
  _calibrate()
  _at=utime.ticks_ms()
  return
 if utime.ticks_diff(utime.ticks_ms(),_at)<5:
  return
 _at=utime.ticks_ms()
 if not _read():
  _a=0
def angle_x():
 _update()
 return bx.rnd(_anx,1)
def angle_y():
 _update()
 return bx.rnd(_any,1)
def angle_z():
 _update()
 return bx.rnd(_agz,1)
def acc_x():
 _update()
 return bx.rnd(_ax,2)
def acc_y():
 _update()
 return bx.rnd(_ay,2)
def acc_z():
 _update()
 return bx.rnd(_az,2)
def gyro_x():
 _update()
 return bx.rnd(_gx,1)
def gyro_y():
 _update()
 return bx.rnd(_gy,1)
def gyro_z():
 _update()
 return bx.rnd(_gz,1)
def celsius():
 _update()
 return bx.rnd(_tc,1)
def reset_angle():
 global _at
 _update()
 if _a:
  _begin()
  _at=utime.ticks_ms()
def recalibrate():
 global _at
 _update()
 if _a:
  _calibrate()
  _at=utime.ticks_ms()
