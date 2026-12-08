import music
from microbit import sleep,speaker as _spk
import bx
_pin=0
_bpm=120
_N='C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5 C#5 D5 D#5 E5 F5 F#5 G5 G#5 A5 A#5 B5 C6'.split()
_F=(262,277,294,311,330,349,370,392,415,440,466,494,523,554,587,622,659,698,740,784,831,880,932,988,1047)
def config(pin=0,bpm=120):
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
  sleep(ms)
  return
 snd=ms*9//10
 music.pitch(int(f),snd,pin=bx.pin(_pin),wait=True)
 sleep(ms-snd)
def tone(pin,f,ms=0):
 music.pitch(int(f),ms if ms>0 else-1,pin=bx.pin(pin),wait=False)
def no_tone(pin):
 music.stop(bx.pin(pin))
def speaker(on=True):
 if on:
  _spk.on()
 else:
  _spk.off()
