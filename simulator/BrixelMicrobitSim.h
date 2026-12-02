// ===== BrixelMicrobitSim — 마이크로비트 블록 코드를 «메가 2560 대역» 으로 시뮬레이션할 때 BrixelMicrobit.h 대신 들어간다 (2026-12-03) =====
//   만드는 곳: 12_simulator/shim/BrixelMicrobitSim.h (정본) → node 09_tools/build/build-simulator.js 가 에디터 simulator/ 로 복사.
//   쓰는 곳: 에디터 js/ide-circuit-sim.js 가 스케치의 «#include <BrixelMicrobit.h>» 줄을 이 내용으로 바꿔 메가(arduino:avr:mega)로 컴파일한다.
//   원리: 실물 BrixelMicrobit.h 와 같은 함수(namespace bmb)를 메가에서 돌게 다시 만든 것. 화면·버튼·센서·나침반은 실제 칩 대신
//         메가의 «쓰지 않는 주소» 0x1C0~0x1DF 를 읽고 쓴다 → 시뮬레이터(12_simulator/src/devices/microbit.js)가 그 주소를 흉내 낸다.
//         🔴 주소 표(MBS_*)를 바꾸면 devices/microbit.js 의 MB 표도 함께 바꿀 것.
//   제스처·소리 이벤트·글자 흘리기는 실물 헤더와 같은 규칙·숫자(CODAL) — 값만 시뮬레이터 화면의 단추·슬라이더에서 온다.
//   ⚠️ 이 파일은 스케치(.ino) 안에 그대로 끼워진다 — 아래 첫 함수(_bmbsim_anchor)는 아두이노가 자동으로 만드는 함수 원형이
//      namespace 안으로 들어가지 않게 하는 자리 표시다(원형은 «첫 함수 정의» 바로 앞에 끼워진다).
#include <Arduino.h>
#include <Wire.h>
#include <math.h>
#include <avr/pgmspace.h>
static inline void _bmbsim_anchor(void) {}

#define MBS_REG(a) (*(volatile uint8_t *)(a))
#define MBS_ID       0x1C0
#define MBS_DISP0    0x1C1
#define MBS_INPUT    0x1C5
#define MBS_LIGHT    0x1C6
#define MBS_SOUND    0x1C7
#define MBS_TEMP     0x1C8
#define MBS_ACC_SEL  0x1C9
#define MBS_ACC      0x1CA
#define MBS_HEADING  0x1D0
#define MBS_MAG      0x1D2
#define MBS_PWM_PIN  0x1D8
#define MBS_PWM_VAL  0x1D9
#define MBS_PWM_CLR  0x1DA
#define MBS_CAL      0x1DB

static uint32_t _bmbsim_pwmMask = 0;   // 듀티를 시뮬레이터에 알려 둔 핀(마이크로비트 핀 0~20)

