from microbit import sleep
import bx
_FONT=(b'\x00\x00\x22\x00\x6d\x00\x00\x02\x39\x0f\x00\x00\x00\x40\x00\x52'b'\x3f\x06\x5b\x4f\x66\x6d\x7d\x07\x7f\x6f\x00\x00\x00\x48\x00\x53'b'\x00\x77\x7c\x39\x5e\x79\x71\x3d\x76\x30\x1e\x75\x38\x15\x37\x3f'b'\x73\x6b\x50\x6d\x78\x3e\x3e\x2a\x76\x6e\x5b\x39\x64\x0f\x23\x08'b'\x02\x5f\x7c\x58\x5e\x7b\x71\x6f\x74\x10\x0c\x75\x30\x14\x54\x5c'b'\x73\x67\x50\x6d\x78\x1c\x1c\x14\x76\x6e\x5b\x39\x30\x0f\x01')
_DIGIT=b'\x3f\x06\x5b\x4f\x66\x6d\x7d\x07\x7f\x6f'
_DOT=0x80
_DEG=0x63
_dio=_clk=None
_cells=bytearray(4)
_bright=0x0a
def pins(dio,clk):
 global _dio,_clk
 _dio=bx.pin(dio)
 _clk=bx.pin(clk)
 _clk.write_digital(1)
 _dio.write_digital(1)
def _start():
 _dio.write_digital(0)
def _stop():
 _clk.write_digital(0)
 _dio.write_digital(0)
 _clk.write_digital(1)
 _dio.write_digital(1)
def _byte(b):
 d=_dio.write_digital
 c=_clk.write_digital
 for _ in range(8):
  c(0)
  d(b&1)
  c(1)
  b>>=1
 c(0)
 d(1)
 c(1)
 c(0)
def _write(segs,pos=0):
 if _dio is None:
  raise RuntimeError('fnd.pins(dio, clk) first')
 _start();_byte(0x40);_stop()
 _start();_byte(0xC0+pos)
 for s in segs:
  _byte(s)
 _stop()
 _start();_byte(0x80+(_bright&0x0f));_stop()
 for i in range(len(segs)):
  _cells[pos+i]=segs[i]
def _char(c):
 u=ord(c)
 return _FONT[u-32]if 32<=u<=126 else 0
def _int(v):
 if v>9999 or v<-999:
  _write(b'\x40\x40\x40\x40')
  return
 d=bytearray(4)
 n=-v if v<0 else v
 i=3
 while True:
  d[i]=_DIGIT[n%10]
  n//=10
  i-=1
  if n==0 or i<0:
   break
 if v<0 and i>=0:
  d[i]=0x40
 _write(d)
def show(v):
 if isinstance(v,str):
  cells=bytearray()
  for c in v:
   if c==':'and cells and not cells[-1]&_DOT:
    cells[-1]|=_DOT
   elif c=='°':
    cells.append(_DEG)
   else:
    cells.append(_char(c))
  if len(cells)<=4:
   _write(bytes(cells)+bytes(4-len(cells)))
   return
  for s in range(len(cells)-3):
   _write(cells[s:s+4])
   if s+4<len(cells):
    sleep(300)
  return
 if isinstance(v,float):
  if v!=v:
   _write(b'\x00\x00\x40\x40')
   return
  if v>9999.5 or v<-999.5:
   v=10000 if v>0 else-1000
  else:
   v=int(v+0.5)if v>=0 else int(v-0.5)
 _int(int(v))
def show_time(hour,minute):
 h=abs(int(hour))%100
 m=abs(int(minute))%100
 _write(bytes((_DIGIT[h//10],_DIGIT[h%10]|_DOT,_DIGIT[m//10],_DIGIT[m%10])))
time=show_time
def show_at(pos,v):
 if not 1<=pos<=4:
  return
 if isinstance(v,str):
  s=_char(v[0])if v else 0
 else:
  s=_DIGIT[abs(int(v))%10]
 _write(bytes((s,)),pos-1)
def colon(on):
 c=bytearray(_cells)
 c[1]=c[1]|_DOT if on else c[1]&~_DOT&0xff
 _write(c)
def power(on):
 global _bright
 _bright=(_bright&7)|(8 if on else 0)
 _write(bytes(_cells))
def level(n):
 global _bright
 n=0 if n<0 else 7 if n>7 else int(n)
 _bright=(_bright&8)|n
 _write(bytes(_cells))
def clear():
 _write(b'\x00\x00\x00\x00')
