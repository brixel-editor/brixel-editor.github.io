/* ============================================================
   Brixel Docs — Content Data (Korean)
   Generated from brixel_toolbox.js + block_tooltips.json
   ============================================================ */

var DOCS_NAV = [
  {
    group: 'software',
    title: '📦 소프트웨어 (블록 코딩)',
    items: [
      { id: 'main', name: '메인', color: '#FFAB19', icon: '🚀' },
      { id: 'pin', name: '핀 제어', color: '#6190DF', icon: '📌' },
      { id: 'control', name: '제어', color: '#FF9800', icon: '🔄' },
      { id: 'logic', name: '논리', color: '#5CB1D6', icon: '🧠' },
      { id: 'math', name: '수학', color: '#59C059', icon: '🔢' },
      { id: 'text', name: '텍스트', color: '#82a52d', icon: '📝' },
      { id: 'color', name: '색상', color: '#A855F7', icon: '🎨' },
      { id: 'variables', name: '변수', color: '#98607F', icon: '📦' },
      { id: 'list', name: '리스트', color: '#59ACF7', icon: '📋' },
      { id: 'functions', name: '함수', color: '#8E61A3', icon: '⚙️' },
      { id: 'utility', name: '유틸리티', color: '#08B89F', icon: '🛠️' }
    ]
  },
  {
    group: 'hardware',
    title: '🔌 하드웨어 (입출력 장치)',
    items: [
      { id: 'display-a', name: '디스플레이 A', color: '#FAC907', icon: '📺' },
      { id: 'display-b', name: '디스플레이 B', color: '#FAC907', icon: '🖥️' },
      { id: 'sensors-a', name: '센서 A', color: '#FF6F00', icon: '🌡️' },
      { id: 'sensors-b', name: '센서 B', color: '#4D68EC', icon: '🔬' },
      { id: 'motor', name: '모터', color: '#50B91A', icon: '⚡' },
      { id: 'output', name: '출력', color: '#70D650', icon: '🔔' },
      { id: 'communication', name: '통신', color: '#F75ACF', icon: '📡' },
      { id: 'huskylens', name: '허스키렌즈', color: '#00BFA5', icon: '🐶' },
      { id: 'webble', name: '웹 블루투스', color: '#4285F4', icon: '🌐' },
      { id: 'wifi', name: 'WiFi 통신', color: '#4285F4', icon: '📶' },
      { id: 'serial', name: '시리얼 통신', color: '#367E7F', icon: '🔌' },
      { id: 'esp32cam', name: 'ESP32-CAM', color: '#367E7F', icon: '📷' },
      { id: 'tinyml', name: 'TinyML', color: '#9C27B0', icon: '🧠' }
    ]
  }
];

