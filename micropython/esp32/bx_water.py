import bx
import bx_store
def _avg(p,n):
 s=0
 for _ in range(n):
  s+=p.read_analog()
 return s/n
_dp=None
_dk=1.0
_dt=25.0
def tds_pins(pin=bx.dp('a1')):
 global _dp,_dk
 _dp=bx.pin(pin)
 v=bx_store.load(1,1.0)
 _dk=v if 0.25<=v<=4 else 1.0
def _ec(k):
 if _dp is None:
  tds_pins()
 bx_store.tick()
 v=_avg(_dp,10)*3.3/1023
 c=v/(1+0.02*(_dt-25))
 e=(133.42*c*c*c-255.86*c*c+857.39*c)*k
 return e if e>0 else 0
def tds_ec():
 return bx.rnd(_ec(_dk),1)
def tds_tds():
 return bx.rnd(_ec(_dk)*0.5,1)
def tds_raw():
 if _dp is None:
  tds_pins()
 return _dp.read_analog()
def tds_temperature(c):
 global _dt
 _dt=c
def tds_calibrate(ppm):
 global _dk
 raw=_ec(1)*0.5
 if raw<1 or ppm<=0:
  return
 k=ppm/raw
 if k<0.25 or k>4:
  return
 _dk=k
 bx_store.save(1,k)
def tds_reset_calibration():
 global _dk
 if _dp is None:
  tds_pins()
 _dk=1.0
 bx_store.forget(1)
_hp=None
_v7=1.65
_v4=2.16
_ht=25.0
def ph_pins(pin=bx.dp('a0')):
 global _hp,_v7,_v4
 _hp=bx.pin(pin)
 _v7=bx_store.load(2,1.65)
 _v4=bx_store.load(3,2.16)
 if abs(_v4-_v7)<0.05:
  _v7=1.65
  _v4=2.16
def _hv(n):
 if _hp is None:
  ph_pins()
 bx_store.tick()
 return _avg(_hp,n)*3.3/1023
def ph_ph():
 v=_hv(10)
 p=7+(v-_v7)/((_v4-_v7)/-3)-(_ht-25)*0.003
 return bx.rnd(0 if p<0 else 14 if p>14 else p,2)
def ph_millivolts():
 return bx.rnd(_hv(10)*1000,0)
def ph_raw():
 if _hp is None:
  ph_pins()
 return _hp.read_analog()
def ph_temperature(c):
 global _ht
 _ht=c
def ph_calibrate7():
 global _v7
 v=_hv(20)
 if abs(v-_v4)<0.05:
  return
 _v7=v
 bx_store.save(2,v)
def ph_calibrate4():
 global _v4
 v=_hv(20)
 if abs(v-_v7)<0.05:
  return
 _v4=v
 bx_store.save(3,v)
def ph_reset_calibration():
 global _v7,_v4
 if _hp is None:
  ph_pins()
 _v7=1.65
 _v4=2.16
 bx_store.forget(2)
 bx_store.forget(3)
_bp=None
_bclear=0.782
def turbidity_pins(pin=bx.dp('a0')):
 global _bp,_bclear
 _bp=bx.pin(pin)
 v=bx_store.load(4,0.782)
 _bclear=v if 0.005<v<=1 else 0.782
def _br(n):
 if _bp is None:
  turbidity_pins()
 bx_store.tick()
 return _avg(_bp,n)/1023
def turbidity_percent():
 p=(_bclear-_br(10))/_bclear*100
 return bx.rnd(0 if p<0 else 100 if p>100 else p,1)
def turbidity_ntu():
 v5=_br(10)*5
 c5=_bclear*5
 n=800-1900*(v5-2.5)if c5-v5>0.5 else 0
 return bx.rnd(n if n>0 else 0,0)
def turbidity_raw():
 if _bp is None:
  turbidity_pins()
 return _bp.read_analog()
def turbidity_calibrate():
 global _bclear
 r=_br(20)
 if r<0.005 or r>0.998:
  return
 _bclear=r
 bx_store.save(4,r)
def turbidity_reset_calibration():
 global _bclear
 if _bp is None:
  turbidity_pins()
 _bclear=0.782
 bx_store.forget(4)