namespace bmb {

static const uint8_t PIN_SPEAKER = 40;   // 내장 스피커 → 메가 핀 40 (시뮬레이터 보드 정의 speakerPin 과 같게)

static inline int16_t _rd16(uint16_t a) { uint8_t lo = MBS_REG(a); uint8_t hi = MBS_REG(a + 1); return (int16_t)(lo | ((uint16_t)hi << 8)); }

// ───── 버튼 · 핀 터치 · 로고 ─────
static inline bool button(uint8_t which) {
  uint8_t in = MBS_REG(MBS_INPUT);
  bool a = in & 1, b = in & 2;
  return which == 1 ? a : which == 2 ? b : (a && b);
}
static inline bool pinTouched(uint8_t p) { return p <= 2 ? (MBS_REG(MBS_INPUT) >> (3 + p)) & 1 : false; }
static inline bool logoTouched() { return MBS_REG(MBS_INPUT) & 4; }

// ───── LED 화면 (mask = 25비트, 비트 y*5+x) ─────
static uint32_t _dispMask = 0;
static inline void _dispOut(uint32_t m) {
  MBS_REG(MBS_DISP0) = (uint8_t)m; MBS_REG(MBS_DISP0 + 1) = (uint8_t)(m >> 8);
  MBS_REG(MBS_DISP0 + 2) = (uint8_t)(m >> 16); MBS_REG(MBS_DISP0 + 3) = (uint8_t)(m >> 24);   // 마지막 바이트를 쓰면 한 장면 확정
}
static inline void display(uint32_t mask) { _dispMask = mask & 0x1FFFFFFUL; _dispOut(_dispMask); }
static inline void clearDisplay() { display(0); }
static inline void plot(int x, int y, uint8_t mode) {
  if (x < 0 || x > 4 || y < 0 || y > 4) return;
  uint32_t bit = 1UL << (y * 5 + x);
  if (mode == 1) _dispMask |= bit; else if (mode == 0) _dispMask &= ~bit; else _dispMask ^= bit;
  _dispOut(_dispMask);
}
static inline bool point(int x, int y) { return x >= 0 && x <= 4 && y >= 0 && y <= 4 && ((_dispMask >> (y * 5 + x)) & 1); }
// 잠깐 보여 주기(나침반 보정 화면용) — 끝나면 원래 화면으로
static inline void showMask(uint32_t mask, uint32_t ms) { _dispOut(mask & 0x1FFFFFFUL); delay(ms); _dispOut(_dispMask); }

// 글꼴 = microbit-dal pendolino3(MIT, Lancaster University) — 실물 헤더와 같은 값(메가 RAM 을 아끼려고 PROGMEM)
static const uint8_t FONT5[95 * 5] PROGMEM = {
  0x00,0x00,0x00,0x00,0x00, 0x08,0x08,0x08,0x00,0x08, 0x0a,0x0a,0x00,0x00,0x00, 0x0a,0x1f,0x0a,0x1f,0x0a,
  0x0e,0x19,0x0e,0x13,0x0e, 0x19,0x12,0x04,0x09,0x13, 0x0c,0x12,0x0c,0x12,0x0d, 0x08,0x08,0x00,0x00,0x00,
  0x04,0x08,0x08,0x08,0x04, 0x08,0x04,0x04,0x04,0x08, 0x00,0x0a,0x04,0x0a,0x00, 0x00,0x04,0x0e,0x04,0x00,
  0x00,0x00,0x00,0x04,0x08, 0x00,0x00,0x0e,0x00,0x00, 0x00,0x00,0x00,0x08,0x00, 0x01,0x02,0x04,0x08,0x10,
  0x0c,0x12,0x12,0x12,0x0c, 0x04,0x0c,0x04,0x04,0x0e, 0x1c,0x02,0x0c,0x10,0x1e, 0x1e,0x02,0x04,0x12,0x0c,
  0x06,0x0a,0x12,0x1f,0x02, 0x1f,0x10,0x1e,0x01,0x1e, 0x02,0x04,0x0e,0x11,0x0e, 0x1f,0x02,0x04,0x08,0x10,
  0x0e,0x11,0x0e,0x11,0x0e, 0x0e,0x11,0x0e,0x04,0x08, 0x00,0x08,0x00,0x08,0x00, 0x00,0x04,0x00,0x04,0x08,
  0x02,0x04,0x08,0x04,0x02, 0x00,0x0e,0x00,0x0e,0x00, 0x08,0x04,0x02,0x04,0x08, 0x0e,0x11,0x06,0x00,0x04,
  0x0e,0x11,0x15,0x13,0x0c, 0x0c,0x12,0x1e,0x12,0x12, 0x1c,0x12,0x1c,0x12,0x1c, 0x0e,0x10,0x10,0x10,0x0e,
  0x1c,0x12,0x12,0x12,0x1c, 0x1e,0x10,0x1c,0x10,0x1e, 0x1e,0x10,0x1c,0x10,0x10, 0x0e,0x10,0x13,0x11,0x0e,
  0x12,0x12,0x1e,0x12,0x12, 0x1c,0x08,0x08,0x08,0x1c, 0x1f,0x02,0x02,0x12,0x0c, 0x12,0x14,0x18,0x14,0x12,
  0x10,0x10,0x10,0x10,0x1e, 0x11,0x1b,0x15,0x11,0x11, 0x11,0x19,0x15,0x13,0x11, 0x0c,0x12,0x12,0x12,0x0c,
  0x1c,0x12,0x1c,0x10,0x10, 0x0c,0x12,0x12,0x0c,0x06, 0x1c,0x12,0x1c,0x12,0x11, 0x0e,0x10,0x0c,0x02,0x1c,
  0x1f,0x04,0x04,0x04,0x04, 0x12,0x12,0x12,0x12,0x0c, 0x11,0x11,0x11,0x0a,0x04, 0x11,0x11,0x15,0x1b,0x11,
  0x12,0x12,0x0c,0x12,0x12, 0x11,0x0a,0x04,0x04,0x04, 0x1e,0x04,0x08,0x10,0x1e, 0x0e,0x08,0x08,0x08,0x0e,
  0x10,0x08,0x04,0x02,0x01, 0x0e,0x02,0x02,0x02,0x0e, 0x04,0x0a,0x00,0x00,0x00, 0x00,0x00,0x00,0x00,0x1f,
  0x08,0x04,0x00,0x00,0x00, 0x00,0x0e,0x12,0x12,0x0f, 0x10,0x10,0x1c,0x12,0x1c, 0x00,0x0e,0x10,0x10,0x0e,
  0x02,0x02,0x0e,0x12,0x0e, 0x0c,0x12,0x1c,0x10,0x0e, 0x06,0x08,0x1c,0x08,0x08, 0x0e,0x12,0x0e,0x02,0x0c,
  0x10,0x10,0x1c,0x12,0x12, 0x08,0x00,0x08,0x08,0x08, 0x02,0x00,0x02,0x02,0x0c, 0x10,0x14,0x18,0x14,0x12,
  0x08,0x08,0x08,0x08,0x06, 0x00,0x1b,0x15,0x11,0x11, 0x00,0x1c,0x12,0x12,0x12, 0x00,0x0c,0x12,0x12,0x0c,
  0x00,0x1c,0x12,0x1c,0x10, 0x00,0x0e,0x12,0x0e,0x02, 0x00,0x0e,0x10,0x10,0x10, 0x00,0x06,0x08,0x04,0x18,
  0x08,0x08,0x0e,0x08,0x07, 0x00,0x12,0x12,0x12,0x0f, 0x00,0x11,0x11,0x0a,0x04, 0x00,0x11,0x11,0x15,0x1b,
  0x00,0x12,0x0c,0x0c,0x12, 0x00,0x11,0x0a,0x04,0x18, 0x00,0x1e,0x04,0x08,0x1e, 0x06,0x04,0x0c,0x04,0x06,
  0x08,0x08,0x08,0x08,0x08, 0x18,0x08,0x0c,0x08,0x18, 0x00,0x00,0x0c,0x03,0x00,
};
static inline uint8_t _glyph(char ch, uint8_t row) { if (ch < 32 || ch > 126) ch = '?'; return pgm_read_byte(&FONT5[(ch - 32) * 5 + row]); }
static inline uint32_t charMask(char ch) {
  uint32_t m = 0;
  for (uint8_t y = 0; y < 5; y++) for (uint8_t x = 0; x < 5; x++) if (_glyph(ch, y) & (0x10 >> x)) m |= 1UL << (y * 5 + x);
  return m;
}
// 한 글자면 그대로, 두 글자 이상이면 오른쪽에서 왼쪽으로 흘린다(한 칸 interval ms — MakeCode 와 같은 150)
static inline void showText(const String &s, uint16_t interval = 150) {
  int n = s.length();
  if (n == 0) { display(0); return; }
  if (n == 1) { display(charMask(s[0])); return; }
  int total = n * 6;
  for (int off = 0; off <= total + 4; off++) {
    uint32_t m = 0;
    for (int x = 0; x < 5; x++) {
      int v = off + x - 4;
      if (v < 0 || v >= total) continue;
      int ci = v / 6, cx = v % 6;
      if (cx == 5) continue;
      for (int y = 0; y < 5; y++) if (_glyph(s[ci], y) & (0x10 >> cx)) m |= 1UL << (y * 5 + x);
    }
    display(m);
    delay(interval);
  }
}

// ───── 빛 · 소리 · 온도 ─────
static inline int lightLevel() { return MBS_REG(MBS_LIGHT); }
static uint8_t soundHigh = 175, soundLow = 70;
static bool sndHighPassed = false, sndLowPassed = true;
static uint32_t sndLoudCount = 0, sndQuietCount = 0;
static inline void micOff() {}
static inline int soundLevel() {
  int level = MBS_REG(MBS_SOUND);
  if (level > soundHigh && !sndHighPassed) { sndHighPassed = true; sndLowPassed = false; sndLoudCount++; }
  if (level < soundLow && !sndLowPassed) { sndLowPassed = true; sndHighPassed = false; sndQuietCount++; }
  return level;
}
static inline uint32_t soundEventCount(bool loud) { soundLevel(); return loud ? sndLoudCount : sndQuietCount; }
static inline void setSoundThreshold(bool loud, int v) {
  if (v < 0) v = 0; if (v > 255) v = 255;
  if (loud) { soundHigh = v; if (soundLow >= soundHigh) soundLow = soundHigh > 0 ? soundHigh - 1 : 0; }
  else { soundLow = v; if (soundHigh <= soundLow) soundHigh = soundLow < 255 ? soundLow + 1 : 255; }
}
static inline int temperature() { return (int8_t)MBS_REG(MBS_TEMP); }

// ───── 가속도 · 제스처 (실물 헤더와 같은 규칙 — 50Hz 표본을 시뮬레이터에서 «몇 표본 전» 으로 받아 FIFO 처럼 계산) ─────
enum Gesture : uint8_t { G_NONE = 0, G_LOGOUP = 1, G_LOGODOWN = 2, G_TILTLEFT = 3, G_TILTRIGHT = 4, G_SCREENUP = 5, G_SCREENDOWN = 6,
                         G_FREEFALL = 7, G_3G = 8, G_6G = 9, G_8G = 10, G_SHAKE = 11, G_COUNT = 12 };
static uint8_t accRangeG = 2;
static int ax = 0, ay = 0, az = -1000;
static uint8_t lastGesture = G_NONE, pendingGesture = G_NONE, gestureSigma = 0;
static uint32_t gestureCount[G_COUNT];
static int8_t shakeSignX = 0, shakeSignY = 0, shakeSignZ = 0;
static uint8_t shakeCount = 0, shakeTimer = 0, shakeRtx = 0, impulseSigma = 0;
static bool impulse3 = true, impulse6 = true, impulse8 = true;
static inline void _raise(uint8_t g) { lastGesture = g; gestureCount[g]++; }
static inline uint8_t _posture(long force) {
  if (force < 400L * 400L) return G_FREEFALL;
  if (ax < -800) return G_TILTLEFT;
  if (ax > 800) return G_TILTRIGHT;
  if (ay < -800) return G_LOGODOWN;
  if (ay > 800) return G_LOGOUP;
  if (az < -800) return G_SCREENUP;
  if (az > 800) return G_SCREENDOWN;
  return G_NONE;
}
static inline void _gestureStep() {
  long force = (long)ax * ax + (long)ay * ay + (long)az * az;
  if (force > 3072L * 3072L || force > 6144L * 6144L || force > 8192L * 8192L) impulseSigma = 0;
  if (force > 8192L * 8192L && !impulse8) { impulse8 = true; _raise(G_8G); }
  if (force > 6144L * 6144L && !impulse6) { impulse6 = true; _raise(G_6G); }
  if (force > 3072L * 3072L && !impulse3) { impulse3 = true; _raise(G_3G); }
  if (impulseSigma < 5) impulseSigma++;
  else { impulse3 = impulse6 = impulse8 = false; }
  bool cross = false;
  if (ax < -400 && shakeSignX >= 0) { shakeSignX = -1; cross = true; } else if (ax > 400 && shakeSignX <= 0) { shakeSignX = 1; cross = true; }
  if (ay < -400 && shakeSignY >= 0) { shakeSignY = -1; cross = true; } else if (ay > 400 && shakeSignY <= 0) { shakeSignY = 1; cross = true; }
  if (az < -400 && shakeSignZ >= 0) { shakeSignZ = -1; cross = true; } else if (az > 400 && shakeSignZ <= 0) { shakeSignZ = 1; cross = true; }
  if (shakeRtx) shakeRtx--;
  if (cross && shakeCount < 255) { shakeCount++; if (shakeCount == 1) shakeTimer = 0; }
  if (++shakeTimer >= 10) { shakeTimer = 0; if (shakeCount) shakeCount--; }
  if (shakeCount >= 4 && !shakeRtx) { shakeCount = 0; shakeRtx = 30; _raise(G_SHAKE); return; }
  uint8_t g = _posture(force);
  if (g == pendingGesture) { if (gestureSigma < 5) gestureSigma++; }
  else { pendingGesture = g; gestureSigma = 0; }
  if (gestureSigma >= 5 && lastGesture != pendingGesture) _raise(pendingGesture);
}
static inline int _accClamp(int v) { int lim = (int)accRangeG * 1024 - 1; return v > lim ? lim : v < -lim ? -lim : v; }
static unsigned long _accLastMs = 0;
static bool _accStarted = false;
static inline void update() {
  unsigned long now = millis();
  if (!_accStarted) { _accStarted = true; _accLastMs = now - 20; }
  unsigned long n = (now - _accLastMs) / 20;              // 그 사이 칩이 쌓았을 50Hz 표본 수(FIFO 32개까지)
  if (n == 0) return;
  _accLastMs += n * 20;
  if (n > 32) n = 32;
  for (int8_t k = (int8_t)n - 1; k >= 0; k--) {          // 오래된 표본부터
    MBS_REG(MBS_ACC_SEL) = (uint8_t)k;
    int16_t x = _rd16(MBS_ACC), y = _rd16(MBS_ACC + 2), z = _rd16(MBS_ACC + 4);
    ax = _accClamp(x); ay = _accClamp(y); az = _accClamp(z);
    _gestureStep();
  }
}
static inline void accelRange(int g) { accRangeG = g <= 2 ? 2 : g <= 4 ? 4 : 8; }
static inline int accel(char axis) {
  update();
  if (axis == 'x') return ax;
  if (axis == 'y') return ay;
  if (axis == 'z') return az;
  return (int)sqrtf((float)ax * ax + (float)ay * ay + (float)az * az);
}
static inline uint8_t gesture() { update(); return lastGesture; }
static inline uint32_t gestureEventCount(uint8_t g) { update(); return g < G_COUNT ? gestureCount[g] : 0; }
static inline String gestureName() {
  static const char* const N[G_COUNT] = {"none", "logoup", "logodown", "tiltleft", "tiltright", "screenup", "screendown", "freefall", "3g", "6g", "8g", "shake"};
  return String(N[gesture()]);
}
static inline int roll() { update(); return (int)lroundf(atan2f((float)ax, (float)-az) * 57.29578f); }
static inline int pitch() {
  update();
  float r = atan2f((float)ax, (float)-az);
  float p = atan2f((float)ay, (float)ax * sinf(r) - (float)az * cosf(r));
  if (az > 0) { float ref = p > 0 ? 1.5707963f : -1.5707963f; p = ref + (ref - p); }
  return (int)lroundf(p * 57.29578f);
}

// ───── 나침반 (방위는 시뮬레이터 화면의 방위 다이얼에서 — 기울기 보정 없이 그대로) ─────
static inline float magnetic(char axis) {
  float x = _rd16(MBS_MAG) / 10.0f, y = _rd16(MBS_MAG + 2) / 10.0f, z = _rd16(MBS_MAG + 4) / 10.0f;
  if (axis == 'x') return x;
  if (axis == 'y') return y;
  if (axis == 'z') return z;
  return sqrtf(x * x + y * y + z * z);
}
static inline bool compassCalibrated() { return MBS_REG(MBS_CAL) & 1; }
// 보정: 실물은 «기울여서 화면 채우기». 시뮬레이터에서는 화면이 저절로 채워진 뒤 웃는 얼굴(약 1.5초).
static inline void calibrateCompass() {
  uint32_t lit = 0;
  for (uint8_t i = 0; i < 25; i++) { lit |= 1UL << i; showMask(lit, 30); }
  showMask((1UL << 6) | (1UL << 8) | (1UL << 15) | (1UL << 19) | (1UL << 21) | (1UL << 22) | (1UL << 23), 800);
  MBS_REG(MBS_CAL) = 1;
}
static inline int heading() {
  if (!compassCalibrated()) return -1;
  uint8_t lo = MBS_REG(MBS_HEADING); uint8_t hi = MBS_REG(MBS_HEADING + 1);
  return (int)(lo | ((uint16_t)hi << 8));
}

// ───── 소리 (내장 스피커 = 메가 핀 40 의 tone) ─────
static inline void playTone(unsigned int freq, unsigned long ms) {
  if (freq == 0) { noTone(PIN_SPEAKER); delay(ms); return; }
  tone(PIN_SPEAKER, freq);
  delay(ms);
  noTone(PIN_SPEAKER);
}
static inline void playNote(unsigned int freq, unsigned long ms) {
  unsigned long on = ms * 9 / 10;
  playTone(freq, on);
  delay(ms - on);
}
static inline void stopSound() { noTone(PIN_SPEAKER); }

}  // namespace bmb

