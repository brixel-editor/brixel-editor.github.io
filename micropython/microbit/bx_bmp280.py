from microbit import sleep
import utime
import bx
import bx_store
_a=0
_c=None
_at=None
_ok=False
_begun=False
_p=0
_p0=0
_t=0
_alt=0
_rel=0
_ref=101325.0
def _s(lo,hi):
 v=lo|(hi<<8)
 return v-65536 if v>32767 else v
def _height(p,ref):
 return 44330.0*(1.0-(p/ref)**0.1903)
def _ensure():
 global _begun,_ref
 bx_store.tick()
 if _begun:
  return
 _begun=True
 v=bx_store.load(14,0)
 if 80000<=v<=120000:
  _ref=v
def _r(reg,n):
 return bx.i2c_r(_a,reg,n)or bx.i2c_r(_a,reg,n)
def _init():
 global _a,_c
 a=bx.i2c_find(0x76,0x77)
 if not a:
  return False
 i=bx.i2c_r(a,0xD0,1)
 if not i or i[0]not in(0x56,0x57,0x58):
  return False
 bx.i2c_w(a,(0xF4,0x00))
 bx.i2c_w(a,(0xF5,0xA8))
 bx.i2c_w(a,(0xF4,0x3F))
 sleep(100)
 _a=a
 d=_r(0x88,24)
 if not d:
  _a=0
  return False
 _c=(d[0]|(d[1]<<8),_s(d[2],d[3]),_s(d[4],d[5]),d[6]|(d[7]<<8),_s(d[8],d[9]),_s(d[10],d[11]),_s(d[12],d[13]),_s(d[14],d[15]),_s(d[16],d[17]),_s(d[18],d[19]),_s(d[20],d[21]),_s(d[22],d[23]))
 return True
def _update():
 global _a,_at,_ok,_p,_p0,_t,_alt,_rel
 _ensure()
 now=utime.ticks_ms()
 if _at is not None and utime.ticks_diff(now,_at)<100:
  return _ok
 _at=now
 if not _a and not _init():
  _ok=False
  return False
 d=_r(0xF7,6)
 if not d:
  _a=0
  _ok=False
  return False
 T1,T2,T3,P1,P2,P3,P4,P5,P6,P7,P8,P9=_c
 ap=(d[0]<<12)|(d[1]<<4)|(d[2]>>4)
 at=(d[3]<<12)|(d[4]<<4)|(d[5]>>4)
 v1=(at/16384.0-T1/1024.0)*T2
 v2=(at/131072.0-T1/8192.0)
 tf=v1+v2*v2*T3
 t=tf/5120.0
 v1=tf/2.0-64000.0
 v2=v1*v1*P6/32768.0
 v2=v2+v1*P5*2.0
 v2=v2/4.0+P4*65536.0
 v1=(P3*v1*v1/524288.0+P2*v1)/524288.0
 v1=(1.0+v1/32768.0)*P1
 if v1==0:
  _ok=False
  return False
 p=(1048576.0-ap-v2/4096.0)*6250.0/v1
 p=p+(P9*p*p/2147483648.0+p*P8/32768.0+P7)/16.0
 if p<30000 or p>110000:
  _ok=False
  return False
 _p=p
 _t=bx.rnd(t,1)
 if _p0<=0:
  _p0=p
 _alt=bx.rnd(_height(p,_ref),1)
 _rel=bx.rnd(_height(p,_p0),1)
 _ok=True
 return True
def hpa():
 return bx.rnd(_p/100.0,1)if _update()else-1
def celsius():
 _update()
 return _t
def altitude():
 _update()
 return _alt
def altitude_change():
 _update()
 return _rel
def set_height(meters):
 global _ref,_alt,_at
 _ensure()
 _at=None
 if not _update():
  return
 if meters<-500 or meters>9000:
  return
 ref=_p/(1.0-meters/44330.0)**(1.0/0.1903)
 if ref<80000 or ref>120000:
  return
 _ref=ref
 bx_store.save(14,ref)
 _alt=bx.rnd(_height(_p,ref),1)
def reset_calibration():
 global _ref,_alt
 _ensure()
 _ref=101325.0
 bx_store.forget(14)
 if _ok:
  _alt=bx.rnd(_height(_p,_ref),1)
