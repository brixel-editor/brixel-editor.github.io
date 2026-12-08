from microbit import i2c,sleep
import bx
_addr=0
_cols=16
_rows=2
_bl=0x08
_disp=0x0C
_ready=False
_spots=[]
ok=False
_MAP={'°':0xDF,'·':0xA5,'→':0x7E,'←':0x7F,'µ':0xE4,'Ω':0xF4,'Σ':0xF6,'π':0xF7,'α':0xE0,'β':0xE2,'θ':0xF2,'∞':0xF3,'√':0xE8,'÷':0xFD,'█':0xFF}
def setup(addr=0,cols=16,rows=2):
 global _cols,_rows,_addr,_ready
 _addr,_cols,_rows=addr,cols,rows
 _ready=False
def _out(buf):
 global ok
 try:
  i2c.write(_addr,buf)
  ok=True
 except OSError:
  ok=False
def _bytes(b,rs,buf):
 for n in(b&0xF0,(b<<4)&0xF0):
  v=n|rs|_bl
  buf.append(v|4)
  buf.append(v)
def _cmd(b):
 buf=bytearray()
 _bytes(b,0,buf)
 _out(buf)
def _init():
 global _ready,_addr
 if _ready:
  return
 _ready=True
 if not _addr:
  _addr=bx.i2c_find(0x20,0x27,0x3F)or 0x27
 sleep(50)
 for d in(5,1,1):
  _out(bytes((0x30|_bl|4,0x30|_bl)))
  sleep(d)
 _out(bytes((0x20|_bl|4,0x20|_bl)))
 _cmd(0x28 if _rows>1 else 0x20)
 _cmd(_disp)
 _cmd(0x01)
 sleep(2)
 _cmd(0x06)
def _code(s):
 out=bytearray()
 for c in s:
  u=ord(c)
  out.append(u if u<128 else _MAP.get(c,63))
 return out
def print_at(col,row,value):
 _init()
 col=max(0,int(col))
 row=min(max(0,int(row)),_rows-1)
 t=_code(bx.text(value))
 key=(col,row)
 old=0
 for s in _spots:
  if s[0]==key:
   old=s[1]
   _spots.remove(s)
   break
 _spots.append((key,len(t)))
 if len(_spots)>10:
  _spots.pop(0)
 if old>len(t):
  t+=b' '*(old-len(t))
 buf=bytearray()
 _bytes(0x80|(col+(0,0x40,0x14,0x54)[row]),0,buf)
 for ch in t:
  _bytes(ch,1,buf)
 _out(buf)
def clear():
 _init()
 _spots.clear()
 _cmd(0x01)
 sleep(2)
def clear_line(row):
 _init()
 if not 0<=row<_rows:
  return
 for s in[s for s in _spots if s[0][1]==row]:
  _spots.remove(s)
 buf=bytearray()
 _bytes(0x80|(0,0x40,0x14,0x54)[row],0,buf)
 for _ in range(_cols):
  _bytes(32,1,buf)
 _out(buf)
def backlight(on=True):
 global _bl
 _init()
 _bl=0x08 if on else 0
 _out(bytes((_bl,)))
def display(on=True):
 global _disp
 _init()
 _disp=0x0C if on else 0x08
 _cmd(_disp)
def scroll(direction):
 _init()
 _cmd(0x1C if direction>0 else 0x18)
def no_backlight():
 backlight(False)
def no_display():
 display(False)
def scroll_display_left():
 scroll(-1)
def scroll_display_right():
 scroll(1)