// ───── analogWrite — 마이크로비트는 아무 핀이나 PWM, 메가는 2~13·44~46 만 ─────
//   PWM 이 없는 메가 핀은 값을 시뮬레이터에 알려 듀티(밝기·세기)로 보이게 한다. 템플릿이라 스케치의 analogWrite(핀, 값) 호출이
//   (핀·값 형이 무엇이든) 이것을 고른다 — 아두이노 코어 판(uint8_t, int)과 겹치지 않는다(라이브러리 .cpp 는 그대로 코어 판).
template <typename P, typename V> inline void analogWrite(P pin, V val) {
  uint8_t p = (uint8_t)pin;
  int v = (int)val; if (v < 0) v = 0; if (v > 255) v = 255;
  if (digitalPinHasPWM(p)) {
    if (p < 32 && (_bmbsim_pwmMask & (1UL << p))) { MBS_REG(MBS_PWM_CLR) = p; _bmbsim_pwmMask &= ~(1UL << p); }
    ::analogWrite((uint8_t)p, (int)v);
    return;
  }
  pinMode(p, OUTPUT);
  ::digitalWrite((uint8_t)p, (uint8_t)(v >= 128 ? HIGH : LOW));
  MBS_REG(MBS_PWM_PIN) = p;
  MBS_REG(MBS_PWM_VAL) = (uint8_t)v;
  if (p < 32) _bmbsim_pwmMask |= 1UL << p;
}
// digitalWrite — 그 핀에 analogWrite 로 알려 둔 듀티가 있으면 지운다(다시 켜기·끄기로 돌아감)
template <typename P, typename V> inline void digitalWrite(P pin, V val) {
  uint8_t p = (uint8_t)pin;
  if (p < 32 && (_bmbsim_pwmMask & (1UL << p))) { MBS_REG(MBS_PWM_CLR) = p; _bmbsim_pwmMask &= ~(1UL << p); }
  ::digitalWrite((uint8_t)p, (uint8_t)val);
}
// ===== BrixelMicrobitSim 끝 =====
