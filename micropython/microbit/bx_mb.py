import math,utime
from microbit import display,accelerometer,compass,Image
import music
_G={'up':'logoup','down':'logodown','left':'tiltleft','right':'tiltright','face up':'screenup','face down':'screendown'}
_prev={}
_tempo=120
_vol=255
def when(key,now):
 p=_prev.get(key)
 _prev[key]=now
 return p is not None and now and not p
def gesture_name():
 g=accelerometer.current_gesture()
 return _G.get(g,g)if g else 'none'
def gesture_word(name):
 for k in _G:
  if _G[k]==name:
   return k
 return name
def accel(axis):
 if axis=='x':
  return accelerometer.get_x()
 if axis=='y':
  return accelerometer.get_y()
 if axis=='z':
  return accelerometer.get_z()
 x,y,z=accelerometer.get_values()
 return int(math.sqrt(x*x+y*y+z*z))
def accel_range(g):
 accelerometer.set_range(2 if g<2 else g)
def magnetic(axis):
 if axis=='x':
  v=compass.get_x()
 elif axis=='y':
  v=compass.get_y()
 elif axis=='z':
  v=compass.get_z()
 else:
  v=compass.get_field_strength()
 return v/1000
def roll():
 x,y,z=accelerometer.get_values()
 return int(round(math.degrees(math.atan2(x,-z))))
def pitch():
 x,y,z=accelerometer.get_values()
 r=math.atan2(x,-z)
 p=math.atan2(y,x*math.sin(r)-z*math.cos(r))
 if z>0:
  ref=math.pi/2 if p>=0 else-math.pi/2
  p=ref+(ref-p)
 return int(round(math.degrees(p)))
def heading():
 return compass.heading()if compass.is_calibrated()else-1
def plot(x,y,mode=1):
 if 0<=x<=4 and 0<=y<=4:
  if mode==2:
   mode=0 if display.get_pixel(x,y)else 1
  display.set_pixel(x,y,9 if mode else 0)
def show_leds(bits):
 s=''
 for i in range(25):
  s+='9'if bits[i]=='1'else '0'
  if i%5==4 and i<24:
   s+=':'
 display.show(Image(s))
def show_text(v):
 import bx
 s=bx.text(v)
 if len(s)==1:
  display.show(s)
 else:
  display.scroll(s,150)
def set_tempo(bpm):
 global _tempo
 _tempo=min(400,max(4,int(bpm)))
def tempo():
 return _tempo
def play_note(freq,beat_ms):
 ms=beat_ms*120//_tempo
 on=ms*9//10
 if freq>0:
  music.pitch(int(freq),on)
 else:
  utime.sleep_ms(on)
 utime.sleep_ms(ms-on)
def set_volume(v):
 global _vol
 import microbit
 _vol=min(255,max(0,int(v)))
 microbit.set_volume(_vol)
def volume():
 return _vol
def device_name():
 import machine
 n=machine.mem32[0x10000064]&0xFFFFFFFF
 out=bytearray(5)
 ld=1
 d=5
 for i in range(5):
  h=(n%d)//ld
  n-=h
  d*=5
  ld*=5
  out[4-i]=(b'uoiea'if i%2 else b'zvgpt')[h]
 return str(out,'ascii')
