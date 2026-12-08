_N={'MAVG':(5,10,20),'MEDIAN':(3,5,9)}
_A=(0.5,0.2,0.1)
_s={}
def smooth(key,v,method='MAVG',strength=2,lo=0,hi=0):
 m=str(method).upper()
 if m=='AVG':
  m='MAVG'
 if m=='RANGE':
  return limit(key,v,lo,hi)
 i=strength-1 if 0<strength<4 else 1
 st=_s.get(key)
 if m=='EMA':
  if st is None:
   _s[key]=[v]
   return v
  st[0]=_A[i]*v+(1-_A[i])*st[0]
  return st[0]
 if m not in _N:
  return v
 n=_N[m][i]
 if st is None:
  st=_s[key]=[]
 st.append(v)
 if len(st)>n:
  del st[0]
 if m=='MEDIAN':
  return sorted(st)[len(st)//2]
 return sum(st)/len(st)
def limit(key,v,lo,hi):
 if lo<=v<=hi:
  _s[key]=v
  return v
 return _s.get(key,v)
def calibrate2(v,r1,f1,r2,f2):
 if r2==r1:
  return v+(f1-r1)
 return f1+(v-r1)*(f2-f1)/(r2-r1)
