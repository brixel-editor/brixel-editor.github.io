// ===== BrixelEsp32Sim — ESP32 블록 코드를 «메가 2560 대역» 으로 시뮬레이션할 때 스케치 맨 앞에 들어간다 (2026-12-03) =====
//   만드는 곳: 12_simulator/shim/BrixelEsp32Sim.h (정본) → node 09_tools/build/build-simulator.js 가 에디터 simulator/ 로 복사.
//   쓰는 곳: 에디터 js/ide-circuit-sim.js 가 ESP32 스케치 맨 앞에 이 내용을 넣고(«#include <ESP32Servo.h>» 는 <Servo.h> 로) 메가로 컴파일한다.
//   ESP32 블록 코드는 거의 아두이노 표준 함수다. 다른 것만 여기서 맞춘다:
//     - analogRead(GPIO) = 12비트(0~4095) · 어느 GPIO 든 → 메가 ADC 대신 «가상 ADC»(시뮬레이터 devices/proxy-io.js)로 읽는다
//     - analogWrite = 아무 핀(메가 PWM 핀이 아니면 값을 시뮬레이터에 알려 듀티로 보이게) · analogReadResolution 등 ESP32 코어 함수
//   핀 번호는 바꾸지 않는다: GPIO N = 메가 핀 N. ESP32 매크로(ESP32)는 정의하지 않는다(코드의 #if defined(ESP32) 분기는 아두이노 쪽으로).
//   🆕 피코(라즈베리파이 피코·피코 W)도 같은 헤더를 쓴다(2026-12-03 주인님 «피코도») — analogRead 기본 10비트(BXSIM_ADC_BITS) · GP N = 메가 핀 N.
//   🔴 주소(BXS_*)를 바꾸면 12_simulator/src/devices/proxy-io.js 의 PROXY_REG 도 함께 바꿀 것.
//   ⚠️ 첫 함수(_bxsim_anchor)는 아두이노 전처리가 자동 함수 원형을 끼우는 자리 — 원형이 템플릿 사이로 들어가지 않게 맨 앞에 둔다.
#include <Arduino.h>
#include <Wire.h>
#include <SPI.h>
static inline void _bxsim_anchor(void) {}

#define BXS_REG(a) (*(volatile uint8_t *)(a))
#define BXS_PWM_PIN 0x1D8
#define BXS_PWM_VAL 0x1D9
#define BXS_PWM_CLR 0x1DA
#define BXS_ADC_PIN 0x1E1
#define BXS_ADC_LO  0x1E2
#define BXS_ADC_HI  0x1E3

static uint8_t _bxs_pwmMask[8];   // 듀티를 시뮬레이터에 알려 둔 GPIO(0~63)
#ifndef BXSIM_ADC_BITS
#define BXSIM_ADC_BITS 12                  // 피코 대역은 10 (proxy-code.js picoProxyCode 가 앞에 #define)
#endif
static uint8_t _bxs_adcBits = BXSIM_ADC_BITS;
static inline bool _bxs_pwmOn(uint8_t p) { return p < 64 && ((_bxs_pwmMask[p >> 3] >> (p & 7)) & 1); }
static inline void _bxs_pwmMark(uint8_t p, bool on) {
  if (p >= 64) return;
  if (on) _bxs_pwmMask[p >> 3] |= (uint8_t)(1 << (p & 7)); else _bxs_pwmMask[p >> 3] &= (uint8_t)~(1 << (p & 7));
}
static inline uint16_t _bxs_adc12(uint8_t p) {
  BXS_REG(BXS_ADC_PIN) = p;                       // 쓰는 순간 그 GPIO 의 전압을 12비트로 잡아 둔다
  uint8_t lo = BXS_REG(BXS_ADC_LO); uint8_t hi = BXS_REG(BXS_ADC_HI);
  return (uint16_t)(lo | ((uint16_t)hi << 8));
}

// ───── ESP32 코어 함수(아날로그) ─────
inline void analogReadResolution(uint8_t bits) { _bxs_adcBits = bits < 1 ? 1 : bits > 16 ? 16 : bits; }
inline void analogSetAttenuation(uint8_t) {}
inline void analogSetPinAttenuation(uint8_t, uint8_t) {}
inline void analogWriteResolution(uint8_t) {}
inline void analogWriteFrequency(uint32_t) {}

// analogRead — 템플릿이라 스케치의 analogRead(핀) 호출이 (핀 형이 무엇이든) 이것을 고른다(코어 판 int analogRead(uint8_t) 와 안 겹친다)
template <typename P> inline int analogRead(P pin) {
  uint16_t v = _bxs_adc12((uint8_t)pin);
  if (_bxs_adcBits > 12) v = (uint16_t)(v << (_bxs_adcBits - 12));
  else if (_bxs_adcBits < 12) v = (uint16_t)(v >> (12 - _bxs_adcBits));
  return v;
}
template <typename P> inline uint32_t analogReadMilliVolts(P pin) { return (uint32_t)_bxs_adc12((uint8_t)pin) * 3300UL / 4095UL; }

// analogWrite — ESP32 는 아무 핀이나 PWM(8비트), 메가는 2~13·44~46 만 → 그 밖의 핀은 값을 시뮬레이터에 알린다
template <typename P, typename V> inline void analogWrite(P pin, V val) {
  uint8_t p = (uint8_t)pin;
  int v = (int)val; if (v < 0) v = 0; if (v > 255) v = 255;
  if (digitalPinHasPWM(p)) {
    if (_bxs_pwmOn(p)) { BXS_REG(BXS_PWM_CLR) = p; _bxs_pwmMark(p, false); }
    ::analogWrite((uint8_t)p, (int)v);
    return;
  }
  pinMode(p, OUTPUT);
  ::digitalWrite((uint8_t)p, (uint8_t)(v >= 128 ? HIGH : LOW));
  BXS_REG(BXS_PWM_PIN) = p;
  BXS_REG(BXS_PWM_VAL) = (uint8_t)v;
  _bxs_pwmMark(p, true);
}
// digitalWrite — analogWrite 로 알려 둔 듀티가 있으면 지운다
template <typename P, typename V> inline void digitalWrite(P pin, V val) {
  uint8_t p = (uint8_t)pin;
  if (_bxs_pwmOn(p)) { BXS_REG(BXS_PWM_CLR) = p; _bxs_pwmMark(p, false); }
  ::digitalWrite((uint8_t)p, (uint8_t)val);
}
// ===== BrixelEsp32Sim 끝 =====