var DOCS_DATA = {

  /* ──────────────────────────────────────────────
     SOFTWARE SECTIONS
     ────────────────────────────────────────────── */

  'main': {
    title: '메인',
    color: '#FFAB19',
    description: '프로그램의 시작점과 기본 구조를 정의하는 블록',
    blocks: [
      { id: 'arduino_uno_starts_up', name: '보드 시작', params: null, output: null, description: '프로그램 시작 시 필수 라이브러리를 포함합니다' },
      { id: 'arduino_setup', name: 'setup() 함수', params: null, output: null, description: '프로그램 시작 시 한 번 실행되는 설정 블록' },
      { id: 'arduino_loop', name: 'loop() 함수', params: null, output: null, description: '반복 실행되는 메인 루프 블록' }
    ],
    tips: ['setup()은 초기화 코드, loop()은 반복 코드를 배치합니다', '"보드 시작" 블록은 프로그램 최상단에 배치하세요']
  },

  'pin': {
    title: '핀 제어',
    color: '#6190DF',
    description: '아두이노 디지털/아날로그 핀을 직접 제어하는 블록',
    blocks: [
      { id: 'read_digital_pin', name: '디지털 핀 읽기', params: ['PIN'], output: 'Number', description: '디지털 핀의 HIGH/LOW 값을 읽음 (입력 모드는 자동 설정)' },
      { id: 'read_analog_pin', name: '아날로그 핀 읽기', params: ['PIN'], output: 'Number', description: '아날로그 핀 값을 읽음 (0~1023)' },
      { id: 'set_digital_pin', name: '디지털 핀 출력', params: ['PIN'], output: null, description: '핀에 HIGH 또는 LOW 출력 (출력 모드는 자동 설정 — 핀 모드 블록 필요 없음)' },
      { id: 'set_pwm_pin', name: 'PWM 출력', params: ['PIN', 'VALUE'], output: null, description: 'PWM 값 출력 (0~255)' },
      { id: 'servo_set', name: '서보 핀 ( ) [각도/펄스/힘 빼기] ( )', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: '일반 서보를 각도(0~180°)로 돌리거나 펄스를 µs 로 직접 보냅니다(500~2500). 힘 빼기 = 신호를 끊어 손으로 돌릴 수 있게 합니다 — 다음에 움직이면 저절로 다시 연결됩니다. setup·loop 어디서나 되고, 설정 블록은 필요 없습니다.' },
      { id: 'tone_out', name: '톤 출력', params: ['PIN', 'FREQUENCY', 'DURATION'], output: null, description: '부저에 특정 주파수의 톤 출력' },
      { id: 'no_tone', name: '톤 중지', params: ['PIN'], output: null, description: '톤 출력 중지' },
      { id: 'delay_ms', name: '지연', params: ['DELAY_TIME'], output: null, description: '밀리초 단위 대기' },
      { id: 'timer_millis', name: '밀리초 타이머', params: null, output: 'Number', description: 'millis() 값 반환' },
      { id: 'timer_reset', name: '타이머 리셋', params: ['TIMER_NUM'], output: null, description: '타이머 초기화' },
      { id: 'timer_non_blocking_delay', name: '논블로킹 지연', params: ['INTERVAL'], output: null, description: '비차단 방식 지연 (다른 코드 실행 가능)' },
      { id: 'arduino_interrupt', name: '인터럽트 설정', params: ['PIN'], output: null, description: '외부 인터럽트 핀 설정 (핀 상태 변화 시 코드 실행)' },
      { id: 'pulse_in', name: '펄스 입력 측정', params: ['PIN', 'TIMEOUT'], output: 'Number', description: '핀의 펄스 길이 측정 (마이크로초)' },
      { id: 'shift_out', name: '시프트 출력', params: ['DATA_PIN', 'CLOCK_PIN', 'LATCH_PIN', 'VALUE'], output: null, description: '시프트 레지스터 데이터 출력' }
    ],
    tips: ['아날로그 핀은 A0~A5, 디지털 핀은 0~13 사용', 'PWM 출력은 ~표시가 있는 핀(3,5,6,9,10,11)에서만 가능']
  },

  'control': {
    title: '제어',
    color: '#FF9800',
    description: '프로그램 흐름을 제어하는 조건문, 반복문 블록',
    blocks: [
      { id: 'delay_ms', name: '지연', params: ['DELAY_TIME'], output: null, description: '밀리초 단위 대기' },
      { id: 'wait_until', name: '조건까지 대기', params: ['CONDITION'], output: null, description: '조건이 참이 될 때까지 대기' },
      { id: 'controls_if', name: '만약-이면', params: null, output: null, description: '조건 분기문 (if/else)' },
      { id: 'controls_repeat_ext', name: '반복 (횟수)', params: ['TIMES'], output: null, description: '지정 횟수만큼 반복' },
      { id: 'controls_whileUntil', name: '반복 (조건)', params: null, output: null, description: '조건이 참인 동안 또는 참이 될 때까지 반복' },
      { id: 'controls_flow_statements', name: 'break/continue', params: null, output: null, description: '반복문 제어 (중단/다음)' }
    ],
    tips: ['무한루프는 while(true) 블록 사용', 'break는 반복문 즉시 종료, continue는 다음 반복으로 이동']
  },

  'logic': {
    title: '논리',
    color: '#5CB1D6',
    description: '비교, 논리 연산 블록',
    blocks: [
      { id: 'logic_compare', name: '비교 연산', params: ['A', 'B'], output: 'Boolean', description: '두 값 비교 (=, ≠, <, >, ≤, ≥)' },
      { id: 'logic_operation', name: '논리 연산', params: ['A', 'B'], output: 'Boolean', description: 'AND, OR 논리 연산' },
      { id: 'logic_negate', name: 'NOT 연산', params: ['BOOL'], output: 'Boolean', description: '참/거짓 반전' },
      { id: 'logic_boolean', name: '참/거짓', params: null, output: 'Boolean', description: 'true 또는 false 값' },
      { id: 'logic_null', name: 'null 값', params: null, output: 'null', description: '빈 값 (null)' },
      { id: 'logic_ternary', name: '삼항 연산자', params: ['IF', 'THEN', 'ELSE'], output: 'Any', description: '조건 ? 참값 : 거짓값' }
    ],
    tips: ['비교 블록은 센서값 판단에 자주 사용됩니다']
  },

  'math': {
    title: '수학',
    color: '#59C059',
    description: '숫자, 연산, 수학 함수 블록',
    blocks: [
      { id: 'math_number', name: '숫자', params: null, output: 'Number', description: '숫자 값 입력' },
      { id: 'math_arithmetic', name: '사칙연산', params: ['A', 'B'], output: 'Number', description: '+, -, ×, ÷, 거듭제곱' },
      { id: 'math_single', name: '단항 연산', params: ['NUM'], output: 'Number', description: 'sqrt, abs, -, ln, log10, e^, 10^' },
      { id: 'math_trig', name: '삼각함수', params: ['NUM'], output: 'Number', description: 'sin, cos, tan, asin, acos, atan' },
      { id: 'math_constant', name: '수학 상수', params: null, output: 'Number', description: 'π, e, φ, √2, √½, ∞' },
      { id: 'math_number_property', name: '숫자 속성 검사', params: ['NUMBER_TO_CHECK'], output: 'Boolean', description: '짝수, 홀수, 소수, 정수 등 검사' },
      { id: 'math_round', name: '반올림/올림/내림', params: ['NUM'], output: 'Number', description: '숫자 반올림 처리' },
      { id: 'math_modulo', name: '나머지 연산', params: ['DIVIDEND', 'DIVISOR'], output: 'Number', description: '나눗셈의 나머지' },
      { id: 'math_constrain', name: '범위 제한', params: ['VALUE', 'LOW', 'HIGH'], output: 'Number', description: '값을 최소~최대 범위로 제한' },
      { id: 'math_random_int', name: '랜덤 정수', params: ['FROM', 'TO'], output: 'Number', description: '범위 내 랜덤 정수' },
      { id: 'math_random_float', name: '랜덤 소수', params: null, output: 'Number', description: '0~1 사이 랜덤 소수' },
      { id: 'math_atan2', name: 'atan2 함수', params: ['X', 'Y'], output: 'Number', description: '2인수 아크탄젠트' }
    ],
    tips: ['math_constrain은 센서값을 안전 범위로 제한할 때 유용']
  },

  'text': {
    title: '텍스트',
    color: '#82a52d',
    description: '문자열 처리 블록',
    blocks: [
      { id: 'text', name: '문자열', params: null, output: 'String', description: '문자열 값 입력' },
      { id: 'custom_text_join', name: '문자열 연결', params: ['TEXT1', 'TEXT2'], output: 'String', description: '두 문자열을 합침' },
      { id: 'custom_text_char_at', name: 'N번째 문자', params: ['TEXT', 'INDEX'], output: 'String', description: '문자열에서 특정 위치 문자 추출' },
      { id: 'custom_text_length', name: '문자열 길이', params: ['TEXT'], output: 'Number', description: '문자열의 길이 반환' },
      { id: 'custom_text_compare', name: '문자열 비교', params: null, output: 'Boolean', description: '두 문자열 비교' },
      { id: 'custom_text_contains', name: '포함 여부', params: ['TEXT', 'SUBSTRING'], output: 'Boolean', description: '문자열에 특정 텍스트가 포함되어 있는지 확인' },
      { id: 'text_append', name: '문자열 추가', params: null, output: null, description: '변수에 문자열 덧붙이기' },
      { id: 'text_changeCase', name: '대소문자 변환', params: null, output: null, description: '대문자/소문자 변환' },
      { id: 'text_trim', name: '공백 제거', params: null, output: null, description: '앞뒤 공백 제거' },
      { id: 'text_isEmpty', name: '빈 문자열 여부', params: null, output: 'Boolean', description: '문자열이 비어있는지 확인' }
    ],
    tips: ['시리얼 통신이나 LCD 출력 시 문자열 결합이 자주 사용됩니다']
  },

  'color': {
    title: '색상',
    color: '#A855F7',
    description: '색상 값 생성 및 변환 블록',
    blocks: [
      { id: 'colour_picker_custom', name: '색상 선택기', params: null, output: 'Color', description: '팔레트에서 색상 선택' },
      { id: 'colour_random_custom', name: '랜덤 색상', params: null, output: 'Color', description: '무작위 색상 생성' },
      { id: 'colour_rgb_custom', name: 'RGB 색상', params: ['RED', 'GREEN', 'BLUE'], output: 'Color', description: 'R,G,B 값으로 색상 생성' },
      { id: 'colour_blend_custom', name: '색상 혼합', params: ['COLOUR1', 'COLOUR2', 'RATIO'], output: 'Color', description: '두 색상을 비율로 혼합' },
      { id: 'colour_to_hex', name: '색상→HEX', params: ['COLOUR'], output: 'String', description: '색상을 HEX 문자열로 변환' },
      { id: 'colour_to_rgb_values', name: '색상→RGB', params: ['COLOUR'], output: 'Array', description: '색상을 R,G,B 배열로 변환' }
    ],
    tips: ['NeoPixel LED 제어 시 색상 블록을 활용하면 편리합니다']
  },

  'variables': {
    title: '변수',
    color: '#98607F',
    description: '값을 저장하고 읽는 변수 블록',
    subsections: [
      {
        label: 'C언어 변수',
        blocks: [
          { id: 'variable_declare', name: 'C언어 변수 선언', params: ['TYPE', 'VAR_NAME', 'VALUE'], output: null, description: '타입 지정 변수 선언 (초기값 포함)' },
          { id: 'variable_declare_novalue', name: '변수 선언 (초기값 없음)', params: ['TYPE', 'VAR_NAME'], output: null, description: '초기값 없는 변수 선언' },
          { id: 'variable_declare_set', name: '선언 변수에 값 저장', params: ['VAR_NAME', 'VALUE'], output: null, description: '선언된 변수에 값 대입' },
          { id: 'variable_declare_change', name: '선언 변수 값 변경', params: ['VAR_NAME', 'DELTA'], output: null, description: '선언된 변수 값 증감' },
          { id: 'variable_declare_get', name: '선언 변수 값 읽기', params: ['VAR_NAME'], output: 'Any', description: '선언된 변수 값 가져오기' }
        ]
      },
      {
        label: '숫자 변수',
        blocks: [
          { id: 'number_variable_set', name: '숫자 변수 설정', params: ['VALUE'], output: null, description: '숫자(float) 변수에 값 저장' },
          { id: 'number_variable_get', name: '숫자 변수 읽기', params: null, output: 'Number', description: '숫자(float) 변수 값 가져오기' },
          { id: 'math_change', name: '변수 값 변경', params: ['DELTA'], output: null, description: '변수에 값을 더하거나 빼기' }
        ]
      },
      {
        label: '문자열 변수',
        blocks: [
          { id: 'string_variable_set', name: '문자열 변수 설정', params: ['VALUE'], output: null, description: '문자열(String) 변수에 값 저장' },
          { id: 'string_variable_get', name: '문자열 변수 읽기', params: null, output: 'String', description: '문자열(String) 변수 값 가져오기' }
        ]
      }
    ],
    tips: ['간단한 프로젝트는 숫자/문자열 변수를, 고급 제어는 C언어 변수 선언을 사용하세요']
  },

  'list': {
    title: '리스트',
    color: '#59ACF7',
    description: '배열(리스트) 생성 및 조작 블록',
    blocks: [
      { id: 'array_create', name: '배열 생성', params: ['VALUES'], output: null, description: '값을 지정하여 배열 생성' },
      { id: 'array_create_empty', name: '빈 배열 생성', params: ['SIZE'], output: null, description: '지정 크기의 빈 배열' },
      { id: 'array_get', name: '배열 요소 읽기', params: ['INDEX'], output: 'Any', description: '인덱스 위치의 값 가져오기' },
      { id: 'array_set', name: '배열 요소 설정', params: ['INDEX', 'VALUE'], output: null, description: '인덱스 위치에 값 저장' },
      { id: 'array_append', name: '배열 요소 추가', params: ['VALUE'], output: null, description: '배열 끝에 값 추가' },
      { id: 'array_remove', name: '배열 요소 삭제', params: ['INDEX'], output: null, description: '인덱스 위치 요소 삭제' },
      { id: 'array_find', name: '배열에서 값 찾기', params: ['VALUE'], output: 'Number', description: '값의 인덱스 반환 (-1이면 없음)' },
      { id: 'array_length', name: '배열 길이', params: null, output: 'Number', description: '배열 요소 개수' },
      { id: 'array_clear', name: '배열 초기화', params: ['VALUE'], output: null, description: '배열 전체를 지정 값으로 채우기' },
      { id: 'array_copy', name: '배열 복사', params: null, output: null, description: '배열 복제' },
      { id: 'array_strlen', name: '문자배열 길이', params: null, output: 'Number', description: '문자 배열(char[])의 실제 길이' },
      { id: 'array_contains', name: '배열 포함 여부', params: ['VALUE'], output: 'Boolean', description: '값이 배열에 있는지 확인' }
    ],
    tips: ['배열 인덱스는 0부터 시작합니다']
  },

  'functions': {
    title: '함수',
    color: '#8E61A3',
    description: '재사용 가능한 코드 묶음을 정의하는 함수 블록',
    blocks: [
      { id: 'procedures_defnoreturn', name: '함수 정의 (반환 없음)', params: null, output: null, description: '반환값 없는 함수 정의' },
      { id: 'procedures_defreturn', name: '함수 정의 (반환 있음)', params: null, output: null, description: '반환값 있는 함수 정의' },
      { id: 'procedures_callnoreturn', name: '함수 호출 (반환 없음)', params: null, output: null, description: '반환값 없는 함수 실행' },
      { id: 'procedures_callreturn', name: '함수 호출 (반환 있음)', params: null, output: 'Any', description: '반환값 있는 함수 실행' },
      { id: 'procedures_ifreturn', name: '조건부 반환', params: ['CONDITION', 'VALUE'], output: null, description: '조건이 참이면 값 반환' },
      { id: 'procedures_ifreturn_void', name: '조건부 반환 (void)', params: ['CONDITION'], output: null, description: '조건이 참이면 함수 종료' }
    ],
    tips: ['반복되는 코드는 함수로 묶으면 프로그램이 깔끔해집니다']
  },

  'utility': {
    title: '유틸리티',
    color: '#08B89F',
    description: '값 변환, I2C 스캔, 블록 기록, 타이머 등 유용한 도구 블록',
    subsections: [
      {
        label: '값 변환',
        blocks: [
          { id: 'util_millis', name: 'millis()', params: null, output: 'Number', description: '프로그램 시작 후 경과 밀리초' },
          { id: 'util_map', name: '값 매핑', params: ['VALUE', 'FROMLOW', 'FROMHIGH', 'TOLOW', 'TOHIGH'], output: 'Number', description: '값의 범위를 다른 범위로 변환' },
          { id: 'util_constrain', name: '값 제한', params: ['VALUE', 'LOW', 'HIGH'], output: 'Number', description: '값을 최소~최대 범위로 제한' },
          { id: 'util_convert', name: '형변환', params: ['VALUE'], output: 'Any', description: '데이터 타입 변환 (int, float, String 등)' },
          { id: 'util_to_char', name: 'ASCII→문자', params: ['VALUE'], output: 'String', description: 'ASCII 코드를 문자로 변환' },
          { id: 'util_to_ascii', name: '문자→ASCII', params: ['VALUE'], output: 'Number', description: '문자를 ASCII 코드로 변환' }
        ]
      },
      {
        label: 'I2C 도구',
        blocks: [
          { id: 'util_i2c_scanner', name: 'I2C 스캐너', params: null, output: null, description: '연결된 I2C 장치 주소 검색' },
          { id: 'util_i2c_read_address', name: 'I2C 주소 읽기', params: null, output: 'Number', description: '감지된 I2C 주소 반환' }
        ]
      },
      {
        label: '센서 값 다듬기',
        blocks: [
          { id: 'util_smooth', name: '[부드럽게 (평균)/튀는 값 없애기 (중앙값)/천천히 따라가기/범위 밖 값 무시] ( ) 세기 [약하게/보통/강하게]', params: ['METHOD', 'VALUE', 'STRENGTH', 'MIN', 'MAX'], output: 'Number', description: '들쭉날쭉한 센서 값을 고르게 합니다(옛 필터 4블록을 하나로). 세기가 강할수록 고르지만 반응이 느립니다. «범위 밖 값 무시» 를 고르면 세기 대신 최소·최대 칸이 나오고, 그 밖의 값이 오면 바로 전 좋은 값을 그대로 줍니다. 블록마다 따로 기억합니다.' },
          { id: 'util_calibrate2', name: '교정 ( ) 센서 ( ) 이면 실제 ( ) , 센서 ( ) 이면 실제 ( )', params: ['VALUE', 'RAW1', 'REF1', 'RAW2', 'REF2'], output: 'Number', description: '두 점 교정(옛 교정 3블록을 하나로 — 이름 칸 없음, 소수까지 계산). 센서가 보인 값과 실제 값을 두 쌍 넣으면 그 사이를 직선으로 바꿉니다. 두 센서 값이 같으면 차이만 더합니다(오프셋).' },
          { id: 'util_adc_read', name: '아날로그 핀 ( ) 읽기 [16번 평균/64번 평균/256번 평균/안정 (두 번 읽기)]', params: ['PIN', 'MODE'], output: 'Number', description: '아날로그 핀을 더 정밀하게 읽습니다(옛 2블록을 하나로). 평균 = 여러 번 읽어 평균 · 안정 = 첫 번째 읽은 값을 버림.' }
        ]
      },
      {
        label: '블록 조립 기록/재생',
        blocks: [
          { id: 'util_record_start', name: '기록 시작', params: null, output: null, description: '블록 조립 과정 기록 시작' },
          { id: 'util_record_stop', name: '기록 중지', params: null, output: null, description: '기록 중지' },
          { id: 'util_record_play', name: '기록 재생', params: null, output: null, description: '기록된 블록 조립 과정 재생' },
          { id: 'util_record_play_stop', name: '재생 중지', params: null, output: null, description: '재생 중지' },
          { id: 'util_record_reset', name: '기록 초기화', params: null, output: null, description: '기록 데이터 삭제' }
        ]
      },
      {
        label: '블록 기록 정보',
        blocks: [
          { id: 'util_record_status', name: '기록 상태', params: null, output: 'String', description: '현재 기록/재생 상태 반환' },
          { id: 'util_record_event_count', name: '기록 이벤트 수', params: null, output: 'Number', description: '기록된 이벤트 개수' },
          { id: 'util_record_duration', name: '기록 시간', params: null, output: 'Number', description: '기록 총 시간(ms)' },
          { id: 'util_record_start_time', name: '기록 시작 시간', params: null, output: 'Number', description: '기록 시작 타임스탬프' },
          { id: 'util_record_end_time', name: '기록 종료 시간', params: null, output: 'Number', description: '기록 종료 타임스탬프' }
        ]
      },
      {
        label: '논블로킹 타이머',
        blocks: [
          { id: 'util_interval', name: 'N ms마다 실행', params: ['INTERVAL'], output: null, description: '논블로킹 주기 실행' },
          { id: 'util_stopwatch_reset', name: '스톱워치 초기화', params: ['TIMER'], output: null, description: '스톱워치 타이머 리셋' },
          { id: 'util_stopwatch_elapsed', name: '스톱워치 경과 시간', params: ['TIMER'], output: 'Number', description: '경과 시간(ms) 반환' },
          { id: 'util_timeout', name: 'N ms 뒤 실행', params: ['DELAY'], output: null, description: '논블로킹 1회 지연 실행' }
        ]
      }
    ],
    tips: ['util_map은 센서값을 PWM 출력으로 변환할 때 자주 사용', '블록 조립 기록은 학생들의 코딩 과정을 기록하고 재생하는 데 활용']
  },
  /* ──────────────────────────────────────────────
     HARDWARE SECTIONS
     ────────────────────────────────────────────── */

  'display-a': {
    title: '디스플레이 A',
    color: '#FAC907',
    description: 'LCD, 7세그먼트(TM1637), NeoPixel 블록',
    hardwareImages: [
      { src: 'assets/DIS_001_I2C_1602_LCD.jpg', label: 'I2C 1602 LCD' },
      { src: 'assets/DIS_010_7Segment.jpg', label: '7세그먼트 (TM1637)' },
      { src: 'assets/DIS_013_Neo_Pixels_Ring.jpg', label: '네오픽셀 링' },
      { src: 'assets/DIS_014_Neo_Pixels_Square.jpg', label: '네오픽셀 사각' }
    ],
    subsections: [
      {
        label: 'LCD 디스플레이 (I2C)',
        blocks: [
          { id: 'lcd_print', name: 'LCD ( )줄 ( )칸에 ( ) 쓰기', params: ['ROW', 'COL', 'TEXT'], output: null, description: '줄·칸(0부터)에 글자·숫자를 씁니다. 설정 블록 없이 바로 나오고(16×2, 주소 자동 찾기), 같은 자리에 더 짧게 쓰면 남는 글자가 저절로 지워집니다. 한글은 ?로, °·→ 같은 기호는 그대로 나옵니다.' },
          { id: 'lcd_action', name: 'LCD [화면 지우기/줄 지우기/백라이트/화면/글자 옮기기]', params: ['ACTION'], output: null, description: '화면 지우기 · 0~3줄 지우기 · 백라이트 켜기/끄기 · 화면 켜기/끄기 · 글자를 왼쪽/오른쪽으로 한 칸 옮기기를 메뉴 하나로 고릅니다.' },
          { id: 'lcd_setup', name: 'LCD 크기 [16×2] 주소 [자동]', params: ['SIZE', 'ADDRESS'], output: null, description: '20×4 LCD를 쓰거나 주소를 직접 정할 때만 필요합니다. 없으면 16×2·주소 자동. setup·loop 어디에 두어도 됩니다.' }
        ]
      },
      {
        label: '7세그먼트 (TM1637)',
        blocks: [
          { id: 'tm1637_pins', name: 'FND 핀 DIO ( ) CLK ( )', params: ['DIO', 'CLK'], output: null, description: 'FND(4자리 7세그먼트, TM1637)를 꽂은 핀. 한 번만 두면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'tm1637_show', name: 'FND에 ( ) 보이기', params: ['VALUE'], output: null, description: '숫자·글자 무엇이든. 숫자는 오른쪽 맞춤(12, -5), 소수는 반올림(25.5 → 26 — 브릭셀 FND 는 가운데 콜론만 있고 소수점이 없다), 글자는 4칸까지 왼쪽부터·더 길면 흘러갑니다. 4칸에 안 들어가는 숫자는 ----.' },
          { id: 'tm1637_time', name: 'FND 시계 ( ) : ( )', params: ['HOUR', 'MINUTE'], output: null, description: '12:30처럼 시·분을 콜론과 함께.' },
          { id: 'tm1637_show_at', name: 'FND ( )칸에 ( ) 보이기', params: ['POS', 'VALUE'], output: null, description: '한 칸만 바꿉니다(1 = 왼쪽 … 4 = 오른쪽).' },
          { id: 'tm1637_action', name: 'FND [지우기/콜론 켜기·끄기/화면 켜기·끄기]', params: ['ACTION'], output: null, description: '지우기 · 숫자는 그대로 두고 콜론만 켜기/끄기(깜빡이는 시계) · 화면 켜기/끄기.' },
          { id: 'tm1637_level', name: 'FND 밝기 ( ) (0~7)', params: ['LEVEL'], output: null, description: '0(가장 어둡게)~7(가장 밝게). 가변저항 값 같은 변수도 됩니다.' }
        ]
      },
      {
        label: 'NeoPixel LED',
        blocks: [
          { id: 'neopixel_pins', name: '네오픽셀 핀 ( ) LED ( )개 종류 [GRB]', params: ['PIN', 'COUNT', 'TYPE'], output: null, description: '네오픽셀을 꽂은 핀과 LED 개수. 한 번만 두면 되고 setup·loop 어디에 두어도 됩니다. 종류는 대부분 GRB.' },
          { id: 'neopixel_led', name: '네오픽셀 ( )번 LED [색]', params: ['N', 'COLOR'], output: null, description: 'LED 하나를 색 블록의 색으로 켭니다(1 = 첫 번째 LED). 바로 나옵니다. 검은색 = 그 LED 끄기.' },
          { id: 'neopixel_all', name: '네오픽셀 모두 [색]', params: ['COLOR'], output: null, description: '모든 LED 를 같은 색으로.' },
          { id: 'neopixel_action', name: '네오픽셀 [모두 끄기/색을 한 칸 →/←]', params: ['ACTION'], output: null, description: '모두 끄기 · 켜진 색을 한 칸 옆으로(끝은 반대쪽 끝으로) — 기다리기와 되풀이하면 나만의 움직임.' },
          { id: 'neopixel_level', name: '네오픽셀 밝기 ( ) %', params: ['LEVEL'], output: null, description: '0~100 %. 이 블록이 없으면 30 % 로 시작(최대는 눈부시고 USB 전류가 많다).' },
          { id: 'neopixel_fx', name: '네오픽셀 효과 [ ] 색 [ ] 속도 ( ) ms 횟수 ( )', params: ['EFFECT', 'COLOR', 'WAIT', 'TIMES'], output: null, description: '차례로 켜기·끄기 · 한 개 이동(→ ← 왕복) · 무작위 켜기·끄기·반짝 · 무지개 · 숨쉬기 · 색 돌리기(→ ←). 끝날 때까지 기다립니다.' }
        ]
      },
      {
        label: 'RGB LED',
        blocks: [
          { id: 'rgbled_color', name: 'RGB LED 핀 R ( ) G ( ) B ( ) 색 [색]', params: ['R', 'G', 'B', 'COLOR'], output: null, description: '핀 세 개를 정하고 고른 색으로 켭니다. 검은색 = 끄기. 기본 핀은 9·10·11 이고 보드에 맞게 바꾸세요(ESP32 는 9~11번을 못 씁니다).' },
          { id: 'rgbled_rgb', name: 'RGB LED 핀 R ( ) G ( ) B ( ) 값 ( , , )', params: ['R', 'G', 'B', 'RED', 'GREEN', 'BLUE'], output: null, description: '빨강·초록·파랑 밝기를 차례로 0~255 로 넣습니다. (255, 255, 255) = 흰색 · (0, 0, 0) = 끄기. 변수·센서 값도 됩니다.' }
        ]
      }
    ],
    tips: ['LCD I2C 주소는 보통 0x27 또는 0x3F', 'NeoPixel은 5V 전원 필요, 데이터 핀에 470옴 저항 권장']
  },

  'display-b': {
    title: '디스플레이 B',
    color: '#FAC907',
    description: 'OLED(영어·숫자·그림 / 한글), LED 도트 매트릭스(HT16K33) 블록',
    hardwareImages: [
      { src: 'assets/DIS_011_OLED_096_SSD1306.jpg', label: 'OLED 0.96" SSD1306' },
      { src: 'assets/DIS_012_OLED_1.3_SH1106.jpg', label: 'OLED 1.3" SH1106' },
      { src: 'assets/DIS_016_Dot_Matrix_8x8_I2C.jpg', label: '도트 매트릭스 8x8 (HT16K33)' },
      { src: 'assets/DIS_018_Dot_Matrix_8x16_I2C.jpg', label: '도트 매트릭스 8x16 (HT16K33)' }
    ],
    subsections: [
      {
        label: 'OLED (영어·숫자·그림)',
        blocks: [
          { id: 'oled_print', name: 'OLED X ( ) Y ( ) 에 ( ) 쓰기 크기 [작게]', params: ['X', 'Y', 'TEXT', 'SIZE'], output: null, description: '픽셀 X(0~127)·Y(0~63)에 글자·숫자를 씁니다. 크기 작게 = 글자 6×8(한 줄 21글자 × 8줄) · 보통 12×16 · 크게 · 아주 크게. 같은 자리에 다시 쓰면 지난 글자를 먼저 지웁니다. 설정 블록 없이도 됩니다(0.96″·주소 자동). 화면 내보내기는 자동.' },
          { id: 'oled_canvas', name: 'OLED 그리기 [그림판]', params: ['DRAW'], output: null, description: '작은 화면을 눌러 마우스로 그립니다 — 자유 그리기·점·선·사각형·원·삼각형·지우개·되돌리기. 그린 것이 그대로 그리는 코드(oled.line … )가 됩니다.' },
          { id: 'oled_shape', name: 'OLED [선] X1 ( ) Y1 ( ) X2 ( ) Y2 ( )', params: ['SHAPE', 'X1', 'Y1', 'X2', 'Y2'], output: null, description: '점 두 개로 도형: 선 = 양 끝 · 사각형 = 마주 보는 두 모서리 · 원 = 중심과 테두리 위의 한 점 · 점 = 첫 번째 점만(두 번째 칸이 숨겨짐) · 영역 지우기. 변수를 넣으면 움직이는 그림.' },
          { id: 'oled_image', name: 'OLED 그림 [웃는 얼굴] X ( ) Y ( )', params: ['IMAGE', 'X', 'Y'], output: null, description: '화면 가득한 그림 19가지(가위·바위·보·화살표·눈 …). X, Y 로 옮기며 미끄러지듯 움직일 수 있습니다.' },
          { id: 'oled_face', name: 'OLED 로봇 얼굴 눈 [ ] [ ] 입 [ ]', params: ['EYE_L', 'EYE_R', 'MOUTH'], output: null, description: '왼눈·오른눈(10가지)·입(6가지)을 골라 로봇 얼굴을 그립니다. 얼굴 자리만 다시 그려 눈 깜빡임도 빠릅니다.' },
          { id: 'oled_action', name: 'OLED [화면 지우기/색 뒤집기/원래 색/화면 끄기·켜기/밝기 %/흐르기 → ← 멈춤]', params: ['ACTION', 'LEVEL'], output: null, description: '밝기를 고르면 % 칸이 나타납니다. 흐르기는 0.96″ 만 되고 다시 그리면 멈춥니다.' },
          { id: 'oled_setup', name: 'OLED 크기 [0.96″] 주소 [자동]', params: ['SIZE', 'ADDR'], output: null, description: '1.3″(SH1106) 화면이거나 주소를 직접 정할 때만 필요합니다. setup·loop 어디에 두어도 됩니다.' }
        ]
      },
      {
        label: '한글 OLED (한글·영어·숫자)',
        blocks: [
          { id: 'oledhan_print', name: '한글 OLED X ( ) Y ( ) 에 ( ) 쓰기 [보통 크기/큰 글자/큰 숫자] [보통/반전]', params: ['X', 'Y', 'TEXT', 'SIZE', 'STYLE'], output: null, description: '한글·영어·숫자를 픽셀 X·Y 에 씁니다(Y 는 8칸씩 맞춰짐). 보통 크기 = 높이 16(4줄 · 한 줄에 한글 8글자) · 큰 글자 = 2배, 높이 32(2줄 · 한 줄에 한글 4글자) · 큰 숫자 = 시계 모양 숫자, 높이 32, 0~9 : . - ° (12:30 처럼 시계도). 반전 = 밝은 바탕에 어두운 글자. 같은 자리에 짧게 쓰면 남는 글자를 지웁니다.' },
          { id: 'oledhan_bar', name: '한글 OLED X ( ) Y ( ) 에 막대 ( ) %', params: ['X', 'Y', 'VALUE'], output: null, description: 'X 부터 오른쪽 끝까지 막대 그래프(0~100 %). 센서 값을 막대로.' },
          { id: 'oledhan_action', name: '한글 OLED [화면 지우기/색 뒤집기/원래 색/화면 끄기·켜기/밝기 %]', params: ['ACTION', 'LEVEL'], output: null, description: '밝기를 고르면 % 칸이 나타납니다.' },
          { id: 'oledhan_setup', name: '한글 OLED 크기 [0.96″] 주소 [자동]', params: ['SIZE', 'ADDR'], output: null, description: '1.3″(SH1106) 화면이거나 주소를 직접 정할 때만 필요합니다. «OLED» 묶음과 한 화면에 섞어 쓰지 마세요(서로 지웁니다).' }
        ]
      },
      {
        label: '도트 매트릭스 (HT16K33)',
        blocks: [
          { id: 'matrix_picture', name: '도트 매트릭스 그림 [격자]', params: ['PIC'], output: null, description: '칸을 눌러 점을 켜고 끕니다(끌면 여러 칸). 칸 수는 설정 블록의 종류를 따르고(8×8 · 8×16), 두 색이면 빨강·초록·노랑.' },
          { id: 'matrix_scroll', name: '도트 매트릭스 ( ) 흐르기 빠르기 ( ) ms', params: ['TEXT', 'SPEED'], output: null, description: '글자·숫자를 오른쪽에서 왼쪽으로 한 번 흘린 뒤 다음 블록으로.' },
          { id: 'matrix_shape', name: '도트 매트릭스 [점] X1 ( ) Y1 ( ) X2 ( ) Y2 ( ) [켜기]', params: ['SHAPE', 'X1', 'Y1', 'X2', 'Y2', 'COLOR'], output: null, description: '점·선·사각형·원을 켜거나 끕니다(X = 가로 칸, Y = 세로 줄, 0부터). 점이면 두 번째 칸이 숨겨집니다.' },
          { id: 'matrix_action', name: '도트 매트릭스 [지우기/밝기 %/깜빡임]', params: ['ACTION', 'LEVEL'], output: null, description: '지우기 · 밝기 0~100 % · 깜빡임 멈춤·빠르게·보통·천천히.' },
          { id: 'matrix_setup', name: '도트 매트릭스 종류 [8×8] 돌리기 [0°] 주소 [자동]', params: ['TYPE', 'ROT', 'ADDR'], output: null, description: '8×16·미니·두 색 매트릭스이거나 돌려 붙였을 때만 필요합니다.' }
        ]
      }
    ],
    tips: ['설정 블록이 없으면 0.96″ OLED · 8×8 매트릭스 · 주소 자동', '화면에 내보내기(display)는 자동 — 그린 묶음 끝에서 한 번', '한글은 «한글 OLED» 묶음으로 — 한 화면에 두 묶음을 섞지 마세요']
  },

  'sensors-a': {
    title: '센서 A',
    color: '#FF6F00',
    description: '초음파, 온습도, 무게, 로터리, 서미스터, 미세먼지, CO2, TDS, pH, 지문, 탁도, UV 센서 블록',
    hardwareImages: [
      { src: 'assets/D_007_Ultrasonic_Sensor.jpg', label: '초음파 센서' },
      { src: 'assets/D_008_Ultrasonic_Sensor_Adapter.jpg', label: '초음파 어댑터' },
      { src: 'assets/D_009_Ultrasonic_Sensor_V2.jpg', label: '초음파 센서 V2' },
      { src: 'assets/D_001_Temp_and_Humi_DHT11.jpg', label: 'DHT11 온습도 센서' },
      { src: 'assets/D_002_Temp_and_Humi_DHT22.jpg', label: 'DHT22 온습도 센서' },
      { src: 'assets/A_003_Water_Temp.jpg', label: '수온 센서 (DS18B20)' },
      { src: 'assets/A_004_Water_Temp_prob.jpg', label: '수온 프로브' },
      { src: 'assets/I2C_010_Weight_Sensor_I2C_HX711.jpg', label: 'HX711 무게 센서' },
      { src: 'assets/I2C_011_Weight_Sensor_Plate.jpg', label: '무게 센서 플레이트' },
      { src: 'assets/D_028_Rotary_Encoder.jpg', label: '로터리 엔코더' },
      { src: 'assets/A_005_NTC_Temp.jpg', label: 'NTC 서미스터' },
      { src: 'assets/A_001_High_Temperature_Sensor.jpg', label: '고온 센서' },
      { src: 'assets/A_002_High_Temperature_Sensor_prob.jpg', label: '고온 센서 프로브' },
      { src: 'assets/D_004_PMS7003_Sensor.jpg', label: '미세먼지 PMS7003' },
      { src: 'assets/D_005_PMS3003_adapter.jpg', label: 'PMS3003 어댑터' },
      { src: 'assets/D_006_PMS3003_Sensor.png', label: 'PMS3003 센서' },
      { src: 'assets/A_016_Fine_Dust.jpg', label: '미세먼지 센서' },
      { src: 'assets/A_017_Fine_Dust_prob.jpg', label: '미세먼지 프로브' },
      { src: 'assets/A_018_Fine_Dust_Sensor.jpg', label: '미세먼지 센서 모듈' },
      { src: 'assets/D_003_CO2_Sensor_Z219D.jpg', label: 'CO2 센서 MH-Z19' },
      { src: 'assets/A_011_Electrical_Conduction.jpg', label: 'TDS 센서' },
      { src: 'assets/A_012_Electrical_Conduction_sensor.jpg', label: 'TDS 프로브' },
      { src: 'assets/A_009_PH_Sensor.jpg', label: 'pH 센서' },
      { src: 'assets/A_010_PH_Sensor_prob.jpg', label: 'pH 프로브' },
      { src: 'assets/D_029_Fingerprint_Sensor_AS608.jpg', label: '지문 센서 AS608' },
      { src: 'assets/D_030_Fingerprint_Sensor_Adapter.png', label: '지문 센서 어댑터' },
      { src: 'assets/A_013_Turbidity_Sensor.jpg', label: '탁도 센서' },
      { src: 'assets/A_014_Turbidity_Sensor_prob.png', label: '탁도 프로브' },
      { src: 'assets/A_007_UV_Sensor_V2.jpg', label: 'UV 센서' }
    ],
    subsections: [
      {
        label: '초음파 센서',
        blocks: [
          { id: 'ultrasonic_config', name: '초음파 센서 핀 ECHO ( ) TRIG ( ) 단위 [cm/mm]', params: ['ECHO_PIN', 'TRIG_PIN', 'UNIT'], output: null, description: '초음파 센서를 꽂은 핀(ECHO · TRIG)과 거리 단위를 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'ultrasonic_get', name: '초음파 거리', params: null, output: 'Number', description: '설정 블록의 단위로 잰 거리(cm 는 소수 첫째 자리, mm 는 정수). 에코가 돌아오지 않으면(앞에 아무것도 없거나 약 4 m 보다 멀면) -1. 0.05초 안에 쓴 블록들은 같은 측정값을 나눠 씁니다.' }
        ]
      },
      {
        label: 'DHT 온습도 센서',
        blocks: [
          { id: 'dht_config', name: '온습도 센서 핀 ( ) 종류 [DHT11/DHT22/DHT21] 온도 단위 [°C/°F]', params: ['PIN', 'TYPE', 'UNIT'], output: null, description: '온습도 센서를 꽂은 핀, 종류(파란색 DHT11 / 흰색 DHT22), 온도 단위를 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'dht_get', name: '온습도 센서 [온도/습도 (%)/체감온도]', params: ['WHAT'], output: 'Number', description: '온도(설정 블록의 단위) · 습도(%) · 체감온도. 센서는 2초마다 재고, 그 사이에는 같은 값을 나눠 씁니다. 읽기에 실패하면 온도는 바로 전 값, 습도는 -1.' }
        ]
      },
      {
        label: 'Dallas 온도 센서 (DS18B20)',
        blocks: [
          { id: 'dallas_temp_config', name: '물온도 센서 핀 [A0] 단위 [°C/°F]', params: ['PIN', 'UNIT'], output: null, description: '방수 물온도 센서(DS18B20)를 꽂은 핀과 단위를 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'dallas_temp_get', name: '물온도 ( ) 번', params: ['INDEX'], output: 'Number', description: '그 번호 센서의 물온도(소수 첫째 자리). 한 핀에 센서 여럿을 이으면 0, 1, 2 … 번(하나면 0). «측정 요청» 블록이 필요 없습니다 — 처음 한 번만 0.75초 기다리고, 그 뒤로는 프로그램을 멈추지 않습니다. 선이 빠지면 바로 전 값.' }
        ]
      },
      {
        label: '무게 센서 (HX711)',
        blocks: [
          { id: 'hx711_config', name: '무게 센서(HX711) 핀 DOUT ( ) CLK ( )', params: ['DOUT_PIN', 'CLK_PIN'], output: null, description: 'HX711 무게 센서를 꽂은 핀을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다. 프로그램이 시작될 때 판을 비워 두세요(영점을 저장하기 전에는 시작할 때마다 스스로 0 을 맞춥니다).' },
          { id: 'hx711_get', name: '무게 [무게 (g)/원시값]', params: ['WHAT'], output: 'Number', description: '무게(g, 소수 첫째 자리). 아는 무게로 보정하기 전에는 그램이 아니라 원시값 차이가 나옵니다. 원시값 = HX711 이 읽은 값.' },
          { id: 'hx711_cal', name: '무게 [영점 맞추기 (판을 비우고)/보정: 지금 올린 물건을/보정 지우기] ( ) g 으로 맞추기', params: ['ACTION', 'VALUE'], output: null, description: '영점 = 판을 비운 채로 지금 무게를 0 g 으로. 보정 = 무게를 아는 물건(예: 100 g)을 올리고 지금 무게를 그 값으로 — 배율은 센서가 알아서 계산합니다. 둘 다 보드에 저장됩니다. 버튼을 눌렀을 때처럼 한 번만 쓰세요.' },
        ]
      },
      {
        label: 'I2C 무게 센서',
        blocks: [
          { id: 'i2c_weight_setup', name: 'I2C 무게 초기화', params: ['ADDR'], output: null, description: 'I2C 무게 센서 슬레이브 주소 설정' },
          { id: 'i2c_weight_value', name: 'I2C 센서에서 [무게 (g)/Byte 0 (상태)/Byte 1 (상위)/Byte 2 (하위)] 읽기', params: null, output: 'Number', description: 'I2C 무게 센서에서 무게(g)나 원시 데이터를 읽습니다. 응답이 없으면 -1' },
          { id: 'i2c_weight_available', name: '센서 연결 확인', params: null, output: 'Boolean', description: 'I2C 무게 센서 응답 확인' },
        ]
      },
      {
        label: '조도 센서 (BH1750)',
        blocks: [
          { id: 'bh1750_read', name: 'BH1750 조도 센서 [밝기 (lux)/원시값] (주소 [0x23/0x5C])', params: null, output: 'Number', description: '밝기를 lux로, 또는 원시값(0~65535)으로 읽습니다. 설정 블록 없이 바로 씁니다(처음 읽을 때만 약 0.2초). 연결되지 않으면 -1' },
        ]
      },
      {
        label: '로터리 엔코더',
        blocks: [
          { id: 'rotary_config', name: '로터리 엔코더 핀 CLK ( ) DT ( ) SW ( )', params: ['CLK_PIN', 'DT_PIN', 'SW_PIN'], output: null, description: '로터리 엔코더를 꽂은 핀(CLK · DT · 버튼 SW)을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다. DT 가 인터럽트 핀이면(우노 2·3, ESP32·피코는 거의 모든 핀) loop 가 느려도 회전을 놓치지 않습니다.' },
          { id: 'rotary_get', name: '로터리 [누적 값/방향 (1 / -1 / 0)/버튼 눌림 (1 / 0)]', params: ['WHAT'], output: 'Number', description: '누적 값 = 지금까지 돌린 칸 수(한쪽 방향 +, 반대 −). 방향 = 최근 0.3초 안에 돌렸으면 1 또는 -1, 아니면 0. 버튼 = 누르고 있으면 1. 이 블록들은 서로 회전을 빼앗지 않습니다.' },
          { id: 'rotary_reset', name: '로터리 누적 값을 0으로', params: null, output: null, description: '로터리 엔코더의 누적 값을 0 으로 되돌립니다.' }
        ]
      },
      {
        label: '서미스터 (NTC)',
        blocks: [
          { id: 'thermistor_config', name: '서미스터 핀 ( )', params: ['PIN'], output: null, description: '서미스터(NTC 10 kΩ 모듈)를 꽂은 아날로그 핀을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'thermistor_get', name: '서미스터 [온도 (°C)/온도 (°F)/원시값]', params: ['WHAT'], output: 'Number', description: '서미스터로 잰 온도(소수 첫째 자리). 선이 빠지면 바로 전 값을 그대로 줍니다. 원시값 = 핀의 아날로그 읽은 값.' },
          { id: 'thermistor_cal', name: '서미스터 보정 [지금 온도 = ( ) °C / 지우기]', params: ['ACTION', 'VALUE'], output: null, description: '믿을 만한 온도계를 센서 옆에 두고, 지금 온도를 그 온도계 값으로 맞춥니다. 맞춘 값은 보드에 저장돼 전원을 껐다 켜도 남습니다. 버튼을 눌렀을 때처럼 한 번만 쓰세요(loop 에 그냥 두면 매번 다시 맞춥니다).' },
        ]
      },
      {
        label: '미세먼지 센서 (PMS)',
        blocks: [
          { id: 'pms_config', name: '미세먼지 센서 핀 TX ( ) RX ( )', params: ['TX_PIN', 'RX_PIN'], output: null, description: '센서의 TX·RX 핀(모듈에 적힌 이름)이 꽂힌 보드 핀 번호를 그대로 적으세요. TX·RX 엇갈림은 블록이 알아서 처리합니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'pms_get', name: '미세먼지 [PM2.5 (µg/m³)/PM10 (µg/m³)/PM1.0 (µg/m³)]', params: ['WHAT'], output: 'Number', description: '미세먼지 농도(µg/m³, 대기 기준). 센서가 1초마다 보내는 값 가운데 마지막 값을 줍니다. 10초 동안 받지 못하면 -1.' }
        ]
      },
      {
        label: 'CO2 센서 (MH-Z19)',
        blocks: [
          { id: 'mhz19_config', name: 'CO2 센서 핀 TX ( ) RX ( )', params: ['TX_PIN', 'RX_PIN'], output: null, description: '센서의 TX·RX 핀(모듈에 적힌 이름)이 꽂힌 보드 핀 번호를 그대로 적으세요. TX·RX 엇갈림은 블록이 알아서 처리합니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다. 자동 보정은 예전처럼 켜집니다.' },
          { id: 'mhz19_get', name: 'CO2 센서 [CO2 (ppm)/온도 (°C)]', params: ['WHAT'], output: 'Number', description: 'CO2 농도(ppm) 또는 센서 안의 대략적인 온도(°C). 2초마다 재고, 그 사이에는 같은 값을 나눠 씁니다. 전원을 켠 뒤 몇 분은 값이 안정되지 않습니다. 세 번 잇달아 응답이 없으면 -1.' },
          { id: 'mhz19_cal', name: 'CO2 [보정: 바깥 공기(400 ppm)에서 영점 맞추기/자동 보정 켜기/자동 보정 끄기]', params: ['ACTION'], output: null, description: '영점 = 센서를 바깥(약 400 ppm)에서 20분 넘게 켠 뒤 한 번 실행 — 모듈의 «Zero 7s» 버튼을 7초 누르는 것과 같습니다. 자동 보정은 하루 중 가장 낮은 값을 400 ppm 으로 맞춥니다. 환기가 안 되는 곳에서는 끄세요.' }
        ]
      },
      {
        label: 'TDS 수질 센서',
        blocks: [
          { id: 'gravity_tds_config', name: 'TDS 센서 핀 ( )', params: ['PIN'], output: null, description: 'TDS(수질) 센서를 꽂은 아날로그 핀을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'gravity_tds_get', name: 'TDS [TDS (ppm)/EC (µS/cm)/원시값]', params: ['WHAT'], output: 'Number', description: '물에 녹아 있는 물질의 양(TDS, ppm) 또는 전기전도도(EC, µS/cm). 보정 블록으로 물온도를 알려 주지 않으면 25 °C 로 계산합니다.' },
          { id: 'gravity_tds_cal', name: 'TDS 보정 [지금 값 = ( ) ppm / 물온도 ( ) °C / 지우기]', params: ['ACTION', 'VALUE'], output: null, description: '표준 용액(예: 707 ppm)에 담그고 지금 값을 그 값으로 맞춥니다 — 보드에 저장됩니다. «물온도는» 에 물온도(물온도 센서 값 등)를 넣으면 더 정확해집니다.' }
        ]
      },
      {
        label: 'pH 센서',
        blocks: [
          { id: 'dfrobot_ph_config', name: 'pH 센서 핀 ( )', params: ['PIN'], output: null, description: 'pH 센서를 꽂은 아날로그 핀을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'dfrobot_ph_get', name: 'pH [pH/전압 (mV)/원시값]', params: ['WHAT'], output: 'Number', description: '액체의 pH(0~14, 소수 둘째 자리). 기본값으로도 재지만, 정확하게 재려면 pH 7 · pH 4 용액으로 보정하세요.' },
          { id: 'dfrobot_ph_cal', name: 'pH 보정 [pH 7 용액 / pH 4 용액 / 물온도 ( ) °C / 지우기]', params: ['ACTION', 'VALUE'], output: null, description: '센서를 pH 7 용액에 담그고 값이 멈추면 «pH 7» 을 실행 → 물로 헹군 뒤 pH 4 용액으로 같은 일을 합니다. 보드에 저장됩니다. «물온도는» 은 온도에 따른 차이를 고칩니다.' }
        ]
      },
      {
        label: '지문 센서 (AS608)',
        blocks: [
          { id: 'fingerprint_config', name: '지문 센서 핀 TX ( ) RX ( )', params: ['TX_PIN', 'RX_PIN'], output: null, description: '센서의 TX·RX 핀(모듈에 적힌 이름)이 꽂힌 보드 핀 번호를 그대로 적으세요. TX·RX 엇갈림은 블록이 알아서 처리합니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다. 센서가 없어도 프로그램이 멈추지 않습니다(값은 -1).' },
          { id: 'fingerprint_get', name: '지문 [확인한 번호 (없으면 0)/저장된 지문 수]', params: ['WHAT'], output: 'Number', description: '확인한 번호 = 지금 센서에 올린 손가락의 저장 번호(손가락이 없거나 저장되지 않은 지문이면 0). 기다리지 않습니다. -1 = 센서가 연결되지 않음.' },
          { id: 'fingerprint_do', name: '지문 [등록하기/지우기/모두 지우기] ( ) 번', params: ['ACTION', 'VALUE'], output: null, description: '등록 = 손가락을 올리고 → 떼고 → 다시 올립니다(각각 10초까지 기다리며 그동안 프로그램이 멈춥니다). 지우기 = 그 번호만 지웁니다. 모두 지우기 = 저장된 지문을 모두 지웁니다.' }
        ]
      },
      {
        label: '탁도 센서',
        blocks: [
          { id: 'turbidity_config', name: '탁도 센서 핀 ( )', params: ['PIN'], output: null, description: '탁도 센서를 꽂은 아날로그 핀을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'turbidity_get', name: '탁도 [탁한 정도 (%)/NTU/원시값]', params: ['WHAT'], output: 'Number', description: '물이 얼마나 흐린지: 0 % = 맑은 물, 100 % = 빛이 전혀 지나가지 못함. NTU 는 추정값(0~3000). 맑은 물에서 한 번 보정하면 더 정확합니다.' },
          { id: 'turbidity_cal', name: '탁도 보정 [맑은 물 / 지우기]', params: ['ACTION'], output: null, description: '센서를 맑은 물(수돗물·생수)에 담그고 한 번 실행하면 그때가 0 % 가 됩니다. 보드에 저장됩니다.' }
        ]
      },
      {
        label: 'UV 센서',
        blocks: [
          { id: 'uv_sensor_config', name: '자외선 센서 핀 ( )', params: ['PIN'], output: null, description: '자외선 센서(GUVA-S12SD)를 꽂은 아날로그 핀을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'uv_sensor_get', name: '자외선 [자외선 지수/전압 (mV)/원시값]', params: ['WHAT'], output: 'Number', description: '자외선 지수(0~11 이상, 소수 첫째 자리) = 센서 전압(mV) ÷ 100. 실내에서는 0 근처, 햇빛 아래에서 올라갑니다.' },
          { id: 'uv_sensor_cal', name: '자외선 보정 [빛 가림 = 0 / 지우기]', params: ['ACTION'], output: null, description: '센서를 손이나 뚜껑으로 덮어 빛이 들지 않게 하고 한 번 실행하면 그때가 자외선 0 이 됩니다. 보드에 저장됩니다.' }
        ]
      },
      {
        label: '소리 센서 (MAX4466)',
        blocks: [
          { id: 'max4466_config', name: '소리 센서 핀 ( )', params: ['PIN'], output: null, description: '소리 센서(MAX4466)를 꽂은 아날로그 핀을 알려 줍니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'max4466_get', name: '소리 [크기 (0~100)/세기 (dB)/진폭/원시값]', params: ['WHAT'], output: 'Number', description: '0.05초 동안 소리를 듣고 크기를 알려 줍니다. 0.02초 안에 쓴 블록들은 같은 측정값을 나눠 씁니다. dB 는 추정값(약 40~95 dB) — 휴대폰 소음계 앱 옆에서 한 번 보정하면 정확해집니다.' },
          { id: 'max4466_cal', name: '소리 보정 [지금 소리 = ( ) dB / 지우기]', params: ['ACTION', 'VALUE'], output: null, description: '센서를 휴대폰 소음계 앱 옆에 두고 일정한 소리를 내면서, 지금 소리를 앱의 dB 값으로 맞춥니다. 보드에 저장됩니다.' }
        ]
      },
      {
        label: '수중 초음파 센서 (UART)',
        blocks: [
          { id: 'uwsonar_config', name: '수중 초음파 센서 핀 RX ( ) TX ( ) 단위 [cm/mm]', params: ['RX_PIN', 'TX_PIN', 'UNIT'], output: null, description: '센서의 RX 선(노랑)과 TX 선(하양)이 꽂힌 보드 핀 번호를 적으세요. 엇갈림은 블록이 알아서 처리합니다. 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'uwsonar_get', name: '수중 초음파 거리', params: null, output: 'Number', description: '설정 블록의 단위로 잰 거리. 물 밖이면 0, 응답이 없으면 -1.' }
        ]
      }
    ],
    tips: ['초음파 센서는 Trig/Echo 핀을 올바르게 연결', 'DHT11은 정수, DHT22는 소수점 온습도 측정 가능', '필터 블록은 센서 노이즈를 줄이는 데 효과적']
  },

  'sensors-b': {
    title: '센서 B',
    color: '#4D68EC',
    description: 'RTC, 기압, 자이로, 가스, 거리, 온습도, 색상, 적외선온도, 제스처, 심박, 온습도(SI7021) I2C 센서 블록',
    hardwareImages: [
      { src: 'assets/I2C_006_Barometric_Altitude_BMP280.jpg', label: '기압/고도 BMP280' },
      { src: 'assets/I2C_007_6Axis_Gyro_MPU6050.jpg', label: '6축 자이로 MPU6050' },
      { src: 'assets/I2C_004_CO2_SGP30_Sensor.jpg', label: 'CO2 SGP30' },
      { src: 'assets/I2C_009_Distance_Sensor_VL053L0x.jpg', label: 'VL53L0X 센서' },
      { src: 'assets/I2C_002_Temp_and_Humi_SHT31.jpg', label: '온습도 SHT31' },
      { src: 'assets/I2C_012_Color_Sensor_TCS34725.jpg', label: '컬러 센서 TCS34725' },
      { src: 'assets/I2C_003_Non_Contact_Temp_Sensor_MAX90614.jpg', label: 'MLX90614 센서' },
      { src: 'assets/I2C_008_Gesture_Sensor_APDS9960.jpg', label: '제스처 APDS9960' },
      { src: 'assets/I2C_013_Heartbit_MAX30102.jpg', label: '심박 MAX30102' }
    ],
    subsections: [
      {
        label: 'RTC (DS1307)',
        blocks: [
          { id: 'ds1307_setup', name: 'RTC 초기화', params: ['NUM'], output: null, description: 'DS1307 실시간 시계 초기화' },
          { id: 'ds1307_set_time', name: '시간 설정', params: ['NUM', 'YEAR', 'MONTH', 'DATE', 'HOUR', 'MINUTE', 'SECOND'], output: null, description: 'RTC에 현재 날짜/시간 설정' },
          { id: 'ds1307_get_time', name: '시간 읽기', params: ['NUM'], output: 'Number', description: '년/월/일/시/분/초 개별 읽기' },
          { id: 'ds1307_clock_control', name: '클록 제어', params: null, output: null, description: 'RTC 클록 시작/정지' },
          { id: 'ds1307_sqw_output', name: 'SQW 출력', params: null, output: null, description: 'SQW 핀 출력 타입 설정' },
          { id: 'ds1307_get_time_string', name: '시간 문자열', params: ['FORMAT'], output: 'String', description: '포맷된 시간 문자열 반환' }
        ]
      },
      {
        label: '기압/고도 센서 (BMP280)',
        blocks: [
          { id: 'bmp280_setup', name: 'BMP280 초기화', params: null, output: null, description: '기압/고도 센서 초기화' },
          { id: 'bmp280_set_sea_pressure', name: '해수면 기압 설정', params: ['PRESSURE'], output: null, description: '고도 계산용 해수면 기압(Pa) 설정' },
          { id: 'bmp280_set_reference', name: '기준 고도 설정', params: ['ALTITUDE'], output: null, description: '기준 고도(m) 설정' },
          { id: 'bmp280_read_value', name: '값 읽기', params: null, output: 'Number', description: '온도/기압/고도 값 반환' }
        ]
      },
      {
        label: '자이로/가속도 센서 (MPU6050)',
        blocks: [
          { id: 'bx_mpu_setup', name: 'MPU6050 초기화', params: null, output: null, description: '6축 자이로/가속도 센서 초기화' },
          { id: 'bx_mpu_update', name: '데이터 갱신', params: null, output: null, description: '센서 값 업데이트' },
          { id: 'bx_mpu_read_value', name: '값 읽기', params: null, output: 'Number', description: '각도/가속도/자이로/온도 반환' },
          { id: 'bx_mpu_set_offsets', name: '오프셋 설정', params: ['X', 'Y', 'Z'], output: null, description: '자이로/가속도 오프셋 수동 설정' },
          { id: 'bx_mpu_calc_offsets', name: '오프셋 자동 계산', params: null, output: null, description: '자동 교정 오프셋 계산' }
        ]
      },
      {
        label: '가스 센서 (SGP30)',
        blocks: [
          { id: 'sgp30_setup', name: 'SGP30 초기화', params: ['EBASE', 'TBASE'], output: null, description: '가스 센서 초기화 (기준선 설정)' },
          { id: 'sgp30_measure', name: '측정', params: null, output: null, description: '가스 농도 측정 실행' },
          { id: 'sgp30_read', name: 'SGP30 [eCO2 (ppm)/TVOC (ppb)]', params: null, output: 'Number', description: 'SGP30이 측정한 eCO2나 TVOC 값을 가져옵니다. 먼저 측정 실행 블록을 쓰세요.' },
          { id: 'sgp30_set_humidity', name: '습도 설정', params: null, output: null, description: '습도 보정값 설정' },
          { id: 'sgp30_set_baseline', name: '기준선 설정', params: null, output: null, description: 'SGP30 기준선 수동 설정' },
          { id: 'sgp30_baseline_fixed', name: 'SGP30 베이스라인 [저장/불러오기] (EEPROM 고정 주소)', params: null, output: null, description: 'SGP30 베이스라인을 EEPROM 고정 주소에 저장하거나 불러옵니다.' },
          { id: 'sgp30_baseline_addr', name: 'SGP30 베이스라인 [저장/불러오기] | eCO2 주소 ( ) | TVOC 주소 ( )', params: ['ADDR_E', 'ADDR_T'], output: null, description: 'SGP30 베이스라인을 정한 EEPROM 주소에 저장하거나 불러옵니다.' },
        ]
      },
      {
        label: '레이저 거리 센서 (VL53L0X)',
        blocks: [
          { id: 'vl53l0x_setup', name: 'VL53L0X 초기화', params: ['ADDR'], output: null, description: '레이저 거리 센서 초기화 (I2C)' },
          { id: 'vl53l0x_set_mode', name: '측정 모드', params: null, output: null, description: '정밀/고속/장거리 모드 설정' },
          { id: 'vl53l0x_control', name: '센서 제어', params: null, output: null, description: 'VL53L0X 측정 시작/정지' },
          { id: 'vl53l0x_read_value', name: '거리 읽기', params: null, output: 'Number', description: 'mm 단위 거리 반환' }
        ]
      },
      {
        label: '온습도 센서 (SHT31)',
        blocks: [
          { id: 'sht31_setup', name: 'SHT31 초기화', params: ['ADDRESS'], output: null, description: '고정밀 온습도 센서 초기화' },
          { id: 'sht31_read', name: '측정 실행', params: null, output: null, description: '온습도 측정 트리거' },
          { id: 'sht31_is_connected', name: '연결 확인', params: null, output: 'Boolean', description: '센서 연결 상태 확인' },
          { id: 'sht31_value', name: 'SHT31 [온도 (°C)/온도 (°F)/습도 (%)/에러 코드]', params: null, output: 'Number', description: '마지막으로 읽은 SHT31 값에서 온도·습도·에러 코드를 가져옵니다.' },
          { id: 'sht31_control', name: 'SHT31 [히터 켜기/히터 끄기/소프트 리셋/하드 리셋]', params: null, output: null, description: 'SHT31 히터를 켜고 끄거나 센서를 리셋합니다.' },
          { id: 'sht31_is_heater_on', name: '히터 상태', params: null, output: 'Boolean', description: '히터 동작 여부 확인' },
        ]
      },
      {
        label: '컬러 센서 (TCS34725)',
        blocks: [
          { id: 'color_sensor_setup', name: '컬러 센서 초기화', params: null, output: null, description: 'TCS34725 컬러 센서 설정' },
          { id: 'color_sensor_init', name: '센서 활성화', params: null, output: null, description: '컬러 센서 초기화 실행' },
          { id: 'color_sensor_trigger', name: '색상 측정', params: null, output: null, description: '색상 감지 트리거' },
          { id: 'color_sensor_get_data', name: '색상 데이터', params: null, output: 'Number', description: 'R/G/B/Clear/색온도/Lux 반환' },
          { id: 'color_sensor_is_color', name: '색상 판별', params: null, output: 'Boolean', description: '특정 색상 여부 확인' }
        ]
      },
      {
        label: '비접촉 온도 센서 (MLX90614)',
        blocks: [
          { id: 'mlx90614_setup', name: 'MLX90614 초기화', params: ['ADDRESS'], output: null, description: '비접촉 적외선 온도 센서 초기화' },
          { id: 'mlx90614_read_temp', name: '온도 읽기', params: null, output: 'Number', description: '물체/주변 온도 (섭씨/화씨) 반환' }
        ]
      },
      {
        label: '제스처/조도/근접 센서 (APDS9960)',
        blocks: [
          { id: 'apds9960_setup', name: 'APDS9960 초기화', params: null, output: null, description: '제스처/조도/근접 센서 초기화' },
          { id: 'apds9960_sensor_control', name: '센서 제어', params: null, output: null, description: '센서 기능 활성화/비활성화' },
          { id: 'apds9960_read', name: 'APDS9960 [주변광 조도/빨강 조도/초록 조도/파랑 조도/근접 센서 값]', params: null, output: 'Number', description: 'APDS9960의 조도(주변광·빨강·초록·파랑)나 근접 값을 읽습니다.' },
          { id: 'apds9960_gesture_available', name: '제스처 감지', params: null, output: 'Boolean', description: '제스처 데이터 사용 가능 확인' },
          { id: 'apds9960_gesture_control', name: '제스처 읽기/확인', params: null, output: 'Number', description: '제스처 읽기 또는 특정 제스처 확인' }
        ]
      },
      {
        label: '심박/SpO2 센서 (MAX30105)',
        blocks: [
          { id: 'max30105_setup_basic', name: '심박 센서 초기화', params: null, output: null, description: 'MAX30105 심박/산소 센서 기본 설정' },
          { id: 'max30105_is', name: '[손가락이 감지됨/심장박동 감지됨/센서 준비됨]', params: null, output: 'Boolean', description: '손가락이 감지되거나, 심장박동이 감지되거나, 센서가 준비되면 참입니다.' },
          { id: 'max30105_read', name: '[심박수 (BPM)/혈중산소포화도 (%)/센서 온도 (°C)/적색 LED 원시값/적외선 LED 원시값]', params: null, output: 'Number', description: 'MAX30102에서 심박수·혈중산소포화도·센서 온도·LED 원시값을 읽습니다.' },
          { id: 'max30105_setup_advanced', name: '고급 설정', params: null, output: null, description: '센서 고급 파라미터 설정' },
        ]
      },
      {
        label: '온습도 센서 (SI7021)',
        blocks: [
          { id: 'si7021_setup', name: 'SI7021 초기화', params: null, output: null, description: 'SI7021 온습도 센서 초기화' },
          { id: 'si7021_read', name: 'Si7021 값 읽기: [온도(℃)/습도(%)/시리얼 번호 A/시리얼 번호 B]', params: null, output: 'Number', description: 'Si7021의 온도, 습도, 시리얼 번호를 읽습니다.' },
          { id: 'si7021_reset', name: '센서 리셋', params: null, output: null, description: 'SI7021 소프트 리셋' },
        ]
      }
    ],
    tips: ['I2C 센서는 SDA(A4), SCL(A5) 핀 사용', '여러 I2C 센서를 동시에 연결할 때 주소 충돌 주의']
  },

  'motor': {
    title: '모터',
    color: '#50B91A',
    description: '서보, 5Kg GeekServo, Green GeekServo, 긱서보 DC모터, DC, 스테퍼, PCA9685 모터 드라이버 블록',
    hardwareImages: [
      { src: 'assets/M_006_MG90S_Servo.png', label: 'MG90S 서보' },
      { src: 'assets/M_008_Geek_Servo_360_5Kg.png', label: '긱서보 5Kg' },
      { src: 'assets/M_024_Grey_Geek_Servo_360.webp', label: '회색 긱서보 2KG' },
      { src: 'assets/M_023_Orange_Geek__Servo_Motor.webp', label: '주황 긱서보 0.7KG' },
      { src: 'assets/M_022_Green_Geek_Servo_Motor.webp', label: '초록 긱 연속회전' },
      { src: 'assets/M_025_Red_Square_Geek_DC_Motor.webp', label: '빨강 긱 DC 2KG' },
      { src: 'assets/M_026_Blue_Geek__DC_Motor.webp', label: '하늘색 긱 DC 0.7KG' },
      { src: 'assets/M_012_Blue_Lego_DC_Motor.png', label: 'DC 모터' },
      { src: 'assets/M_013_Step_Motor_Driver_A4988.jpg', label: 'A4988 드라이버' },
      { src: 'assets/M_014_Step_Motor.png', label: '스텝 모터' },
      { src: 'assets/M_020_16Ch_Servo_Motor_Driver_I2C_PCA9685.jpg', label: 'PCA9685 16채널 서보' }
    ],
    subsections: [
      {
        label: '서보 모터 (0~180°)',
        blocks: [
          { id: 'servo_set', name: '서보 핀 ( ) [각도/펄스/힘 빼기] ( )', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: '일반 서보를 각도(0~180°)로 돌리거나 펄스를 µs 로 직접 보냅니다(500~2500). 힘 빼기 = 신호를 끊어 손으로 돌릴 수 있게 합니다 — 다음에 움직이면 저절로 다시 연결됩니다. setup·loop 어디서나 되고, 설정 블록은 필요 없습니다.' },
          { id: 'servo_get', name: '서보 핀 ( ) [각도 (°)/펄스 (µs)/연결됨 (1 / 0)]', params: ['PIN', 'WHAT'], output: 'Number', description: '그 핀의 서보에 마지막으로 보낸 각도·펄스, 또는 연결돼 있으면 1(힘을 빼면 0). 서보의 실제 위치를 재는 것은 아닙니다.' }
        ]
      },
      {
        label: '긱서보 360 (회색·주황 · 5kg 파랑·흰색)',
        blocks: [
          { id: 'geekservo_360_set', name: '긱서보 360 핀 ( ) [각도/힘 빼기] ( )', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: '긱서보 360(회색·주황 · 5kg 파랑·흰색)을 각도 0~360° 로 돌립니다. 힘 빼기 = 신호를 끊습니다. setup·loop 어디서나 되고, 설정 블록은 필요 없습니다.' },
          { id: 'geekservo_5kg_wheel', name: '5kg 긱서보 핀 ( ) 바퀴 모드 [시계 방향/반시계 방향/멈춤] 속도 ( ) %', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: '파랑·흰색 5kg 긱서보만 됩니다(회색·주황은 각도 전용). 바퀴처럼 시계 방향 또는 반시계 방향으로 속도 0~100 % 로 돌립니다. 멈춤 = 속도 0. 같은 핀에 각도 블록을 쓰면 다시 각도 모드가 됩니다.' }
        ]
      },
      {
        label: '긱서보 DC (초록 · 시계/반시계 회전)',
        blocks: [
          { id: 'green_geekservo_dc', name: '긱서보 DC 핀 ( ) [시계 방향/반시계 방향/멈춤] 속도 ( ) %', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: '초록 긱서보(연속 회전)를 시계 방향 또는 반시계 방향으로 속도 0~100 % 로 돌립니다. 멈춤 = 속도 0. 다른 연속 회전 서보(1500 µs = 멈춤)도 돌릴 수 있습니다.' }
        ]
      },
      {
        label: 'DC 팬 모터 (L9110)',
        blocks: [
          { id: 'dcmotor_config', name: 'DC 팬 모터 ( ) 번 핀 INA ( ) INB ( )', params: ['NUM', 'PIN_A', 'PIN_B'], output: null, description: 'DC 팬 모터(L9110 모듈) 1번, 2번 … 을 꽂은 핀을 모듈에 적힌 대로(INA · INB) 알려 줍니다. 모터마다 한 번만 있으면 되고 setup·loop 어디에 두어도 됩니다.' },
          { id: 'dcmotor_set', name: 'DC 팬 모터 ( ) 번 [정방향/역방향/멈춤 (브레이크)/멈춤 (관성)] 속도 ( ) %', params: ['NUM', 'ACTION', 'VALUE'], output: null, description: 'DC 팬 모터 1번, 2번 … 을 정방향 또는 역방향으로 속도 0~100 % 로 돌리거나(음수면 반대로) 멈춥니다. 브레이크 = 바로 섬, 관성 = 굴러가다 섬. 속도가 너무 낮으면 모터가 출발하지 못할 수 있습니다.' }
        ]
      },
      {
        label: 'DC 모터 드라이버 (I2C · 모터 A/B)',
        blocks: [
          { id: 'pca9685_dcmotor_config', name: 'DC 모터 드라이버(I2C) 주소 [0x40]', params: ['ADDR'], output: null, description: '드라이버의 I2C 주소가 0x40 이 아닐 때만 필요합니다. setup·loop 어디에 두어도 됩니다.' },
          { id: 'pca9685_dcmotor_set', name: '모터 [A·B 둘 다/A/B] [정방향/역방향/멈춤 (브레이크)/멈춤 (관성)] 속도 ( ) %', params: ['WHICH', 'ACTION', 'VALUE'], output: null, description: 'I2C 모터 드라이버의 모터 A · B · 둘 다를 정방향 또는 역방향으로 속도 0~100 % 로 돌리거나 멈춥니다. 모터 B 는 일부러 반대로 돕니다(자동차의 반대쪽 바퀴) — «둘 다 정방향» 이면 자동차가 앞으로 똑바로 갑니다. 드라이버는 스스로 시작합니다.' }
        ]
      },
      {
        label: 'AccelStepper 스텝 모터',
        blocks: [
          { id: 'accelstepper_setup', name: 'AccelStepper 초기화', params: ['MOTOR_NUM', 'INTERFACE', 'PIN1', 'PIN2'], output: null, description: '스텝 모터 드라이버 설정' },
          { id: 'accelstepper_settings', name: '속도/가속 설정', params: ['MOTOR_NUM', 'MAX_SPEED', 'ACCEL', 'SPEED', 'STEPS'], output: null, description: '스텝 모터 동작 파라미터' },
          { id: 'accelstepper_move', name: '이동', params: ['MOTOR_NUM', 'POSITION'], output: null, description: '목표 위치로 이동' },
          { id: 'accelstepper_control', name: '실행 제어', params: ['MOTOR_NUM'], output: null, description: 'run/stop/runToPosition 제어' },
          { id: 'accelstepper_status', name: '상태 확인', params: ['MOTOR_NUM'], output: 'Number', description: '현재 위치/속도/남은 거리 반환' }
        ]
      },
      {
        label: 'StepperMulti 스텝 모터',
        blocks: [
          { id: 'steppermulti_setup', name: 'StepperMulti 초기화', params: ['MOTOR_NUM', 'PIN1', 'PIN2', 'PIN3', 'PIN4'], output: null, description: '멀티 스텝 모터 설정 (4핀)' },
          { id: 'steppermulti_speed', name: '속도 설정', params: ['MOTOR_NUM', 'SPEED'], output: null, description: '스텝 모터 RPM 설정' },
          { id: 'steppermulti_move', name: '이동', params: ['MOTOR_NUM', 'STEPS'], output: null, description: '스텝 수만큼 이동' },
          { id: 'steppermulti_run', name: '실행', params: null, output: null, description: '모든 스텝 모터 동시 실행' }
        ]
      },
      {
        label: '서보 드라이버 (PCA9685 · 16채널)',
        blocks: [
          { id: 'pwmservo_config', name: '서보 드라이버(PCA9685) 주소 [0x40]', params: ['ADDR'], output: null, description: '드라이버의 I2C 주소가 0x40 이 아닐 때만 필요합니다. setup·loop 어디에 두어도 됩니다.' },
          { id: 'pwmservo_set', name: '서보 드라이버 채널 ( ) [각도/펄스/힘 빼기] ( )', params: ['CHANNEL', 'ACTION', 'VALUE'], output: null, description: '그 채널(보드에 적힌 0~15)의 서보를 각도(0~180°)로 돌리거나 펄스를 µs 로 보냅니다. 힘 빼기 = 그 채널의 신호를 끕니다. 드라이버는 스스로 시작합니다(50 Hz).' }
        ]
      }
    ],
    tips: ['서보는 5V 외부 전원 권장', 'PCA9685는 최대 16채널 서보/모터 제어 가능', 'AccelStepper는 가감속 제어 지원']
  },

  'output': {
    title: '출력',
    color: '#70D650',
    description: '부저, MP3, SD카드 등 출력 장치 블록',
    hardwareImages: [
      { src: 'assets/O_001_Buzzer.jpg', label: '부저' },
      { src: 'assets/O_002_MP3_Player_KT403A.jpg', label: 'MP3 KT403A' },
      { src: 'assets/O_003_MP3_Player_Speaker.png', label: 'MP3 스피커' },
      { src: 'assets/O_008_TF_Card_Adapter_V2.jpg', label: 'SD 카드 어댑터' }
    ],
    subsections: [
      {
        label: '부저',
        blocks: [
          { id: 'buzzer_tone_setup', name: '부저 초기화', params: null, output: null, description: '부저 톤 라이브러리 설정' },
          { id: 'buzzer_set_tempo', name: '템포 설정', params: ['BPM'], output: null, description: 'BPM(분당 박자 수) 설정' },
          { id: 'buzzer_play_note', name: '음 재생', params: ['PIN', 'NOTE', 'BEAT'], output: null, description: '음계/박자별 톤 재생' },
          { id: 'buzzer_stop', name: '부저 정지', params: ['PIN'], output: null, description: '톤 출력 중지' }
        ]
      },
      {
        label: 'MP3 플레이어 (KT403A)',
        blocks: [
          { id: 'mp3_setup_kt403a', name: 'MP3 초기화', params: ['RX', 'TX', 'VOL'], output: null, description: 'KT403A MP3 모듈 설정' },
          { id: 'mp3_play_index', name: '인덱스 재생', params: ['INDEX'], output: null, description: '파일 번호로 재생' },
          { id: 'mp3_play_folder', name: '폴더/파일 재생', params: ['FOLDER', 'FILE'], output: null, description: '폴더 내 파일 재생' },
          { id: 'mp3_set_volume', name: '볼륨 설정', params: ['VOL'], output: null, description: '볼륨 조절 (0~30)' },
          { id: 'mp3_control', name: '재생 제어', params: null, output: null, description: '재생/정지/다음/이전 제어' },
          { id: 'mp3_query_status', name: '상태 확인', params: null, output: 'Number', description: 'MP3 재생 상태 반환' }
        ]
      },
      {
        label: 'SD 카드',
        blocks: [
          { id: 'sd_setup', name: 'SD 초기화', params: ['NUM', 'CS', 'MOSI', 'MISO', 'SCK'], output: null, description: 'SD 카드 모듈 SPI 초기화' },
          { id: 'sd_open_file', name: '파일 열기', params: ['FILE_VAR', 'FILENAME', 'MODE'], output: null, description: 'SD 파일 열기 (읽기/쓰기)' },
          { id: 'sd_write_file', name: '파일 쓰기', params: ['FILE_VAR', 'DATA'], output: null, description: '파일에 데이터 기록' },
          { id: 'sd_read_file', name: '파일 읽기', params: ['FILE_VAR'], output: 'String', description: '파일 내용 읽기' },
          { id: 'sd_file_exists', name: '파일 존재 확인', params: ['FILENAME'], output: 'Boolean', description: '파일 존재 여부 확인' },
          { id: 'sd_file_info', name: '[파일 크기/읽을 수 있는 바이트] ( )', params: ['FILE_VAR'], output: 'Number', description: '열어 둔 파일의 크기나, 아직 읽을 수 있는 바이트 수를 가져옵니다.' },
          { id: 'sd_close_file', name: '파일 닫기', params: ['FILE_VAR'], output: null, description: '파일 핸들 닫기' },
          { id: 'sd_remove_file', name: '파일 삭제', params: ['FILENAME'], output: null, description: 'SD 카드에서 파일 삭제' },
          { id: 'sd_make_directory', name: '폴더 생성', params: ['DIRNAME'], output: null, description: 'SD 카드에 폴더 생성' },
        ]
      }
    ],
    tips: ['MP3 파일은 SD카드의 01 폴더에 001.mp3 형식으로 저장', 'SD 카드 SPI 핀: MOSI(11), MISO(12), SCK(13), CS(4)']
  },

  'communication': {
    title: '통신',
    color: '#F75ACF',
    description: 'IR 리모컨, RF 433MHz, GPS 통신 블록',
    hardwareImages: [
      { src: 'assets/C_005_IR_Transmitter.jpg', label: 'IR 송신기' },
      { src: 'assets/C_006_IR_Receiver.jpg', label: 'IR 수신기' },
      { src: 'assets/C_003_RF433MHz_Tx.jpg', label: 'RF 433MHz 송신' },
      { src: 'assets/C_004_RF433MHz_Rx.jpg', label: 'RF 433MHz 수신' },
      { src: 'assets/D_031_GPS.jpg', label: 'GPS 모듈' },
      { src: 'assets/D_032_GPS_Antenna.jpg', label: 'GPS 안테나' },
      { src: 'assets/U_003_Remote_Control.jpg', label: 'IR 리모컨' }
    ],
    subsections: [
      {
        label: 'IR 리모컨',
        blocks: [
          { id: 'ir_setup', name: 'IR 수신기 초기화', params: ['PIN'], output: null, description: '적외선 수신기 설정' },
          { id: 'ir_available', name: '수신 여부', params: null, output: 'Boolean', description: 'IR 신호 수신 확인 (논블로킹)' },
          { id: 'ir_read', name: 'IR 리모컨 [버튼 번호/원본 코드 값]', params: null, output: 'Number', description: '마지막으로 받은 IR 리모컨 신호의 버튼 번호나 원본 코드를 읽습니다.' },
          { id: 'ir_button_is', name: '버튼 비교', params: null, output: 'Boolean', description: '특정 버튼 눌림 확인' }
        ]
      },
      {
        label: 'RF 433MHz',
        blocks: [
          { id: 'rf433_setup', name: 'RF 송신 초기화', params: null, output: null, description: 'RF433 송신기 설정' },
          { id: 'rf433_config', name: 'RF 메시지 송신', params: ['TX_PIN', 'MESSAGE'], output: null, description: 'RF433으로 메시지 송신' },
          { id: 'rf433_rx_setup', name: 'RF 수신 초기화', params: ['RX_PIN', 'SPEED'], output: null, description: 'RF433 수신기 설정' },
          { id: 'rf433_rx_start', name: 'RF 수신 시작', params: null, output: null, description: 'RF433 수신 활성화' },
          { id: 'rf433_have_message', name: '수신 여부', params: null, output: 'Boolean', description: '메시지 도착 여부' },
          { id: 'rf433_get_message', name: '메시지 읽기', params: null, output: 'String', description: '수신 메시지 반환' },
          { id: 'rf433_read_data', name: '데이터 읽기', params: null, output: 'Number', description: 'RF433 수신 데이터 상세 읽기' }
        ]
      },
      {
        label: 'GPS',
        blocks: [
          { id: 'gps_setup_tinygps', name: 'GPS 초기화', params: ['BAUD', 'RX', 'TX'], output: null, description: 'TinyGPS++ 모듈 설정' },
          { id: 'gps_update_from_serial', name: '데이터 갱신', params: null, output: null, description: 'GPS 시리얼 데이터 수신/파싱' },
          { id: 'gps_read_value', name: '값 읽기', params: null, output: 'Number', description: '위도/경도/속도/고도/위성수 등' },
          { id: 'gps_has_fix', name: 'Fix 상태', params: null, output: 'Boolean', description: '위성 수신(Fix) 상태' },
          { id: 'gps_between_calc', name: '좌표간 계산', params: ['LAT1', 'LNG1', 'LAT2', 'LNG2'], output: 'Number', description: '두 좌표 간 거리(m)/방위(deg) 계산' },
          { id: 'gps_cardinal', name: '방위 문자', params: ['COURSE'], output: 'String', description: '각도를 방위 문자(N/NE/E...)로 변환' }
        ]
      }
    ],
    tips: ['IR 수신기는 38kHz 캐리어 주파수 사용', 'RF 433MHz는 최대 100m 무선 통신 가능']
  },

  'huskylens': {
    title: '허스키렌즈',
    color: '#00BFA5',
    description: 'HuskyLens AI 카메라 블록 (얼굴인식, 객체추적, 라인추적, 색상인식, 태그인식)',
    hardwareImages: [],
    subsections: [
      {
        label: '연결 설정',
        blocks: [
          { id: 'huskylens_setup_i2c', name: 'I2C 연결', params: null, output: null, description: '허스키렌즈 I2C 통신 초기화' },
          { id: 'huskylens_setup_serial', name: '시리얼 연결', params: ['RX', 'TX'], output: null, description: '허스키렌즈 시리얼 통신 설정' }
        ]
      },
      {
        label: '알고리즘',
        blocks: [
          { id: 'huskylens_set_algorithm', name: '알고리즘 설정', params: null, output: null, description: '얼굴인식/객체추적/라인추적/색상인식/태그인식/객체분류 선택' }
        ]
      },
      {
        label: '데이터 요청',
        blocks: [
          { id: 'huskylens_request', name: '전체 데이터 요청', params: null, output: null, description: '현재 인식된 모든 데이터 요청' },
          { id: 'huskylens_request_by_id', name: 'ID별 데이터 요청', params: ['ID'], output: null, description: '특정 ID의 데이터만 요청' }
        ]
      },
      {
        label: '감지 확인',
        blocks: [
          { id: 'huskylens_available', name: '객체 감지 여부', params: null, output: 'Boolean', description: '인식된 객체 존재 확인' },
          { id: 'huskylens_is_learned', name: 'ID 학습 여부', params: ['ID'], output: 'Boolean', description: '특정 ID 학습 완료 확인' },
          { id: 'huskylens_count', name: '허스키렌즈 [학습된 ID/블록(사각형)/화살표(선)] 개수', params: null, output: 'Number', description: '마지막 결과에서 학습된 ID, 블록(사각형), 화살표(선)의 개수를 셉니다.' },
        ]
      },
      {
        label: '블록 정보',
        blocks: [
          { id: 'huskylens_block_info', name: '중앙 블록 정보', params: null, output: 'Number', description: '화면 중앙 가장 가까운 블록의 X/Y/W/H/ID' },
          { id: 'huskylens_block_info_by_id', name: 'ID별 블록 정보', params: ['ID'], output: 'Number', description: '특정 ID 블록의 X/Y/W/H' }
        ]
      },
      {
        label: '화살표 정보',
        blocks: [
          { id: 'huskylens_arrow_info', name: '중앙 화살표 정보', params: null, output: 'Number', description: '화면 중앙 가장 가까운 화살표의 좌표/ID' },
          { id: 'huskylens_arrow_info_by_id', name: 'ID별 화살표 정보', params: ['ID'], output: 'Number', description: '특정 ID 화살표의 좌표' }
        ]
      },
      {
        label: '학습',
        blocks: [
          { id: 'huskylens_learn_once', name: '학습 실행', params: ['ID'], output: null, description: '현재 화면을 ID로 학습' },
          { id: 'huskylens_forget', name: '학습 삭제', params: null, output: null, description: '모든 학습 데이터 삭제' }
        ]
      },
      {
        label: '화면 표시',
        blocks: [
          { id: 'huskylens_write_osd', name: '화면 텍스트', params: ['TEXT', 'X', 'Y'], output: null, description: '허스키렌즈 화면에 텍스트 표시 (X:0-319, Y:0-239)' },
          { id: 'huskylens_clear_osd', name: '화면 텍스트 지우기', params: null, output: null, description: '화면의 모든 텍스트 삭제' }
        ]
      },
      {
        label: 'SD 카드',
        blocks: [
          { id: 'huskylens_screenshot', name: '스크린샷', params: null, output: null, description: '현재 화면을 SD카드에 저장' },
          { id: 'huskylens_model', name: '허스키렌즈 모델 ( ) 번 [저장/불러오기]', params: ['INDEX'], output: null, description: '지금 모델을 SD 카드의 그 번호에 저장하거나 불러옵니다.' },
        ]
      }
    ],
    tips: ['허스키렌즈는 I2C 또는 시리얼로 연결 가능', '7가지 알고리즘: 얼굴인식, 객체추적, 객체인식, 라인추적, 색상인식, 태그인식, 객체분류']
  },

  'webble': {
    title: '웹 블루투스',
    color: '#4285F4',
    description: '웹 BLE 및 블루투스(HC-06, JDY-33, ESP32 BLE) 통신 블록',
    hardwareImages: [
      { src: 'assets/C_001_Bluetooth_4.0_JDY33.jpg', label: '블루투스 JDY33' }
    ],
    subsections: [
      {
        label: '웹 BLE 설정',
        blocks: [
          { id: 'sys_webble_setup', name: '웹 BLE 초기화', params: ['NAME'], output: null, description: 'BLE 서비스 시작 (ESP32)' },
          { id: 'sys_webble_connected', name: '연결 상태', params: null, output: 'Boolean', description: 'BLE 클라이언트 연결 확인' }
        ]
      },
      {
        label: '웹 BLE 송수신',
        blocks: [
          { id: 'sys_webble_available', name: '수신 데이터 여부', params: null, output: 'Boolean', description: '수신된 데이터 존재 확인' },
          { id: 'sys_webble_read', name: '데이터 읽기', params: null, output: 'String', description: '수신 문자열 반환' },
          { id: 'sys_webble_write', name: '데이터 전송', params: ['CONTENT'], output: null, description: 'BLE로 데이터 전송' }
        ]
      },
      {
        label: '웹 BLE 분석',
        blocks: [
          { id: 'sys_webble_parse', name: '데이터 파싱', params: ['DELIMITER'], output: null, description: '구분자로 수신 데이터 분리' },
          { id: 'sys_webble_get_value', name: '파싱 값 가져오기', params: ['N'], output: 'String', description: 'N번째 분리된 값 가져오기' }
        ]
      },
      {
        label: '블루투스 설정',
        blocks: [
          { id: 'arduino_bt_setup', name: '아두이노 BT 설정', params: ['RX', 'TX', 'NAME', 'BAUD'], output: null, description: '외부 BT 모듈(JDY-33 등) SoftwareSerial 설정' },
          { id: 'esp32_bt_setup', name: 'ESP32 BT 설정', params: ['NAME'], output: null, description: 'ESP32 내장 BLE 설정' }
        ]
      },
      {
        label: '블루투스 송수신',
        blocks: [
          { id: 'arduino_bt_available', name: 'BT 수신 여부', params: null, output: 'Boolean', description: 'BT 데이터 도착 확인' },
          { id: 'arduino_bt_read_raw', name: 'BT 바이트 읽기', params: null, output: 'Number', description: '수신 첫 바이트를 숫자로 반환' },
          { id: 'arduino_bt_read_hex', name: 'BT HEX 읽기', params: null, output: 'String', description: '수신 데이터를 16진수로 반환' },
          { id: 'arduino_bt_read_auto', name: 'BT 자동 변환 읽기', params: null, output: 'String', description: '수신 데이터를 읽기 쉬운 문자로 반환' },
          { id: 'arduino_bt_write', name: 'BT 전송', params: ['CONTENT'], output: null, description: 'BT로 데이터 송신' }
        ]
      },
      {
        label: '블루투스 송수신 (\\n 필수)',
        blocks: [
          { id: 'arduino_bt_msg_ready', name: 'BT 메시지 완성', params: null, output: 'Boolean', description: '줄바꿈(\\n)으로 끝나는 완성 메시지 수신 확인' },
          { id: 'arduino_bt_read', name: 'BT 메시지 읽기', params: null, output: 'String', description: '완성된 메시지 문자열 반환' }
        ]
      },
      {
        label: '블루투스 분석',
        blocks: [
          { id: 'arduino_bt_parse', name: 'BT 데이터 파싱', params: ['DELIMITER'], output: null, description: '구분자로 BT 수신 데이터 분리' },
          { id: 'arduino_bt_get_value', name: 'BT 파싱 값', params: ['INDEX'], output: 'String', description: 'N번째 분석된 BT 값 반환' }
        ]
      }
    ],
    tips: ['ESP32 보드에서 웹 BLE 사용 가능', '아두이노는 JDY-33 등 외부 BT 모듈 필요', '웹 브라우저에서 Web Bluetooth API로 직접 통신']
  },

  'wifi': {
    title: 'WiFi 통신',
    color: '#4285F4',
    description: 'ESP32 WiFi 연결 및 WebSocket 통신 블록 (ESP32 전용)',
    hardwareImages: [
      { src: 'assets/C_002_WiFi_ESP12E.jpg', label: 'WiFi ESP-12E' }
    ],
    subsections: [
      {
        label: '설정',
        blocks: [
          { id: 'wifi_setup', name: 'WiFi 연결', params: ['SSID', 'PASS'], output: null, description: 'WiFi 네트워크에 연결' },
          { id: 'wifi_ws_server_setup', name: 'WebSocket 서버', params: ['PORT'], output: null, description: 'WebSocket 서버 시작' },
          { id: 'wifi_is_connected', name: 'WiFi 연결 상태', params: null, output: 'Boolean', description: 'WiFi 연결 여부 확인' },
          { id: 'wifi_local_ip', name: '로컬 IP 주소', params: null, output: 'String', description: '현재 할당된 IP 반환' }
        ]
      },
      {
        label: '송수신',
        blocks: [
          { id: 'wifi_ws_available', name: 'WebSocket 수신 여부', params: null, output: 'Boolean', description: '수신 데이터 존재 확인' },
          { id: 'wifi_ws_read', name: 'WebSocket 읽기', params: null, output: 'String', description: '수신 문자열 반환' },
          { id: 'wifi_ws_send', name: 'WebSocket 전송', params: ['DATA'], output: null, description: '문자열 데이터 전송' },
          { id: 'wifi_ws_send_raw', name: 'WebSocket 원시 전송', params: ['DATA'], output: null, description: '원시 데이터 전송' },
          { id: 'wifi_ws_send_label_value', name: '라벨:값 전송', params: ['LABEL', 'VALUE'], output: null, description: '라벨과 값을 쌍으로 전송' }
        ]
      }
    ],
    tips: ['ESP32 보드에서만 사용 가능', 'WebSocket으로 웹 브라우저와 실시간 양방향 통신 가능']
  },

  'serial': {
    title: '시리얼 통신',
    color: '#367E7F',
    description: '시리얼(UART) 통신 송수신 및 데이터 파싱 블록',
    hardwareImages: [
      { src: 'assets/C_007_USB_to_UART_Converter.jpg', label: 'USB-UART 변환기' },
      { src: 'assets/C_008_Wireless_Uploader.png', label: '무선 업로더' },
      { src: 'assets/C_009_Wireless_Uploader_Dongle.png', label: '무선 업로더 동글' }
    ],
    subsections: [
      {
        label: '설정',
        blocks: [
          { id: 'sys_serial_begin', name: '시리얼 초기화', params: ['RX', 'TX', 'BAUD'], output: null, description: '시리얼 통신 시작 (포트/속도)' },
          { id: 'sys_serial_connected', name: '연결 상태', params: null, output: 'Boolean', description: '시리얼 포트 열림 확인' }
        ]
      },
      {
        label: '송신',
        blocks: [
          { id: 'sys_serial_print', name: '시리얼 출력', params: ['CONTENT'], output: null, description: '시리얼 모니터에 출력 (줄바꿈)' },
          { id: 'sys_serial_send_change', name: '변경시 전송', params: ['VALUE'], output: null, description: '값이 변경될 때만 시리얼 전송' },
          { id: 'sys_serial_print_continuous', name: '연속 출력', params: ['CONTENT'], output: null, description: '줄바꿈 없이 연속 출력' },
          { id: 'sys_serial_print_multi', name: '다중 출력', params: ['CONTENT'], output: null, description: '여러 값 한줄 출력' },
          { id: 'sys_serial_send_key_val', name: '키:값 전송', params: ['KEY', 'VALUE'], output: null, description: '키와 값을 쌍으로 시리얼 전송' }
        ]
      },
      {
        label: '수신',
        blocks: [
          { id: 'sys_serial_poll', name: '시리얼 폴링', params: null, output: null, description: '시리얼 데이터 수신 폴링 처리' },
          { id: 'sys_serial_available', name: '수신 여부', params: null, output: 'Boolean', description: '수신 데이터 존재 확인' },
          { id: 'sys_serial_read_raw', name: '원시 읽기', params: null, output: 'String', description: '수신 데이터 문자열 반환' },
          { id: 'sys_serial_flush', name: '버퍼 비우기', params: null, output: null, description: '시리얼 버퍼 초기화' }
        ]
      },
      {
        label: '파싱 (스크래치 방식)',
        blocks: [
          { id: 'sys_serial_parse_delimiter', name: '구분자 파싱', params: ['DELIMITER'], output: null, description: '구분자로 수신 데이터 분리' },
          { id: 'sys_parsed_value_get', name: '파싱 값 가져오기', params: ['INDEX'], output: 'String', description: 'N번째 분리된 값' },
          { id: 'sys_parsed_count', name: '파싱 값 개수', params: null, output: 'Number', description: '분리된 값 개수' }
        ]
      },
      {
        label: '파싱 (직접)',
        blocks: [
          { id: 'sys_parse_csv_get', name: 'CSV 값 가져오기', params: ['STRING', 'DELIMITER', 'INDEX'], output: 'String', description: '문자열을 구분자로 분리하여 N번째 값' },
          { id: 'sys_parse_count', name: 'CSV 값 개수', params: ['STRING', 'DELIMITER'], output: 'Number', description: '구분된 값의 개수' },
          { id: 'sys_util_to_number', name: '문자열→숫자', params: ['STRING'], output: 'Number', description: '문자열을 숫자로 변환' }
        ]
      }
    ],
    tips: ['기본 전송 속도는 9600 bps', '시리얼 모니터로 센서값 디버깅에 활용', '스크래치 방식 파싱은 수신 데이터를 자동 분리']
  },

  'esp32cam': {
    title: 'ESP32-CAM',
    color: '#367E7F',
    description: 'ESP32-CAM / ESP32-S3 카메라 모듈 영상 전송 블록 (ESP32 전용)',
    hardwareImages: [
      { src: 'assets/C_010_ESP32CAM.jpg', label: 'ESP32-CAM' }
    ],
    subsections: [
      {
        label: 'ESP32-CAM',
        blocks: [
          { id: 'esp32cam_declare', name: 'ESP32-CAM 선언', params: null, output: null, description: 'ESP32-CAM 라이브러리/변수 선언' },
          { id: 'esp32cam_wifi_config', name: 'WiFi 설정', params: ['SSID', 'PASSWORD'], output: null, description: '카메라 WiFi 네트워크 설정' },
          { id: 'esp32cam_receiver_config', name: '수신자 설정', params: ['IP', 'PORT', 'CHUNK'], output: null, description: 'UDP 수신 PC의 IP/포트/청크 설정' },
          { id: 'esp32cam_setup', name: '카메라 초기화', params: ['QUALITY', 'BRI', 'CONTRAST', 'SAT'], output: null, description: '카메라 해상도/화질/밝기 설정' },
          { id: 'esp32cam_flip', name: '화면 뒤집기/미러', params: null, output: null, description: '카메라 영상 상하/좌우 반전' }
        ]
      },
      {
        label: '카메라 제어',
        blocks: [
          { id: 'esp32cam_loop', name: '영상 전송', params: null, output: null, description: 'loop()에서 UDP로 영상 프레임 전송' },
          { id: 'esp32cam_led_control', name: 'LED 제어', params: null, output: null, description: '내장 LED 플래시 ON/OFF (GPIO 4)' }
        ]
      },
      {
        label: 'ESP32-S3 CAM',
        blocks: [
          { id: 'esp32s3cam_declare', name: 'S3 CAM 선언', params: null, output: null, description: 'ESP32-S3 CAM 라이브러리 선언 (Freenove 핀맵)' },
          { id: 'esp32s3cam_setup', name: 'S3 카메라 초기화', params: ['QUALITY', 'BRI', 'CONTRAST', 'SAT'], output: null, description: 'S3 카메라 설정 (PSRAM 자동 감지)' }
        ]
      }
    ],
    tips: ['ESP32-CAM과 ESP32-S3-CAM 보드 지원', 'JPEG 품질 값이 낮을수록 화질이 높음 (10~63)', '수신 PC에서 Python 수신 프로그램 실행 필요']
  },

  'tinyml': {
    title: 'TinyML',
    color: '#9C27B0',
    description: 'TensorFlow Lite 기반 온디바이스 AI 추론 블록 (ESP32 전용)',
    subsections: [
      {
        label: '모델 설정',
        blocks: [
          { id: 'tinyml_model_setup', name: '모델 초기화', params: ['MODEL_NAME', 'ARENA_SIZE'], output: null, description: 'TFLite 모델 로드 및 Arena 메모리 할당' },
          { id: 'tinyml_model_info', name: '모델 정보', params: null, output: 'Number', description: '입력/출력/Arena 크기 반환' }
        ]
      },
      {
        label: '데이터 수집',
        blocks: [
          { id: 'tinyml_collect_imu', name: 'IMU 데이터 수집', params: ['DURATION', 'LABEL'], output: null, description: 'MPU6050 가속도/자이로 데이터 수집 (Edge Impulse CSV)' },
          { id: 'tinyml_collect_analog', name: '아날로그 데이터 수집', params: ['PIN', 'SAMPLES', 'RATE'], output: null, description: '아날로그 센서 데이터 수집' },
          { id: 'tinyml_collect_sound', name: '사운드 데이터 수집', params: ['DURATION', 'LABEL'], output: null, description: 'I2S 마이크(INMP441) 오디오 데이터 수집' }
        ]
      },
      {
        label: '추론',
        blocks: [
          { id: 'tinyml_inference_start', name: '추론 실행', params: null, output: null, description: 'TFLite 모델로 추론 실행' },
          { id: 'tinyml_classification_result', name: '분류 결과', params: null, output: 'String', description: '최고 신뢰도 클래스 이름 반환' },
          { id: 'tinyml_confidence', name: '신뢰도 점수', params: null, output: 'Number', description: '최고 신뢰도 점수 (0~100)' },
          { id: 'tinyml_result_is', name: '결과 비교', params: ['CLASS_NAME'], output: 'Boolean', description: '분류 결과가 특정 클래스인지 확인' },
          { id: 'tinyml_anomaly_detected', name: '이상 감지', params: null, output: 'Boolean', description: '이상(anomaly) 감지 여부 확인' }
        ]
      }
    ],
    tips: ['ESP32 보드에서만 사용 가능', 'Edge Impulse에서 학습한 모델을 .h 파일로 변환하여 사용', '데이터 수집 블록으로 학습 데이터를 시리얼로 출력 가능']
  }

};
