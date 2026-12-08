import utime,machine
import bx
_MAP={0:2,1:3,2:4,3:31,4:28,5:14,6:37,7:11,8:10,9:9,10:30,11:23,12:12,13:17,14:1,15:13,16:34,19:26,20:32}
_MAX=8
_pin=0
_f=False
_g=None
_addr=[]
_c=[0.0]*_MAX
_at=0
def pins(pin=0,fahrenheit=False):
 global _pin,_f,_g
 _pin=pin
 _f=fahrenheit
 _g=None
def _setup():
 global _g
 p=bx.pin(_pin)
 p.read_digital()
 p.set_pull(p.NO_PULL)
 n=_MAP[_pin]
 base=0x50000800 if n>=32 else 0x50000500
 bit=1<<(n&31)
 machine.mem32[base+0x0C]=bit
 _g=(base+0x10,base+0x18,base+0x1C,bit)
@micropython.asm_thumb
def _slot(r0,r1,r2):
 str(r1,[r0,8])
 label(lo)
 sub(r2,1)
 bne(lo)
 str(r1,[r0,12])
 mov(r3,70)
 label(wt)
 sub(r3,1)
 bne(wt)
 ldr(r4,[r0,0])
 and_(r4,r1)
 movw(r3,520)
 label(tl)
 sub(r3,1)
 bne(tl)
 mov(r0,r4)
_ONE=20
_ZERO=600
def _reset():
 i,s,c,b=_g
 m=machine.mem32
 m[s]=b
 utime.sleep_us(480)
 m[c]=b
 utime.sleep_us(70)
 ok=not(m[i]&b)
 utime.sleep_us(410)
 return ok
def _write(byte):
 i=_g[0]
 b=_g[3]
 q=machine.disable_irq()
 for k in range(8):
  _slot(i,b,_ONE if byte&1 else _ZERO)
  byte>>=1
 machine.enable_irq(q)
def _read(n):
 i=_g[0]
 b=_g[3]
 out=bytearray(n)
 for j in range(n):
  v=0
  q=machine.disable_irq()
  for k in range(8):
   if _slot(i,b,_ONE):
    v|=1<<k
  machine.enable_irq(q)
  out[j]=v
 return out
def _crc(data):
 crc=0
 for x in data:
  for k in range(8):
   mix=(crc^x)&1
   crc>>=1
   if mix:
    crc^=0x8C
   x>>=1
 return crc
def _bit():
 q=machine.disable_irq()
 v=1 if _slot(_g[0],_g[3],_ONE)else 0
 machine.enable_irq(q)
 return v
def _wbit(v):
 q=machine.disable_irq()
 _slot(_g[0],_g[3],_ONE if v else _ZERO)
 machine.enable_irq(q)
def _scan():
 global _addr
 found=[]
 rom=bytearray(8)
 last=-1
 while len(found)<_MAX:
  if not _reset():
   break
  _write(0xF0)
  zero=-1
  bad=False
  for k in range(64):
   a=_bit()
   b=_bit()
   if a and b:
    bad=True
    break
   if a!=b:
    d=a
   else:
    if k<last:
     d=(rom[k>>3]>>(k&7))&1
    else:
     d=1 if k==last else 0
    if d==0:
     zero=k
   if d:
    rom[k>>3]|=1<<(k&7)
   else:
    rom[k>>3]&=~(1<<(k&7))&0xFF
   _wbit(d)
  if bad:
   break
  if _crc(rom)==0 and rom[0]==0x28:
   found.append(bytes(rom))
  last=zero
  if last<0:
   break
 _addr=found
def _convert():
 if _reset():
  _write(0xCC)
  _write(0x44)
def _take():
 for k in range(len(_addr)):
  if not _reset():
   return
  _write(0x55)
  for x in _addr[k]:
   _write(x)
  _write(0xBE)
  d=_read(9)
  if _crc(d)==0 and d[4]!=0xFF:
   v=d[0]|(d[1]<<8)
   if v&0x8000:
    v-=0x10000
   _c[k]=bx.rnd(v/16,1)
def temperature(index=0):
 global _at
 if _g is None:
  _setup()
  _scan()
  _convert()
  utime.sleep_ms(750)
  _take()
  _convert()
  _at=utime.ticks_ms()
 elif utime.ticks_diff(utime.ticks_ms(),_at)>=750:
  _take()
  if not _addr:
   _scan()
  _convert()
  _at=utime.ticks_ms()
 if index<0 or index>=_MAX:
  return 0
 c=_c[index]
 return bx.rnd(c*9/5+32,1)if _f else c
