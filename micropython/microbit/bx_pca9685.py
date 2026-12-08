from microbit import sleep
import bx
_a=0x40
_hz={}
_pre={}
def start(addr,hz):
 f=_hz.get(addr)
 if f is not None:
  if f!=hz:
   print('bx: PCA9685 0x%02x 는 이미 %dHz — %dHz 를 섞을 수 없어요'%(addr,f,hz))
   return False
  return True
 if not bx.i2c_has(addr):
  return False
 pre=int(25000000/4096/hz-1+0.5)
 bx.i2c_w(addr,(0x00,0x10))
 bx.i2c_w(addr,(0xFE,pre))
 bx.i2c_w(addr,(0x01,0x04))
 bx.i2c_w(addr,(0x00,0x21))
 sleep(5)
 bx.i2c_w(addr,(0x00,0xA1))
 _hz[addr]=hz
 _pre[addr]=pre
 return True
def pwm(addr,ch,on,off):
 bx.i2c_w(addr,(6+4*ch,on&255,on>>8,off&255,off>>8))
def pin(addr,ch,v):
 v=0 if v<0 else(4095 if v>4095 else int(v))
 if v==4095:
  pwm(addr,ch,4096,0)
 elif v==0:
  pwm(addr,ch,0,4096)
 else:
  pwm(addr,ch,0,v)
def us(addr,ch,t):
 pwm(addr,ch,0,int(t*25/(_pre[addr]+1)+0.5))
def config(addr=0x40):
 global _a
 _a=addr
def pulse(ch,t):
 if 0<=ch<=15 and start(_a,50):
  us(_a,ch,max(300,min(5000,int(t))))
def angle(ch,deg):
 deg=max(0,min(180,deg))
 pulse(ch,544+int(deg*(2400-544)/180+0.5))
def release(ch):
 if 0<=ch<=15 and start(_a,50):
  pin(_a,ch,0)
