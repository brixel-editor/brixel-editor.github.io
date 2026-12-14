/* ============================================================
   Brixel Docs — Content Data (English)
   Generated from brixel_toolbox.js + block_tooltips.json
   ============================================================ */

var DOCS_NAV = [
  {
    group: 'software',
    title: '📦 Software (Block Coding)',
    items: [
      { id: 'main', name: 'Main', color: '#FFAB19', icon: '🚀' },
      { id: 'pin', name: 'Pin Control', color: '#6190DF', icon: '📌' },
      { id: 'control', name: 'Control', color: '#FF9800', icon: '🔄' },
      { id: 'logic', name: 'Logic', color: '#5CB1D6', icon: '🧠' },
      { id: 'math', name: 'Math', color: '#59C059', icon: '🔢' },
      { id: 'text', name: 'Text', color: '#82a52d', icon: '📝' },
      { id: 'color', name: 'Color', color: '#A855F7', icon: '🎨' },
      { id: 'variables', name: 'Variables', color: '#98607F', icon: '📦' },
      { id: 'list', name: 'List', color: '#59ACF7', icon: '📋' },
      { id: 'functions', name: 'Functions', color: '#8E61A3', icon: '⚙️' },
      { id: 'utility', name: 'Utility', color: '#08B89F', icon: '🛠️' }
    ]
  },
  {
    group: 'hardware',
    title: '🔌 Hardware (I/O Devices)',
    items: [
      { id: 'display-a', name: 'Display A', color: '#FAC907', icon: '📺' },
      { id: 'display-b', name: 'Display B', color: '#FAC907', icon: '🖥️' },
      { id: 'sensors-a', name: 'Sensors A', color: '#FF6F00', icon: '🌡️' },
      { id: 'sensors-b', name: 'Sensors B', color: '#4D68EC', icon: '🔬' },
      { id: 'motor', name: 'Motor', color: '#50B91A', icon: '⚡' },
      { id: 'output', name: 'Output', color: '#70D650', icon: '🔔' },
      { id: 'communication', name: 'Communication', color: '#F75ACF', icon: '📡' },
      { id: 'huskylens', name: 'HuskyLens', color: '#00BFA5', icon: '🐶' },
      { id: 'webble', name: 'Web Bluetooth', color: '#4285F4', icon: '🌐' },
      { id: 'wifi', name: 'WiFi', color: '#4285F4', icon: '📶' },
      { id: 'serial', name: 'Serial', color: '#367E7F', icon: '🔌' },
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
    title: 'Main',
    color: '#FFAB19',
    description: 'Blocks that define the program entry point and basic structure',
    blocks: [
      { id: 'arduino_uno_starts_up', name: 'Board Startup', params: null, output: null, description: 'Includes required libraries at program start' },
      { id: 'arduino_setup', name: 'setup() Function', params: null, output: null, description: 'Runs once at program start for initialization' },
      { id: 'arduino_loop', name: 'loop() Function', params: null, output: null, description: 'Main loop that runs repeatedly' }
    ],
    tips: ['setup() is for initialization code, loop() is for repeating code', 'Place the "Board Startup" block at the top of your program']
  },

  'pin': {
    title: 'Pin Control',
    color: '#6190DF',
    description: 'Blocks for direct control of Arduino digital/analog pins',
    blocks: [
      { id: 'read_digital_pin', name: 'Read Digital Pin', params: ['PIN'], output: 'Number', description: 'Read HIGH/LOW value from digital pin (input mode is set automatically)' },
      { id: 'read_analog_pin', name: 'Read Analog Pin', params: ['PIN'], output: 'Number', description: 'Read analog pin value (0~1023)' },
      { id: 'set_digital_pin', name: 'Digital Pin Output', params: ['PIN'], output: null, description: 'Output HIGH or LOW to pin (output mode is set automatically — no pin mode block needed)' },
      { id: 'set_pwm_pin', name: 'PWM Output', params: ['PIN', 'VALUE'], output: null, description: 'Output PWM value (0~255)' },
      { id: 'servo_set', name: 'Servo pin ( ) [angle/pulse/release (no force)] ( )', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: 'Turns a standard servo to an angle (0–180°) or sends a pulse width in µs (500–2500). Release = stop the signal so it can be turned by hand; the next move connects it again. Works in setup or loop — no setup block is needed.' },
      { id: 'tone_out', name: 'Tone Output', params: ['PIN', 'FREQUENCY', 'DURATION'], output: null, description: 'Output tone at specific frequency to buzzer' },
      { id: 'no_tone', name: 'Stop Tone', params: ['PIN'], output: null, description: 'Stop tone output' },
      { id: 'delay_ms', name: 'Delay', params: ['DELAY_TIME'], output: null, description: 'Wait in milliseconds' },
      { id: 'timer_millis', name: 'Millis Timer', params: null, output: 'Number', description: 'Return millis() value' },
      { id: 'timer_reset', name: 'Reset Timer', params: ['TIMER_NUM'], output: null, description: 'Reset timer' },
      { id: 'timer_non_blocking_delay', name: 'Non-blocking Delay', params: ['INTERVAL'], output: null, description: 'Non-blocking delay (allows other code to run)' },
      { id: 'arduino_interrupt', name: 'Set Interrupt', params: ['PIN'], output: null, description: 'Set external interrupt pin (execute code on pin state change)' },
      { id: 'pulse_in', name: 'Pulse Input', params: ['PIN', 'TIMEOUT'], output: 'Number', description: 'Measure pulse length on pin (microseconds)' },
      { id: 'shift_out', name: 'Shift Out', params: ['DATA_PIN', 'CLOCK_PIN', 'LATCH_PIN', 'VALUE'], output: null, description: 'Output data to shift register' }
    ],
    tips: ['Analog pins: A0~A5, Digital pins: 0~13', 'PWM output only available on pins with ~ mark (3,5,6,9,10,11)']
  },

  'control': {
    title: 'Control',
    color: '#FF9800',
    description: 'Conditional and loop blocks for program flow control',
    blocks: [
      { id: 'delay_ms', name: 'Delay', params: ['DELAY_TIME'], output: null, description: 'Wait in milliseconds' },
      { id: 'wait_until', name: 'Wait Until', params: ['CONDITION'], output: null, description: 'Wait until condition becomes true' },
      { id: 'controls_if', name: 'If-Then', params: null, output: null, description: 'Conditional branching (if/else)' },
      { id: 'controls_repeat_ext', name: 'Repeat (Count)', params: ['TIMES'], output: null, description: 'Repeat specified number of times' },
      { id: 'controls_whileUntil', name: 'Repeat (Condition)', params: null, output: null, description: 'Repeat while or until condition is true' },
      { id: 'controls_flow_statements', name: 'break/continue', params: null, output: null, description: 'Loop control (break/continue)' }
    ],
    tips: ['Use while(true) block for infinite loops', 'break exits loop immediately, continue skips to next iteration']
  },

  'logic': {
    title: 'Logic',
    color: '#5CB1D6',
    description: 'Comparison and logical operation blocks',
    blocks: [
      { id: 'logic_compare', name: 'Compare', params: ['A', 'B'], output: 'Boolean', description: 'Compare two values (=, ≠, <, >, ≤, ≥)' },
      { id: 'logic_operation', name: 'Logic Operation', params: ['A', 'B'], output: 'Boolean', description: 'AND, OR logical operations' },
      { id: 'logic_negate', name: 'NOT', params: ['BOOL'], output: 'Boolean', description: 'Invert true/false' },
      { id: 'logic_boolean', name: 'True/False', params: null, output: 'Boolean', description: 'true or false value' },
      { id: 'logic_null', name: 'null', params: null, output: 'null', description: 'Empty value (null)' },
      { id: 'logic_ternary', name: 'Ternary Operator', params: ['IF', 'THEN', 'ELSE'], output: 'Any', description: 'condition ? trueValue : falseValue' }
    ],
    tips: ['Comparison blocks are commonly used for evaluating sensor values']
  },

  'math': {
    title: 'Math',
    color: '#59C059',
    description: 'Number, arithmetic, and math function blocks',
    blocks: [
      { id: 'math_number', name: 'Number', params: null, output: 'Number', description: 'Enter a number value' },
      { id: 'math_arithmetic', name: 'Arithmetic', params: ['A', 'B'], output: 'Number', description: '+, -, ×, ÷, power' },
      { id: 'math_single', name: 'Unary Operation', params: ['NUM'], output: 'Number', description: 'sqrt, abs, -, ln, log10, e^, 10^' },
      { id: 'math_trig', name: 'Trigonometry', params: ['NUM'], output: 'Number', description: 'sin, cos, tan, asin, acos, atan' },
      { id: 'math_constant', name: 'Math Constant', params: null, output: 'Number', description: 'π, e, φ, √2, √½, ∞' },
      { id: 'math_number_property', name: 'Number Property', params: ['NUMBER_TO_CHECK'], output: 'Boolean', description: 'Check even, odd, prime, integer, etc.' },
      { id: 'math_round', name: 'Round/Ceil/Floor', params: ['NUM'], output: 'Number', description: 'Round number' },
      { id: 'math_modulo', name: 'Modulo', params: ['DIVIDEND', 'DIVISOR'], output: 'Number', description: 'Remainder of division' },
      { id: 'math_constrain', name: 'Constrain', params: ['VALUE', 'LOW', 'HIGH'], output: 'Number', description: 'Constrain value to min~max range' },
      { id: 'math_random_int', name: 'Random Integer', params: ['FROM', 'TO'], output: 'Number', description: 'Random integer in range' },
      { id: 'math_random_float', name: 'Random Float', params: null, output: 'Number', description: 'Random decimal between 0~1' },
      { id: 'math_atan2', name: 'atan2', params: ['X', 'Y'], output: 'Number', description: 'Two-argument arctangent' }
    ],
    tips: ['math_constrain is useful for limiting sensor values to a safe range']
  },

  'text': {
    title: 'Text',
    color: '#82a52d',
    description: 'String manipulation blocks',
    blocks: [
      { id: 'text', name: 'String', params: null, output: 'String', description: 'Enter a string value' },
      { id: 'custom_text_join', name: 'Join Strings', params: ['TEXT1', 'TEXT2'], output: 'String', description: 'Concatenate two strings' },
      { id: 'custom_text_char_at', name: 'Character At', params: ['TEXT', 'INDEX'], output: 'String', description: 'Extract character at position' },
      { id: 'custom_text_length', name: 'String Length', params: ['TEXT'], output: 'Number', description: 'Return length of string' },
      { id: 'custom_text_compare', name: 'Compare Strings', params: null, output: 'Boolean', description: 'Compare two strings' },
      { id: 'custom_text_contains', name: 'Contains', params: ['TEXT', 'SUBSTRING'], output: 'Boolean', description: 'Check if string contains specific text' },
      { id: 'text_append', name: 'Append Text', params: null, output: null, description: 'Append string to variable' },
      { id: 'text_changeCase', name: 'Change Case', params: null, output: null, description: 'Convert to uppercase/lowercase' },
      { id: 'text_trim', name: 'Trim', params: null, output: null, description: 'Remove leading/trailing whitespace' },
      { id: 'text_isEmpty', name: 'Is Empty', params: null, output: 'Boolean', description: 'Check if string is empty' }
    ],
    tips: ['String joining is commonly used for serial communication and LCD output']
  },

  'color': {
    title: 'Color',
    color: '#A855F7',
    description: 'Color value creation and conversion blocks',
    blocks: [
      { id: 'colour_picker_custom', name: 'Color Picker', params: null, output: 'Color', description: 'Select color from palette' },
      { id: 'colour_random_custom', name: 'Random Color', params: null, output: 'Color', description: 'Generate random color' },
      { id: 'colour_rgb_custom', name: 'RGB Color', params: ['RED', 'GREEN', 'BLUE'], output: 'Color', description: 'Create color from R,G,B values' },
      { id: 'colour_blend_custom', name: 'Blend Colors', params: ['COLOUR1', 'COLOUR2', 'RATIO'], output: 'Color', description: 'Blend two colors by ratio' },
      { id: 'colour_to_hex', name: 'Color→HEX', params: ['COLOUR'], output: 'String', description: 'Convert color to HEX string' },
      { id: 'colour_to_rgb_values', name: 'Color→RGB', params: ['COLOUR'], output: 'Array', description: 'Convert color to R,G,B array' }
    ],
    tips: ['Color blocks are convenient when controlling NeoPixel LEDs']
  },

  'variables': {
    title: 'Variables',
    color: '#98607F',
    description: 'Blocks for storing and reading values',
    subsections: [
      {
        label: 'C-type Variables',
        blocks: [
          { id: 'variable_declare', name: 'Declare C Variable', params: ['TYPE', 'VAR_NAME', 'VALUE'], output: null, description: 'Declare typed variable (with initial value)' },
          { id: 'variable_declare_novalue', name: 'Declare Variable (No Value)', params: ['TYPE', 'VAR_NAME'], output: null, description: 'Declare variable without initial value' },
          { id: 'variable_declare_set', name: 'Set Declared Variable', params: ['VAR_NAME', 'VALUE'], output: null, description: 'Assign value to declared variable' },
          { id: 'variable_declare_change', name: 'Change Declared Variable', params: ['VAR_NAME', 'DELTA'], output: null, description: 'Increment/decrement declared variable' },
          { id: 'variable_declare_get', name: 'Get Declared Variable', params: ['VAR_NAME'], output: 'Any', description: 'Get value of declared variable' }
        ]
      },
      {
        label: 'Number Variables',
        blocks: [
          { id: 'number_variable_set', name: 'Set Number Variable', params: ['VALUE'], output: null, description: 'Store value in number(float) variable' },
          { id: 'number_variable_get', name: 'Get Number Variable', params: null, output: 'Number', description: 'Get number(float) variable value' },
          { id: 'math_change', name: 'Change Variable', params: ['DELTA'], output: null, description: 'Add or subtract from variable' }
        ]
      },
      {
        label: 'String Variables',
        blocks: [
          { id: 'string_variable_set', name: 'Set String Variable', params: ['VALUE'], output: null, description: 'Store value in String variable' },
          { id: 'string_variable_get', name: 'Get String Variable', params: null, output: 'String', description: 'Get String variable value' }
        ]
      }
    ],
    tips: ['Use number/string variables for simple projects, C-type variable declaration for advanced control']
  },

  'list': {
    title: 'List',
    color: '#59ACF7',
    description: 'Array (list) creation and manipulation blocks',
    blocks: [
      { id: 'array_create', name: 'Create Array', params: ['VALUES'], output: null, description: 'Create array with values' },
      { id: 'array_create_empty', name: 'Create Empty Array', params: ['SIZE'], output: null, description: 'Create empty array of specified size' },
      { id: 'array_get', name: 'Get Element', params: ['INDEX'], output: 'Any', description: 'Get value at index' },
      { id: 'array_set', name: 'Set Element', params: ['INDEX', 'VALUE'], output: null, description: 'Set value at index' },
      { id: 'array_append', name: 'Append Element', params: ['VALUE'], output: null, description: 'Add value to end of array' },
      { id: 'array_remove', name: 'Remove Element', params: ['INDEX'], output: null, description: 'Remove element at index' },
      { id: 'array_find', name: 'Find Value', params: ['VALUE'], output: 'Number', description: 'Return index of value (-1 if not found)' },
      { id: 'array_length', name: 'Array Length', params: null, output: 'Number', description: 'Number of array elements' },
      { id: 'array_clear', name: 'Clear Array', params: ['VALUE'], output: null, description: 'Fill entire array with specified value' },
      { id: 'array_copy', name: 'Copy Array', params: null, output: null, description: 'Duplicate array' },
      { id: 'array_strlen', name: 'Char Array Length', params: null, output: 'Number', description: 'Actual length of char[] array' },
      { id: 'array_contains', name: 'Array Contains', params: ['VALUE'], output: 'Boolean', description: 'Check if value exists in array' }
    ],
    tips: ['Array indexes start from 0']
  },

  'functions': {
    title: 'Functions',
    color: '#8E61A3',
    description: 'Blocks for defining reusable code bundles',
    blocks: [
      { id: 'procedures_defnoreturn', name: 'Define Function (No Return)', params: null, output: null, description: 'Define function without return value' },
      { id: 'procedures_defreturn', name: 'Define Function (With Return)', params: null, output: null, description: 'Define function with return value' },
      { id: 'procedures_callnoreturn', name: 'Call Function (No Return)', params: null, output: null, description: 'Execute function without return value' },
      { id: 'procedures_callreturn', name: 'Call Function (With Return)', params: null, output: 'Any', description: 'Execute function with return value' },
      { id: 'procedures_ifreturn', name: 'Conditional Return', params: ['CONDITION', 'VALUE'], output: null, description: 'Return value if condition is true' },
      { id: 'procedures_ifreturn_void', name: 'Conditional Return (void)', params: ['CONDITION'], output: null, description: 'Exit function if condition is true' }
    ],
    tips: ['Grouping repeated code into functions makes programs cleaner']
  },

  'utility': {
    title: 'Utility',
    color: '#08B89F',
    description: 'Value conversion, I2C scan, block recording, timer tools',
    subsections: [
      {
        label: 'Value Conversion',
        blocks: [
          { id: 'util_millis', name: 'millis()', params: null, output: 'Number', description: 'Milliseconds elapsed since program start' },
          { id: 'util_map', name: 'Map Value', params: ['VALUE', 'FROMLOW', 'FROMHIGH', 'TOLOW', 'TOHIGH'], output: 'Number', description: 'Map value from one range to another' },
          { id: 'util_constrain', name: 'Constrain Value', params: ['VALUE', 'LOW', 'HIGH'], output: 'Number', description: 'Constrain value to min~max range' },
          { id: 'util_convert', name: 'Type Cast', params: ['VALUE'], output: 'Any', description: 'Data type conversion (int, float, String, etc.)' },
          { id: 'util_to_char', name: 'ASCII→Char', params: ['VALUE'], output: 'String', description: 'Convert ASCII code to character' },
          { id: 'util_to_ascii', name: 'Char→ASCII', params: ['VALUE'], output: 'Number', description: 'Convert character to ASCII code' }
        ]
      },
      {
        label: 'I2C Tools',
        blocks: [
          { id: 'util_i2c_scanner', name: 'I2C Scanner', params: null, output: null, description: 'Scan for connected I2C device addresses' },
          { id: 'util_i2c_read_address', name: 'Read I2C Address', params: null, output: 'Number', description: 'Return detected I2C address' }
        ]
      },
      {
        label: 'Smooth sensor values',
        blocks: [
          { id: 'util_smooth', name: '[smooth (average)/remove spikes (median)/follow slowly/ignore values out of range] ( ) strength [weak/normal/strong]', params: ['METHOD', 'VALUE', 'STRENGTH', 'MIN', 'MAX'], output: 'Number', description: 'Makes a jumpy sensor value steady (the old four filter blocks in one). Stronger = steadier but slower to react. With «ignore values out of range» the strength box is replaced by min and max, and a value outside them gives the last good value instead. Each block remembers its own values.' },
          { id: 'util_calibrate2', name: 'calibrate ( ) sensor ( ) → real ( ) , sensor ( ) → real ( )', params: ['VALUE', 'RAW1', 'REF1', 'RAW2', 'REF2'], output: 'Number', description: 'Two-point calibration (the old three calibration blocks in one — no name box, decimals kept). Give two pairs of «what the sensor showed» and «the real value»; values in between are worked out on a straight line. If both sensor numbers are the same, only the difference is added (offset).' },
          { id: 'util_adc_read', name: 'analog read pin ( ) [average of 16/average of 64/average of 256/steady (read twice)]', params: ['PIN', 'MODE'], output: 'Number', description: 'Reads an analog pin more precisely (the old two blocks in one). Average = reads many times · steady = throws away the first reading.' }
        ]
      },
      {
        label: 'Block Assembly Record/Play',
        blocks: [
          { id: 'util_record_start', name: 'Start Recording', params: null, output: null, description: 'Start recording block assembly process' },
          { id: 'util_record_stop', name: 'Stop Recording', params: null, output: null, description: 'Stop recording' },
          { id: 'util_record_play', name: 'Play Recording', params: null, output: null, description: 'Play back recorded block assembly' },
          { id: 'util_record_play_stop', name: 'Stop Playback', params: null, output: null, description: 'Stop playback' },
          { id: 'util_record_reset', name: 'Reset Recording', params: null, output: null, description: 'Delete recording data' }
        ]
      },
      {
        label: 'Recording Info',
        blocks: [
          { id: 'util_record_status', name: 'Recording Status', params: null, output: 'String', description: 'Return current recording/playback status' },
          { id: 'util_record_event_count', name: 'Event Count', params: null, output: 'Number', description: 'Number of recorded events' },
          { id: 'util_record_duration', name: 'Recording Duration', params: null, output: 'Number', description: 'Total recording time (ms)' },
          { id: 'util_record_start_time', name: 'Recording Start Time', params: null, output: 'Number', description: 'Recording start timestamp' },
          { id: 'util_record_end_time', name: 'Recording End Time', params: null, output: 'Number', description: 'Recording end timestamp' }
        ]
      },
      {
        label: 'Non-blocking Timers',
        blocks: [
          { id: 'util_interval', name: 'Run Every N ms', params: ['INTERVAL'], output: null, description: 'Non-blocking periodic execution' },
          { id: 'util_stopwatch_reset', name: 'Reset Stopwatch', params: ['TIMER'], output: null, description: 'Reset stopwatch timer' },
          { id: 'util_stopwatch_elapsed', name: 'Elapsed Time', params: ['TIMER'], output: 'Number', description: 'Return elapsed time (ms)' },
          { id: 'util_timeout', name: 'Run After N ms', params: ['DELAY'], output: null, description: 'Non-blocking one-shot delayed execution' }
        ]
      }
    ],
    tips: ['util_map is commonly used for converting sensor values to PWM output', 'Block assembly recording is useful for recording and replaying students coding process']
  },

  /* ──────────────────────────────────────────────
     HARDWARE SECTIONS
     ────────────────────────────────────────────── */

  'display-a': {
    title: 'Display A',
    color: '#FAC907',
    description: 'LCD, 7-Segment (TM1637), NeoPixel blocks',
    hardwareImages: [
      { src: 'assets/DIS_001_I2C_1602_LCD.jpg', label: 'I2C 1602 LCD' },
      { src: 'assets/DIS_010_7Segment.jpg', label: '7-Segment (TM1637)' },
      { src: 'assets/DIS_013_Neo_Pixels_Ring.jpg', label: 'NeoPixel Ring' },
      { src: 'assets/DIS_014_Neo_Pixels_Square.jpg', label: 'NeoPixel Square' }
    ],
    subsections: [
      {
        label: 'LCD Display (I2C)',
        blocks: [
          { id: 'lcd_print', name: 'LCD write ( ) at row ( ) col ( )', params: ['ROW', 'COL', 'TEXT'], output: null, description: 'Writes text or a number at a row and column (from 0). Works without a setup block (16×2, address found automatically); writing something shorter at the same place clears the leftover characters. Korean shows as ?, symbols like ° and → work.' },
          { id: 'lcd_action', name: 'LCD [clear/clear row/backlight/screen/move text]', params: ['ACTION'], output: null, description: 'One menu for: clear screen · clear row 0-3 · backlight on/off · screen on/off · move text one space left/right.' },
          { id: 'lcd_setup', name: 'LCD size [16×2] address [auto]', params: ['SIZE', 'ADDRESS'], output: null, description: 'Only needed for a 20×4 LCD or a fixed address. Without it: 16×2, address found automatically. It can go in setup or loop.' }
        ]
      },
      {
        label: '7-Segment (TM1637)',
        blocks: [
          { id: 'tm1637_pins', name: 'FND pins DIO ( ) CLK ( )', params: ['DIO', 'CLK'], output: null, description: 'Pins the FND (4-digit 7-segment, TM1637) is connected to. Needed once; it can go in setup or loop.' },
          { id: 'tm1637_show', name: 'FND show ( )', params: ['VALUE'], output: null, description: 'Any number or text. Numbers are right-aligned (12, -5); decimals are rounded (25.5 → 26 — the Brixel FND has only the middle colon, no decimal points); text up to 4 letters starts at the left, longer text scrolls. Numbers that do not fit show ----.' },
          { id: 'tm1637_time', name: 'FND clock ( ) : ( )', params: ['HOUR', 'MINUTE'], output: null, description: 'Shows a time like 12:30 with the colon on.' },
          { id: 'tm1637_show_at', name: 'FND show ( ) at digit ( )', params: ['POS', 'VALUE'], output: null, description: 'Changes only one digit (1 = left … 4 = right).' },
          { id: 'tm1637_action', name: 'FND [clear/colon on·off/screen on·off]', params: ['ACTION'], output: null, description: 'Clear · colon on/off without changing the digits (blinking clock) · screen on/off.' },
          { id: 'tm1637_level', name: 'FND brightness ( ) (0~7)', params: ['LEVEL'], output: null, description: '0 (dimmest) to 7 (brightest). A variable, such as a knob value, works too.' }
        ]
      },
      {
        label: 'NeoPixel LED',
        blocks: [
          { id: 'neopixel_pins', name: 'NeoPixel pin ( ) LEDs ( ) type [GRB]', params: ['PIN', 'COUNT', 'TYPE'], output: null, description: 'Pin and number of LEDs. Needed once; it can go in setup or loop. Most are type GRB.' },
          { id: 'neopixel_led', name: 'NeoPixel LED ( ) color [ ]', params: ['N', 'COLOR'], output: null, description: 'Lights one LED in a color from a color block (1 = first LED). Shows right away. Black = that LED off.' },
          { id: 'neopixel_all', name: 'NeoPixel all LEDs [color]', params: ['COLOR'], output: null, description: 'Every LED in the same color.' },
          { id: 'neopixel_action', name: 'NeoPixel [turn all off/move colors one step →/←]', params: ['ACTION'], output: null, description: 'Turn all off · move every color one LED along (wraps around) — repeat with a wait for your own animation.' },
          { id: 'neopixel_level', name: 'NeoPixel brightness ( ) %', params: ['LEVEL'], output: null, description: '0 to 100 %. Without this block it starts at 30 % (full brightness is dazzling and draws a lot of USB current).' },
          { id: 'neopixel_fx', name: 'NeoPixel effect [ ] color [ ] speed ( ) ms times ( )', params: ['EFFECT', 'COLOR', 'WAIT', 'TIMES'], output: null, description: 'Light up/turn off one by one · one light moves (→ ← back and forth) · random on/off/blink · rainbow · breathe · spin colors (→ ←). Waits until it ends.' }
        ]
      },
      {
        label: 'RGB LED',
        blocks: [
          { id: 'rgbled_color', name: 'RGB LED pins R ( ) G ( ) B ( ) color [color]', params: ['R', 'G', 'B', 'COLOR'], output: null, description: 'Set the three pins and light the LED in the color you pick. Black = off. Default pins are 9, 10, 11; change them to suit your board (on ESP32, pins 9 to 11 cannot be used).' },
          { id: 'rgbled_rgb', name: 'RGB LED pins R ( ) G ( ) B ( ) values ( , , )', params: ['R', 'G', 'B', 'RED', 'GREEN', 'BLUE'], output: null, description: 'Red, green and blue brightness in order, 0 to 255 each. (255, 255, 255) = white, (0, 0, 0) = off. Variables and sensor values work too.' }
        ]
      }
    ],
    tips: ['LCD I2C address is usually 0x27 or 0x3F', 'NeoPixel requires 5V power, 470Ω resistor recommended on data pin']
  },

  'display-b': {
    title: 'Display B',
    color: '#FAC907',
    description: 'OLED (English · numbers · drawing / Korean), LED dot matrix (HT16K33) blocks',
    hardwareImages: [
      { src: 'assets/DIS_011_OLED_096_SSD1306.jpg', label: 'OLED 0.96" SSD1306' },
      { src: 'assets/DIS_012_OLED_1.3_SH1106.jpg', label: 'OLED 1.3" SH1106' },
      { src: 'assets/DIS_016_Dot_Matrix_8x8_I2C.jpg', label: 'Dot Matrix 8x8 (HT16K33)' },
      { src: 'assets/DIS_018_Dot_Matrix_8x16_I2C.jpg', label: 'Dot Matrix 8x16 (HT16K33)' }
    ],
    subsections: [
      {
        label: 'OLED (English · numbers · drawing)',
        blocks: [
          { id: 'oled_print', name: 'OLED write ( ) at X ( ) Y ( ) size [small]', params: ['X', 'Y', 'TEXT', 'SIZE'], output: null, description: 'Writes text or a number at pixel X (0–127), Y (0–63). Small = 6×8 per letter (21 letters × 8 lines) · medium 12×16 · large · huge. Writing again at the same place clears the old text first. Works without a setup block (0.96″, address found automatically). The screen updates automatically.' },
          { id: 'oled_canvas', name: 'OLED draw [canvas]', params: ['DRAW'], output: null, description: 'Click the small screen and draw with the mouse — free drawing, dot, line, box, circle, triangle, eraser, undo. The drawing becomes drawing code (oled.line …).' },
          { id: 'oled_shape', name: 'OLED [line] X1 ( ) Y1 ( ) X2 ( ) Y2 ( )', params: ['SHAPE', 'X1', 'Y1', 'X2', 'Y2'], output: null, description: 'A shape from two points: line = both ends · box = two opposite corners · circle = center and a point on the edge · dot = first point only (the second point is hidden) · erase box. Use variables to make it move.' },
          { id: 'oled_image', name: 'OLED picture [smiley] at X ( ) Y ( )', params: ['IMAGE', 'X', 'Y'], output: null, description: '19 whole-screen pictures (scissors, rock, paper, arrows, eyes …). Change X, Y to slide the picture.' },
          { id: 'oled_face', name: 'OLED robot face eyes [ ] [ ] mouth [ ]', params: ['EYE_L', 'EYE_R', 'MOUTH'], output: null, description: 'Pick the left eye, right eye (10 kinds) and mouth (6 kinds). Only the face areas are redrawn, so blinking is quick.' },
          { id: 'oled_action', name: 'OLED [clear screen/invert/normal colors/screen off·on/brightness %/scroll → ← stop]', params: ['ACTION', 'LEVEL'], output: null, description: 'A % box appears when you pick brightness. Scrolling works only on 0.96″ screens and stops when you draw again.' },
          { id: 'oled_setup', name: 'OLED size [0.96″] address [auto]', params: ['SIZE', 'ADDR'], output: null, description: 'Needed only for a 1.3″ (SH1106) screen or a fixed address. Can go in setup or loop.' }
        ]
      },
      {
        label: 'Korean OLED (Korean · English · numbers)',
        blocks: [
          { id: 'oledhan_print', name: 'Korean OLED write ( ) at X ( ) Y ( ) [normal size/big letters/big numbers] [normal/inverted]', params: ['X', 'Y', 'TEXT', 'SIZE', 'STYLE'], output: null, description: 'Writes Korean, English and numbers at pixel X, Y (Y moves in steps of 8). Normal size = 16 pixels tall (4 lines, 8 Korean letters per line) · big letters = twice as big, 32 pixels tall (2 lines, 4 Korean letters per line) · big numbers = clock-style digits, 32 pixels tall, 0–9 : . - ° (a clock like 12:30). Inverted = dark letters on a light box. Writing something shorter at the same place clears the leftover.' },
          { id: 'oledhan_bar', name: 'Korean OLED bar ( ) % at X ( ) Y ( )', params: ['X', 'Y', 'VALUE'], output: null, description: 'A bar graph from X to the right edge (0–100 %). Show a sensor value as a bar.' },
          { id: 'oledhan_action', name: 'Korean OLED [clear screen/invert/normal colors/screen off·on/brightness %]', params: ['ACTION', 'LEVEL'], output: null, description: 'A % box appears when you pick brightness.' },
          { id: 'oledhan_setup', name: 'Korean OLED size [0.96″] address [auto]', params: ['SIZE', 'ADDR'], output: null, description: 'Needed only for a 1.3″ (SH1106) screen or a fixed address. Do not mix with the OLED group on the same screen (they erase each other).' }
        ]
      },
      {
        label: 'Dot matrix (HT16K33)',
        blocks: [
          { id: 'matrix_picture', name: 'dot matrix picture [grid]', params: ['PIC'], output: null, description: 'Click dots to switch them on and off (drag to paint many). The grid follows the type in the setup block (8×8 · 8×16); two-color matrices can use red, green, yellow.' },
          { id: 'matrix_scroll', name: 'dot matrix scroll ( ) speed ( ) ms', params: ['TEXT', 'SPEED'], output: null, description: 'Slides text or a number once from right to left, then goes on.' },
          { id: 'matrix_shape', name: 'dot matrix [dot] X1 ( ) Y1 ( ) X2 ( ) Y2 ( ) [on]', params: ['SHAPE', 'X1', 'Y1', 'X2', 'Y2', 'COLOR'], output: null, description: 'Turns a dot, line, box or circle on or off (X = column, Y = row, from 0). For a dot the second point is hidden.' },
          { id: 'matrix_action', name: 'dot matrix [clear/brightness %/blink]', params: ['ACTION', 'LEVEL'], output: null, description: 'Clear · brightness 0–100 % · blinking off, fast, medium, slow.' },
          { id: 'matrix_setup', name: 'dot matrix type [8×8] rotate [0°] address [auto]', params: ['TYPE', 'ROT', 'ADDR'], output: null, description: 'Needed only for 8×16, mini or two-color matrices, or when the matrix is turned.' }
        ]
      }
    ],
    tips: ['Without setup blocks: 0.96″ OLED · 8×8 matrix · address found automatically', 'The screen updates automatically — once at the end of each drawing group', 'For Korean use the Korean OLED group — do not mix both groups on one screen']
  },

  'sensors-a': {
    title: 'Sensors A',
    color: '#FF6F00',
    description: 'Ultrasonic, temperature/humidity, load cell, rotary, thermistor, particulate, CO2, TDS, pH, fingerprint, turbidity, UV sensor blocks',
    hardwareImages: [
      { src: 'assets/D_007_Ultrasonic_Sensor.jpg', label: 'Ultrasonic Sensor' },
      { src: 'assets/D_008_Ultrasonic_Sensor_Adapter.jpg', label: 'Ultrasonic Adapter' },
      { src: 'assets/D_009_Ultrasonic_Sensor_V2.jpg', label: 'Ultrasonic Sensor V2' },
      { src: 'assets/D_001_Temp_and_Humi_DHT11.jpg', label: 'DHT11 Temp/Humidity' },
      { src: 'assets/D_002_Temp_and_Humi_DHT22.jpg', label: 'DHT22 Temp/Humidity' },
      { src: 'assets/A_003_Water_Temp.jpg', label: 'Water Temp (DS18B20)' },
      { src: 'assets/A_004_Water_Temp_prob.jpg', label: 'Water Temp Probe' },
      { src: 'assets/I2C_010_Weight_Sensor_I2C_HX711.jpg', label: 'HX711 Load Cell' },
      { src: 'assets/I2C_011_Weight_Sensor_Plate.jpg', label: 'Load Cell Plate' },
      { src: 'assets/D_028_Rotary_Encoder.jpg', label: 'Rotary Encoder' },
      { src: 'assets/A_005_NTC_Temp.jpg', label: 'NTC Thermistor' },
      { src: 'assets/A_001_High_Temperature_Sensor.jpg', label: 'High Temp Sensor' },
      { src: 'assets/A_002_High_Temperature_Sensor_prob.jpg', label: 'High Temp Probe' },
      { src: 'assets/D_004_PMS7003_Sensor.jpg', label: 'PMS7003 Particulate' },
      { src: 'assets/D_005_PMS3003_adapter.jpg', label: 'PMS3003 Adapter' },
      { src: 'assets/D_006_PMS3003_Sensor.png', label: 'PMS3003 Sensor' },
      { src: 'assets/A_016_Fine_Dust.jpg', label: 'Fine Dust Sensor' },
      { src: 'assets/A_017_Fine_Dust_prob.jpg', label: 'Fine Dust Probe' },
      { src: 'assets/A_018_Fine_Dust_Sensor.jpg', label: 'Fine Dust Module' },
      { src: 'assets/D_003_CO2_Sensor_Z219D.jpg', label: 'CO2 Sensor MH-Z19' },
      { src: 'assets/A_011_Electrical_Conduction.jpg', label: 'TDS Sensor' },
      { src: 'assets/A_012_Electrical_Conduction_sensor.jpg', label: 'TDS Probe' },
      { src: 'assets/A_009_PH_Sensor.jpg', label: 'pH Sensor' },
      { src: 'assets/A_010_PH_Sensor_prob.jpg', label: 'pH Probe' },
      { src: 'assets/D_029_Fingerprint_Sensor_AS608.jpg', label: 'Fingerprint AS608' },
      { src: 'assets/D_030_Fingerprint_Sensor_Adapter.png', label: 'Fingerprint Adapter' },
      { src: 'assets/A_013_Turbidity_Sensor.jpg', label: 'Turbidity Sensor' },
      { src: 'assets/A_014_Turbidity_Sensor_prob.png', label: 'Turbidity Probe' },
      { src: 'assets/A_007_UV_Sensor_V2.jpg', label: 'UV Sensor' }
    ],
    subsections: [
      {
        label: 'Ultrasonic Sensor',
        blocks: [
          { id: 'ultrasonic_config', name: 'Ultrasonic pins ECHO ( ) TRIG ( ) unit [cm/mm]', params: ['ECHO_PIN', 'TRIG_PIN', 'UNIT'], output: null, description: 'Tells which pins the ultrasonic sensor is on (ECHO, TRIG) and the unit of the distance. Needed once; it can go in setup or loop.' },
          { id: 'ultrasonic_get', name: 'Ultrasonic distance', params: null, output: 'Number', description: 'Distance in the unit of the setup block (cm with one decimal place, or mm). If no echo comes back (nothing in front, or more than about 4 m) it gives -1. Blocks used within 0.05 s share one measurement.' }
        ]
      },
      {
        label: 'DHT Temp/Humidity',
        blocks: [
          { id: 'dht_config', name: 'DHT pin ( ) type [DHT11/DHT22/DHT21] temperature unit [°C/°F]', params: ['PIN', 'TYPE', 'UNIT'], output: null, description: 'Tells which pin the temperature-humidity sensor is on, its type (blue DHT11 / white DHT22) and the temperature unit. Needed once; it can go in setup or loop.' },
          { id: 'dht_get', name: 'DHT [temperature/humidity (%)/feels-like temperature]', params: ['WHAT'], output: 'Number', description: 'Temperature (in the unit of the setup block), humidity (%) or feels-like temperature. The sensor measures every 2 seconds; blocks in between share the value. If reading fails, temperature keeps the last value and humidity gives -1.' }
        ]
      },
      {
        label: 'Dallas Temperature (DS18B20)',
        blocks: [
          { id: 'dallas_temp_config', name: 'Water temperature sensor pin [A0] unit [°C/°F]', params: ['PIN', 'UNIT'], output: null, description: 'Tells which pin the waterproof temperature sensor (DS18B20) is on and the unit. Needed once; it can go in setup or loop.' },
          { id: 'dallas_temp_get', name: 'Water temperature sensor ( )', params: ['INDEX'], output: 'Number', description: 'Water temperature of that sensor number (one decimal place). Several sensors on one pin are numbered 0, 1, 2 … (one sensor = 0). No \'request\' block is needed: only the first reading waits 0.75 s, after that it never stops the program. If the wire comes off, the last value stays.' }
        ]
      },
      {
        label: 'Load Cell (HX711)',
        blocks: [
          { id: 'hx711_config', name: 'Weight sensor (HX711) pins DOUT ( ) CLK ( )', params: ['DOUT_PIN', 'CLK_PIN'], output: null, description: 'Tells which pins the HX711 weight sensor is on. Needed once; it can go in setup or loop. Keep the plate empty when the program starts (until you save a zero it zeroes itself at every start).' },
          { id: 'hx711_get', name: 'Weight [weight (g)/raw value]', params: ['WHAT'], output: 'Number', description: 'Weight in grams (one decimal place). Until you calibrate with a known weight it is not grams yet but a raw difference. Raw value = the HX711 reading.' },
          { id: 'hx711_cal', name: 'Weight [zero (empty plate)/calibrate: set the current load to/clear calibration] ( ) g', params: ['ACTION', 'VALUE'], output: null, description: 'Zero: with the plate empty, makes the current weight 0 g. Calibrate: put something you know the weight of (for example 100 g) and set the current load to that weight — the sensor works out the scale itself. Both are saved on the board. Use them once (for example when a button is pressed).' },
        ]
      },
      {
        label: 'I2C Weight Sensor',
        blocks: [
          { id: 'i2c_weight_setup', name: 'I2C Weight Init', params: ['ADDR'], output: null, description: 'Set I2C weight sensor slave address' },
          { id: 'i2c_weight_value', name: 'Read [Weight (g)/Byte 0 (Status)/Byte 1 (High)/Byte 2 (Low)] from I2C sensor', params: null, output: 'Number', description: 'Reads the weight in grams (or a raw byte) from the I2C weight sensor. Returns -1 if there is no response.' },
          { id: 'i2c_weight_available', name: 'Sensor Available', params: null, output: 'Boolean', description: 'Check I2C weight sensor response' },
        ]
      },
      {
        label: 'Light Sensor (BH1750)',
        blocks: [
          { id: 'bh1750_read', name: 'BH1750 light sensor [Light (lux)/Raw value] (address [0x23/0x5C])', params: null, output: 'Number', description: 'Reads light in lux, or the raw value (0-65535). No setup block needed (only the first read takes about 0.2 s). Returns -1 if not connected.' },
        ]
      },
      {
        label: 'Rotary Encoder',
        blocks: [
          { id: 'rotary_config', name: 'Rotary encoder pins CLK ( ) DT ( ) SW ( )', params: ['CLK_PIN', 'DT_PIN', 'SW_PIN'], output: null, description: 'Tells which pins the rotary encoder is on (CLK, DT, button SW). Needed once; it can go in setup or loop. If DT is an interrupt pin (Uno 2·3, ESP32·Pico almost any pin) no turn is missed even in a slow loop.' },
          { id: 'rotary_get', name: 'Rotary [count/direction (1 / -1 / 0)/button pressed (1 / 0)]', params: ['WHAT'], output: 'Number', description: 'Count = clicks turned so far (one way +, the other way −). Direction = 1 or -1 if it was turned in the last 0.3 s, otherwise 0. Button = 1 while pressed. These blocks do not take turns from each other.' },
          { id: 'rotary_reset', name: 'Rotary set count to 0', params: null, output: null, description: 'Sets the rotary encoder count back to 0.' }
        ]
      },
      {
        label: 'Thermistor (NTC)',
        blocks: [
          { id: 'thermistor_config', name: 'Thermistor pin ( )', params: ['PIN'], output: null, description: 'Tells which analog pin the thermistor (NTC 10 kΩ module) is on. Needed once; it can go in setup or loop.' },
          { id: 'thermistor_get', name: 'Thermistor [temperature (°C)/temperature (°F)/raw value]', params: ['WHAT'], output: 'Number', description: 'Temperature measured by the thermistor (one decimal place). If the wire is loose the last value stays. Raw value = the analog reading of the pin.' },
          { id: 'thermistor_cal', name: 'Thermistor calibrate [current temperature = ( ) °C / reset]', params: ['ACTION', 'VALUE'], output: null, description: 'Put a trusted thermometer next to the sensor and set the current temperature to its reading. The correction is saved on the board and stays after power-off. Use it once (for example when a button is pressed) — left alone in loop it re-calibrates every time.' },
        ]
      },
      {
        label: 'Particulate Sensor (PMS)',
        blocks: [
          { id: 'pms_config', name: 'Fine dust sensor pins TX ( ) RX ( )', params: ['TX_PIN', 'RX_PIN'], output: null, description: 'Write the board pin numbers where the sensor\'s TX and RX pins (the names printed on the module) are plugged in. The block crosses TX/RX for you. Needed once; it can go in setup or loop.' },
          { id: 'pms_get', name: 'Fine dust [PM2.5 (µg/m³)/PM10 (µg/m³)/PM1.0 (µg/m³)]', params: ['WHAT'], output: 'Number', description: 'Fine dust (µg/m³, outdoor-air standard). The sensor sends a value every second and the block gives the latest one. If nothing arrives for 10 seconds it gives -1.' }
        ]
      },
      {
        label: 'CO2 Sensor (MH-Z19)',
        blocks: [
          { id: 'mhz19_config', name: 'CO2 sensor pins TX ( ) RX ( )', params: ['TX_PIN', 'RX_PIN'], output: null, description: 'Write the board pin numbers where the sensor\'s TX and RX pins (the names printed on the module) are plugged in. The block crosses TX/RX for you. Needed once; it can go in setup or loop. Automatic calibration is switched on, as before.' },
          { id: 'mhz19_get', name: 'CO2 sensor [CO2 (ppm)/temperature (°C)]', params: ['WHAT'], output: 'Number', description: 'CO2 concentration (ppm) or the sensor\'s rough inside temperature (°C). Measured every 2 seconds; blocks in between share the value. After power-on the sensor needs a few minutes to settle. No answer 3 times in a row gives -1.' },
          { id: 'mhz19_cal', name: 'CO2 [calibrate: zero in outdoor air (400 ppm)/automatic calibration on/automatic calibration off]', params: ['ACTION'], output: null, description: 'Zero: run the sensor outdoors (about 400 ppm) for more than 20 minutes, then use this once — the same as holding the module\'s «Zero 7s» button for 7 seconds. Automatic calibration sets the lowest value of each day to 400 ppm; turn it off in places that never get fresh air.' }
        ]
      },
      {
        label: 'TDS Water Quality',
        blocks: [
          { id: 'gravity_tds_config', name: 'TDS sensor pin ( )', params: ['PIN'], output: null, description: 'Tells which analog pin the TDS (water quality) sensor is on. Needed once; it can go in setup or loop.' },
          { id: 'gravity_tds_get', name: 'TDS [TDS (ppm)/EC (µS/cm)/raw value]', params: ['WHAT'], output: 'Number', description: 'Dissolved solids in the water (TDS, ppm) or electrical conductivity (EC, µS/cm). Calculated for 25 °C unless you give the water temperature with the calibration block.' },
          { id: 'gravity_tds_cal', name: 'TDS calibrate [current value = ( ) ppm / water temperature ( ) °C / reset]', params: ['ACTION', 'VALUE'], output: null, description: 'Dip the probe in a standard solution (for example 707 ppm) and set the current value to it — saved on the board. \'The water temperature is\' (for example from the water temperature sensor) makes the value more exact.' }
        ]
      },
      {
        label: 'pH Sensor',
        blocks: [
          { id: 'dfrobot_ph_config', name: 'pH sensor pin ( )', params: ['PIN'], output: null, description: 'Tells which analog pin the pH sensor is on. Needed once; it can go in setup or loop.' },
          { id: 'dfrobot_ph_get', name: 'pH [pH/voltage (mV)/raw value]', params: ['WHAT'], output: 'Number', description: 'pH of the liquid (0–14, two decimal places). Works with default values; for exact values calibrate with pH 7 and pH 4 solutions.' },
          { id: 'dfrobot_ph_cal', name: 'pH calibrate [pH 7 solution / pH 4 solution / water temperature ( ) °C / reset]', params: ['ACTION', 'VALUE'], output: null, description: 'Put the probe in pH 7 solution, wait until the value is steady and run \'pH 7\'; rinse with water, then do the same with pH 4. Saved on the board. \'The water temperature is\' corrects for temperature.' }
        ]
      },
      {
        label: 'Fingerprint Sensor (AS608)',
        blocks: [
          { id: 'fingerprint_config', name: 'Fingerprint sensor pins TX ( ) RX ( )', params: ['TX_PIN', 'RX_PIN'], output: null, description: 'Write the board pin numbers where the sensor\'s TX and RX pins (the names printed on the module) are plugged in. The block crosses TX/RX for you. Needed once; it can go in setup or loop. If the sensor is missing the program does not stop (values become -1).' },
          { id: 'fingerprint_get', name: 'Fingerprint [matched number (0 = none)/number of saved fingerprints]', params: ['WHAT'], output: 'Number', description: 'Matched number = the saved number of the finger on the sensor right now (0 if there is no finger or it is not saved). It does not wait. -1 = the sensor is not connected.' },
          { id: 'fingerprint_do', name: 'Fingerprint [save as number/delete number/delete all] ( )', params: ['ACTION', 'VALUE'], output: null, description: 'Save: put a finger on the sensor, lift it, then put it on again (up to 10 seconds each — the program waits meanwhile). Delete: removes that number only. Delete all: removes every saved fingerprint.' }
        ]
      },
      {
        label: 'Turbidity Sensor',
        blocks: [
          { id: 'turbidity_config', name: 'Turbidity sensor pin ( )', params: ['PIN'], output: null, description: 'Tells which analog pin the turbidity sensor is on. Needed once; it can go in setup or loop.' },
          { id: 'turbidity_get', name: 'Turbidity [cloudiness (%)/NTU/raw value]', params: ['WHAT'], output: 'Number', description: 'How cloudy the water is: 0 % = clear water, 100 % = no light gets through. NTU is an estimate (0–3000). Calibrate once in clear water for better values.' },
          { id: 'turbidity_cal', name: 'Turbidity calibrate [clear water / reset]', params: ['ACTION'], output: null, description: 'Put the sensor in clear (tap or bottled) water and run this once — that becomes 0 %. Saved on the board.' }
        ]
      },
      {
        label: 'UV Sensor',
        blocks: [
          { id: 'uv_sensor_config', name: 'UV sensor pin ( )', params: ['PIN'], output: null, description: 'Tells which analog pin the UV sensor (GUVA-S12SD) is on. Needed once; it can go in setup or loop.' },
          { id: 'uv_sensor_get', name: 'UV [UV index/voltage (mV)/raw value]', params: ['WHAT'], output: 'Number', description: 'UV index (0–11+, one decimal place) = sensor voltage (mV) ÷ 100. Indoors it is near 0; in sunlight it goes up.' },
          { id: 'uv_sensor_cal', name: 'UV calibrate [covered = 0 / reset]', params: ['ACTION'], output: null, description: 'Cover the sensor with your hand or a lid so no light reaches it and run this once — that becomes UV 0. Saved on the board.' }
        ]
      },
      {
        label: 'Sound Sensor (MAX4466)',
        blocks: [
          { id: 'max4466_config', name: 'Sound sensor pin ( )', params: ['PIN'], output: null, description: 'Tells which analog pin the sound sensor (MAX4466) is on. Needed once; it can go in setup or loop.' },
          { id: 'max4466_get', name: 'Sound [loudness (0–100)/loudness (dB)/amplitude/raw value]', params: ['WHAT'], output: 'Number', description: 'Listens for 0.05 s and tells how loud it is. Blocks used within 0.02 s share one measurement. dB is an estimate (about 40–95 dB) — calibrate it once next to a phone sound-meter app.' },
          { id: 'max4466_cal', name: 'Sound calibrate [current sound = ( ) dB / reset]', params: ['ACTION', 'VALUE'], output: null, description: 'Put the sensor next to a phone sound-meter app, make a steady sound and set the current sound to the app\'s dB. Saved on the board.' }
        ]
      },
      {
        label: 'Underwater Ultrasonic Sensor (UART)',
        blocks: [
          { id: 'uwsonar_config', name: 'Underwater ultrasonic pins RX ( ) TX ( ) unit [cm/mm]', params: ['RX_PIN', 'TX_PIN', 'UNIT'], output: null, description: 'Write the board pin numbers where the sensor\'s RX wire (yellow) and TX wire (white) are plugged in. The block crosses them for you. Needed once; it can go in setup or loop.' },
          { id: 'uwsonar_get', name: 'Underwater ultrasonic distance', params: null, output: 'Number', description: 'Distance in the unit of the setup block. Out of water it gives 0; no answer gives -1.' }
        ]
      }
    ],
    tips: ['Connect ultrasonic Trig/Echo pins correctly', 'DHT11 measures integer, DHT22 measures decimal temperature/humidity', 'Filter blocks are effective for reducing sensor noise']
  },

  'sensors-b': {
    title: 'Sensors B',
    color: '#4D68EC',
    description: 'RTC, barometric, gyro, gas, distance, temp/humidity, color, IR temperature, gesture, heart rate, SI7021 I2C sensor blocks',
    hardwareImages: [
      { src: 'assets/I2C_006_Barometric_Altitude_BMP280.jpg', label: 'Barometric BMP280' },
      { src: 'assets/I2C_007_6Axis_Gyro_MPU6050.jpg', label: '6-Axis Gyro MPU6050' },
      { src: 'assets/I2C_004_CO2_SGP30_Sensor.jpg', label: 'CO2 SGP30' },
      { src: 'assets/I2C_009_Distance_Sensor_VL053L0x.jpg', label: 'VL53L0X Sensor' },
      { src: 'assets/I2C_002_Temp_and_Humi_SHT31.jpg', label: 'Temp/Humidity SHT31' },
      { src: 'assets/I2C_012_Color_Sensor_TCS34725.jpg', label: 'Color Sensor TCS34725' },
      { src: 'assets/I2C_003_Non_Contact_Temp_Sensor_MAX90614.jpg', label: 'MLX90614 Sensor' },
      { src: 'assets/I2C_008_Gesture_Sensor_APDS9960.jpg', label: 'Gesture APDS9960' },
      { src: 'assets/I2C_013_Heartbit_MAX30102.jpg', label: 'Heart Rate MAX30102' }
    ],
    subsections: [
      {
        label: 'RTC (DS1307)',
        blocks: [
          { id: 'ds1307_setup', name: 'RTC Init', params: ['NUM'], output: null, description: 'Initialize DS1307 real-time clock' },
          { id: 'ds1307_set_time', name: 'Set Time', params: ['NUM', 'YEAR', 'MONTH', 'DATE', 'HOUR', 'MINUTE', 'SECOND'], output: null, description: 'Set current date/time on RTC' },
          { id: 'ds1307_get_time', name: 'Read Time', params: ['NUM'], output: 'Number', description: 'Read individual year/month/day/hour/minute/second' },
          { id: 'ds1307_clock_control', name: 'Clock Control', params: null, output: null, description: 'RTC clock start/stop' },
          { id: 'ds1307_sqw_output', name: 'SQW Output', params: null, output: null, description: 'Set SQW pin output type' },
          { id: 'ds1307_get_time_string', name: 'Time String', params: ['FORMAT'], output: 'String', description: 'Return formatted time string' }
        ]
      },
      {
        label: 'Barometric/Altitude (BMP280)',
        blocks: [
          { id: 'bmp280_setup', name: 'BMP280 Init', params: null, output: null, description: 'Initialize barometric/altitude sensor' },
          { id: 'bmp280_set_sea_pressure', name: 'Set Sea Level Pressure', params: ['PRESSURE'], output: null, description: 'Set sea level pressure (Pa) for altitude calculation' },
          { id: 'bmp280_set_reference', name: 'Set Reference Altitude', params: ['ALTITUDE'], output: null, description: 'Set reference altitude (m)' },
          { id: 'bmp280_read_value', name: 'Read Value', params: null, output: 'Number', description: 'Return temperature/pressure/altitude' }
        ]
      },
      {
        label: 'Gyro/Accel (MPU6050)',
        blocks: [
          { id: 'bx_mpu_setup', name: 'MPU6050 Init', params: null, output: null, description: 'Initialize 6-axis gyro/accelerometer sensor' },
          { id: 'bx_mpu_update', name: 'Update Data', params: null, output: null, description: 'Update sensor values' },
          { id: 'bx_mpu_read_value', name: 'Read Value', params: null, output: 'Number', description: 'Return angle/acceleration/gyro/temperature' },
          { id: 'bx_mpu_set_offsets', name: 'Set Offsets', params: ['X', 'Y', 'Z'], output: null, description: 'Manually set gyro/acceleration offsets' },
          { id: 'bx_mpu_calc_offsets', name: 'Auto Calculate Offsets', params: null, output: null, description: 'Auto-calibrate offset calculation' }
        ]
      },
      {
        label: 'Air Quality (SGP30)',
        blocks: [
          { id: 'sgp30_setup', name: 'SGP30 Init', params: ['EBASE', 'TBASE'], output: null, description: 'Initialize gas sensor (baseline setup)' },
          { id: 'sgp30_measure', name: 'Measure', params: null, output: null, description: 'Execute gas concentration measurement' },
          { id: 'sgp30_read', name: 'SGP30 [eCO2 (ppm)/TVOC (ppb)]', params: null, output: 'Number', description: 'Reads eCO2 or TVOC measured by the SGP30. Run the measure block first.' },
          { id: 'sgp30_set_humidity', name: 'Set Humidity', params: null, output: null, description: 'Set humidity compensation value' },
          { id: 'sgp30_set_baseline', name: 'Set Baseline', params: null, output: null, description: 'Manually set SGP30 baseline' },
          { id: 'sgp30_baseline_fixed', name: 'SGP30 [Save/Load] Baseline (EEPROM Fixed Address)', params: null, output: null, description: 'Saves or loads the SGP30 baseline at a fixed EEPROM address.' },
          { id: 'sgp30_baseline_addr', name: 'SGP30 [Save/Load] Baseline | eCO2 Address ( ) | TVOC Address ( )', params: ['ADDR_E', 'ADDR_T'], output: null, description: 'Saves or loads the SGP30 baseline at the EEPROM addresses you choose.' },
        ]
      },
      {
        label: 'Laser Distance (VL53L0X)',
        blocks: [
          { id: 'vl53l0x_setup', name: 'VL53L0X Init', params: ['ADDR'], output: null, description: 'Initialize laser distance sensor (I2C)' },
          { id: 'vl53l0x_set_mode', name: 'Measurement Mode', params: null, output: null, description: 'Set precision/high-speed/long-range mode' },
          { id: 'vl53l0x_control', name: 'Sensor Control', params: null, output: null, description: 'VL53L0X measurement start/stop' },
          { id: 'vl53l0x_read_value', name: 'Read Distance', params: null, output: 'Number', description: 'Return distance in mm' }
        ]
      },
      {
        label: 'Temp/Humidity (SHT31)',
        blocks: [
          { id: 'sht31_setup', name: 'SHT31 Init', params: ['ADDRESS'], output: null, description: 'Initialize high-precision temp/humidity sensor' },
          { id: 'sht31_read', name: 'Trigger Measurement', params: null, output: null, description: 'Trigger temperature/humidity measurement' },
          { id: 'sht31_is_connected', name: 'Connection Check', params: null, output: 'Boolean', description: 'Check sensor connection status' },
          { id: 'sht31_value', name: 'SHT31 [Temperature (°C)/Temperature (°F)/Humidity (%)/Error code]', params: null, output: 'Number', description: 'Gets the temperature, humidity or error code from the last SHT31 reading.' },
          { id: 'sht31_control', name: 'SHT31 [Heater on/Heater off/Soft Reset/Hard Reset]', params: null, output: null, description: 'Turns the SHT31 heater on/off or resets the sensor.' },
          { id: 'sht31_is_heater_on', name: 'Heater Status', params: null, output: 'Boolean', description: 'Check heater operating status' },
        ]
      },
      {
        label: 'Color Sensor (TCS34725)',
        blocks: [
          { id: 'color_sensor_setup', name: 'Color Sensor Init', params: null, output: null, description: 'Setup TCS34725 color sensor' },
          { id: 'color_sensor_init', name: 'Activate Sensor', params: null, output: null, description: 'Execute color sensor initialization' },
          { id: 'color_sensor_trigger', name: 'Measure Color', params: null, output: null, description: 'Trigger color detection' },
          { id: 'color_sensor_get_data', name: 'Color Data', params: null, output: 'Number', description: 'Return R/G/B/Clear/color temperature/Lux' },
          { id: 'color_sensor_is_color', name: 'Identify Color', params: null, output: 'Boolean', description: 'Check if specific color is detected' }
        ]
      },
      {
        label: 'IR Temperature (MLX90614)',
        blocks: [
          { id: 'mlx90614_setup', name: 'MLX90614 Init', params: ['ADDRESS'], output: null, description: 'Initialize non-contact IR temperature sensor' },
          { id: 'mlx90614_read_temp', name: 'Read Temperature', params: null, output: 'Number', description: 'Return object/ambient temperature (C/F)' }
        ]
      },
      {
        label: 'Gesture/Light/Proximity (APDS9960)',
        blocks: [
          { id: 'apds9960_setup', name: 'APDS9960 Init', params: null, output: null, description: 'Initialize gesture/light/proximity sensor' },
          { id: 'apds9960_sensor_control', name: 'Sensor Control', params: null, output: null, description: 'Enable/disable sensor functions' },
          { id: 'apds9960_read', name: 'APDS9960 [Ambient light/Red light/Green light/Blue light/Proximity value]', params: null, output: 'Number', description: 'Reads light (ambient/red/green/blue) or proximity from the APDS9960.' },
          { id: 'apds9960_gesture_available', name: 'Gesture Detected', params: null, output: 'Boolean', description: 'Check gesture data available' },
          { id: 'apds9960_gesture_control', name: 'Read/Check Gesture', params: null, output: 'Number', description: 'Read gesture or check specific gesture' }
        ]
      },
      {
        label: 'Heart Rate/SpO2 (MAX30105)',
        blocks: [
          { id: 'max30105_setup_basic', name: 'Heart Rate Sensor Init', params: null, output: null, description: 'MAX30105 heart rate/oxygen sensor basic setup' },
          { id: 'max30105_is', name: '[finger detected/heartbeat detected/sensor ready]', params: null, output: 'Boolean', description: 'True when a finger is detected, a heartbeat is detected, or the sensor is ready.' },
          { id: 'max30105_read', name: '[heart rate (BPM)/blood oxygen (%)/sensor temperature (°C)/raw red LED value/raw infrared LED value]', params: null, output: 'Number', description: 'Reads heart rate, blood oxygen, sensor temperature or raw LED values from the MAX30102.' },
          { id: 'max30105_setup_advanced', name: 'Advanced Setup', params: null, output: null, description: 'Configure sensor advanced parameters' },
        ]
      },
      {
        label: 'Temp/Humidity (SI7021)',
        blocks: [
          { id: 'si7021_setup', name: 'SI7021 Init', params: null, output: null, description: 'Initialize SI7021 temp/humidity sensor' },
          { id: 'si7021_read', name: 'Si7021 Read Value: [Temperature(℃)/Humidity(%)/Serial number A/Serial number B]', params: null, output: 'Number', description: 'Reads temperature, humidity or the serial number from the Si7021.' },
          { id: 'si7021_reset', name: 'Sensor Reset', params: null, output: null, description: 'SI7021 soft reset' },
        ]
      }
    ],
    tips: ['I2C sensors use SDA(A4), SCL(A5) pins', 'Watch for address conflicts when connecting multiple I2C sensors']
  },

  'motor': {
    title: 'Motor',
    color: '#50B91A',
    description: 'Servo, 5Kg GeekServo, Green GeekServo, Geek DC Motor, DC, Stepper, PCA9685 motor driver blocks',
    hardwareImages: [
      { src: 'assets/M_006_MG90S_Servo.png', label: 'MG90S Servo' },
      { src: 'assets/M_008_Geek_Servo_360_5Kg.png', label: 'GeekServo 5Kg' },
      { src: 'assets/M_024_Grey_Geek_Servo_360.webp', label: 'Grey GeekServo 2KG' },
      { src: 'assets/M_023_Orange_Geek__Servo_Motor.webp', label: 'Orange GeekServo 0.7KG' },
      { src: 'assets/M_022_Green_Geek_Servo_Motor.webp', label: 'Green GeekServo' },
      { src: 'assets/M_025_Red_Square_Geek_DC_Motor.webp', label: 'Red Geek DC 2KG' },
      { src: 'assets/M_026_Blue_Geek__DC_Motor.webp', label: 'Blue Geek DC 0.7KG' },
      { src: 'assets/M_012_Blue_Lego_DC_Motor.png', label: 'DC Motor' },
      { src: 'assets/M_013_Step_Motor_Driver_A4988.jpg', label: 'A4988 Driver' },
      { src: 'assets/M_014_Step_Motor.png', label: 'Stepper Motor' },
      { src: 'assets/M_020_16Ch_Servo_Motor_Driver_I2C_PCA9685.jpg', label: 'PCA9685 16-Ch Servo' }
    ],
    subsections: [
      {
        label: 'Servo Motor (0–180°)',
        blocks: [
          { id: 'servo_set', name: 'Servo pin ( ) [angle/pulse/release (no force)] ( )', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: 'Turns a standard servo to an angle (0–180°) or sends a pulse width in µs (500–2500). Release = stop the signal so it can be turned by hand; the next move connects it again. Works in setup or loop — no setup block is needed.' },
          { id: 'servo_get', name: 'Servo pin ( ) [angle (°)/pulse (µs)/connected (1 / 0)]', params: ['PIN', 'WHAT'], output: 'Number', description: 'The last angle or pulse sent to the servo on that pin, or 1 if it is connected (0 after release). It does not measure where the servo really is.' }
        ]
      },
      {
        label: 'Geek Servo 360 (gray · orange · 5 kg blue-white)',
        blocks: [
          { id: 'geekservo_360_set', name: 'Geek Servo 360 pin ( ) [angle/release (no force)] ( )', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: 'Turns a Geek Servo 360 (gray, orange or the blue-and-white 5 kg one) to an angle from 0 to 360°. Release = stop the signal. Works in setup or loop — no setup block is needed.' },
          { id: 'geekservo_5kg_wheel', name: '5kg Geek Servo pin ( ) wheel mode [clockwise/counterclockwise/stop] speed ( ) %', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: 'Only the blue-and-white 5 kg Geek Servo (gray and orange ones are angle only): spins it like a wheel, clockwise or counterclockwise at 0–100 %. Stop = speed 0. Using the angle block on the same pin switches it back to angle mode.' }
        ]
      },
      {
        label: 'Geek Servo DC (green · clockwise / counterclockwise)',
        blocks: [
          { id: 'green_geekservo_dc', name: 'Geek Servo DC pin ( ) [clockwise/counterclockwise/stop] speed ( ) %', params: ['PIN', 'ACTION', 'VALUE'], output: null, description: 'Spins the green Geek Servo (continuous rotation) clockwise or counterclockwise at a speed of 0–100 %. Stop = speed 0. Other continuous-rotation servos (1500 µs = stop) work too.' }
        ]
      },
      {
        label: 'DC Fan Motor (L9110)',
        blocks: [
          { id: 'dcmotor_config', name: 'DC fan motor ( ) pins INA ( ) INB ( )', params: ['NUM', 'PIN_A', 'PIN_B'], output: null, description: 'Tells which pins DC fan motor number 1, 2 … (L9110 module) is on — INA and INB as printed on the module. Needed once for each motor; it can go in setup or loop.' },
          { id: 'dcmotor_set', name: 'DC fan motor ( ) [forward/reverse/stop (brake)/stop (coast)] speed ( ) %', params: ['NUM', 'ACTION', 'VALUE'], output: null, description: 'Turns DC fan motor number 1, 2 … forward or reverse at a speed of 0–100 % (a minus speed turns the other way), or stops it. Brake = stops at once, coast = rolls to a stop. A very low speed may not be enough to start the motor.' }
        ]
      },
      {
        label: 'DC Motor Driver (I2C · motor A/B)',
        blocks: [
          { id: 'pca9685_dcmotor_config', name: 'DC motor driver (I2C) address [0x40]', params: ['ADDR'], output: null, description: 'Only needed if the driver\'s I2C address is not 0x40. It can go in setup or loop.' },
          { id: 'pca9685_dcmotor_set', name: 'Motor [A·B both/A/B] [forward/reverse/stop (brake)/stop (coast)] speed ( ) %', params: ['WHICH', 'ACTION', 'VALUE'], output: null, description: 'Turns motor A, B or both on the I2C motor driver forward or reverse at 0–100 %, or stops them. Motor B turns the other way on purpose (it is the wheel on the other side), so \'both forward\' drives a car straight ahead. Starts the driver by itself.' }
        ]
      },
      {
        label: 'AccelStepper',
        blocks: [
          { id: 'accelstepper_setup', name: 'AccelStepper Init', params: ['MOTOR_NUM', 'INTERFACE', 'PIN1', 'PIN2'], output: null, description: 'Setup stepper motor driver' },
          { id: 'accelstepper_settings', name: 'Speed/Accel Settings', params: ['MOTOR_NUM', 'MAX_SPEED', 'ACCEL', 'SPEED', 'STEPS'], output: null, description: 'Stepper motor operation parameters' },
          { id: 'accelstepper_move', name: 'Move', params: ['MOTOR_NUM', 'POSITION'], output: null, description: 'Move to target position' },
          { id: 'accelstepper_control', name: 'Run Control', params: ['MOTOR_NUM'], output: null, description: 'run/stop/runToPosition control' },
          { id: 'accelstepper_status', name: 'Status Check', params: ['MOTOR_NUM'], output: 'Number', description: 'Return current position/speed/remaining distance' }
        ]
      },
      {
        label: 'StepperMulti',
        blocks: [
          { id: 'steppermulti_setup', name: 'StepperMulti Init', params: ['MOTOR_NUM', 'PIN1', 'PIN2', 'PIN3', 'PIN4'], output: null, description: 'Setup multi stepper motor (4-pin)' },
          { id: 'steppermulti_speed', name: 'Set Speed', params: ['MOTOR_NUM', 'SPEED'], output: null, description: 'Set stepper motor RPM' },
          { id: 'steppermulti_move', name: 'Move', params: ['MOTOR_NUM', 'STEPS'], output: null, description: 'Move by step count' },
          { id: 'steppermulti_run', name: 'Run', params: null, output: null, description: 'Run all stepper motors simultaneously' }
        ]
      },
      {
        label: 'Servo Driver (PCA9685 · 16 channels)',
        blocks: [
          { id: 'pwmservo_config', name: 'Servo driver (PCA9685) address [0x40]', params: ['ADDR'], output: null, description: 'Only needed if the driver\'s I2C address is not 0x40. It can go in setup or loop.' },
          { id: 'pwmservo_set', name: 'Servo driver channel ( ) [angle/pulse/release (no force)] ( )', params: ['CHANNEL', 'ACTION', 'VALUE'], output: null, description: 'Turns the servo on that channel (0–15, as printed on the board) to an angle (0–180°) or sends a pulse width in µs. Release = stop the signal on that channel. Starts the driver by itself (50 Hz).' }
        ]
      }
    ],
    tips: ['External 5V power recommended for servos', 'PCA9685 supports up to 16-channel servo/motor control', 'AccelStepper supports acceleration/deceleration control']
  },

  'output': {
    title: 'Output',
    color: '#70D650',
    description: 'Buzzer, MP3, SD card output device blocks',
    hardwareImages: [
      { src: 'assets/O_001_Buzzer.jpg', label: 'Buzzer' },
      { src: 'assets/O_002_MP3_Player_KT403A.jpg', label: 'MP3 KT403A' },
      { src: 'assets/O_003_MP3_Player_Speaker.png', label: 'MP3 Speaker' },
      { src: 'assets/O_008_TF_Card_Adapter_V2.jpg', label: 'SD Card Adapter' }
    ],
    subsections: [
      {
        label: 'Buzzer',
        blocks: [
          { id: 'buzzer_tone_setup', name: 'Buzzer Init', params: null, output: null, description: 'Setup buzzer tone library' },
          { id: 'buzzer_set_tempo', name: 'Set Tempo', params: ['BPM'], output: null, description: 'Set BPM (beats per minute)' },
          { id: 'buzzer_play_note', name: 'Play Note', params: ['PIN', 'NOTE', 'BEAT'], output: null, description: 'Play tone by note/beat' },
          { id: 'buzzer_stop', name: 'Stop Buzzer', params: ['PIN'], output: null, description: 'Stop tone output' }
        ]
      },
      {
        label: 'MP3 Player (KT403A)',
        blocks: [
          { id: 'mp3_setup_kt403a', name: 'MP3 Init', params: ['RX', 'TX', 'VOL'], output: null, description: 'Setup KT403A MP3 module' },
          { id: 'mp3_play_index', name: 'Play by Index', params: ['INDEX'], output: null, description: 'Play by file number' },
          { id: 'mp3_play_folder', name: 'Play Folder/File', params: ['FOLDER', 'FILE'], output: null, description: 'Play file in folder' },
          { id: 'mp3_set_volume', name: 'Set Volume', params: ['VOL'], output: null, description: 'Adjust volume (0~30)' },
          { id: 'mp3_control', name: 'Playback Control', params: null, output: null, description: 'Play/stop/next/previous control' },
          { id: 'mp3_query_status', name: 'Query Status', params: null, output: 'Number', description: 'Return MP3 playback status' }
        ]
      },
      {
        label: 'SD Card',
        blocks: [
          { id: 'sd_setup', name: 'SD Init', params: ['NUM', 'CS', 'MOSI', 'MISO', 'SCK'], output: null, description: 'Initialize SD card module SPI' },
          { id: 'sd_open_file', name: 'Open File', params: ['FILE_VAR', 'FILENAME', 'MODE'], output: null, description: 'Open SD file (read/write)' },
          { id: 'sd_write_file', name: 'Write File', params: ['FILE_VAR', 'DATA'], output: null, description: 'Write data to file' },
          { id: 'sd_read_file', name: 'Read File', params: ['FILE_VAR'], output: 'String', description: 'Read file contents' },
          { id: 'sd_file_exists', name: 'File Exists', params: ['FILENAME'], output: 'Boolean', description: 'Check if file exists' },
          { id: 'sd_file_info', name: '[File size/Available bytes] ( )', params: ['FILE_VAR'], output: 'Number', description: 'Gets the size of the open file, or how many bytes are left to read.' },
          { id: 'sd_close_file', name: 'Close File', params: ['FILE_VAR'], output: null, description: 'Close file handle' },
          { id: 'sd_remove_file', name: 'Delete File', params: ['FILENAME'], output: null, description: 'Delete file from SD card' },
          { id: 'sd_make_directory', name: 'Create Folder', params: ['DIRNAME'], output: null, description: 'Create folder on SD card' },
        ]
      }
    ],
    tips: ['Store MP3 files in folder 01 as 001.mp3 format on SD card', 'SD card SPI pins: MOSI(11), MISO(12), SCK(13), CS(4)']
  },

  'communication': {
    title: 'Communication',
    color: '#F75ACF',
    description: 'IR remote, RF 433MHz, GPS communication blocks',
    hardwareImages: [
      { src: 'assets/C_005_IR_Transmitter.jpg', label: 'IR Transmitter' },
      { src: 'assets/C_006_IR_Receiver.jpg', label: 'IR Receiver' },
      { src: 'assets/C_003_RF433MHz_Tx.jpg', label: 'RF 433MHz Tx' },
      { src: 'assets/C_004_RF433MHz_Rx.jpg', label: 'RF 433MHz Rx' },
      { src: 'assets/D_031_GPS.jpg', label: 'GPS Module' },
      { src: 'assets/D_032_GPS_Antenna.jpg', label: 'GPS Antenna' },
      { src: 'assets/U_003_Remote_Control.jpg', label: 'IR Remote' }
    ],
    subsections: [
      {
        label: 'IR Remote',
        blocks: [
          { id: 'ir_setup', name: 'IR Receiver Init', params: ['PIN'], output: null, description: 'Setup infrared receiver' },
          { id: 'ir_available', name: 'Signal Received', params: null, output: 'Boolean', description: 'Check IR signal received (non-blocking)' },
          { id: 'ir_read', name: 'IR Remote [Button number/Raw code value]', params: null, output: 'Number', description: 'Reads the button number or the raw code of the last IR remote signal.' },
          { id: 'ir_button_is', name: 'Button Compare', params: null, output: 'Boolean', description: 'Check if specific button is pressed' }
        ]
      },
      {
        label: 'RF 433MHz',
        blocks: [
          { id: 'rf433_setup', name: 'RF Transmitter Init', params: null, output: null, description: 'Setup RF433 transmitter' },
          { id: 'rf433_config', name: 'RF Send Message', params: ['TX_PIN', 'MESSAGE'], output: null, description: 'Send message via RF433' },
          { id: 'rf433_rx_setup', name: 'RF Receiver Init', params: ['RX_PIN', 'SPEED'], output: null, description: 'Setup RF433 receiver' },
          { id: 'rf433_rx_start', name: 'RF Start Receiving', params: null, output: null, description: 'Enable RF433 reception' },
          { id: 'rf433_have_message', name: 'Message Received', params: null, output: 'Boolean', description: 'Check if message arrived' },
          { id: 'rf433_get_message', name: 'Read Message', params: null, output: 'String', description: 'Return received message' },
          { id: 'rf433_read_data', name: 'Read Data', params: null, output: 'Number', description: 'Read RF433 received data details' }
        ]
      },
      {
        label: 'GPS',
        blocks: [
          { id: 'gps_setup_tinygps', name: 'GPS Init', params: ['BAUD', 'RX', 'TX'], output: null, description: 'Setup TinyGPS++ module' },
          { id: 'gps_update_from_serial', name: 'Update Data', params: null, output: null, description: 'Receive/parse GPS serial data' },
          { id: 'gps_read_value', name: 'Read Value', params: null, output: 'Number', description: 'Latitude/longitude/speed/altitude/satellite count, etc.' },
          { id: 'gps_has_fix', name: 'Fix Status', params: null, output: 'Boolean', description: 'Satellite fix status' },
          { id: 'gps_between_calc', name: 'Coordinate Calculation', params: ['LAT1', 'LNG1', 'LAT2', 'LNG2'], output: 'Number', description: 'Calculate distance (m) / bearing (deg) between two coordinates' },
          { id: 'gps_cardinal', name: 'Cardinal Direction', params: ['COURSE'], output: 'String', description: 'Convert angle to cardinal direction (N/NE/E...)' }
        ]
      }
    ],
    tips: ['IR receiver uses 38kHz carrier frequency', 'RF 433MHz supports up to 100m wireless communication']
  },

  'huskylens': {
    title: 'HuskyLens',
    color: '#00BFA5',
    description: 'HuskyLens AI camera blocks (face recognition, object tracking, line tracking, color recognition, tag recognition)',
    hardwareImages: [],
    subsections: [
      {
        label: 'Connection Setup',
        blocks: [
          { id: 'huskylens_setup_i2c', name: 'I2C Connection', params: null, output: null, description: 'Initialize HuskyLens I2C communication' },
          { id: 'huskylens_setup_serial', name: 'Serial Connection', params: ['RX', 'TX'], output: null, description: 'Setup HuskyLens serial communication' }
        ]
      },
      {
        label: 'Algorithm',
        blocks: [
          { id: 'huskylens_set_algorithm', name: 'Set Algorithm', params: null, output: null, description: 'Select face recognition/object tracking/line tracking/color recognition/tag recognition/object classification' }
        ]
      },
      {
        label: 'Data Request',
        blocks: [
          { id: 'huskylens_request', name: 'Request All Data', params: null, output: null, description: 'Request all currently recognized data' },
          { id: 'huskylens_request_by_id', name: 'Request Data by ID', params: ['ID'], output: null, description: 'Request data for specific ID only' }
        ]
      },
      {
        label: 'Detection Check',
        blocks: [
          { id: 'huskylens_available', name: 'Object Detected', params: null, output: 'Boolean', description: 'Check if recognized objects exist' },
          { id: 'huskylens_is_learned', name: 'ID Learned', params: ['ID'], output: 'Boolean', description: 'Check if specific ID has been learned' },
          { id: 'huskylens_count', name: 'HuskyLens [Learned ID/Block/Arrow] Count', params: null, output: 'Number', description: 'Counts learned IDs, detected blocks (boxes) or arrows (lines) in the last HuskyLens result.' },
        ]
      },
      {
        label: 'Block Info',
        blocks: [
          { id: 'huskylens_block_info', name: 'Center Block Info', params: null, output: 'Number', description: 'X/Y/W/H/ID of block nearest to screen center' },
          { id: 'huskylens_block_info_by_id', name: 'Block Info by ID', params: ['ID'], output: 'Number', description: 'X/Y/W/H of specific ID block' }
        ]
      },
      {
        label: 'Arrow Info',
        blocks: [
          { id: 'huskylens_arrow_info', name: 'Center Arrow Info', params: null, output: 'Number', description: 'Coordinates/ID of arrow nearest to screen center' },
          { id: 'huskylens_arrow_info_by_id', name: 'Arrow Info by ID', params: ['ID'], output: 'Number', description: 'Coordinates of specific ID arrow' }
        ]
      },
      {
        label: 'Learning',
        blocks: [
          { id: 'huskylens_learn_once', name: 'Learn', params: ['ID'], output: null, description: 'Learn current screen as ID' },
          { id: 'huskylens_forget', name: 'Forget All', params: null, output: null, description: 'Delete all learned data' }
        ]
      },
      {
        label: 'Screen Display',
        blocks: [
          { id: 'huskylens_write_osd', name: 'Screen Text', params: ['TEXT', 'X', 'Y'], output: null, description: 'Display text on HuskyLens screen (X:0-319, Y:0-239)' },
          { id: 'huskylens_clear_osd', name: 'Clear Screen Text', params: null, output: null, description: 'Remove all text from screen' }
        ]
      },
      {
        label: 'SD Card',
        blocks: [
          { id: 'huskylens_screenshot', name: 'Screenshot', params: null, output: null, description: 'Save current screen to SD card' },
          { id: 'huskylens_model', name: 'HuskyLens Model ( ) [Save/Load]', params: ['INDEX'], output: null, description: 'Saves the current model to the SD card slot, or loads it back.' },
        ]
      }
    ],
    tips: ['HuskyLens connects via I2C or Serial', '7 algorithms: face recognition, object tracking, object recognition, line tracking, color recognition, tag recognition, object classification']
  },

  'webble': {
    title: 'Web Bluetooth',
    color: '#4285F4',
    description: 'Web BLE and Bluetooth (HC-06, JDY-33, ESP32 BLE) communication blocks',
    hardwareImages: [
      { src: 'assets/C_001_Bluetooth_4.0_JDY33.jpg', label: 'Bluetooth JDY33' }
    ],
    subsections: [
      {
        label: 'Web BLE Setup',
        blocks: [
          { id: 'sys_webble_setup', name: 'Web BLE Init', params: ['NAME'], output: null, description: 'Start BLE service (ESP32)' },
          { id: 'sys_webble_connected', name: 'Connection Status', params: null, output: 'Boolean', description: 'Check BLE client connection' }
        ]
      },
      {
        label: 'Web BLE Send/Receive',
        blocks: [
          { id: 'sys_webble_available', name: 'Data Available', params: null, output: 'Boolean', description: 'Check if received data exists' },
          { id: 'sys_webble_read', name: 'Read Data', params: null, output: 'String', description: 'Return received string' },
          { id: 'sys_webble_write', name: 'Send Data', params: ['CONTENT'], output: null, description: 'Send data via BLE' }
        ]
      },
      {
        label: 'Web BLE Parse',
        blocks: [
          { id: 'sys_webble_parse', name: 'Parse Data', params: ['DELIMITER'], output: null, description: 'Split received data by delimiter' },
          { id: 'sys_webble_get_value', name: 'Get Parsed Value', params: ['N'], output: 'String', description: 'Get Nth split value' }
        ]
      },
      {
        label: 'Bluetooth Setup',
        blocks: [
          { id: 'arduino_bt_setup', name: 'Arduino BT Setup', params: ['RX', 'TX', 'NAME', 'BAUD'], output: null, description: 'Setup external BT module (JDY-33, etc.) SoftwareSerial' },
          { id: 'esp32_bt_setup', name: 'ESP32 BT Setup', params: ['NAME'], output: null, description: 'Setup ESP32 built-in BLE' }
        ]
      },
      {
        label: 'Bluetooth Send/Receive',
        blocks: [
          { id: 'arduino_bt_available', name: 'BT Data Available', params: null, output: 'Boolean', description: 'Check BT data arrival' },
          { id: 'arduino_bt_read_raw', name: 'BT Read Byte', params: null, output: 'Number', description: 'Return first received byte as number' },
          { id: 'arduino_bt_read_hex', name: 'BT Read HEX', params: null, output: 'String', description: 'Return received data as hexadecimal' },
          { id: 'arduino_bt_read_auto', name: 'BT Auto Read', params: null, output: 'String', description: 'Return received data as readable characters' },
          { id: 'arduino_bt_write', name: 'BT Send', params: ['CONTENT'], output: null, description: 'Send data via BT' }
        ]
      },
      {
        label: 'Bluetooth Send/Receive (\\n required)',
        blocks: [
          { id: 'arduino_bt_msg_ready', name: 'BT Message Complete', params: null, output: 'Boolean', description: 'Check for complete message ending with newline (\\n)' },
          { id: 'arduino_bt_read', name: 'BT Read Message', params: null, output: 'String', description: 'Return complete message string' }
        ]
      },
      {
        label: 'Bluetooth Parse',
        blocks: [
          { id: 'arduino_bt_parse', name: 'BT Parse Data', params: ['DELIMITER'], output: null, description: 'Split BT received data by delimiter' },
          { id: 'arduino_bt_get_value', name: 'BT Parsed Value', params: ['INDEX'], output: 'String', description: 'Return Nth parsed BT value' }
        ]
      }
    ],
    tips: ['Web BLE available on ESP32 boards', 'Arduino requires external BT module like JDY-33', 'Communicate directly from web browser via Web Bluetooth API']
  },

  'wifi': {
    title: 'WiFi',
    color: '#4285F4',
    description: 'ESP32 WiFi connection and WebSocket communication blocks (ESP32 only)',
    hardwareImages: [
      { src: 'assets/C_002_WiFi_ESP12E.jpg', label: 'WiFi ESP-12E' }
    ],
    subsections: [
      {
        label: 'Setup',
        blocks: [
          { id: 'wifi_setup', name: 'WiFi Connect', params: ['SSID', 'PASS'], output: null, description: 'Connect to WiFi network' },
          { id: 'wifi_ws_server_setup', name: 'WebSocket Server', params: ['PORT'], output: null, description: 'Start WebSocket server' },
          { id: 'wifi_is_connected', name: 'WiFi Connection Status', params: null, output: 'Boolean', description: 'Check WiFi connection' },
          { id: 'wifi_local_ip', name: 'Local IP Address', params: null, output: 'String', description: 'Return currently assigned IP' }
        ]
      },
      {
        label: 'Send/Receive',
        blocks: [
          { id: 'wifi_ws_available', name: 'WebSocket Data Available', params: null, output: 'Boolean', description: 'Check if received data exists' },
          { id: 'wifi_ws_read', name: 'WebSocket Read', params: null, output: 'String', description: 'Return received string' },
          { id: 'wifi_ws_send', name: 'WebSocket Send', params: ['DATA'], output: null, description: 'Send string data' },
          { id: 'wifi_ws_send_raw', name: 'WebSocket Raw Send', params: ['DATA'], output: null, description: 'Send raw data' },
          { id: 'wifi_ws_send_label_value', name: 'Send Label:Value', params: ['LABEL', 'VALUE'], output: null, description: 'Send label and value as pair' }
        ]
      }
    ],
    tips: ['Available on ESP32 boards only', 'Real-time bidirectional communication with web browser via WebSocket']
  },

  'serial': {
    title: 'Serial',
    color: '#367E7F',
    description: 'Serial (UART) communication send/receive and data parsing blocks',
    hardwareImages: [
      { src: 'assets/C_007_USB_to_UART_Converter.jpg', label: 'USB-UART Converter' },
      { src: 'assets/C_008_Wireless_Uploader.png', label: 'Wireless Uploader' },
      { src: 'assets/C_009_Wireless_Uploader_Dongle.png', label: 'Wireless Uploader Dongle' }
    ],
    subsections: [
      {
        label: 'Setup',
        blocks: [
          { id: 'sys_serial_begin', name: 'Serial Init', params: ['RX', 'TX', 'BAUD'], output: null, description: 'Start serial communication (port/baud rate)' },
          { id: 'sys_serial_connected', name: 'Connection Status', params: null, output: 'Boolean', description: 'Check serial port is open' }
        ]
      },
      {
        label: 'Send',
        blocks: [
          { id: 'sys_serial_print', name: 'Serial Print', params: ['CONTENT'], output: null, description: 'Print to serial monitor (with newline)' },
          { id: 'sys_serial_send_change', name: 'Send on Change', params: ['VALUE'], output: null, description: 'Send via serial only when value changes' },
          { id: 'sys_serial_print_continuous', name: 'Continuous Print', params: ['CONTENT'], output: null, description: 'Print without newline' },
          { id: 'sys_serial_print_multi', name: 'Multi Print', params: ['CONTENT'], output: null, description: 'Print multiple values on one line' },
          { id: 'sys_serial_send_key_val', name: 'Send Key:Value', params: ['KEY', 'VALUE'], output: null, description: 'Send key and value pair via serial' }
        ]
      },
      {
        label: 'Receive',
        blocks: [
          { id: 'sys_serial_poll', name: 'Serial Poll', params: null, output: null, description: 'Poll serial data reception' },
          { id: 'sys_serial_available', name: 'Data Available', params: null, output: 'Boolean', description: 'Check if received data exists' },
          { id: 'sys_serial_read_raw', name: 'Raw Read', params: null, output: 'String', description: 'Return received data as string' },
          { id: 'sys_serial_flush', name: 'Flush Buffer', params: null, output: null, description: 'Clear serial buffer' }
        ]
      },
      {
        label: 'Parsing (Scratch Style)',
        blocks: [
          { id: 'sys_serial_parse_delimiter', name: 'Delimiter Parse', params: ['DELIMITER'], output: null, description: 'Split received data by delimiter' },
          { id: 'sys_parsed_value_get', name: 'Get Parsed Value', params: ['INDEX'], output: 'String', description: 'Nth split value' },
          { id: 'sys_parsed_count', name: 'Parsed Value Count', params: null, output: 'Number', description: 'Number of split values' }
        ]
      },
      {
        label: 'Parsing (Manual)',
        blocks: [
          { id: 'sys_parse_csv_get', name: 'Get CSV Value', params: ['STRING', 'DELIMITER', 'INDEX'], output: 'String', description: 'Split string by delimiter and get Nth value' },
          { id: 'sys_parse_count', name: 'CSV Value Count', params: ['STRING', 'DELIMITER'], output: 'Number', description: 'Number of delimited values' },
          { id: 'sys_util_to_number', name: 'String→Number', params: ['STRING'], output: 'Number', description: 'Convert string to number' }
        ]
      }
    ],
    tips: ['Default baud rate is 9600 bps', 'Use serial monitor for debugging sensor values', 'Scratch-style parsing auto-splits received data']
  },

  'esp32cam': {
    title: 'ESP32-CAM',
    color: '#367E7F',
    description: 'ESP32-CAM / ESP32-S3 camera module video streaming blocks (ESP32 only)',
    hardwareImages: [
      { src: 'assets/C_010_ESP32CAM.jpg', label: 'ESP32-CAM' }
    ],
    subsections: [
      {
        label: 'ESP32-CAM',
        blocks: [
          { id: 'esp32cam_declare', name: 'ESP32-CAM Declare', params: null, output: null, description: 'Declare ESP32-CAM library/variables' },
          { id: 'esp32cam_wifi_config', name: 'WiFi Config', params: ['SSID', 'PASSWORD'], output: null, description: 'Configure camera WiFi network' },
          { id: 'esp32cam_receiver_config', name: 'Receiver Config', params: ['IP', 'PORT', 'CHUNK'], output: null, description: 'Set UDP receiver PC IP/port/chunk size' },
          { id: 'esp32cam_setup', name: 'Camera Init', params: ['QUALITY', 'BRI', 'CONTRAST', 'SAT'], output: null, description: 'Set camera resolution/quality/brightness' },
          { id: 'esp32cam_flip', name: 'Flip/Mirror', params: null, output: null, description: 'Flip camera image vertically/horizontally' }
        ]
      },
      {
        label: 'Camera Control',
        blocks: [
          { id: 'esp32cam_loop', name: 'Stream Video', params: null, output: null, description: 'Send video frames via UDP in loop()' },
          { id: 'esp32cam_led_control', name: 'LED Control', params: null, output: null, description: 'Built-in LED flash ON/OFF (GPIO 4)' }
        ]
      },
      {
        label: 'ESP32-S3 CAM',
        blocks: [
          { id: 'esp32s3cam_declare', name: 'S3 CAM Declare', params: null, output: null, description: 'Declare ESP32-S3 CAM library (Freenove pin map)' },
          { id: 'esp32s3cam_setup', name: 'S3 Camera Init', params: ['QUALITY', 'BRI', 'CONTRAST', 'SAT'], output: null, description: 'S3 camera setup (PSRAM auto-detect)' }
        ]
      }
    ],
    tips: ['Supports ESP32-CAM and ESP32-S3-CAM boards', 'Lower JPEG quality value = higher image quality (10~63)', 'Python receiver program required on receiving PC']
  },

  'tinyml': {
    title: 'TinyML',
    color: '#9C27B0',
    description: 'TensorFlow Lite on-device AI inference blocks (ESP32 only)',
    subsections: [
      {
        label: 'Model Setup',
        blocks: [
          { id: 'tinyml_model_setup', name: 'Model Init', params: ['MODEL_NAME', 'ARENA_SIZE'], output: null, description: 'Load TFLite model and allocate Arena memory' },
          { id: 'tinyml_model_info', name: 'Model Info', params: null, output: 'Number', description: 'Return input/output/Arena size' }
        ]
      },
      {
        label: 'Data Collection',
        blocks: [
          { id: 'tinyml_collect_imu', name: 'Collect IMU Data', params: ['DURATION', 'LABEL'], output: null, description: 'Collect MPU6050 accel/gyro data (Edge Impulse CSV)' },
          { id: 'tinyml_collect_analog', name: 'Collect Analog Data', params: ['PIN', 'SAMPLES', 'RATE'], output: null, description: 'Collect analog sensor data' },
          { id: 'tinyml_collect_sound', name: 'Collect Sound Data', params: ['DURATION', 'LABEL'], output: null, description: 'Collect I2S mic (INMP441) audio data' }
        ]
      },
      {
        label: 'Inference',
        blocks: [
          { id: 'tinyml_inference_start', name: 'Run Inference', params: null, output: null, description: 'Run inference with TFLite model' },
          { id: 'tinyml_classification_result', name: 'Classification Result', params: null, output: 'String', description: 'Return highest confidence class name' },
          { id: 'tinyml_confidence', name: 'Confidence Score', params: null, output: 'Number', description: 'Highest confidence score (0~100)' },
          { id: 'tinyml_result_is', name: 'Result Compare', params: ['CLASS_NAME'], output: 'Boolean', description: 'Check if classification result is specific class' },
          { id: 'tinyml_anomaly_detected', name: 'Anomaly Detected', params: null, output: 'Boolean', description: 'Check if anomaly detected' }
        ]
      }
    ],
    tips: ['Available on ESP32 boards only', 'Export trained models from Edge Impulse as .h files', 'Data collection blocks output training data via serial']
  }

};
