from machine import Timer
import bx
_tm=None
_pin=bx.dp('bz')
_bpm=120
_N='C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5 C#5 D5 D#5 E5 F5 F#5 G5 G#5 A5 A#5 B5 C6'.split()
_F=(262,277,294,311,330,349,370,392,415,440,466,494,523,554,587,622,659,698,740,784,831,880,932,988,1047)
def config(pin=bx.dp('bz'),bpm=120):
 global _pin,_bpm
 _pin=pin
 _bpm=bpm if bpm>0 else 120
def freq(name):
 return _F[_N.index(name)]if name in _N else 0
def play(f,beats):
 if beats<=0:
  return
 ms=int(60000/_bpm*beats+0.5)
 if f==0:
  bx.sleep(ms)
  return
 snd=ms*9//10
 _on(_pin,f)
 bx.sleep(snd)
 no_tone(_pin)
 bx.sleep(ms-snd)
def tone(pin,f,ms=0):
 global _tm
 if f<=0:
  no_tone(pin)
  return
 _on(pin,f)
 if ms>0:
  if _tm is None:
   _tm=Timer(-1)
  _tm.init(mode=Timer.ONE_SHOT,period=int(ms),callback=lambda t:no_tone(pin))
def _on(pin,f):
 o=bx.pin(pin)
 o.set_analog_period_microseconds(1000000//max(1,int(f)))
 o.write_analog(512)
def no_tone(pin):
 bx.pin(pin).write_analog(0)
def speaker(on=True):
 pass
