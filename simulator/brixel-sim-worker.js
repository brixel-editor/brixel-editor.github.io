(() => {
  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/cpu/interrupt.js
  function avrInterrupt(cpu, addr) {
    const sp = cpu.dataView.getUint16(93, true);
    cpu.data[sp] = cpu.pc & 255;
    cpu.data[sp - 1] = cpu.pc >> 8 & 255;
    if (cpu.pc22Bits) {
      cpu.data[sp - 2] = cpu.pc >> 16 & 255;
    }
    cpu.dataView.setUint16(93, sp - (cpu.pc22Bits ? 3 : 2), true);
    cpu.data[95] &= 127;
    cpu.cycles += 2;
    cpu.pc = addr;
  }

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/cpu/cpu.js
  var registerSpace = 256;
  var MAX_INTERRUPTS = 128;
  var CPU = class {
    constructor(progMem, sramBytes = 8192) {
      this.progMem = progMem;
      this.sramBytes = sramBytes;
      this.data = new Uint8Array(this.sramBytes + registerSpace);
      this.data16 = new Uint16Array(this.data.buffer);
      this.dataView = new DataView(this.data.buffer);
      this.progBytes = new Uint8Array(this.progMem.buffer);
      this.readHooks = [];
      this.writeHooks = [];
      this.pendingInterrupts = new Array(MAX_INTERRUPTS);
      this.nextClockEvent = null;
      this.clockEventPool = [];
      this.pc22Bits = this.progBytes.length > 131072;
      this.gpioPorts = /* @__PURE__ */ new Set();
      this.gpioByPort = [];
      this.onWatchdogReset = () => {
      };
      this.pc = 0;
      this.cycles = 0;
      this.nextInterrupt = -1;
      this.maxInterrupt = 0;
      this.reset();
    }
    reset() {
      this.SP = this.data.length - 1;
      this.pc = 0;
      this.pendingInterrupts.fill(null);
      this.nextInterrupt = -1;
      this.nextClockEvent = null;
    }
    readData(addr) {
      if (addr >= 32 && this.readHooks[addr]) {
        return this.readHooks[addr](addr);
      }
      return this.data[addr];
    }
    writeData(addr, value, mask = 255) {
      const hook = this.writeHooks[addr];
      if (hook) {
        if (hook(value, this.data[addr], addr, mask)) {
          return;
        }
      }
      this.data[addr] = value;
    }
    get SP() {
      return this.dataView.getUint16(93, true);
    }
    set SP(value) {
      this.dataView.setUint16(93, value, true);
    }
    get SREG() {
      return this.data[95];
    }
    get interruptsEnabled() {
      return this.SREG & 128 ? true : false;
    }
    setInterruptFlag(interrupt) {
      const { flagRegister, flagMask, enableRegister, enableMask } = interrupt;
      if (interrupt.inverseFlag) {
        this.data[flagRegister] &= ~flagMask;
      } else {
        this.data[flagRegister] |= flagMask;
      }
      if (this.data[enableRegister] & enableMask) {
        this.queueInterrupt(interrupt);
      }
    }
    updateInterruptEnable(interrupt, registerValue) {
      const { enableMask, flagRegister, flagMask, inverseFlag } = interrupt;
      if (registerValue & enableMask) {
        const bitSet = this.data[flagRegister] & flagMask;
        if (inverseFlag ? !bitSet : bitSet) {
          this.queueInterrupt(interrupt);
        }
      } else {
        this.clearInterrupt(interrupt, false);
      }
    }
    queueInterrupt(interrupt) {
      const { address } = interrupt;
      this.pendingInterrupts[address] = interrupt;
      if (this.nextInterrupt === -1 || this.nextInterrupt > address) {
        this.nextInterrupt = address;
      }
      if (address > this.maxInterrupt) {
        this.maxInterrupt = address;
      }
    }
    clearInterrupt({ address, flagRegister, flagMask }, clearFlag = true) {
      if (clearFlag) {
        this.data[flagRegister] &= ~flagMask;
      }
      const { pendingInterrupts, maxInterrupt } = this;
      if (!pendingInterrupts[address]) {
        return;
      }
      pendingInterrupts[address] = null;
      if (this.nextInterrupt === address) {
        this.nextInterrupt = -1;
        for (let i = address + 1; i <= maxInterrupt; i++) {
          if (pendingInterrupts[i]) {
            this.nextInterrupt = i;
            break;
          }
        }
      }
    }
    clearInterruptByFlag(interrupt, registerValue) {
      const { flagRegister, flagMask } = interrupt;
      if (registerValue & flagMask) {
        this.data[flagRegister] &= ~flagMask;
        this.clearInterrupt(interrupt);
      }
    }
    addClockEvent(callback, cycles) {
      const { clockEventPool } = this;
      cycles = this.cycles + Math.max(1, cycles);
      const maybeEntry = clockEventPool.pop();
      const entry = maybeEntry !== null && maybeEntry !== void 0 ? maybeEntry : { cycles, callback, next: null };
      entry.cycles = cycles;
      entry.callback = callback;
      let { nextClockEvent: clockEvent } = this;
      let lastItem = null;
      while (clockEvent && clockEvent.cycles < cycles) {
        lastItem = clockEvent;
        clockEvent = clockEvent.next;
      }
      if (lastItem) {
        lastItem.next = entry;
        entry.next = clockEvent;
      } else {
        this.nextClockEvent = entry;
        entry.next = clockEvent;
      }
      return callback;
    }
    updateClockEvent(callback, cycles) {
      if (this.clearClockEvent(callback)) {
        this.addClockEvent(callback, cycles);
        return true;
      }
      return false;
    }
    clearClockEvent(callback) {
      let { nextClockEvent: clockEvent } = this;
      if (!clockEvent) {
        return false;
      }
      const { clockEventPool } = this;
      let lastItem = null;
      while (clockEvent) {
        if (clockEvent.callback === callback) {
          if (lastItem) {
            lastItem.next = clockEvent.next;
          } else {
            this.nextClockEvent = clockEvent.next;
          }
          if (clockEventPool.length < 10) {
            clockEventPool.push(clockEvent);
          }
          return true;
        }
        lastItem = clockEvent;
        clockEvent = clockEvent.next;
      }
      return false;
    }
    tick() {
      const { nextClockEvent } = this;
      if (nextClockEvent && nextClockEvent.cycles <= this.cycles) {
        nextClockEvent.callback();
        this.nextClockEvent = nextClockEvent.next;
        if (this.clockEventPool.length < 10) {
          this.clockEventPool.push(nextClockEvent);
        }
      }
      const { nextInterrupt } = this;
      if (this.interruptsEnabled && nextInterrupt >= 0) {
        const interrupt = this.pendingInterrupts[nextInterrupt];
        avrInterrupt(this, interrupt.address);
        if (!interrupt.constant) {
          this.clearInterrupt(interrupt);
        }
      }
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/cpu/instruction.js
  function isTwoWordInstruction(opcode) {
    return (
      /* LDS */
      (opcode & 65039) === 36864 || /* STS */
      (opcode & 65039) === 37376 || /* CALL */
      (opcode & 65038) === 37902 || /* JMP */
      (opcode & 65038) === 37900
    );
  }
  function avrInstruction(cpu) {
    const opcode = cpu.progMem[cpu.pc];
    if ((opcode & 64512) === 7168) {
      const d = cpu.data[(opcode & 496) >> 4];
      const r = cpu.data[opcode & 15 | (opcode & 512) >> 5];
      const sum = d + r + (cpu.data[95] & 1);
      const R = sum & 255;
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 192;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= (R ^ r) & (d ^ R) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= sum & 256 ? 1 : 0;
      sreg |= 1 & (d & r | r & ~R | ~R & d) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 64512) === 3072) {
      const d = cpu.data[(opcode & 496) >> 4];
      const r = cpu.data[opcode & 15 | (opcode & 512) >> 5];
      const R = d + r & 255;
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 192;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= (R ^ r) & (R ^ d) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= d + r & 256 ? 1 : 0;
      sreg |= 1 & (d & r | r & ~R | ~R & d) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 65280) === 38400) {
      const addr = 2 * ((opcode & 48) >> 4) + 24;
      const value = cpu.dataView.getUint16(addr, true);
      const R = value + (opcode & 15 | (opcode & 192) >> 2) & 65535;
      cpu.dataView.setUint16(addr, R, true);
      let sreg = cpu.data[95] & 224;
      sreg |= R ? 0 : 2;
      sreg |= 32768 & R ? 4 : 0;
      sreg |= ~value & R & 32768 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= ~R & value & 32768 ? 1 : 0;
      cpu.data[95] = sreg;
      cpu.cycles++;
    } else if ((opcode & 64512) === 8192) {
      const R = cpu.data[(opcode & 496) >> 4] & cpu.data[opcode & 15 | (opcode & 512) >> 5];
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 225;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 61440) === 28672) {
      const R = cpu.data[((opcode & 240) >> 4) + 16] & (opcode & 15 | (opcode & 3840) >> 4);
      cpu.data[((opcode & 240) >> 4) + 16] = R;
      let sreg = cpu.data[95] & 225;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 65039) === 37893) {
      const value = cpu.data[(opcode & 496) >> 4];
      const R = value >>> 1 | 128 & value;
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 224;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= value & 1;
      sreg |= sreg >> 2 & 1 ^ sreg & 1 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 65423) === 38024) {
      cpu.data[95] &= ~(1 << ((opcode & 112) >> 4));
    } else if ((opcode & 65032) === 63488) {
      const b = opcode & 7;
      const d = (opcode & 496) >> 4;
      cpu.data[d] = ~(1 << b) & cpu.data[d] | (cpu.data[95] >> 6 & 1) << b;
    } else if ((opcode & 64512) === 62464) {
      if (!(cpu.data[95] & 1 << (opcode & 7))) {
        cpu.pc = cpu.pc + (((opcode & 504) >> 3) - (opcode & 512 ? 64 : 0));
        cpu.cycles++;
      }
    } else if ((opcode & 64512) === 61440) {
      if (cpu.data[95] & 1 << (opcode & 7)) {
        cpu.pc = cpu.pc + (((opcode & 504) >> 3) - (opcode & 512 ? 64 : 0));
        cpu.cycles++;
      }
    } else if ((opcode & 65423) === 37896) {
      cpu.data[95] |= 1 << ((opcode & 112) >> 4);
    } else if ((opcode & 65032) === 64e3) {
      const d = cpu.data[(opcode & 496) >> 4];
      const b = opcode & 7;
      cpu.data[95] = cpu.data[95] & 191 | (d >> b & 1 ? 64 : 0);
    } else if ((opcode & 65038) === 37902) {
      const k = cpu.progMem[cpu.pc + 1] | (opcode & 1) << 16 | (opcode & 496) << 13;
      const ret = cpu.pc + 2;
      const sp = cpu.dataView.getUint16(93, true);
      const { pc22Bits } = cpu;
      cpu.data[sp] = 255 & ret;
      cpu.data[sp - 1] = ret >> 8 & 255;
      if (pc22Bits) {
        cpu.data[sp - 2] = ret >> 16 & 255;
      }
      cpu.dataView.setUint16(93, sp - (pc22Bits ? 3 : 2), true);
      cpu.pc = k - 1;
      cpu.cycles += pc22Bits ? 4 : 3;
    } else if ((opcode & 65280) === 38912) {
      const A = opcode & 248;
      const b = opcode & 7;
      const R = cpu.readData((A >> 3) + 32);
      const mask = 1 << b;
      cpu.writeData((A >> 3) + 32, R & ~mask, mask);
    } else if ((opcode & 65039) === 37888) {
      const d = (opcode & 496) >> 4;
      const R = 255 - cpu.data[d];
      cpu.data[d] = R;
      let sreg = cpu.data[95] & 225 | 1;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 64512) === 5120) {
      const val1 = cpu.data[(opcode & 496) >> 4];
      const val2 = cpu.data[opcode & 15 | (opcode & 512) >> 5];
      const R = val1 - val2;
      let sreg = cpu.data[95] & 192;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= 0 !== ((val1 ^ val2) & (val1 ^ R) & 128) ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= val2 > val1 ? 1 : 0;
      sreg |= 1 & (~val1 & val2 | val2 & R | R & ~val1) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 64512) === 1024) {
      const arg1 = cpu.data[(opcode & 496) >> 4];
      const arg2 = cpu.data[opcode & 15 | (opcode & 512) >> 5];
      let sreg = cpu.data[95];
      const r = arg1 - arg2 - (sreg & 1);
      sreg = sreg & 192 | (!r && sreg >> 1 & 1 ? 2 : 0) | (arg2 + (sreg & 1) > arg1 ? 1 : 0);
      sreg |= 128 & r ? 4 : 0;
      sreg |= (arg1 ^ arg2) & (arg1 ^ r) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= 1 & (~arg1 & arg2 | arg2 & r | r & ~arg1) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 61440) === 12288) {
      const arg1 = cpu.data[((opcode & 240) >> 4) + 16];
      const arg2 = opcode & 15 | (opcode & 3840) >> 4;
      const r = arg1 - arg2;
      let sreg = cpu.data[95] & 192;
      sreg |= r ? 0 : 2;
      sreg |= 128 & r ? 4 : 0;
      sreg |= (arg1 ^ arg2) & (arg1 ^ r) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= arg2 > arg1 ? 1 : 0;
      sreg |= 1 & (~arg1 & arg2 | arg2 & r | r & ~arg1) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 64512) === 4096) {
      if (cpu.data[(opcode & 496) >> 4] === cpu.data[opcode & 15 | (opcode & 512) >> 5]) {
        const nextOpcode = cpu.progMem[cpu.pc + 1];
        const skipSize = isTwoWordInstruction(nextOpcode) ? 2 : 1;
        cpu.pc += skipSize;
        cpu.cycles += skipSize;
      }
    } else if ((opcode & 65039) === 37898) {
      const value = cpu.data[(opcode & 496) >> 4];
      const R = value - 1;
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 225;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= 128 === value ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if (opcode === 38169) {
      const retAddr = cpu.pc + 1;
      const sp = cpu.dataView.getUint16(93, true);
      const eind = cpu.data[92];
      cpu.data[sp] = retAddr & 255;
      cpu.data[sp - 1] = retAddr >> 8 & 255;
      cpu.data[sp - 2] = retAddr >> 16 & 255;
      cpu.dataView.setUint16(93, sp - 3, true);
      cpu.pc = (eind << 16 | cpu.dataView.getUint16(30, true)) - 1;
      cpu.cycles += 3;
    } else if (opcode === 37913) {
      const eind = cpu.data[92];
      cpu.pc = (eind << 16 | cpu.dataView.getUint16(30, true)) - 1;
      cpu.cycles++;
    } else if (opcode === 38360) {
      const rampz = cpu.data[91];
      cpu.data[0] = cpu.progBytes[rampz << 16 | cpu.dataView.getUint16(30, true)];
      cpu.cycles += 2;
    } else if ((opcode & 65039) === 36870) {
      const rampz = cpu.data[91];
      cpu.data[(opcode & 496) >> 4] = cpu.progBytes[rampz << 16 | cpu.dataView.getUint16(30, true)];
      cpu.cycles += 2;
    } else if ((opcode & 65039) === 36871) {
      const rampz = cpu.data[91];
      const i = cpu.dataView.getUint16(30, true);
      cpu.data[(opcode & 496) >> 4] = cpu.progBytes[rampz << 16 | i];
      cpu.dataView.setUint16(30, i + 1, true);
      if (i === 65535) {
        cpu.data[91] = (rampz + 1) % (cpu.progBytes.length >> 16);
      }
      cpu.cycles += 2;
    } else if ((opcode & 64512) === 9216) {
      const R = cpu.data[(opcode & 496) >> 4] ^ cpu.data[opcode & 15 | (opcode & 512) >> 5];
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 225;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 65416) === 776) {
      const v1 = cpu.data[((opcode & 112) >> 4) + 16];
      const v2 = cpu.data[(opcode & 7) + 16];
      const R = v1 * v2 << 1;
      cpu.dataView.setUint16(0, R, true);
      cpu.data[95] = cpu.data[95] & 252 | (65535 & R ? 0 : 2) | (v1 * v2 & 32768 ? 1 : 0);
      cpu.cycles++;
    } else if ((opcode & 65416) === 896) {
      const v1 = cpu.dataView.getInt8(((opcode & 112) >> 4) + 16);
      const v2 = cpu.dataView.getInt8((opcode & 7) + 16);
      const R = v1 * v2 << 1;
      cpu.dataView.setInt16(0, R, true);
      cpu.data[95] = cpu.data[95] & 252 | (65535 & R ? 0 : 2) | (v1 * v2 & 32768 ? 1 : 0);
      cpu.cycles++;
    } else if ((opcode & 65416) === 904) {
      const v1 = cpu.dataView.getInt8(((opcode & 112) >> 4) + 16);
      const v2 = cpu.data[(opcode & 7) + 16];
      const R = v1 * v2 << 1;
      cpu.dataView.setInt16(0, R, true);
      cpu.data[95] = cpu.data[95] & 252 | (65535 & R ? 2 : 0) | (v1 * v2 & 32768 ? 1 : 0);
      cpu.cycles++;
    } else if (opcode === 38153) {
      const retAddr = cpu.pc + 1;
      const sp = cpu.dataView.getUint16(93, true);
      const { pc22Bits } = cpu;
      cpu.data[sp] = retAddr & 255;
      cpu.data[sp - 1] = retAddr >> 8 & 255;
      if (pc22Bits) {
        cpu.data[sp - 2] = retAddr >> 16 & 255;
      }
      cpu.dataView.setUint16(93, sp - (pc22Bits ? 3 : 2), true);
      cpu.pc = cpu.dataView.getUint16(30, true) - 1;
      cpu.cycles += pc22Bits ? 3 : 2;
    } else if (opcode === 37897) {
      cpu.pc = cpu.dataView.getUint16(30, true) - 1;
      cpu.cycles++;
    } else if ((opcode & 63488) === 45056) {
      const i = cpu.readData((opcode & 15 | (opcode & 1536) >> 5) + 32);
      cpu.data[(opcode & 496) >> 4] = i;
    } else if ((opcode & 65039) === 37891) {
      const d = cpu.data[(opcode & 496) >> 4];
      const r = d + 1 & 255;
      cpu.data[(opcode & 496) >> 4] = r;
      let sreg = cpu.data[95] & 225;
      sreg |= r ? 0 : 2;
      sreg |= 128 & r ? 4 : 0;
      sreg |= 127 === d ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 65038) === 37900) {
      cpu.pc = (cpu.progMem[cpu.pc + 1] | (opcode & 1) << 16 | (opcode & 496) << 13) - 1;
      cpu.cycles += 2;
    } else if ((opcode & 65039) === 37382) {
      const r = (opcode & 496) >> 4;
      const clear = cpu.data[r];
      const value = cpu.readData(cpu.dataView.getUint16(30, true));
      cpu.writeData(cpu.dataView.getUint16(30, true), value & 255 - clear);
      cpu.data[r] = value;
    } else if ((opcode & 65039) === 37381) {
      const r = (opcode & 496) >> 4;
      const set = cpu.data[r];
      const value = cpu.readData(cpu.dataView.getUint16(30, true));
      cpu.writeData(cpu.dataView.getUint16(30, true), value | set);
      cpu.data[r] = value;
    } else if ((opcode & 65039) === 37383) {
      const r = cpu.data[(opcode & 496) >> 4];
      const R = cpu.readData(cpu.dataView.getUint16(30, true));
      cpu.writeData(cpu.dataView.getUint16(30, true), r ^ R);
      cpu.data[(opcode & 496) >> 4] = R;
    } else if ((opcode & 61440) === 57344) {
      cpu.data[((opcode & 240) >> 4) + 16] = opcode & 15 | (opcode & 3840) >> 4;
    } else if ((opcode & 65039) === 36864) {
      cpu.cycles++;
      const value = cpu.readData(cpu.progMem[cpu.pc + 1]);
      cpu.data[(opcode & 496) >> 4] = value;
      cpu.pc++;
    } else if ((opcode & 65039) === 36876) {
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(cpu.dataView.getUint16(26, true));
    } else if ((opcode & 65039) === 36877) {
      const x = cpu.dataView.getUint16(26, true);
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(x);
      cpu.dataView.setUint16(26, x + 1, true);
    } else if ((opcode & 65039) === 36878) {
      const x = cpu.dataView.getUint16(26, true) - 1;
      cpu.dataView.setUint16(26, x, true);
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(x);
    } else if ((opcode & 65039) === 32776) {
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(cpu.dataView.getUint16(28, true));
    } else if ((opcode & 65039) === 36873) {
      const y = cpu.dataView.getUint16(28, true);
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(y);
      cpu.dataView.setUint16(28, y + 1, true);
    } else if ((opcode & 65039) === 36874) {
      const y = cpu.dataView.getUint16(28, true) - 1;
      cpu.dataView.setUint16(28, y, true);
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(y);
    } else if ((opcode & 53768) === 32776 && opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8) {
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(cpu.dataView.getUint16(28, true) + (opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8));
    } else if ((opcode & 65039) === 32768) {
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(cpu.dataView.getUint16(30, true));
    } else if ((opcode & 65039) === 36865) {
      const z = cpu.dataView.getUint16(30, true);
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(z);
      cpu.dataView.setUint16(30, z + 1, true);
    } else if ((opcode & 65039) === 36866) {
      const z = cpu.dataView.getUint16(30, true) - 1;
      cpu.dataView.setUint16(30, z, true);
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(z);
    } else if ((opcode & 53768) === 32768 && opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8) {
      cpu.cycles++;
      cpu.data[(opcode & 496) >> 4] = cpu.readData(cpu.dataView.getUint16(30, true) + (opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8));
    } else if (opcode === 38344) {
      cpu.data[0] = cpu.progBytes[cpu.dataView.getUint16(30, true)];
      cpu.cycles += 2;
    } else if ((opcode & 65039) === 36868) {
      cpu.data[(opcode & 496) >> 4] = cpu.progBytes[cpu.dataView.getUint16(30, true)];
      cpu.cycles += 2;
    } else if ((opcode & 65039) === 36869) {
      const i = cpu.dataView.getUint16(30, true);
      cpu.data[(opcode & 496) >> 4] = cpu.progBytes[i];
      cpu.dataView.setUint16(30, i + 1, true);
      cpu.cycles += 2;
    } else if ((opcode & 65039) === 37894) {
      const value = cpu.data[(opcode & 496) >> 4];
      const R = value >>> 1;
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 224;
      sreg |= R ? 0 : 2;
      sreg |= value & 1;
      sreg |= sreg >> 2 & 1 ^ sreg & 1 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 64512) === 11264) {
      cpu.data[(opcode & 496) >> 4] = cpu.data[opcode & 15 | (opcode & 512) >> 5];
    } else if ((opcode & 65280) === 256) {
      const r2 = 2 * (opcode & 15);
      const d2 = 2 * ((opcode & 240) >> 4);
      cpu.data[d2] = cpu.data[r2];
      cpu.data[d2 + 1] = cpu.data[r2 + 1];
    } else if ((opcode & 64512) === 39936) {
      const R = cpu.data[(opcode & 496) >> 4] * cpu.data[opcode & 15 | (opcode & 512) >> 5];
      cpu.dataView.setUint16(0, R, true);
      cpu.data[95] = cpu.data[95] & 252 | (65535 & R ? 0 : 2) | (32768 & R ? 1 : 0);
      cpu.cycles++;
    } else if ((opcode & 65280) === 512) {
      const R = cpu.dataView.getInt8(((opcode & 240) >> 4) + 16) * cpu.dataView.getInt8((opcode & 15) + 16);
      cpu.dataView.setInt16(0, R, true);
      cpu.data[95] = cpu.data[95] & 252 | (65535 & R ? 0 : 2) | (32768 & R ? 1 : 0);
      cpu.cycles++;
    } else if ((opcode & 65416) === 768) {
      const R = cpu.dataView.getInt8(((opcode & 112) >> 4) + 16) * cpu.data[(opcode & 7) + 16];
      cpu.dataView.setInt16(0, R, true);
      cpu.data[95] = cpu.data[95] & 252 | (65535 & R ? 0 : 2) | (32768 & R ? 1 : 0);
      cpu.cycles++;
    } else if ((opcode & 65039) === 37889) {
      const d = (opcode & 496) >> 4;
      const value = cpu.data[d];
      const R = 0 - value;
      cpu.data[d] = R;
      let sreg = cpu.data[95] & 192;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= 128 === R ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= R ? 1 : 0;
      sreg |= 1 & (R | value) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if (opcode === 0) {
    } else if ((opcode & 64512) === 10240) {
      const R = cpu.data[(opcode & 496) >> 4] | cpu.data[opcode & 15 | (opcode & 512) >> 5];
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 225;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 61440) === 24576) {
      const R = cpu.data[((opcode & 240) >> 4) + 16] | (opcode & 15 | (opcode & 3840) >> 4);
      cpu.data[((opcode & 240) >> 4) + 16] = R;
      let sreg = cpu.data[95] & 225;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 63488) === 47104) {
      cpu.writeData((opcode & 15 | (opcode & 1536) >> 5) + 32, cpu.data[(opcode & 496) >> 4]);
    } else if ((opcode & 65039) === 36879) {
      const value = cpu.dataView.getUint16(93, true) + 1;
      cpu.dataView.setUint16(93, value, true);
      cpu.data[(opcode & 496) >> 4] = cpu.data[value];
      cpu.cycles++;
    } else if ((opcode & 65039) === 37391) {
      const value = cpu.dataView.getUint16(93, true);
      cpu.data[value] = cpu.data[(opcode & 496) >> 4];
      cpu.dataView.setUint16(93, value - 1, true);
      cpu.cycles++;
    } else if ((opcode & 61440) === 53248) {
      const k = (opcode & 2047) - (opcode & 2048 ? 2048 : 0);
      const retAddr = cpu.pc + 1;
      const sp = cpu.dataView.getUint16(93, true);
      const { pc22Bits } = cpu;
      cpu.data[sp] = 255 & retAddr;
      cpu.data[sp - 1] = retAddr >> 8 & 255;
      if (pc22Bits) {
        cpu.data[sp - 2] = retAddr >> 16 & 255;
      }
      cpu.dataView.setUint16(93, sp - (pc22Bits ? 3 : 2), true);
      cpu.pc += k;
      cpu.cycles += pc22Bits ? 3 : 2;
    } else if (opcode === 38152) {
      const { pc22Bits } = cpu;
      const i = cpu.dataView.getUint16(93, true) + (pc22Bits ? 3 : 2);
      cpu.dataView.setUint16(93, i, true);
      cpu.pc = (cpu.data[i - 1] << 8) + cpu.data[i] - 1;
      if (pc22Bits) {
        cpu.pc |= cpu.data[i - 2] << 16;
      }
      cpu.cycles += pc22Bits ? 4 : 3;
    } else if (opcode === 38168) {
      const { pc22Bits } = cpu;
      const i = cpu.dataView.getUint16(93, true) + (pc22Bits ? 3 : 2);
      cpu.dataView.setUint16(93, i, true);
      cpu.pc = (cpu.data[i - 1] << 8) + cpu.data[i] - 1;
      if (pc22Bits) {
        cpu.pc |= cpu.data[i - 2] << 16;
      }
      cpu.cycles += pc22Bits ? 4 : 3;
      cpu.data[95] |= 128;
    } else if ((opcode & 61440) === 49152) {
      cpu.pc = cpu.pc + ((opcode & 2047) - (opcode & 2048 ? 2048 : 0));
      cpu.cycles++;
    } else if ((opcode & 65039) === 37895) {
      const d = cpu.data[(opcode & 496) >> 4];
      const r = d >>> 1 | (cpu.data[95] & 1) << 7;
      cpu.data[(opcode & 496) >> 4] = r;
      let sreg = cpu.data[95] & 224;
      sreg |= r ? 0 : 2;
      sreg |= 128 & r ? 4 : 0;
      sreg |= 1 & d ? 1 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg & 1 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 64512) === 2048) {
      const val1 = cpu.data[(opcode & 496) >> 4];
      const val2 = cpu.data[opcode & 15 | (opcode & 512) >> 5];
      let sreg = cpu.data[95];
      const R = val1 - val2 - (sreg & 1);
      cpu.data[(opcode & 496) >> 4] = R;
      sreg = sreg & 192 | (!R && sreg >> 1 & 1 ? 2 : 0) | (val2 + (sreg & 1) > val1 ? 1 : 0);
      sreg |= 128 & R ? 4 : 0;
      sreg |= (val1 ^ val2) & (val1 ^ R) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= 1 & (~val1 & val2 | val2 & R | R & ~val1) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 61440) === 16384) {
      const val1 = cpu.data[((opcode & 240) >> 4) + 16];
      const val2 = opcode & 15 | (opcode & 3840) >> 4;
      let sreg = cpu.data[95];
      const R = val1 - val2 - (sreg & 1);
      cpu.data[((opcode & 240) >> 4) + 16] = R;
      sreg = sreg & 192 | (!R && sreg >> 1 & 1 ? 2 : 0) | (val2 + (sreg & 1) > val1 ? 1 : 0);
      sreg |= 128 & R ? 4 : 0;
      sreg |= (val1 ^ val2) & (val1 ^ R) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= 1 & (~val1 & val2 | val2 & R | R & ~val1) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 65280) === 39424) {
      const target = ((opcode & 248) >> 3) + 32;
      const mask = 1 << (opcode & 7);
      cpu.writeData(target, cpu.readData(target) | mask, mask);
      cpu.cycles++;
    } else if ((opcode & 65280) === 39168) {
      const value = cpu.readData(((opcode & 248) >> 3) + 32);
      if (!(value & 1 << (opcode & 7))) {
        const nextOpcode = cpu.progMem[cpu.pc + 1];
        const skipSize = isTwoWordInstruction(nextOpcode) ? 2 : 1;
        cpu.cycles += skipSize;
        cpu.pc += skipSize;
      }
    } else if ((opcode & 65280) === 39680) {
      const value = cpu.readData(((opcode & 248) >> 3) + 32);
      if (value & 1 << (opcode & 7)) {
        const nextOpcode = cpu.progMem[cpu.pc + 1];
        const skipSize = isTwoWordInstruction(nextOpcode) ? 2 : 1;
        cpu.cycles += skipSize;
        cpu.pc += skipSize;
      }
    } else if ((opcode & 65280) === 38656) {
      const i = 2 * ((opcode & 48) >> 4) + 24;
      const a = cpu.dataView.getUint16(i, true);
      const l = opcode & 15 | (opcode & 192) >> 2;
      const R = a - l;
      cpu.dataView.setUint16(i, R, true);
      let sreg = cpu.data[95] & 192;
      sreg |= R ? 0 : 2;
      sreg |= 32768 & R ? 4 : 0;
      sreg |= a & ~R & 32768 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= l > a ? 1 : 0;
      sreg |= 1 & (~a & l | l & R | R & ~a) ? 32 : 0;
      cpu.data[95] = sreg;
      cpu.cycles++;
    } else if ((opcode & 65032) === 64512) {
      if (!(cpu.data[(opcode & 496) >> 4] & 1 << (opcode & 7))) {
        const nextOpcode = cpu.progMem[cpu.pc + 1];
        const skipSize = isTwoWordInstruction(nextOpcode) ? 2 : 1;
        cpu.cycles += skipSize;
        cpu.pc += skipSize;
      }
    } else if ((opcode & 65032) === 65024) {
      if (cpu.data[(opcode & 496) >> 4] & 1 << (opcode & 7)) {
        const nextOpcode = cpu.progMem[cpu.pc + 1];
        const skipSize = isTwoWordInstruction(nextOpcode) ? 2 : 1;
        cpu.cycles += skipSize;
        cpu.pc += skipSize;
      }
    } else if (opcode === 38280) {
    } else if (opcode === 38376) {
    } else if (opcode === 38392) {
    } else if ((opcode & 65039) === 37376) {
      const value = cpu.data[(opcode & 496) >> 4];
      const addr = cpu.progMem[cpu.pc + 1];
      cpu.writeData(addr, value);
      cpu.pc++;
      cpu.cycles++;
    } else if ((opcode & 65039) === 37388) {
      cpu.writeData(cpu.dataView.getUint16(26, true), cpu.data[(opcode & 496) >> 4]);
      cpu.cycles++;
    } else if ((opcode & 65039) === 37389) {
      const x = cpu.dataView.getUint16(26, true);
      cpu.writeData(x, cpu.data[(opcode & 496) >> 4]);
      cpu.dataView.setUint16(26, x + 1, true);
      cpu.cycles++;
    } else if ((opcode & 65039) === 37390) {
      const i = cpu.data[(opcode & 496) >> 4];
      const x = cpu.dataView.getUint16(26, true) - 1;
      cpu.dataView.setUint16(26, x, true);
      cpu.writeData(x, i);
      cpu.cycles++;
    } else if ((opcode & 65039) === 33288) {
      cpu.writeData(cpu.dataView.getUint16(28, true), cpu.data[(opcode & 496) >> 4]);
      cpu.cycles++;
    } else if ((opcode & 65039) === 37385) {
      const i = cpu.data[(opcode & 496) >> 4];
      const y = cpu.dataView.getUint16(28, true);
      cpu.writeData(y, i);
      cpu.dataView.setUint16(28, y + 1, true);
      cpu.cycles++;
    } else if ((opcode & 65039) === 37386) {
      const i = cpu.data[(opcode & 496) >> 4];
      const y = cpu.dataView.getUint16(28, true) - 1;
      cpu.dataView.setUint16(28, y, true);
      cpu.writeData(y, i);
      cpu.cycles++;
    } else if ((opcode & 53768) === 33288 && opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8) {
      cpu.writeData(cpu.dataView.getUint16(28, true) + (opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8), cpu.data[(opcode & 496) >> 4]);
      cpu.cycles++;
    } else if ((opcode & 65039) === 33280) {
      cpu.writeData(cpu.dataView.getUint16(30, true), cpu.data[(opcode & 496) >> 4]);
      cpu.cycles++;
    } else if ((opcode & 65039) === 37377) {
      const z = cpu.dataView.getUint16(30, true);
      cpu.writeData(z, cpu.data[(opcode & 496) >> 4]);
      cpu.dataView.setUint16(30, z + 1, true);
      cpu.cycles++;
    } else if ((opcode & 65039) === 37378) {
      const i = cpu.data[(opcode & 496) >> 4];
      const z = cpu.dataView.getUint16(30, true) - 1;
      cpu.dataView.setUint16(30, z, true);
      cpu.writeData(z, i);
      cpu.cycles++;
    } else if ((opcode & 53768) === 33280 && opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8) {
      cpu.writeData(cpu.dataView.getUint16(30, true) + (opcode & 7 | (opcode & 3072) >> 7 | (opcode & 8192) >> 8), cpu.data[(opcode & 496) >> 4]);
      cpu.cycles++;
    } else if ((opcode & 64512) === 6144) {
      const val1 = cpu.data[(opcode & 496) >> 4];
      const val2 = cpu.data[opcode & 15 | (opcode & 512) >> 5];
      const R = val1 - val2;
      cpu.data[(opcode & 496) >> 4] = R;
      let sreg = cpu.data[95] & 192;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= (val1 ^ val2) & (val1 ^ R) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= val2 > val1 ? 1 : 0;
      sreg |= 1 & (~val1 & val2 | val2 & R | R & ~val1) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 61440) === 20480) {
      const val1 = cpu.data[((opcode & 240) >> 4) + 16];
      const val2 = opcode & 15 | (opcode & 3840) >> 4;
      const R = val1 - val2;
      cpu.data[((opcode & 240) >> 4) + 16] = R;
      let sreg = cpu.data[95] & 192;
      sreg |= R ? 0 : 2;
      sreg |= 128 & R ? 4 : 0;
      sreg |= (val1 ^ val2) & (val1 ^ R) & 128 ? 8 : 0;
      sreg |= sreg >> 2 & 1 ^ sreg >> 3 & 1 ? 16 : 0;
      sreg |= val2 > val1 ? 1 : 0;
      sreg |= 1 & (~val1 & val2 | val2 & R | R & ~val1) ? 32 : 0;
      cpu.data[95] = sreg;
    } else if ((opcode & 65039) === 37890) {
      const d = (opcode & 496) >> 4;
      const i = cpu.data[d];
      cpu.data[d] = (15 & i) << 4 | (240 & i) >>> 4;
    } else if (opcode === 38312) {
      cpu.onWatchdogReset();
    } else if ((opcode & 65039) === 37380) {
      const r = (opcode & 496) >> 4;
      const val1 = cpu.data[r];
      const val2 = cpu.data[cpu.dataView.getUint16(30, true)];
      cpu.data[cpu.dataView.getUint16(30, true)] = val1;
      cpu.data[r] = val2;
    }
    cpu.pc = (cpu.pc + 1) % cpu.progMem.length;
    cpu.cycles++;
  }

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/adc.js
  var ADCReference;
  (function(ADCReference2) {
    ADCReference2[ADCReference2["AVCC"] = 0] = "AVCC";
    ADCReference2[ADCReference2["AREF"] = 1] = "AREF";
    ADCReference2[ADCReference2["Internal1V1"] = 2] = "Internal1V1";
    ADCReference2[ADCReference2["Internal2V56"] = 3] = "Internal2V56";
    ADCReference2[ADCReference2["Reserved"] = 4] = "Reserved";
  })(ADCReference || (ADCReference = {}));
  var ADCMuxInputType;
  (function(ADCMuxInputType2) {
    ADCMuxInputType2[ADCMuxInputType2["SingleEnded"] = 0] = "SingleEnded";
    ADCMuxInputType2[ADCMuxInputType2["Differential"] = 1] = "Differential";
    ADCMuxInputType2[ADCMuxInputType2["Constant"] = 2] = "Constant";
    ADCMuxInputType2[ADCMuxInputType2["Temperature"] = 3] = "Temperature";
  })(ADCMuxInputType || (ADCMuxInputType = {}));
  var atmega328Channels = {
    0: { type: ADCMuxInputType.SingleEnded, channel: 0 },
    1: { type: ADCMuxInputType.SingleEnded, channel: 1 },
    2: { type: ADCMuxInputType.SingleEnded, channel: 2 },
    3: { type: ADCMuxInputType.SingleEnded, channel: 3 },
    4: { type: ADCMuxInputType.SingleEnded, channel: 4 },
    5: { type: ADCMuxInputType.SingleEnded, channel: 5 },
    6: { type: ADCMuxInputType.SingleEnded, channel: 6 },
    7: { type: ADCMuxInputType.SingleEnded, channel: 7 },
    8: { type: ADCMuxInputType.Temperature },
    14: { type: ADCMuxInputType.Constant, voltage: 1.1 },
    15: { type: ADCMuxInputType.Constant, voltage: 0 }
  };
  var fallbackMuxInput = {
    type: ADCMuxInputType.Constant,
    voltage: 0
  };
  var adcConfig = {
    ADMUX: 124,
    ADCSRA: 122,
    ADCSRB: 123,
    ADCL: 120,
    ADCH: 121,
    DIDR0: 126,
    adcInterrupt: 42,
    numChannels: 8,
    muxInputMask: 15,
    muxChannels: atmega328Channels,
    adcReferences: [
      ADCReference.AREF,
      ADCReference.AVCC,
      ADCReference.Reserved,
      ADCReference.Internal1V1
    ]
  };
  var ADPS_MASK = 7;
  var ADIE = 8;
  var ADIF = 16;
  var ADSC = 64;
  var ADEN = 128;
  var MUX_MASK = 31;
  var ADLAR = 32;
  var MUX5 = 8;
  var REFS2 = 8;
  var REFS_MASK = 3;
  var REFS_SHIFT = 6;
  var AVRADC = class {
    constructor(cpu, config) {
      this.cpu = cpu;
      this.config = config;
      this.channelValues = new Array(this.config.numChannels);
      this.avcc = 5;
      this.aref = 5;
      this.onADCRead = (input) => {
        var _a;
        let voltage = 0;
        switch (input.type) {
          case ADCMuxInputType.Constant:
            voltage = input.voltage;
            break;
          case ADCMuxInputType.SingleEnded:
            voltage = (_a = this.channelValues[input.channel]) !== null && _a !== void 0 ? _a : 0;
            break;
          case ADCMuxInputType.Differential:
            voltage = input.gain * ((this.channelValues[input.positiveChannel] || 0) - (this.channelValues[input.negativeChannel] || 0));
            break;
          case ADCMuxInputType.Temperature:
            voltage = 0.378125;
            break;
        }
        const rawValue = voltage / this.referenceVoltage * 1024;
        const result = Math.min(Math.max(Math.floor(rawValue), 0), 1023);
        this.cpu.addClockEvent(() => this.completeADCRead(result), this.sampleCycles);
      };
      this.converting = false;
      this.conversionCycles = 25;
      this.ADC = {
        address: this.config.adcInterrupt,
        flagRegister: this.config.ADCSRA,
        flagMask: ADIF,
        enableRegister: this.config.ADCSRA,
        enableMask: ADIE
      };
      cpu.writeHooks[config.ADCSRA] = (value, oldValue) => {
        var _a;
        if (value & ADEN && !(oldValue & ADEN)) {
          this.conversionCycles = 25;
        }
        cpu.data[config.ADCSRA] = value;
        cpu.updateInterruptEnable(this.ADC, value);
        if (!this.converting && value & ADSC) {
          if (!(value & ADEN)) {
            this.cpu.addClockEvent(() => this.completeADCRead(0), this.sampleCycles);
            return true;
          }
          let channel2 = this.cpu.data[this.config.ADMUX] & MUX_MASK;
          if (cpu.data[config.ADCSRB] & MUX5) {
            channel2 |= 32;
          }
          channel2 &= config.muxInputMask;
          const muxInput = (_a = config.muxChannels[channel2]) !== null && _a !== void 0 ? _a : fallbackMuxInput;
          this.converting = true;
          this.onADCRead(muxInput);
          return true;
        }
      };
    }
    completeADCRead(value) {
      const { ADCL, ADCH, ADMUX, ADCSRA } = this.config;
      this.converting = false;
      this.conversionCycles = 13;
      if (this.cpu.data[ADMUX] & ADLAR) {
        this.cpu.data[ADCL] = value << 6 & 255;
        this.cpu.data[ADCH] = value >> 2;
      } else {
        this.cpu.data[ADCL] = value & 255;
        this.cpu.data[ADCH] = value >> 8 & 3;
      }
      this.cpu.data[ADCSRA] &= ~ADSC;
      this.cpu.setInterruptFlag(this.ADC);
    }
    get prescaler() {
      const { ADCSRA } = this.config;
      const adcsra = this.cpu.data[ADCSRA];
      const adps = adcsra & ADPS_MASK;
      switch (adps) {
        case 0:
        case 1:
          return 2;
        case 2:
          return 4;
        case 3:
          return 8;
        case 4:
          return 16;
        case 5:
          return 32;
        case 6:
          return 64;
        case 7:
        default:
          return 128;
      }
    }
    get referenceVoltageType() {
      var _a;
      const { ADMUX, adcReferences } = this.config;
      let refs = this.cpu.data[ADMUX] >> REFS_SHIFT & REFS_MASK;
      if (adcReferences.length > 4 && this.cpu.data[ADMUX] & REFS2) {
        refs |= 4;
      }
      return (_a = adcReferences[refs]) !== null && _a !== void 0 ? _a : ADCReference.Reserved;
    }
    get referenceVoltage() {
      switch (this.referenceVoltageType) {
        case ADCReference.AVCC:
          return this.avcc;
        case ADCReference.AREF:
          return this.aref;
        case ADCReference.Internal1V1:
          return 1.1;
        case ADCReference.Internal2V56:
          return 2.56;
        default:
          return this.avcc;
      }
    }
    get sampleCycles() {
      return this.conversionCycles * this.prescaler;
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/eeprom.js
  var EEPROMMemoryBackend = class {
    constructor(size) {
      this.memory = new Uint8Array(size);
      this.memory.fill(255);
    }
    readMemory(addr) {
      return this.memory[addr];
    }
    writeMemory(addr, value) {
      this.memory[addr] &= value;
    }
    eraseMemory(addr) {
      this.memory[addr] = 255;
    }
  };
  var eepromConfig = {
    eepromReadyInterrupt: 44,
    EECR: 63,
    EEDR: 64,
    EEARL: 65,
    EEARH: 66,
    eraseCycles: 28800,
    // 1.8ms at 16MHz
    writeCycles: 28800
    // 1.8ms at 16MHz
  };
  var EERE = 1 << 0;
  var EEPE = 1 << 1;
  var EEMPE = 1 << 2;
  var EERIE = 1 << 3;
  var EEPM0 = 1 << 4;
  var EEPM1 = 1 << 5;
  var EECR_WRITE_MASK = EEPE | EEMPE | EERIE | EEPM0 | EEPM1;
  var AVREEPROM = class {
    constructor(cpu, backend, config = eepromConfig) {
      this.cpu = cpu;
      this.backend = backend;
      this.config = config;
      this.writeEnabledCycles = 0;
      this.writeCompleteCycles = 0;
      this.EER = {
        address: this.config.eepromReadyInterrupt,
        flagRegister: this.config.EECR,
        flagMask: EEPE,
        enableRegister: this.config.EECR,
        enableMask: EERIE,
        constant: true,
        inverseFlag: true
      };
      this.cpu.writeHooks[this.config.EECR] = (eecr) => {
        const { EEARH, EEARL, EECR, EEDR } = this.config;
        const addr = this.cpu.data[EEARH] << 8 | this.cpu.data[EEARL];
        this.cpu.data[EECR] = this.cpu.data[EECR] & ~EECR_WRITE_MASK | eecr & EECR_WRITE_MASK;
        this.cpu.updateInterruptEnable(this.EER, eecr);
        if (eecr & EERE) {
          this.cpu.clearInterrupt(this.EER);
        }
        if (eecr & EEMPE) {
          const eempeCycles = 4;
          this.writeEnabledCycles = this.cpu.cycles + eempeCycles;
          this.cpu.addClockEvent(() => {
            this.cpu.data[EECR] &= ~EEMPE;
          }, eempeCycles);
        }
        if (eecr & EERE) {
          this.cpu.data[EEDR] = this.backend.readMemory(addr);
          this.cpu.cycles += 4;
          return true;
        }
        if (eecr & EEPE) {
          if (this.cpu.cycles >= this.writeEnabledCycles) {
            this.cpu.data[EECR] &= ~EEPE;
            return true;
          }
          if (this.cpu.cycles < this.writeCompleteCycles) {
            return true;
          }
          const eedr = this.cpu.data[EEDR];
          this.writeCompleteCycles = this.cpu.cycles;
          if (!(eecr & EEPM1)) {
            this.backend.eraseMemory(addr);
            this.writeCompleteCycles += this.config.eraseCycles;
          }
          if (!(eecr & EEPM0)) {
            this.backend.writeMemory(addr, eedr);
            this.writeCompleteCycles += this.config.writeCycles;
          }
          this.cpu.data[EECR] |= EEPE;
          this.cpu.addClockEvent(() => {
            this.cpu.setInterruptFlag(this.EER);
          }, this.writeCompleteCycles - this.cpu.cycles);
          this.cpu.cycles += 2;
        }
        return true;
      };
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/gpio.js
  var INT0 = {
    EICR: 105,
    EIMSK: 61,
    EIFR: 60,
    index: 0,
    iscOffset: 0,
    interrupt: 2
  };
  var INT1 = {
    EICR: 105,
    EIMSK: 61,
    EIFR: 60,
    index: 1,
    iscOffset: 2,
    interrupt: 4
  };
  var PCINT0 = {
    PCIE: 0,
    PCICR: 104,
    PCIFR: 59,
    PCMSK: 107,
    pinChangeInterrupt: 6,
    mask: 255,
    offset: 0
  };
  var PCINT1 = {
    PCIE: 1,
    PCICR: 104,
    PCIFR: 59,
    PCMSK: 108,
    pinChangeInterrupt: 8,
    mask: 255,
    offset: 0
  };
  var PCINT2 = {
    PCIE: 2,
    PCICR: 104,
    PCIFR: 59,
    PCMSK: 109,
    pinChangeInterrupt: 10,
    mask: 255,
    offset: 0
  };
  var portAConfig = {
    PIN: 32,
    DDR: 33,
    PORT: 34,
    externalInterrupts: []
  };
  var portBConfig = {
    PIN: 35,
    DDR: 36,
    PORT: 37,
    // Interrupt settings
    pinChange: PCINT0,
    externalInterrupts: []
  };
  var portCConfig = {
    PIN: 38,
    DDR: 39,
    PORT: 40,
    // Interrupt settings
    pinChange: PCINT1,
    externalInterrupts: []
  };
  var portDConfig = {
    PIN: 41,
    DDR: 42,
    PORT: 43,
    // Interrupt settings
    pinChange: PCINT2,
    externalInterrupts: [null, null, INT0, INT1]
  };
  var portEConfig = {
    PIN: 44,
    DDR: 45,
    PORT: 46,
    externalInterrupts: []
  };
  var portFConfig = {
    PIN: 47,
    DDR: 48,
    PORT: 49,
    externalInterrupts: []
  };
  var portGConfig = {
    PIN: 50,
    DDR: 51,
    PORT: 52,
    externalInterrupts: []
  };
  var portHConfig = {
    PIN: 256,
    DDR: 257,
    PORT: 258,
    externalInterrupts: []
  };
  var portJConfig = {
    PIN: 259,
    DDR: 260,
    PORT: 261,
    externalInterrupts: []
  };
  var portKConfig = {
    PIN: 262,
    DDR: 263,
    PORT: 264,
    externalInterrupts: []
  };
  var portLConfig = {
    PIN: 265,
    DDR: 266,
    PORT: 267,
    externalInterrupts: []
  };
  var PinState;
  (function(PinState2) {
    PinState2[PinState2["Low"] = 0] = "Low";
    PinState2[PinState2["High"] = 1] = "High";
    PinState2[PinState2["Input"] = 2] = "Input";
    PinState2[PinState2["InputPullUp"] = 3] = "InputPullUp";
  })(PinState || (PinState = {}));
  var PinOverrideMode;
  (function(PinOverrideMode2) {
    PinOverrideMode2[PinOverrideMode2["None"] = 0] = "None";
    PinOverrideMode2[PinOverrideMode2["Enable"] = 1] = "Enable";
    PinOverrideMode2[PinOverrideMode2["Set"] = 2] = "Set";
    PinOverrideMode2[PinOverrideMode2["Clear"] = 3] = "Clear";
    PinOverrideMode2[PinOverrideMode2["Toggle"] = 4] = "Toggle";
  })(PinOverrideMode || (PinOverrideMode = {}));
  var InterruptMode;
  (function(InterruptMode2) {
    InterruptMode2[InterruptMode2["LowLevel"] = 0] = "LowLevel";
    InterruptMode2[InterruptMode2["Change"] = 1] = "Change";
    InterruptMode2[InterruptMode2["FallingEdge"] = 2] = "FallingEdge";
    InterruptMode2[InterruptMode2["RisingEdge"] = 3] = "RisingEdge";
  })(InterruptMode || (InterruptMode = {}));
  var AVRIOPort = class {
    constructor(cpu, portConfig) {
      var _a, _b, _c, _d;
      this.cpu = cpu;
      this.portConfig = portConfig;
      this.externalClockListeners = [];
      this.listeners = [];
      this.pinValue = 0;
      this.overrideMask = 255;
      this.overrideValue = 0;
      this.lastValue = 0;
      this.lastDdr = 0;
      this.lastPin = 0;
      this.openCollector = 0;
      cpu.gpioPorts.add(this);
      cpu.gpioByPort[portConfig.PORT] = this;
      cpu.writeHooks[portConfig.DDR] = (value) => {
        const portValue = cpu.data[portConfig.PORT];
        cpu.data[portConfig.DDR] = value;
        this.writeGpio(portValue, value);
        this.updatePinRegister(value);
        return true;
      };
      cpu.writeHooks[portConfig.PORT] = (value) => {
        const ddrMask = cpu.data[portConfig.DDR];
        cpu.data[portConfig.PORT] = value;
        this.writeGpio(value, ddrMask);
        this.updatePinRegister(ddrMask);
        return true;
      };
      cpu.writeHooks[portConfig.PIN] = (value, oldValue, addr, mask) => {
        const oldPortValue = cpu.data[portConfig.PORT];
        const ddrMask = cpu.data[portConfig.DDR];
        const portValue = oldPortValue ^ value & mask;
        cpu.data[portConfig.PORT] = portValue;
        this.writeGpio(portValue, ddrMask);
        this.updatePinRegister(ddrMask);
        return true;
      };
      const { externalInterrupts } = portConfig;
      this.externalInts = externalInterrupts.map((externalConfig) => externalConfig ? {
        address: externalConfig.interrupt,
        flagRegister: externalConfig.EIFR,
        flagMask: 1 << externalConfig.index,
        enableRegister: externalConfig.EIMSK,
        enableMask: 1 << externalConfig.index
      } : null);
      const EICR = new Set(externalInterrupts.map((item) => item === null || item === void 0 ? void 0 : item.EICR));
      for (const EICRx of EICR) {
        this.attachInterruptHook(EICRx || 0);
      }
      const EIMSK = (_b = (_a = externalInterrupts.find((item) => item && item.EIMSK)) === null || _a === void 0 ? void 0 : _a.EIMSK) !== null && _b !== void 0 ? _b : 0;
      this.attachInterruptHook(EIMSK, "mask");
      const EIFR = (_d = (_c = externalInterrupts.find((item) => item && item.EIFR)) === null || _c === void 0 ? void 0 : _c.EIFR) !== null && _d !== void 0 ? _d : 0;
      this.attachInterruptHook(EIFR, "flag");
      const { pinChange } = portConfig;
      this.PCINT = pinChange ? {
        address: pinChange.pinChangeInterrupt,
        flagRegister: pinChange.PCIFR,
        flagMask: 1 << pinChange.PCIE,
        enableRegister: pinChange.PCICR,
        enableMask: 1 << pinChange.PCIE
      } : null;
      if (pinChange) {
        const { PCIFR, PCMSK } = pinChange;
        cpu.writeHooks[PCIFR] = (value) => {
          for (const gpio of this.cpu.gpioPorts) {
            const { PCINT: PCINT3 } = gpio;
            if (PCINT3) {
              cpu.clearInterruptByFlag(PCINT3, value);
            }
          }
          return true;
        };
        cpu.writeHooks[PCMSK] = (value) => {
          cpu.data[PCMSK] = value;
          for (const gpio of this.cpu.gpioPorts) {
            const { PCINT: PCINT3 } = gpio;
            if (PCINT3) {
              cpu.updateInterruptEnable(PCINT3, value);
            }
          }
          return true;
        };
      }
    }
    addListener(listener) {
      this.listeners.push(listener);
    }
    removeListener(listener) {
      this.listeners = this.listeners.filter((l) => l !== listener);
    }
    /**
     * Get the state of a given GPIO pin
     *
     * @param index Pin index to return from 0 to 7
     * @returns PinState.Low or PinState.High if the pin is set to output, PinState.Input if the pin is set
     *   to input, and PinState.InputPullUp if the pin is set to input and the internal pull-up resistor has
     *   been enabled.
     */
    pinState(index) {
      const ddr = this.cpu.data[this.portConfig.DDR];
      const port = this.cpu.data[this.portConfig.PORT];
      const bitMask = 1 << index;
      const openState = port & bitMask ? PinState.InputPullUp : PinState.Input;
      const highValue = this.openCollector & bitMask ? openState : PinState.High;
      if (ddr & bitMask) {
        return this.lastValue & bitMask ? highValue : PinState.Low;
      } else {
        return openState;
      }
    }
    /**
     * Sets the input value for the given pin. This is the value that
     * will be returned when reading from the PIN register.
     */
    setPin(index, value) {
      const bitMask = 1 << index;
      this.pinValue &= ~bitMask;
      if (value) {
        this.pinValue |= bitMask;
      }
      this.updatePinRegister(this.cpu.data[this.portConfig.DDR]);
    }
    /**
     * Internal method - do not call this directly!
     * Used by the timer compare output units to override GPIO pins.
     */
    timerOverridePin(pin, mode) {
      const { cpu, portConfig } = this;
      const pinMask = 1 << pin;
      if (mode === PinOverrideMode.None) {
        this.overrideMask |= pinMask;
        this.overrideValue &= ~pinMask;
      } else {
        this.overrideMask &= ~pinMask;
        switch (mode) {
          case PinOverrideMode.Enable:
            this.overrideValue &= ~pinMask;
            this.overrideValue |= cpu.data[portConfig.PORT] & pinMask;
            break;
          case PinOverrideMode.Set:
            this.overrideValue |= pinMask;
            break;
          case PinOverrideMode.Clear:
            this.overrideValue &= ~pinMask;
            break;
          case PinOverrideMode.Toggle:
            this.overrideValue ^= pinMask;
            break;
        }
      }
      const ddrMask = cpu.data[portConfig.DDR];
      this.writeGpio(cpu.data[portConfig.PORT], ddrMask);
      this.updatePinRegister(ddrMask);
    }
    updatePinRegister(ddr) {
      var _a, _b;
      const newPin = this.pinValue & ~ddr | this.lastValue & ddr;
      this.cpu.data[this.portConfig.PIN] = newPin;
      if (this.lastPin !== newPin) {
        for (let index = 0; index < 8; index++) {
          if ((newPin & 1 << index) !== (this.lastPin & 1 << index)) {
            const value = !!(newPin & 1 << index);
            this.toggleInterrupt(index, value);
            (_b = (_a = this.externalClockListeners)[index]) === null || _b === void 0 ? void 0 : _b.call(_a, value);
          }
        }
        this.lastPin = newPin;
      }
    }
    toggleInterrupt(pin, risingEdge) {
      const { cpu, portConfig, externalInts, PCINT: PCINT3 } = this;
      const { externalInterrupts, pinChange } = portConfig;
      const externalConfig = externalInterrupts[pin];
      const external = externalInts[pin];
      if (external && externalConfig) {
        const { EIMSK, index, EICR, iscOffset } = externalConfig;
        if (cpu.data[EIMSK] & 1 << index) {
          const configuration = cpu.data[EICR] >> iscOffset & 3;
          let generateInterrupt = false;
          external.constant = false;
          switch (configuration) {
            case InterruptMode.LowLevel:
              generateInterrupt = !risingEdge;
              external.constant = true;
              break;
            case InterruptMode.Change:
              generateInterrupt = true;
              break;
            case InterruptMode.FallingEdge:
              generateInterrupt = !risingEdge;
              break;
            case InterruptMode.RisingEdge:
              generateInterrupt = risingEdge;
              break;
          }
          if (generateInterrupt) {
            cpu.setInterruptFlag(external);
          } else if (external.constant) {
            cpu.clearInterrupt(external, true);
          }
        }
      }
      if (pinChange && PCINT3 && pinChange.mask & 1 << pin) {
        const { PCMSK } = pinChange;
        if (cpu.data[PCMSK] & 1 << pin + pinChange.offset) {
          cpu.setInterruptFlag(PCINT3);
        }
      }
    }
    attachInterruptHook(register, registerType = "other") {
      if (!register) {
        return;
      }
      const { cpu } = this;
      cpu.writeHooks[register] = (value) => {
        if (registerType !== "flag") {
          cpu.data[register] = value;
        }
        for (const gpio of cpu.gpioPorts) {
          for (const external of gpio.externalInts) {
            if (external && registerType === "mask") {
              cpu.updateInterruptEnable(external, value);
            }
            if (external && !external.constant && registerType === "flag") {
              cpu.clearInterruptByFlag(external, value);
            }
          }
          gpio.checkExternalInterrupts();
        }
        return true;
      };
    }
    checkExternalInterrupts() {
      const { cpu } = this;
      const { externalInterrupts } = this.portConfig;
      for (let pin = 0; pin < 8; pin++) {
        const external = externalInterrupts[pin];
        if (!external) {
          continue;
        }
        const pinValue = !!(this.lastPin & 1 << pin);
        const { EIFR, EIMSK, index, EICR, iscOffset, interrupt } = external;
        if (!(cpu.data[EIMSK] & 1 << index) || pinValue) {
          continue;
        }
        const configuration = cpu.data[EICR] >> iscOffset & 3;
        if (configuration === InterruptMode.LowLevel) {
          cpu.queueInterrupt({
            address: interrupt,
            flagRegister: EIFR,
            flagMask: 1 << index,
            enableRegister: EIMSK,
            enableMask: 1 << index,
            constant: true
          });
        }
      }
    }
    writeGpio(value, ddr) {
      const newValue = (value & this.overrideMask | this.overrideValue) & ddr | value & ~ddr;
      const prevValue = this.lastValue;
      if (newValue !== prevValue || ddr !== this.lastDdr) {
        this.lastValue = newValue;
        this.lastDdr = ddr;
        for (const listener of this.listeners) {
          listener(newValue, prevValue);
        }
      }
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/spi.js
  var SPCR_SPIE = 128;
  var SPCR_SPE = 64;
  var SPCR_DORD = 32;
  var SPCR_MSTR = 16;
  var SPCR_CPOL = 8;
  var SPCR_CPHA = 4;
  var SPCR_SPR1 = 2;
  var SPCR_SPR0 = 1;
  var SPSR_SPR_MASK = SPCR_SPR1 | SPCR_SPR0;
  var SPSR_SPIF = 128;
  var SPSR_WCOL = 64;
  var SPSR_SPI2X = 1;
  var spiConfig = {
    spiInterrupt: 34,
    SPCR: 76,
    SPSR: 77,
    SPDR: 78
  };
  var bitsPerByte = 8;
  var AVRSPI = class {
    constructor(cpu, config, freqHz) {
      this.cpu = cpu;
      this.config = config;
      this.freqHz = freqHz;
      this.onTransfer = () => 0;
      this.onByte = (value) => {
        const valueIn = this.onTransfer(value);
        this.cpu.addClockEvent(() => this.completeTransfer(valueIn), this.transferCycles);
      };
      this.transmissionActive = false;
      this.SPI = {
        address: this.config.spiInterrupt,
        flagRegister: this.config.SPSR,
        flagMask: SPSR_SPIF,
        enableRegister: this.config.SPCR,
        enableMask: SPCR_SPIE
      };
      const { SPCR, SPSR, SPDR } = config;
      cpu.writeHooks[SPDR] = (value) => {
        if (!(cpu.data[SPCR] & SPCR_SPE)) {
          return;
        }
        if (this.transmissionActive) {
          cpu.data[SPSR] |= SPSR_WCOL;
          return true;
        }
        cpu.data[SPSR] &= ~SPSR_WCOL;
        this.cpu.clearInterrupt(this.SPI);
        this.transmissionActive = true;
        this.onByte(value);
        return true;
      };
      cpu.writeHooks[SPCR] = (value) => {
        this.cpu.updateInterruptEnable(this.SPI, value);
      };
      cpu.writeHooks[SPSR] = (value) => {
        this.cpu.data[SPSR] = value;
        this.cpu.clearInterruptByFlag(this.SPI, value);
      };
    }
    reset() {
      this.transmissionActive = false;
    }
    /**
     * Completes an SPI transaction. Call this method only from the `onByte` callback.
     *
     * @param receivedByte Byte read from the SPI MISO line.
     */
    completeTransfer(receivedByte) {
      const { SPDR } = this.config;
      this.cpu.data[SPDR] = receivedByte;
      this.cpu.setInterruptFlag(this.SPI);
      this.transmissionActive = false;
    }
    get isMaster() {
      return this.cpu.data[this.config.SPCR] & SPCR_MSTR ? true : false;
    }
    get dataOrder() {
      return this.cpu.data[this.config.SPCR] & SPCR_DORD ? "lsbFirst" : "msbFirst";
    }
    get spiMode() {
      const CPHA = this.cpu.data[this.config.SPCR] & SPCR_CPHA;
      const CPOL = this.cpu.data[this.config.SPCR] & SPCR_CPOL;
      return (CPHA ? 2 : 0) | (CPOL ? 1 : 0);
    }
    /**
     * The clock divider is only relevant for Master mode
     */
    get clockDivider() {
      const base = this.cpu.data[this.config.SPSR] & SPSR_SPI2X ? 2 : 4;
      switch (this.cpu.data[this.config.SPCR] & SPSR_SPR_MASK) {
        case 0:
          return base;
        case 1:
          return base * 4;
        case 2:
          return base * 16;
        case 3:
          return base * 32;
      }
      throw new Error("Invalid divider value!");
    }
    /** Number of cycles to complete a single byte SPI transaction */
    get transferCycles() {
      return this.clockDivider * bitsPerByte;
    }
    /**
     * The SPI freqeuncy is only relevant to Master mode.
     * In slave mode, the frequency can be as high as F(osc) / 4.
     */
    get spiFrequency() {
      return this.freqHz / this.clockDivider;
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/timer.js
  var timer01Dividers = {
    0: 0,
    1: 1,
    2: 8,
    3: 64,
    4: 256,
    5: 1024,
    6: 0,
    // External clock - see ExternalClockMode
    7: 0
    // Ditto
  };
  var ExternalClockMode;
  (function(ExternalClockMode2) {
    ExternalClockMode2[ExternalClockMode2["FallingEdge"] = 6] = "FallingEdge";
    ExternalClockMode2[ExternalClockMode2["RisingEdge"] = 7] = "RisingEdge";
  })(ExternalClockMode || (ExternalClockMode = {}));
  var defaultTimerBits = {
    // TIFR bits
    TOV: 1,
    OCFA: 2,
    OCFB: 4,
    OCFC: 0,
    // Unused
    // TIMSK bits
    TOIE: 1,
    OCIEA: 2,
    OCIEB: 4,
    OCIEC: 0
    // Unused
  };
  var timer0Config = Object.assign({ bits: 8, captureInterrupt: 0, compAInterrupt: 28, compBInterrupt: 30, compCInterrupt: 0, ovfInterrupt: 32, TIFR: 53, OCRA: 71, OCRB: 72, OCRC: 0, ICR: 0, TCNT: 70, TCCRA: 68, TCCRB: 69, TCCRC: 0, TIMSK: 110, dividers: timer01Dividers, compPortA: portDConfig.PORT, compPinA: 6, compPortB: portDConfig.PORT, compPinB: 5, compPortC: 0, compPinC: 0, externalClockPort: portDConfig.PORT, externalClockPin: 4 }, defaultTimerBits);
  var timer1Config = Object.assign({ bits: 16, captureInterrupt: 20, compAInterrupt: 22, compBInterrupt: 24, compCInterrupt: 0, ovfInterrupt: 26, TIFR: 54, OCRA: 136, OCRB: 138, OCRC: 0, ICR: 134, TCNT: 132, TCCRA: 128, TCCRB: 129, TCCRC: 130, TIMSK: 111, dividers: timer01Dividers, compPortA: portBConfig.PORT, compPinA: 1, compPortB: portBConfig.PORT, compPinB: 2, compPortC: 0, compPinC: 0, externalClockPort: portDConfig.PORT, externalClockPin: 5 }, defaultTimerBits);
  var timer2Config = Object.assign({ bits: 8, captureInterrupt: 0, compAInterrupt: 14, compBInterrupt: 16, compCInterrupt: 0, ovfInterrupt: 18, TIFR: 55, OCRA: 179, OCRB: 180, OCRC: 0, ICR: 0, TCNT: 178, TCCRA: 176, TCCRB: 177, TCCRC: 0, TIMSK: 112, dividers: {
    0: 0,
    1: 1,
    2: 8,
    3: 32,
    4: 64,
    5: 128,
    6: 256,
    7: 1024
  }, compPortA: portBConfig.PORT, compPinA: 3, compPortB: portDConfig.PORT, compPinB: 3, compPortC: 0, compPinC: 0, externalClockPort: 0, externalClockPin: 0 }, defaultTimerBits);
  var TimerMode;
  (function(TimerMode2) {
    TimerMode2[TimerMode2["Normal"] = 0] = "Normal";
    TimerMode2[TimerMode2["PWMPhaseCorrect"] = 1] = "PWMPhaseCorrect";
    TimerMode2[TimerMode2["CTC"] = 2] = "CTC";
    TimerMode2[TimerMode2["FastPWM"] = 3] = "FastPWM";
    TimerMode2[TimerMode2["PWMPhaseFrequencyCorrect"] = 4] = "PWMPhaseFrequencyCorrect";
    TimerMode2[TimerMode2["Reserved"] = 5] = "Reserved";
  })(TimerMode || (TimerMode = {}));
  var TOVUpdateMode;
  (function(TOVUpdateMode2) {
    TOVUpdateMode2[TOVUpdateMode2["Max"] = 0] = "Max";
    TOVUpdateMode2[TOVUpdateMode2["Top"] = 1] = "Top";
    TOVUpdateMode2[TOVUpdateMode2["Bottom"] = 2] = "Bottom";
  })(TOVUpdateMode || (TOVUpdateMode = {}));
  var OCRUpdateMode;
  (function(OCRUpdateMode2) {
    OCRUpdateMode2[OCRUpdateMode2["Immediate"] = 0] = "Immediate";
    OCRUpdateMode2[OCRUpdateMode2["Top"] = 1] = "Top";
    OCRUpdateMode2[OCRUpdateMode2["Bottom"] = 2] = "Bottom";
  })(OCRUpdateMode || (OCRUpdateMode = {}));
  var TopOCRA = 1;
  var TopICR = 2;
  var OCToggle = 1;
  var { Normal, PWMPhaseCorrect, CTC, FastPWM, Reserved, PWMPhaseFrequencyCorrect } = TimerMode;
  var wgmModes8Bit = [
    /*0*/
    [Normal, 255, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*1*/
    [PWMPhaseCorrect, 255, OCRUpdateMode.Top, TOVUpdateMode.Bottom, 0],
    /*2*/
    [CTC, TopOCRA, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*3*/
    [FastPWM, 255, OCRUpdateMode.Bottom, TOVUpdateMode.Max, 0],
    /*4*/
    [Reserved, 255, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*5*/
    [PWMPhaseCorrect, TopOCRA, OCRUpdateMode.Top, TOVUpdateMode.Bottom, OCToggle],
    /*6*/
    [Reserved, 255, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*7*/
    [FastPWM, TopOCRA, OCRUpdateMode.Bottom, TOVUpdateMode.Top, OCToggle]
  ];
  var wgmModes16Bit = [
    /*0 */
    [Normal, 65535, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*1 */
    [PWMPhaseCorrect, 255, OCRUpdateMode.Top, TOVUpdateMode.Bottom, 0],
    /*2 */
    [PWMPhaseCorrect, 511, OCRUpdateMode.Top, TOVUpdateMode.Bottom, 0],
    /*3 */
    [PWMPhaseCorrect, 1023, OCRUpdateMode.Top, TOVUpdateMode.Bottom, 0],
    /*4 */
    [CTC, TopOCRA, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*5 */
    [FastPWM, 255, OCRUpdateMode.Bottom, TOVUpdateMode.Top, 0],
    /*6 */
    [FastPWM, 511, OCRUpdateMode.Bottom, TOVUpdateMode.Top, 0],
    /*7 */
    [FastPWM, 1023, OCRUpdateMode.Bottom, TOVUpdateMode.Top, 0],
    /*8 */
    [PWMPhaseFrequencyCorrect, TopICR, OCRUpdateMode.Bottom, TOVUpdateMode.Bottom, 0],
    /*9 */
    [PWMPhaseFrequencyCorrect, TopOCRA, OCRUpdateMode.Bottom, TOVUpdateMode.Bottom, OCToggle],
    /*10*/
    [PWMPhaseCorrect, TopICR, OCRUpdateMode.Top, TOVUpdateMode.Bottom, 0],
    /*11*/
    [PWMPhaseCorrect, TopOCRA, OCRUpdateMode.Top, TOVUpdateMode.Bottom, OCToggle],
    /*12*/
    [CTC, TopICR, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*13*/
    [Reserved, 65535, OCRUpdateMode.Immediate, TOVUpdateMode.Max, 0],
    /*14*/
    [FastPWM, TopICR, OCRUpdateMode.Bottom, TOVUpdateMode.Top, OCToggle],
    /*15*/
    [FastPWM, TopOCRA, OCRUpdateMode.Bottom, TOVUpdateMode.Top, OCToggle]
  ];
  function compToOverride(comp) {
    switch (comp) {
      case 1:
        return PinOverrideMode.Toggle;
      case 2:
        return PinOverrideMode.Clear;
      case 3:
        return PinOverrideMode.Set;
      default:
        return PinOverrideMode.Enable;
    }
  }
  var FOCA = 1 << 7;
  var FOCB = 1 << 6;
  var FOCC = 1 << 5;
  var AVRTimer = class {
    constructor(cpu, config) {
      this.cpu = cpu;
      this.config = config;
      this.MAX = this.config.bits === 16 ? 65535 : 255;
      this.lastCycle = 0;
      this.ocrA = 0;
      this.nextOcrA = 0;
      this.ocrB = 0;
      this.nextOcrB = 0;
      this.hasOCRC = this.config.OCRC > 0;
      this.ocrC = 0;
      this.nextOcrC = 0;
      this.ocrUpdateMode = OCRUpdateMode.Immediate;
      this.tovUpdateMode = TOVUpdateMode.Max;
      this.icr = 0;
      this.tcnt = 0;
      this.tcntNext = 0;
      this.tcntUpdated = false;
      this.updateDivider = false;
      this.countingUp = true;
      this.divider = 0;
      this.externalClockRisingEdge = false;
      this.highByteTemp = 0;
      this.OVF = {
        address: this.config.ovfInterrupt,
        flagRegister: this.config.TIFR,
        flagMask: this.config.TOV,
        enableRegister: this.config.TIMSK,
        enableMask: this.config.TOIE
      };
      this.OCFA = {
        address: this.config.compAInterrupt,
        flagRegister: this.config.TIFR,
        flagMask: this.config.OCFA,
        enableRegister: this.config.TIMSK,
        enableMask: this.config.OCIEA
      };
      this.OCFB = {
        address: this.config.compBInterrupt,
        flagRegister: this.config.TIFR,
        flagMask: this.config.OCFB,
        enableRegister: this.config.TIMSK,
        enableMask: this.config.OCIEB
      };
      this.OCFC = {
        address: this.config.compCInterrupt,
        flagRegister: this.config.TIFR,
        flagMask: this.config.OCFC,
        enableRegister: this.config.TIMSK,
        enableMask: this.config.OCIEC
      };
      this.count = (reschedule = true, external = false) => {
        const { divider, lastCycle, cpu: cpu2 } = this;
        const { cycles } = cpu2;
        const delta = cycles - lastCycle;
        if (divider && delta >= divider || external) {
          const counterDelta = external ? 1 : Math.floor(delta / divider);
          this.lastCycle += counterDelta * divider;
          const val = this.tcnt;
          const { timerMode, TOP } = this;
          const phasePwm = timerMode === PWMPhaseCorrect || timerMode === PWMPhaseFrequencyCorrect;
          const newVal = phasePwm ? this.phasePwmCount(val, counterDelta) : (val + counterDelta) % (TOP + 1);
          const overflow = val + counterDelta > TOP;
          if (!this.tcntUpdated) {
            this.tcnt = newVal;
            if (!phasePwm) {
              this.timerUpdated(newVal, val);
            }
          }
          if (!phasePwm) {
            if (timerMode === FastPWM && overflow) {
              const { compA, compB } = this;
              if (compA) {
                this.updateCompPin(compA, "A", true);
              }
              if (compB) {
                this.updateCompPin(compB, "B", true);
              }
            }
            if (this.ocrUpdateMode == OCRUpdateMode.Bottom && overflow) {
              this.ocrA = this.nextOcrA;
              this.ocrB = this.nextOcrB;
              this.ocrC = this.nextOcrC;
            }
            if (overflow && (this.tovUpdateMode == TOVUpdateMode.Top || TOP === this.MAX)) {
              cpu2.setInterruptFlag(this.OVF);
            }
          }
        }
        if (this.tcntUpdated) {
          this.tcnt = this.tcntNext;
          this.tcntUpdated = false;
          if (this.tcnt === 0 && this.ocrUpdateMode === OCRUpdateMode.Bottom || this.tcnt === this.TOP && this.ocrUpdateMode === OCRUpdateMode.Top) {
            this.ocrA = this.nextOcrA;
            this.ocrB = this.nextOcrB;
            this.ocrC = this.nextOcrC;
          }
        }
        if (this.updateDivider) {
          const { CS } = this;
          const { externalClockPin } = this.config;
          const newDivider = this.config.dividers[CS];
          this.lastCycle = newDivider ? this.cpu.cycles : 0;
          this.updateDivider = false;
          this.divider = newDivider;
          if (this.config.externalClockPort && !this.externalClockPort) {
            this.externalClockPort = this.cpu.gpioByPort[this.config.externalClockPort];
          }
          if (this.externalClockPort) {
            this.externalClockPort.externalClockListeners[externalClockPin] = null;
          }
          if (newDivider) {
            cpu2.addClockEvent(this.count, this.lastCycle + newDivider - cpu2.cycles);
          } else if (this.externalClockPort && (CS === ExternalClockMode.FallingEdge || CS === ExternalClockMode.RisingEdge)) {
            this.externalClockPort.externalClockListeners[externalClockPin] = this.externalClockCallback;
            this.externalClockRisingEdge = CS === ExternalClockMode.RisingEdge;
          }
          return;
        }
        if (reschedule && divider) {
          cpu2.addClockEvent(this.count, this.lastCycle + divider - cpu2.cycles);
        }
      };
      this.externalClockCallback = (value) => {
        if (value === this.externalClockRisingEdge) {
          this.count(false, true);
        }
      };
      this.updateWGMConfig();
      this.cpu.readHooks[config.TCNT] = (addr) => {
        this.count(false);
        if (this.config.bits === 16) {
          this.cpu.data[addr + 1] = this.tcnt >> 8;
        }
        return this.cpu.data[addr] = this.tcnt & 255;
      };
      this.cpu.writeHooks[config.TCNT] = (value) => {
        this.tcntNext = this.highByteTemp << 8 | value;
        this.countingUp = true;
        this.tcntUpdated = true;
        this.cpu.updateClockEvent(this.count, 0);
        if (this.divider) {
          this.timerUpdated(this.tcntNext, this.tcntNext);
        }
      };
      this.cpu.writeHooks[config.OCRA] = (value) => {
        this.nextOcrA = this.highByteTemp << 8 | value;
        if (this.ocrUpdateMode === OCRUpdateMode.Immediate) {
          this.ocrA = this.nextOcrA;
        }
      };
      this.cpu.writeHooks[config.OCRB] = (value) => {
        this.nextOcrB = this.highByteTemp << 8 | value;
        if (this.ocrUpdateMode === OCRUpdateMode.Immediate) {
          this.ocrB = this.nextOcrB;
        }
      };
      if (this.hasOCRC) {
        this.cpu.writeHooks[config.OCRC] = (value) => {
          this.nextOcrC = this.highByteTemp << 8 | value;
          if (this.ocrUpdateMode === OCRUpdateMode.Immediate) {
            this.ocrC = this.nextOcrC;
          }
        };
      }
      if (this.config.bits === 16) {
        this.cpu.writeHooks[config.ICR] = (value) => {
          this.icr = this.highByteTemp << 8 | value;
        };
        const updateTempRegister = (value) => {
          this.highByteTemp = value;
        };
        const updateOCRHighRegister = (value, old, addr) => {
          this.highByteTemp = value & this.ocrMask >> 8;
          cpu.data[addr] = this.highByteTemp;
          return true;
        };
        this.cpu.writeHooks[config.TCNT + 1] = updateTempRegister;
        this.cpu.writeHooks[config.OCRA + 1] = updateOCRHighRegister;
        this.cpu.writeHooks[config.OCRB + 1] = updateOCRHighRegister;
        if (this.hasOCRC) {
          this.cpu.writeHooks[config.OCRC + 1] = updateOCRHighRegister;
        }
        this.cpu.writeHooks[config.ICR + 1] = updateTempRegister;
      }
      cpu.writeHooks[config.TCCRA] = (value) => {
        this.cpu.data[config.TCCRA] = value;
        this.updateWGMConfig();
        return true;
      };
      cpu.writeHooks[config.TCCRB] = (value) => {
        if (!config.TCCRC) {
          this.checkForceCompare(value);
          value &= ~(FOCA | FOCB);
        }
        this.cpu.data[config.TCCRB] = value;
        this.updateDivider = true;
        this.cpu.clearClockEvent(this.count);
        this.cpu.addClockEvent(this.count, 0);
        this.updateWGMConfig();
        return true;
      };
      if (config.TCCRC) {
        cpu.writeHooks[config.TCCRC] = (value) => {
          this.checkForceCompare(value);
        };
      }
      cpu.writeHooks[config.TIFR] = (value) => {
        this.cpu.data[config.TIFR] = value;
        this.cpu.clearInterruptByFlag(this.OVF, value);
        this.cpu.clearInterruptByFlag(this.OCFA, value);
        this.cpu.clearInterruptByFlag(this.OCFB, value);
        return true;
      };
      cpu.writeHooks[config.TIMSK] = (value) => {
        this.cpu.updateInterruptEnable(this.OVF, value);
        this.cpu.updateInterruptEnable(this.OCFA, value);
        this.cpu.updateInterruptEnable(this.OCFB, value);
      };
    }
    reset() {
      this.divider = 0;
      this.lastCycle = 0;
      this.ocrA = 0;
      this.nextOcrA = 0;
      this.ocrB = 0;
      this.nextOcrB = 0;
      this.ocrC = 0;
      this.nextOcrC = 0;
      this.icr = 0;
      this.tcnt = 0;
      this.tcntNext = 0;
      this.tcntUpdated = false;
      this.countingUp = false;
      this.updateDivider = true;
    }
    get TCCRA() {
      return this.cpu.data[this.config.TCCRA];
    }
    get TCCRB() {
      return this.cpu.data[this.config.TCCRB];
    }
    get TIMSK() {
      return this.cpu.data[this.config.TIMSK];
    }
    get CS() {
      return this.TCCRB & 7;
    }
    get WGM() {
      const mask = this.config.bits === 16 ? 24 : 8;
      return (this.TCCRB & mask) >> 1 | this.TCCRA & 3;
    }
    get TOP() {
      switch (this.topValue) {
        case TopOCRA:
          return this.ocrA;
        case TopICR:
          return this.icr;
        default:
          return this.topValue;
      }
    }
    get ocrMask() {
      switch (this.topValue) {
        case TopOCRA:
        case TopICR:
          return 65535;
        default:
          return this.topValue;
      }
    }
    /** Expose the raw value of TCNT, for use by the unit tests */
    get debugTCNT() {
      return this.tcnt;
    }
    updateWGMConfig() {
      const { config, WGM } = this;
      const wgmModes = config.bits === 16 ? wgmModes16Bit : wgmModes8Bit;
      const TCCRA = this.cpu.data[config.TCCRA];
      const [timerMode, topValue, ocrUpdateMode, tovUpdateMode, flags] = wgmModes[WGM];
      this.timerMode = timerMode;
      this.topValue = topValue;
      this.ocrUpdateMode = ocrUpdateMode;
      this.tovUpdateMode = tovUpdateMode;
      const pwmMode = timerMode === FastPWM || timerMode === PWMPhaseCorrect || timerMode === PWMPhaseFrequencyCorrect;
      const prevCompA = this.compA;
      this.compA = TCCRA >> 6 & 3;
      if (this.compA === 1 && pwmMode && !(flags & OCToggle)) {
        this.compA = 0;
      }
      if (!!prevCompA !== !!this.compA) {
        this.updateCompA(this.compA ? PinOverrideMode.Enable : PinOverrideMode.None);
      }
      const prevCompB = this.compB;
      this.compB = TCCRA >> 4 & 3;
      if (this.compB === 1 && pwmMode) {
        this.compB = 0;
      }
      if (!!prevCompB !== !!this.compB) {
        this.updateCompB(this.compB ? PinOverrideMode.Enable : PinOverrideMode.None);
      }
      if (this.hasOCRC) {
        const prevCompC = this.compC;
        this.compC = TCCRA >> 2 & 3;
        if (this.compC === 1 && pwmMode) {
          this.compC = 0;
        }
        if (!!prevCompC !== !!this.compC) {
          this.updateCompC(this.compC ? PinOverrideMode.Enable : PinOverrideMode.None);
        }
      }
    }
    phasePwmCount(value, delta) {
      const { ocrA, ocrB, ocrC, hasOCRC, TOP, MAX, tcntUpdated } = this;
      if (!value && !TOP) {
        delta = 0;
        if (this.ocrUpdateMode === OCRUpdateMode.Top) {
          this.ocrA = this.nextOcrA;
          this.ocrB = this.nextOcrB;
          this.ocrC = this.nextOcrC;
        }
      }
      while (delta > 0) {
        if (this.countingUp) {
          value++;
          if (value === TOP && !tcntUpdated) {
            this.countingUp = false;
            if (this.ocrUpdateMode === OCRUpdateMode.Top) {
              this.ocrA = this.nextOcrA;
              this.ocrB = this.nextOcrB;
              this.ocrC = this.nextOcrC;
            }
          }
        } else {
          value--;
          if (!value && !tcntUpdated) {
            this.countingUp = true;
            this.cpu.setInterruptFlag(this.OVF);
            if (this.ocrUpdateMode === OCRUpdateMode.Bottom) {
              this.ocrA = this.nextOcrA;
              this.ocrB = this.nextOcrB;
              this.ocrC = this.nextOcrC;
            }
          }
        }
        if (!tcntUpdated) {
          if (value === ocrA) {
            this.cpu.setInterruptFlag(this.OCFA);
            if (this.compA) {
              this.updateCompPin(this.compA, "A");
            }
          }
          if (value === ocrB) {
            this.cpu.setInterruptFlag(this.OCFB);
            if (this.compB) {
              this.updateCompPin(this.compB, "B");
            }
          }
          if (hasOCRC && value === ocrC) {
            this.cpu.setInterruptFlag(this.OCFC);
            if (this.compC) {
              this.updateCompPin(this.compC, "C");
            }
          }
        }
        delta--;
      }
      return value & MAX;
    }
    timerUpdated(value, prevValue) {
      const { ocrA, ocrB, ocrC, hasOCRC } = this;
      const overflow = prevValue > value;
      if ((prevValue < ocrA || overflow) && value >= ocrA || prevValue < ocrA && overflow) {
        this.cpu.setInterruptFlag(this.OCFA);
        if (this.compA) {
          this.updateCompPin(this.compA, "A");
        }
      }
      if ((prevValue < ocrB || overflow) && value >= ocrB || prevValue < ocrB && overflow) {
        this.cpu.setInterruptFlag(this.OCFB);
        if (this.compB) {
          this.updateCompPin(this.compB, "B");
        }
      }
      if (hasOCRC && ((prevValue < ocrC || overflow) && value >= ocrC || prevValue < ocrC && overflow)) {
        this.cpu.setInterruptFlag(this.OCFC);
        if (this.compC) {
          this.updateCompPin(this.compC, "C");
        }
      }
    }
    checkForceCompare(value) {
      if (this.timerMode == TimerMode.FastPWM || this.timerMode == TimerMode.PWMPhaseCorrect || this.timerMode == TimerMode.PWMPhaseFrequencyCorrect) {
        return;
      }
      if (value & FOCA) {
        this.updateCompPin(this.compA, "A");
      }
      if (value & FOCB) {
        this.updateCompPin(this.compB, "B");
      }
      if (this.config.compPortC && value & FOCC) {
        this.updateCompPin(this.compC, "C");
      }
    }
    updateCompPin(compValue, pinName, bottom = false) {
      let newValue = PinOverrideMode.None;
      const invertingMode = compValue === 3;
      const isSet = this.countingUp === invertingMode;
      switch (this.timerMode) {
        case Normal:
        case CTC:
          newValue = compToOverride(compValue);
          break;
        case FastPWM:
          if (compValue === 1) {
            newValue = bottom ? PinOverrideMode.None : PinOverrideMode.Toggle;
          } else {
            newValue = invertingMode !== bottom ? PinOverrideMode.Set : PinOverrideMode.Clear;
          }
          break;
        case PWMPhaseCorrect:
        case PWMPhaseFrequencyCorrect:
          if (compValue === 1) {
            newValue = PinOverrideMode.Toggle;
          } else {
            newValue = isSet ? PinOverrideMode.Set : PinOverrideMode.Clear;
          }
          break;
      }
      if (newValue !== PinOverrideMode.None) {
        if (pinName === "A") {
          this.updateCompA(newValue);
        } else if (pinName === "B") {
          this.updateCompB(newValue);
        } else {
          this.updateCompC(newValue);
        }
      }
    }
    updateCompA(value) {
      const { compPortA, compPinA } = this.config;
      const port = this.cpu.gpioByPort[compPortA];
      port === null || port === void 0 ? void 0 : port.timerOverridePin(compPinA, value);
    }
    updateCompB(value) {
      const { compPortB, compPinB } = this.config;
      const port = this.cpu.gpioByPort[compPortB];
      port === null || port === void 0 ? void 0 : port.timerOverridePin(compPinB, value);
    }
    updateCompC(value) {
      const { compPortC, compPinC } = this.config;
      const port = this.cpu.gpioByPort[compPortC];
      port === null || port === void 0 ? void 0 : port.timerOverridePin(compPinC, value);
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/timer-attiny.js
  var CTC1 = 1 << 7;
  var PWM1A = 1 << 6;
  var PWM1B_BIT = 1 << 6;
  var FOC1B = 1 << 3;
  var FOC1A = 1 << 2;
  var PSR1 = 1 << 1;
  var attinyTimer1Config = {
    TCCR1: 80,
    GTCCR: 76,
    TCNT1: 79,
    OCR1A: 78,
    OCR1B: 75,
    OCR1C: 77,
    TIFR: 88,
    TIMSK: 89,
    ovfInterrupt: 4,
    compAInterrupt: 3,
    compBInterrupt: 9,
    TOV1: 1 << 2,
    OCF1A: 1 << 6,
    OCF1B: 1 << 5,
    TOIE1: 1 << 2,
    OCIE1A: 1 << 6,
    OCIE1B: 1 << 5,
    compPortB: 56,
    compPinA: 1,
    // PB1
    compPinB: 4,
    // PB4
    dividers: {
      0: 0,
      1: 1,
      2: 2,
      3: 4,
      4: 8,
      5: 16,
      6: 32,
      7: 64,
      8: 128,
      9: 256,
      10: 512,
      11: 1024,
      12: 2048,
      13: 4096,
      14: 8192,
      15: 16384
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/twi.js
  var TWCR_TWINT = 128;
  var TWCR_TWEA = 64;
  var TWCR_TWSTA = 32;
  var TWCR_TWSTO = 16;
  var TWCR_TWEN = 4;
  var TWCR_TWIE = 1;
  var TWSR_TWS_MASK = 248;
  var TWSR_TWPS1 = 2;
  var TWSR_TWPS0 = 1;
  var TWSR_TWPS_MASK = TWSR_TWPS1 | TWSR_TWPS0;
  var STATUS_TWI_IDLE = 248;
  var STATUS_START = 8;
  var STATUS_REPEATED_START = 16;
  var STATUS_SLAW_ACK = 24;
  var STATUS_SLAW_NACK = 32;
  var STATUS_DATA_SENT_ACK = 40;
  var STATUS_DATA_SENT_NACK = 48;
  var STATUS_SLAR_ACK = 64;
  var STATUS_SLAR_NACK = 72;
  var STATUS_DATA_RECEIVED_ACK = 80;
  var STATUS_DATA_RECEIVED_NACK = 88;
  var twiConfig = {
    twiInterrupt: 48,
    TWBR: 184,
    TWSR: 185,
    TWAR: 186,
    TWDR: 187,
    TWCR: 188,
    TWAMR: 189
  };
  var NoopTWIEventHandler = class {
    constructor(twi) {
      this.twi = twi;
    }
    start() {
      this.twi.completeStart();
    }
    stop() {
      this.twi.completeStop();
    }
    connectToSlave() {
      this.twi.completeConnect(false);
    }
    writeByte() {
      this.twi.completeWrite(false);
    }
    readByte() {
      this.twi.completeRead(255);
    }
  };
  var AVRTWI = class {
    constructor(cpu, config, freqHz) {
      this.cpu = cpu;
      this.config = config;
      this.freqHz = freqHz;
      this.eventHandler = new NoopTWIEventHandler(this);
      this.busy = false;
      this.TWI = {
        address: this.config.twiInterrupt,
        flagRegister: this.config.TWCR,
        flagMask: TWCR_TWINT,
        enableRegister: this.config.TWCR,
        enableMask: TWCR_TWIE
      };
      this.updateStatus(STATUS_TWI_IDLE);
      this.cpu.writeHooks[config.TWCR] = (value) => {
        this.cpu.data[config.TWCR] = value;
        const clearInt = value & TWCR_TWINT;
        this.cpu.clearInterruptByFlag(this.TWI, value);
        this.cpu.updateInterruptEnable(this.TWI, value);
        const { status } = this;
        if (clearInt && value & TWCR_TWEN && !this.busy) {
          const twdrValue = this.cpu.data[this.config.TWDR];
          this.cpu.addClockEvent(() => {
            if (value & TWCR_TWSTA) {
              this.busy = true;
              this.eventHandler.start(status !== STATUS_TWI_IDLE);
            } else if (value & TWCR_TWSTO) {
              this.busy = true;
              this.eventHandler.stop();
            } else if (status === STATUS_START || status === STATUS_REPEATED_START) {
              this.busy = true;
              this.eventHandler.connectToSlave(twdrValue >> 1, twdrValue & 1 ? false : true);
            } else if (status === STATUS_SLAW_ACK || status === STATUS_DATA_SENT_ACK) {
              this.busy = true;
              this.eventHandler.writeByte(twdrValue);
            } else if (status === STATUS_SLAR_ACK || status === STATUS_DATA_RECEIVED_ACK) {
              this.busy = true;
              const ack = !!(value & TWCR_TWEA);
              this.eventHandler.readByte(ack);
            }
          }, 0);
          return true;
        }
      };
    }
    get prescaler() {
      switch (this.cpu.data[this.config.TWSR] & TWSR_TWPS_MASK) {
        case 0:
          return 1;
        case 1:
          return 4;
        case 2:
          return 16;
        case 3:
          return 64;
      }
      throw new Error("Invalid prescaler value!");
    }
    get sclFrequency() {
      return this.freqHz / (16 + 2 * this.cpu.data[this.config.TWBR] * this.prescaler);
    }
    completeStart() {
      this.busy = false;
      this.updateStatus(this.status === STATUS_TWI_IDLE ? STATUS_START : STATUS_REPEATED_START);
    }
    completeStop() {
      this.busy = false;
      this.cpu.data[this.config.TWCR] &= ~TWCR_TWSTO;
      this.updateStatus(STATUS_TWI_IDLE);
    }
    completeConnect(ack) {
      this.busy = false;
      if (this.cpu.data[this.config.TWDR] & 1) {
        this.updateStatus(ack ? STATUS_SLAR_ACK : STATUS_SLAR_NACK);
      } else {
        this.updateStatus(ack ? STATUS_SLAW_ACK : STATUS_SLAW_NACK);
      }
    }
    completeWrite(ack) {
      this.busy = false;
      this.updateStatus(ack ? STATUS_DATA_SENT_ACK : STATUS_DATA_SENT_NACK);
    }
    completeRead(value) {
      this.busy = false;
      const ack = !!(this.cpu.data[this.config.TWCR] & TWCR_TWEA);
      this.cpu.data[this.config.TWDR] = value;
      this.updateStatus(ack ? STATUS_DATA_RECEIVED_ACK : STATUS_DATA_RECEIVED_NACK);
    }
    get status() {
      return this.cpu.data[this.config.TWSR] & TWSR_TWS_MASK;
    }
    updateStatus(value) {
      const { TWSR } = this.config;
      this.cpu.data[TWSR] = this.cpu.data[TWSR] & ~TWSR_TWS_MASK | value;
      this.cpu.setInterruptFlag(this.TWI);
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/usart.js
  var usart0Config = {
    rxCompleteInterrupt: 36,
    dataRegisterEmptyInterrupt: 38,
    txCompleteInterrupt: 40,
    UCSRA: 192,
    UCSRB: 193,
    UCSRC: 194,
    UBRRL: 196,
    UBRRH: 197,
    UDR: 198
  };
  var UCSRA_RXC = 128;
  var UCSRA_TXC = 64;
  var UCSRA_UDRE = 32;
  var UCSRA_U2X = 2;
  var UCSRA_MPCM = 1;
  var UCSRA_CFG_MASK = UCSRA_U2X;
  var UCSRB_RXCIE = 128;
  var UCSRB_TXCIE = 64;
  var UCSRB_UDRIE = 32;
  var UCSRB_RXEN = 16;
  var UCSRB_TXEN = 8;
  var UCSRB_UCSZ2 = 4;
  var UCSRB_CFG_MASK = UCSRB_UCSZ2 | UCSRB_RXEN | UCSRB_TXEN;
  var UCSRC_UPM1 = 32;
  var UCSRC_UPM0 = 16;
  var UCSRC_USBS = 8;
  var UCSRC_UCSZ1 = 4;
  var UCSRC_UCSZ0 = 2;
  var rxMasks = {
    5: 31,
    6: 63,
    7: 127,
    8: 255,
    9: 255
  };
  var AVRUSART = class {
    constructor(cpu, config, freqHz) {
      this.cpu = cpu;
      this.config = config;
      this.freqHz = freqHz;
      this.onByteTransmit = null;
      this.onLineTransmit = null;
      this.onRxComplete = null;
      this.onConfigurationChange = null;
      this.rxBusyValue = false;
      this.rxByte = 0;
      this.lineBuffer = "";
      this.RXC = {
        address: this.config.rxCompleteInterrupt,
        flagRegister: this.config.UCSRA,
        flagMask: UCSRA_RXC,
        enableRegister: this.config.UCSRB,
        enableMask: UCSRB_RXCIE,
        constant: true
      };
      this.UDRE = {
        address: this.config.dataRegisterEmptyInterrupt,
        flagRegister: this.config.UCSRA,
        flagMask: UCSRA_UDRE,
        enableRegister: this.config.UCSRB,
        enableMask: UCSRB_UDRIE
      };
      this.TXC = {
        address: this.config.txCompleteInterrupt,
        flagRegister: this.config.UCSRA,
        flagMask: UCSRA_TXC,
        enableRegister: this.config.UCSRB,
        enableMask: UCSRB_TXCIE
      };
      this.reset();
      this.cpu.writeHooks[config.UCSRA] = (value, oldValue) => {
        var _a;
        cpu.data[config.UCSRA] = value & (UCSRA_MPCM | UCSRA_U2X);
        cpu.clearInterruptByFlag(this.TXC, value);
        if ((value & UCSRA_CFG_MASK) !== (oldValue & UCSRA_CFG_MASK)) {
          (_a = this.onConfigurationChange) === null || _a === void 0 ? void 0 : _a.call(this);
        }
        return true;
      };
      this.cpu.writeHooks[config.UCSRB] = (value, oldValue) => {
        var _a;
        cpu.updateInterruptEnable(this.RXC, value);
        cpu.updateInterruptEnable(this.UDRE, value);
        cpu.updateInterruptEnable(this.TXC, value);
        if (value & UCSRB_RXEN && oldValue & UCSRB_RXEN) {
          cpu.clearInterrupt(this.RXC);
        }
        if (value & UCSRB_TXEN && !(oldValue & UCSRB_TXEN)) {
          cpu.setInterruptFlag(this.UDRE);
        }
        cpu.data[config.UCSRB] = value;
        if ((value & UCSRB_CFG_MASK) !== (oldValue & UCSRB_CFG_MASK)) {
          (_a = this.onConfigurationChange) === null || _a === void 0 ? void 0 : _a.call(this);
        }
        return true;
      };
      this.cpu.writeHooks[config.UCSRC] = (value) => {
        var _a;
        cpu.data[config.UCSRC] = value;
        (_a = this.onConfigurationChange) === null || _a === void 0 ? void 0 : _a.call(this);
        return true;
      };
      this.cpu.readHooks[config.UDR] = () => {
        var _a;
        const mask = (_a = rxMasks[this.bitsPerChar]) !== null && _a !== void 0 ? _a : 255;
        const result = this.rxByte & mask;
        this.rxByte = 0;
        this.cpu.clearInterrupt(this.RXC);
        return result;
      };
      this.cpu.writeHooks[config.UDR] = (value) => {
        if (this.onByteTransmit) {
          this.onByteTransmit(value);
        }
        if (this.onLineTransmit) {
          const ch = String.fromCharCode(value);
          if (ch === "\n") {
            this.onLineTransmit(this.lineBuffer);
            this.lineBuffer = "";
          } else {
            this.lineBuffer += ch;
          }
        }
        this.cpu.addClockEvent(() => {
          cpu.setInterruptFlag(this.UDRE);
          cpu.setInterruptFlag(this.TXC);
        }, this.cyclesPerChar);
        this.cpu.clearInterrupt(this.TXC);
        this.cpu.clearInterrupt(this.UDRE);
      };
      this.cpu.writeHooks[config.UBRRH] = (value) => {
        var _a;
        this.cpu.data[config.UBRRH] = value;
        (_a = this.onConfigurationChange) === null || _a === void 0 ? void 0 : _a.call(this);
        return true;
      };
      this.cpu.writeHooks[config.UBRRL] = (value) => {
        var _a;
        this.cpu.data[config.UBRRL] = value;
        (_a = this.onConfigurationChange) === null || _a === void 0 ? void 0 : _a.call(this);
        return true;
      };
    }
    reset() {
      this.cpu.data[this.config.UCSRA] = UCSRA_UDRE;
      this.cpu.data[this.config.UCSRB] = 0;
      this.cpu.data[this.config.UCSRC] = UCSRC_UCSZ1 | UCSRC_UCSZ0;
      this.rxBusyValue = false;
      this.rxByte = 0;
      this.lineBuffer = "";
    }
    get rxBusy() {
      return this.rxBusyValue;
    }
    writeByte(value, immediate = false) {
      var _a;
      const { cpu } = this;
      if (this.rxBusyValue || !this.rxEnable) {
        return false;
      }
      if (immediate) {
        this.rxByte = value;
        cpu.setInterruptFlag(this.RXC);
        (_a = this.onRxComplete) === null || _a === void 0 ? void 0 : _a.call(this);
      } else {
        this.rxBusyValue = true;
        cpu.addClockEvent(() => {
          this.rxBusyValue = false;
          this.writeByte(value, true);
        }, this.cyclesPerChar);
        return true;
      }
    }
    get cyclesPerChar() {
      const symbolsPerChar = 1 + this.bitsPerChar + this.stopBits + (this.parityEnabled ? 1 : 0);
      return (this.UBRR + 1) * this.multiplier * symbolsPerChar;
    }
    get UBRR() {
      const { UBRRH, UBRRL } = this.config;
      return this.cpu.data[UBRRH] << 8 | this.cpu.data[UBRRL];
    }
    get multiplier() {
      return this.cpu.data[this.config.UCSRA] & UCSRA_U2X ? 8 : 16;
    }
    get rxEnable() {
      return !!(this.cpu.data[this.config.UCSRB] & UCSRB_RXEN);
    }
    get txEnable() {
      return !!(this.cpu.data[this.config.UCSRB] & UCSRB_TXEN);
    }
    get baudRate() {
      return Math.floor(this.freqHz / (this.multiplier * (1 + this.UBRR)));
    }
    get bitsPerChar() {
      const ucsz = (this.cpu.data[this.config.UCSRC] & (UCSRC_UCSZ1 | UCSRC_UCSZ0)) >> 1 | this.cpu.data[this.config.UCSRB] & UCSRB_UCSZ2;
      switch (ucsz) {
        case 0:
          return 5;
        case 1:
          return 6;
        case 2:
          return 7;
        case 3:
          return 8;
        default:
        // 4..6 are reserved
        case 7:
          return 9;
      }
    }
    get stopBits() {
      return this.cpu.data[this.config.UCSRC] & UCSRC_USBS ? 2 : 1;
    }
    get parityEnabled() {
      return this.cpu.data[this.config.UCSRC] & UCSRC_UPM1 ? true : false;
    }
    get parityOdd() {
      return this.cpu.data[this.config.UCSRC] & UCSRC_UPM0 ? true : false;
    }
  };

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/usi.js
  var USIDC = 1 << 4;
  var USIPF = 1 << 5;
  var USIOIF = 1 << 6;
  var USISIF = 1 << 7;
  var USITC = 1 << 0;
  var USICLK = 1 << 1;
  var USICS0 = 1 << 2;
  var USICS1 = 1 << 3;
  var USIWM0 = 1 << 4;
  var USIWM1 = 1 << 5;
  var USIOIE = 1 << 6;
  var USISIE = 1 << 7;

  // ../../00_5project_Final/02_brixel-editor_V2/12_simulator/node_modules/avr8js/dist/esm/peripherals/watchdog.js
  var WDTCSR_WDP3 = 32;
  var WDTCSR_WDE = 8;
  var WDTCSR_WDP2 = 4;
  var WDTCSR_WDP1 = 2;
  var WDTCSR_WDP0 = 1;
  var WDTCSR_WDP210 = WDTCSR_WDP2 | WDTCSR_WDP1 | WDTCSR_WDP0;
  var WDTCSR_PROTECT_MASK = WDTCSR_WDE | WDTCSR_WDP3 | WDTCSR_WDP210;

  // src/hex.js
  function loadIntelHex(text, target) {
    let base = 0;
    let bytes = 0;
    let maxAddress = 0;
    const lines = String(text).split(/\r?\n/);
    for (let n = 0; n < lines.length; n++) {
      const line = lines[n].trim();
      if (!line) continue;
      if (line[0] !== ":") throw new Error(`HEX ${n + 1}\uBC88\uC9F8 \uC904: ':' \uB85C \uC2DC\uC791\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4`);
      const len = parseInt(line.substr(1, 2), 16);
      const addr = parseInt(line.substr(3, 4), 16);
      const type = parseInt(line.substr(7, 2), 16);
      if (line.length < 11 + len * 2) throw new Error(`HEX ${n + 1}\uBC88\uC9F8 \uC904: \uAE38\uC774\uAC00 \uBAA8\uC790\uB78D\uB2C8\uB2E4`);
      let sum = 0;
      for (let i = 1; i < 11 + len * 2; i += 2) sum += parseInt(line.substr(i, 2), 16);
      if ((sum & 255) !== 0) throw new Error(`HEX ${n + 1}\uBC88\uC9F8 \uC904: \uCCB4\uD06C\uC12C \uC624\uB958`);
      if (type === 0) {
        const at = base + addr;
        if (at + len > target.length) throw new Error(`HEX \uC8FC\uC18C 0x${(at + len).toString(16)} \uAC00 \uD50C\uB798\uC2DC \uD06C\uAE30(0x${target.length.toString(16)})\uB97C \uB118\uC2B5\uB2C8\uB2E4 \u2014 \uBCF4\uB4DC \uC120\uD0DD\uC774 \uB9DE\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694`);
        for (let i = 0; i < len; i++) target[at + i] = parseInt(line.substr(9 + i * 2, 2), 16);
        bytes += len;
        if (at + len > maxAddress) maxAddress = at + len;
      } else if (type === 1) {
        break;
      } else if (type === 2) {
        base = parseInt(line.substr(9, 4), 16) << 4;
      } else if (type === 4) {
        base = parseInt(line.substr(9, 4), 16) << 16;
      }
    }
    if (bytes === 0) throw new Error("HEX \uC5D0 \uB370\uC774\uD130\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4");
    return { bytes, maxAddress };
  }

  // src/boards.js
  var ATMEGA328P_DIGITAL = [
    // [포트, 비트]
    ["D", 0],
    ["D", 1],
    ["D", 2],
    ["D", 3],
    ["D", 4],
    ["D", 5],
    ["D", 6],
    ["D", 7],
    // D0~D7
    ["B", 0],
    ["B", 1],
    ["B", 2],
    ["B", 3],
    ["B", 4],
    ["B", 5],
    // D8~D13
    ["C", 0],
    ["C", 1],
    ["C", 2],
    ["C", 3],
    ["C", 4],
    ["C", 5]
    // D14~D19 = A0~A5
  ];
  var ATMEGA2560_DIGITAL = [
    ["E", 0],
    ["E", 1],
    ["E", 4],
    ["E", 5],
    ["G", 5],
    ["E", 3],
    ["H", 3],
    ["H", 4],
    ["H", 5],
    ["H", 6],
    // 0~9
    ["B", 4],
    ["B", 5],
    ["B", 6],
    ["B", 7],
    ["J", 1],
    ["J", 0],
    ["H", 1],
    ["H", 0],
    ["D", 3],
    ["D", 2],
    // 10~19
    ["D", 1],
    ["D", 0],
    ["A", 0],
    ["A", 1],
    ["A", 2],
    ["A", 3],
    ["A", 4],
    ["A", 5],
    ["A", 6],
    ["A", 7],
    // 20~29
    ["C", 7],
    ["C", 6],
    ["C", 5],
    ["C", 4],
    ["C", 3],
    ["C", 2],
    ["C", 1],
    ["C", 0],
    ["D", 7],
    ["G", 2],
    // 30~39
    ["G", 1],
    ["G", 0],
    ["L", 7],
    ["L", 6],
    ["L", 5],
    ["L", 4],
    ["L", 3],
    ["L", 2],
    ["L", 1],
    ["L", 0],
    // 40~49
    ["B", 3],
    ["B", 2],
    ["B", 1],
    ["B", 0],
    // 50~53
    ["F", 0],
    ["F", 1],
    ["F", 2],
    ["F", 3],
    ["F", 4],
    ["F", 5],
    ["F", 6],
    ["F", 7],
    // 54~61 = A0~A7
    ["K", 0],
    ["K", 1],
    ["K", 2],
    ["K", 3],
    ["K", 4],
    ["K", 5],
    ["K", 6],
    ["K", 7]
    // 62~69 = A8~A15
  ];
  var range = (n) => Array.from({ length: n }, (_, i) => i);
  var ANALOG_NAMES = (n) => Object.fromEntries(range(n).map((i) => ["A" + i, i]));
  var MEGA_BASE = {
    mcu: "atmega2560",
    fCpu: 16e6,
    flashBytes: 262144,
    sramBytes: 8448,
    // avr8js 데이터 공간 = sramBytes + 0x100 → 0x2200(메가 레지스터는 0x1FF 까지, SRAM 0x200~0x21FF)
    digital: ATMEGA2560_DIGITAL,
    vref: 5
  };
  var BOARDS = {
    uno: {
      id: "uno",
      name: "Arduino Uno",
      mcu: "atmega328p",
      fCpu: 16e6,
      flashBytes: 32768,
      sramBytes: 2048,
      digital: ATMEGA328P_DIGITAL,
      analog: { A0: 0, A1: 1, A2: 2, A3: 3, A4: 4, A5: 5 },
      // 이름 → ADC 채널
      analogBase: 14,
      // 디지털 번호 14 = A0
      vref: 5,
      i2c: { sda: "A4", scl: "A5" }
    },
    nano: {
      id: "nano",
      name: "Arduino Nano",
      mcu: "atmega328p",
      fCpu: 16e6,
      flashBytes: 32768,
      sramBytes: 2048,
      digital: ATMEGA328P_DIGITAL,
      analog: { A0: 0, A1: 1, A2: 2, A3: 3, A4: 4, A5: 5, A6: 6, A7: 7 },
      analogBase: 14,
      vref: 5,
      i2c: { sda: "A4", scl: "A5" }
    },
    mega: {
      id: "mega",
      name: "Arduino Mega 2560",
      ...MEGA_BASE,
      analog: ANALOG_NAMES(16),
      analogBase: 54,
      i2c: { sda: "20", scl: "21" }
    },
    // 마이크로비트 V2 — 메가 2560 대역(위 머리말)
    microbit: {
      id: "microbit",
      name: "micro:bit V2 (\uBA54\uAC00 \uB300\uC5ED \uC2E4\uD589)",
      ...MEGA_BASE,
      analog: {},
      analogByPin: [0, 1, 2, 3, 4, 10],
      // analogRead 를 쓸 수 있는 마이크로비트 핀 → 같은 번호의 ADC 채널
      analogBase: null,
      pinPrefix: "P",
      // 'P12' 도 받는다
      speakerPin: 40,
      // 내장 스피커 = 대역 라이브러리가 소리를 내는 메가 핀(shim 의 PIN_SPEAKER 와 같게)
      i2c: { sda: "20", scl: "19" }
    },
    // 🆕 ESP32 계열(2026-12-03) — 메가 대역. GPIO N = 메가 핀 N(0~53 — S3 의 48 까지 들어간다).
    //   analogRead 는 메가 ADC 가 아니라 대역 헤더가 «가상 ADC»(devices/proxy-io.js)로 읽는다 — 핀마다 12비트(0~4095), 어느 GPIO 든.
    esp32: {
      id: "esp32",
      name: "ESP32 (\uBA54\uAC00 \uB300\uC5ED \uC2E4\uD589)",
      ...MEGA_BASE,
      analog: {},
      analogBase: null,
      virtualAnalog: true,
      // setAnalogVoltage(핀) = 그 GPIO 의 전압(가상 ADC 가 읽는다)
      i2c: { sda: "21", scl: "22" }
    },
    // 🆕 피코·피코 W(2026-12-03 — 주인님 «피코도») — 메가 대역. GP N = 메가 핀 N(0~28). analogRead = 가상 ADC(10비트 — 대역 헤더 BXSIM_ADC_BITS 10).
    //   아날로그 입력 핀 = GP26·27·28(A0~A2). 그림 = 써킷콘픽 board-015 피코 파이 실드.
    pico: {
      id: "pico",
      name: "Raspberry Pi Pico (\uBA54\uAC00 \uB300\uC5ED \uC2E4\uD589)",
      ...MEGA_BASE,
      analog: {},
      analogBase: null,
      virtualAnalog: true,
      i2c: { sda: "4", scl: "5" }
    }
  };
  function digitalIndex(board, pin) {
    if (typeof pin === "number") return pin;
    const s = String(pin).trim().toUpperCase();
    if (/^\d+$/.test(s)) return Number(s);
    if (/^[DP]\d+$/.test(s)) return Number(s.slice(1));
    if (/^A\d+$/.test(s)) {
      const n = Number(s.slice(1));
      if (board.analogBase === null || board.analogBase === void 0) return -1;
      const d = board.analogBase + n;
      return d < board.digital.length ? d : -1;
    }
    throw new Error(`\uC54C \uC218 \uC5C6\uB294 \uD540 \uC774\uB984: ${pin}`);
  }
  function analogChannel(board, pin) {
    if (board.virtualAnalog) {
      const n = digitalIndex(board, pin);
      return n >= 0 && n < board.digital.length ? n : -1;
    }
    if (board.analogByPin) {
      const n = typeof pin === "number" ? pin : Number(String(pin).trim().toUpperCase().replace(/^P/, ""));
      return board.analogByPin.includes(n) ? n : -1;
    }
    if (typeof pin === "number") {
      const n = Object.keys(board.analog).length;
      return pin >= board.analogBase && pin < board.analogBase + n ? pin - board.analogBase : -1;
    }
    const s = String(pin).trim().toUpperCase();
    if (s in board.analog) return board.analog[s];
    if (/^\d+$/.test(s)) return analogChannel(board, Number(s));
    return -1;
  }

  // src/mcu.js
  var ATMEGA328P = {
    id: "atmega328p",
    ports: { B: portBConfig, C: portCConfig, D: portDConfig },
    timers: [timer0Config, timer1Config, timer2Config],
    adc: { ...adcConfig, muxChannels: atmega328Channels },
    usart: usart0Config,
    twi: twiConfig,
    spi: spiConfig,
    eeprom: eepromConfig,
    eepromBytes: 1024
  };
  var v = (n) => (n - 1) * 2;
  var EXT = (index, EICR, iscOffset, vec) => ({ EICR, EIMSK: 61, EIFR: 60, index, iscOffset, interrupt: v(vec) });
  var PCINT = (n, PCMSK, vec) => ({ PCIE: n, PCICR: 104, PCIFR: 59, PCMSK, pinChangeInterrupt: v(vec), mask: 255, offset: 0 });
  var MEGA_PORTS = {
    A: portAConfig,
    B: { ...portBConfig, pinChange: PCINT(0, 107, 10) },
    // PCINT0~7 = PB0~7 (핀 10~13·50~53)
    C: { ...portCConfig, pinChange: void 0 },
    D: {
      ...portDConfig,
      pinChange: void 0,
      // INT0~3 = PD0~3 (핀 21·20·19·18)
      externalInterrupts: [EXT(0, 105, 0, 2), EXT(1, 105, 2, 3), EXT(2, 105, 4, 4), EXT(3, 105, 6, 5)]
    },
    E: {
      ...portEConfig,
      // INT4~7 = PE4~7 (핀 2·3 = INT4·INT5)
      externalInterrupts: [null, null, null, null, EXT(4, 106, 0, 6), EXT(5, 106, 2, 7), EXT(6, 106, 4, 8), EXT(7, 106, 6, 9)]
    },
    F: portFConfig,
    G: portGConfig,
    H: portHConfig,
    J: portJConfig,
    K: { ...portKConfig, pinChange: PCINT(2, 109, 12) },
    // PCINT16~23 = PK0~7 (A8~A15)
    L: portLConfig
  };
  var P = (cfg) => cfg.PORT;
  var T16 = (base, TIMSK, TIFR, capt, compA, compB, compC, ovf, oc, clk) => ({
    ...timer1Config,
    TCCRA: base,
    TCCRB: base + 1,
    TCCRC: base + 2,
    TCNT: base + 4,
    ICR: base + 6,
    OCRA: base + 8,
    OCRB: base + 10,
    OCRC: base + 12,
    TIMSK,
    TIFR,
    captureInterrupt: v(capt),
    compAInterrupt: v(compA),
    compBInterrupt: v(compB),
    compCInterrupt: v(compC),
    ovfInterrupt: v(ovf),
    compPortA: P(oc[0][0]),
    compPinA: oc[0][1],
    compPortB: P(oc[1][0]),
    compPinB: oc[1][1],
    compPortC: P(oc[2][0]),
    compPinC: oc[2][1],
    externalClockPort: P(clk[0]),
    externalClockPin: clk[1]
  });
  var MEGA_TIMERS = [
    // 타이머0(8비트): OC0A = PB7(핀 13) · OC0B = PG5(핀 4) · millis()
    {
      ...timer0Config,
      compAInterrupt: v(22),
      compBInterrupt: v(23),
      ovfInterrupt: v(24),
      compPortA: P(portBConfig),
      compPinA: 7,
      compPortB: P(portGConfig),
      compPinB: 5,
      externalClockPort: P(portDConfig),
      externalClockPin: 7
    },
    // 타이머1(16비트): OC1A·B·C = PB5·6·7(핀 11·12·13)
    T16(128, 111, 54, 17, 18, 19, 20, 21, [[portBConfig, 5], [portBConfig, 6], [portBConfig, 7]], [portDConfig, 6]),
    // 타이머2(8비트): OC2A = PB4(핀 10) · OC2B = PH6(핀 9) · tone()
    {
      ...timer2Config,
      compAInterrupt: v(14),
      compBInterrupt: v(15),
      ovfInterrupt: v(16),
      compPortA: P(portBConfig),
      compPinA: 4,
      compPortB: P(portHConfig),
      compPinB: 6
    },
    // 타이머3: OC3A·B·C = PE3·4·5(핀 5·2·3)
    T16(144, 113, 56, 32, 33, 34, 35, 36, [[portEConfig, 3], [portEConfig, 4], [portEConfig, 5]], [portEConfig, 6]),
    // 타이머4: OC4A·B·C = PH3·4·5(핀 6·7·8)
    T16(160, 114, 57, 42, 43, 44, 45, 46, [[portHConfig, 3], [portHConfig, 4], [portHConfig, 5]], [portHConfig, 7]),
    // 타이머5: OC5A·B·C = PL3·4·5(핀 46·45·44) · 메가의 Servo 라이브러리가 먼저 쓴다
    T16(288, 115, 58, 47, 48, 49, 50, 51, [[portLConfig, 3], [portLConfig, 4], [portLConfig, 5]], [portLConfig, 2])
  ];
  var MEGA_ADC_CHANNELS = { 30: { type: ADCMuxInputType.Constant, voltage: 1.1 }, 31: { type: ADCMuxInputType.Constant, voltage: 0 } };
  for (let i = 0; i < 8; i++) {
    MEGA_ADC_CHANNELS[i] = { type: ADCMuxInputType.SingleEnded, channel: i };
    MEGA_ADC_CHANNELS[32 + i] = { type: ADCMuxInputType.SingleEnded, channel: 8 + i };
  }
  var ATMEGA2560 = {
    id: "atmega2560",
    ports: MEGA_PORTS,
    timers: MEGA_TIMERS,
    adc: { ...adcConfig, adcInterrupt: v(30), numChannels: 16, muxInputMask: 63, muxChannels: MEGA_ADC_CHANNELS },
    usart: { ...usart0Config, rxCompleteInterrupt: v(26), dataRegisterEmptyInterrupt: v(27), txCompleteInterrupt: v(28) },
    twi: { ...twiConfig, twiInterrupt: v(40) },
    spi: { ...spiConfig, spiInterrupt: v(25) },
    eeprom: { ...eepromConfig, eepromReadyInterrupt: v(31) },
    eepromBytes: 4096
  };
  var MCUS = { atmega328p: ATMEGA328P, atmega2560: ATMEGA2560 };

  // src/avr-runtime.js
  var STATE_NAME = {
    [PinState.Low]: "low",
    [PinState.High]: "high",
    [PinState.Input]: "input",
    [PinState.InputPullUp]: "input_pullup"
  };
  var AvrRuntime = class {
    /** @param {keyof typeof BOARDS} boardId */
    constructor(boardId = "uno") {
      const board = BOARDS[boardId];
      if (!board) throw new Error(`\uC2DC\uBBAC\uB808\uC774\uC158\uC744 \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uBCF4\uB4DC: ${boardId}`);
      this.board = board;
      this.mcu = MCUS[board.mcu];
      if (!this.mcu) throw new Error(`\uCE69 \uC124\uC815\uC774 \uC5C6\uC2B5\uB2C8\uB2E4: ${board.mcu}`);
      this.fCpu = board.fCpu;
      this._pinListeners = /* @__PURE__ */ new Set();
      this._lineListeners = /* @__PURE__ */ new Set();
      this._serialByteListeners = /* @__PURE__ */ new Set();
      this._serialLineListeners = /* @__PURE__ */ new Set();
      this._i2cDevices = /* @__PURE__ */ new Map();
      this._digitalInputs = /* @__PURE__ */ new Map();
      this._analogVolts = /* @__PURE__ */ new Map();
      this._memoryDevices = [];
      this.dutyOverride = /* @__PURE__ */ new Map();
      this.loaded = false;
    }
    /** HEX 를 적재하고 처음부터 다시 시작한다(리셋). */
    load(hexText) {
      const board = this.board;
      const cpu = new CPU(new Uint16Array(board.flashBytes / 2), board.sramBytes);
      const info = loadIntelHex(hexText, cpu.progBytes);
      this.cpu = cpu;
      this.programBytes = info.bytes;
      this._hexText = hexText;
      const mcu = this.mcu;
      this.ports = {};
      for (const name of Object.keys(mcu.ports)) this.ports[name] = new AVRIOPort(cpu, mcu.ports[name]);
      this.timers = mcu.timers.map((cfg) => new AVRTimer(cpu, cfg));
      this.adc = new AVRADC(cpu, mcu.adc);
      this.usart = new AVRUSART(cpu, mcu.usart, board.fCpu);
      this.twi = new AVRTWI(cpu, mcu.twi, board.fCpu);
      this.spi = new AVRSPI(cpu, mcu.spi, board.fCpu);
      this.eeprom = new AVREEPROM(cpu, new EEPROMMemoryBackend(mcu.eepromBytes), mcu.eeprom);
      this.dutyOverride.clear();
      for (const dev of this._memoryDevices) dev.install(cpu, this);
      this._wirePins();
      this._wireSerial();
      this._wireI2C();
      for (const [pin, high] of this._digitalInputs) this._applyDigitalInput(pin, high);
      if (!board.virtualAnalog) for (const [ch, v2] of this._analogVolts) this.adc.channelValues[ch] = v2;
      for (const dev of this._i2cDevices.values()) if (dev.reset) dev.reset();
      this.loaded = true;
      return info;
    }
    /** 같은 HEX 로 처음부터 */
    reset() {
      if (this._hexText) this.load(this._hexText);
    }
    /**
     * us 마이크로초(모의 시간) 뒤에 fn 을 부른다 — avr8js 시계 사건. 센서 모델이 응답 펄스를 낼 때 쓴다(초음파 ECHO · DHT 비트).
     * 다시 적재(리셋)하면 CPU 가 새로 만들어져 걸어 둔 사건은 사라진다.
     */
    after(us, fn) {
      if (!this.cpu) return;
      this.cpu.addClockEvent(fn, Math.max(1, Math.round(us * this.fCpu / 1e6)));
    }
    get cycles() {
      return this.cpu ? this.cpu.cycles : 0;
    }
    /** 모의 시각(초) */
    get time() {
      return this.cycles / this.fCpu;
    }
    /** 모의 시각(마이크로초) */
    get timeUs() {
      return this.cycles / this.fCpu * 1e6;
    }
    /** CPU 를 n 사이클만큼 돌린다. 핫 루프 — 여기에 아무것도 더하지 말 것(속도 여유가 실시간의 2~3배뿐이다). */
    runCycles(n) {
      const cpu = this.cpu;
      const target = cpu.cycles + n;
      while (cpu.cycles < target) {
        avrInstruction(cpu);
        cpu.tick();
      }
    }
    // ───────── 핀 ─────────
    /** cb(pin: number, high: boolean, timeUs: number) — 출력 레벨이 바뀐 핀마다 불린다 */
    onPinChange(cb) {
      this._pinListeners.add(cb);
      return () => this._pinListeners.delete(cb);
    }
    /**
     * 선 레벨 변화 — 열린 드레인(open-drain) 장치용(2026-12-03 TM1637).
     * TM1637Display 같은 라이브러리는 핀을 LOW 로 둔 채 pinMode 만 바꾼다(OUTPUT = 당겨 내림, INPUT = 놓음 → 모듈 풀업이 HIGH).
     * 그래서 PORT 값만 보는 onPinChange 에는 아무 변화도 안 온다. 여기서는 선 레벨 = DDR ? PORT : HIGH 로 보고 바뀐 핀마다 부른다.
     * cb(pin: number, high: boolean, timeUs: number)
     */
    onLineChange(cb) {
      this._lineListeners.add(cb);
      return () => this._lineListeners.delete(cb);
    }
    /** 핀의 지금 상태: 'low' | 'high' | 'input' | 'input_pullup' */
    pinState(pin) {
      const [port, bit] = this._portBit(pin);
      return STATE_NAME[this.ports[port].pinState(bit)];
    }
    /** 디지털 입력 주입(버튼·스위치·디지털 센서). high=false 가 「눌림」(풀업 버튼)인 경우가 많다. */
    setDigitalInput(pin, high) {
      const d = digitalIndex(this.board, pin);
      this._digitalInputs.set(d, !!high);
      if (this.loaded) this._applyDigitalInput(d, !!high);
    }
    /** 주입한 디지털 입력을 떼어 낸다(핀이 떠 있는 상태로) */
    releaseDigitalInput(pin) {
      const d = digitalIndex(this.board, pin);
      this._digitalInputs.delete(d);
    }
    /** 아날로그 전압 주입(0~vref V). 가변저항·조도·온도 같은 센서 */
    setAnalogVoltage(pin, volts) {
      const ch = analogChannel(this.board, pin);
      if (ch < 0) throw new Error(`\uC544\uB0A0\uB85C\uADF8 \uD540\uC774 \uC544\uB2D9\uB2C8\uB2E4: ${pin}`);
      const v2 = Math.max(0, Math.min(this.board.vref, Number(volts) || 0));
      this._analogVolts.set(ch, v2);
      if (this.board.virtualAnalog) return;
      if (this.loaded) this.adc.channelValues[ch] = v2;
    }
    /** 그 핀(ESP32 대역 = GPIO)에 넣어 둔 전압. 없으면 null */
    analogVolts(pin) {
      const v2 = this._analogVolts.get(pin);
      return v2 === void 0 ? null : v2;
    }
    _portBit(pin) {
      const d = digitalIndex(this.board, pin);
      const pb = this.board.digital[d];
      if (!pb) throw new Error(`\uB514\uC9C0\uD138 \uD540\uC774 \uC544\uB2D9\uB2C8\uB2E4: ${pin}`);
      return pb;
    }
    _applyDigitalInput(d, high) {
      const [port, bit] = this.board.digital[d];
      this.ports[port].setPin(bit, high);
    }
    /**
     * 가상 레지스터 장치 연결 — dev.install(cpu, runtime) 가 CPU 를 만들 때마다(적재·리셋) 불린다.
     * 실제 칩에 없는 주소(메가 0x1C0~ 등 예약 영역)에 cpu.readHooks·writeHooks 를 건다(마이크로비트 대역 — devices/microbit.js).
     */
    attachMemory(dev) {
      this._memoryDevices.push(dev);
      if (this.loaded && this.cpu) dev.install(this.cpu, this);
    }
    _wirePins() {
      const bitToPin = {};
      for (const name of Object.keys(this.ports)) bitToPin[name] = [];
      this.board.digital.forEach(([port, bit], pin) => {
        bitToPin[port][bit] = pin;
      });
      this._lineLast = {};
      for (const name of Object.keys(this.ports)) {
        const map = bitToPin[name];
        const ddrAddr = this.mcu.ports[name].DDR;
        this._lineLast[name] = 255;
        this.ports[name].addListener((value, oldValue) => {
          if (this._pinListeners.size !== 0) {
            const changed = value ^ oldValue;
            if (changed) {
              const t = this.timeUs;
              for (let bit = 0; bit < 8; bit++) {
                if (!(changed & 1 << bit)) continue;
                const pin = map[bit];
                if (pin === void 0) continue;
                const high = !!(value & 1 << bit);
                for (const cb of this._pinListeners) cb(pin, high, t);
              }
            }
          }
          if (this._lineListeners.size !== 0) {
            const ddr = this.cpu.data[ddrAddr];
            const line = (value & ddr | ~ddr) & 255;
            const changed = line ^ this._lineLast[name];
            if (changed) {
              this._lineLast[name] = line;
              const t = this.timeUs;
              for (let bit = 0; bit < 8; bit++) {
                if (!(changed & 1 << bit)) continue;
                const pin = map[bit];
                if (pin === void 0) continue;
                const high = !!(line & 1 << bit);
                for (const cb of this._lineListeners) cb(pin, high, t);
              }
            }
          }
        });
      }
    }
    // ───────── 시리얼 ─────────
    onSerialByte(cb) {
      this._serialByteListeners.add(cb);
      return () => this._serialByteListeners.delete(cb);
    }
    onSerialLine(cb) {
      this._serialLineListeners.add(cb);
      return () => this._serialLineListeners.delete(cb);
    }
    /** 스케치가 Serial.begin() 으로 정한 속도(보드 실기와 같은 반올림 — 9600 → 9615) */
    get serialBaud() {
      return this.usart ? this.usart.baudRate : 0;
    }
    /** 시리얼 모니터에서 보드로 보내기 — 한 바이트씩 수신 완료를 기다리며 흘려 넣는다 */
    serialWrite(text) {
      const bytes = typeof text === "string" ? Array.from(new TextEncoder().encode(text)) : Array.from(text);
      this._rxQueue.push(...bytes);
      this._pumpRx();
    }
    _wireSerial() {
      this._rxQueue = [];
      this.usart.onByteTransmit = (b) => {
        for (const cb of this._serialByteListeners) cb(b, this.timeUs);
      };
      this.usart.onLineTransmit = (line) => {
        const l = line.replace(/\r$/, "");
        for (const cb of this._serialLineListeners) cb(l, this.timeUs);
      };
      this.usart.onRxComplete = () => this._pumpRx();
    }
    _pumpRx() {
      if (!this.usart || this._rxQueue.length === 0 || this.usart.rxBusy) return;
      if (this.usart.writeByte(this._rxQueue[0])) this._rxQueue.shift();
    }
    // ───────── I2C (마스터 = 보드, 슬레이브 = 장치 모델) ─────────
    /**
     * 장치 모델 연결. device = { write(byte) → ack?, read() → byte, start?(read:boolean), stop?(), reset?() }
     * 주소가 없는 곳으로 가는 접근은 NACK — 실제 보드처럼 라이브러리가 「장치 없음」을 겪는다.
     */
    attachI2C(address, device) {
      this._i2cDevices.set(address & 127, device);
    }
    detachI2C(address) {
      this._i2cDevices.delete(address & 127);
    }
    /** 장치가 스스로 주소를 바꿀 때(VL53L0X 0x8A) — 새 주소가 비어 있을 때만. 성공하면 true */
    moveI2C(from, to, device) {
      to &= 127;
      if (this._i2cDevices.get(from & 127) !== device || this._i2cDevices.has(to) && this._i2cDevices.get(to) !== device) return false;
      this._i2cDevices.delete(from & 127);
      this._i2cDevices.set(to, device);
      return true;
    }
    _wireI2C() {
      const twi = this.twi;
      let current = null;
      this.i2cStats = { starts: 0, nacks: 0 };
      twi.eventHandler = {
        start: () => {
          this.i2cStats.starts++;
          twi.completeStart();
        },
        stop: () => {
          if (current && current.stop) current.stop();
          current = null;
          twi.completeStop();
        },
        connectToSlave: (addr, write) => {
          current = this._i2cDevices.get(addr) || null;
          if (!current) this.i2cStats.nacks++;
          else if (current.start) current.start(!write);
          twi.completeConnect(!!current);
        },
        writeByte: (value) => {
          const ack = current ? current.write(value) !== false : false;
          twi.completeWrite(ack);
        },
        readByte: () => {
          twi.completeRead(current && current.read ? current.read() & 255 : 255);
        }
      };
    }
  };

  // src/devices/lcd-i2c.js
  var A00_GLYPHS = {
    126: "\u2192",
    127: "\u2190",
    165: "\xB7",
    223: "\xB0",
    224: "\u03B1",
    226: "\u03B2",
    228: "\xB5",
    232: "\u221A",
    242: "\u03B8",
    243: "\u221E",
    244: "\u03A9",
    246: "\u03A3",
    247: "\u03C0",
    253: "\xF7",
    255: "\u2588"
  };
  var LcdI2C = class {
    constructor({ address = 32, cols = 16, rows = 2 } = {}) {
      this.address = address;
      this.cols = cols;
      this.rows = rows;
      this.reset();
    }
    reset() {
      this.ddram = new Array(128).fill(32);
      this.addr = 0;
      this.increment = true;
      this.displayOn = false;
      this.cursorOn = false;
      this.blinkOn = false;
      this.backlight = false;
      this.fourBit = false;
      this._pending = null;
      this._lastPort = 0;
      this.version = 0;
    }
    // ── I2C 장치 규약 ──
    write(byte) {
      const prevEn = this._lastPort >> 2 & 1;
      const en = byte >> 2 & 1;
      const bl = !!(byte >> 3 & 1);
      if (bl !== this.backlight) {
        this.backlight = bl;
        this.version++;
      }
      if (prevEn && !en) this._nibble(this._lastPort);
      this._lastPort = byte;
      return true;
    }
    read() {
      return this._lastPort;
    }
    _nibble(port) {
      const rs = port & 1;
      const hi = port >> 4 & 15;
      if (!this.fourBit) {
        this._exec(rs, hi << 4);
        return;
      }
      if (this._pending === null) {
        this._pending = hi;
        return;
      }
      const value = this._pending << 4 | hi;
      this._pending = null;
      this._exec(rs, value);
    }
    _exec(rs, v2) {
      if (rs) {
        this.ddram[this.addr & 127] = v2;
        this.addr = this.addr + (this.increment ? 1 : -1) & 127;
        this.version++;
        return;
      }
      if (v2 & 128) {
        this.addr = v2 & 127;
        return;
      }
      if (v2 & 64) return;
      if (v2 & 32) {
        this.fourBit = !(v2 & 16);
        this._pending = null;
        return;
      }
      if (v2 & 16) return;
      if (v2 & 8) {
        this.displayOn = !!(v2 & 4);
        this.cursorOn = !!(v2 & 2);
        this.blinkOn = !!(v2 & 1);
        this.version++;
        return;
      }
      if (v2 & 4) {
        this.increment = !!(v2 & 2);
        return;
      }
      if (v2 & 2) {
        this.addr = 0;
        return;
      }
      if (v2 & 1) {
        this.ddram.fill(32);
        this.addr = 0;
        this.version++;
        return;
      }
    }
    /** 화면에 보이는 줄들(글자 그대로). 화면이 꺼져 있으면 빈 줄 */
    lines() {
      const rowAddr = [0, 64, 20, 84];
      const out = [];
      for (let r = 0; r < this.rows; r++) {
        let s = "";
        for (let c = 0; c < this.cols; c++) {
          const code = this.ddram[rowAddr[r] + c & 127];
          s += code >= 32 && code < 126 ? String.fromCharCode(code) : A00_GLYPHS[code] || " ";
        }
        out.push(this.displayOn ? s : " ".repeat(this.cols));
      }
      return out;
    }
  };

  // src/devices/servo.js
  var ServoModel = class {
    /** @param {import('../avr-runtime.js').AvrRuntime} runtime @param {number|string} pin */
    constructor(runtime, pin, { minUs = 544, maxUs = 2400 } = {}) {
      this.minUs = minUs;
      this.maxUs = maxUs;
      this.pin = digitalIndex(runtime.board, pin);
      this.angle = null;
      this.pulseUs = null;
      this.pulses = 0;
      this._rise = null;
      this._off = runtime.onPinChange((p, high, t) => {
        if (p !== this.pin) return;
        if (high) {
          this._rise = t;
          return;
        }
        if (this._rise === null) return;
        const w = t - this._rise;
        this._rise = null;
        if (w < 300 || w > 5500) return;
        this.pulseUs = w;
        this.pulses++;
        const a = (w - this.minUs) / (this.maxUs - this.minUs) * 180;
        this.angle = Math.max(0, Math.min(180, a));
      });
    }
    dispose() {
      if (this._off) this._off();
    }
  };

  // src/devices/tone.js
  var ToneModel = class {
    /** @param {import('../avr-runtime.js').AvrRuntime} runtime */
    constructor(runtime, pin) {
      this.rt = runtime;
      this.pin = digitalIndex(runtime.board, pin);
      this.freq = 0;
      this._lastRise = null;
      this._period = 0;
      this._off = runtime.onPinChange((p, high, t) => {
        if (p !== this.pin || !high) return;
        if (this._lastRise !== null) {
          const per = t - this._lastRise;
          if (per >= 50 && per <= 1e5) {
            this._period = this._period ? this._period * 0.7 + per * 0.3 : per;
            this.freq = 1e6 / this._period;
          }
        }
        this._lastRise = t;
      });
    }
    get playing() {
      if (this._lastRise === null || !this._period) return false;
      return this.rt.timeUs - this._lastRise < Math.max(15e3, this._period * 3);
    }
    reset() {
      this.freq = 0;
      this._period = 0;
      this._lastRise = null;
    }
    dispose() {
      if (this._off) this._off();
    }
  };

  // src/devices/neopixel.js
  var RESET_US = 50;
  var ONE_US = 0.55;
  var NeoPixelModel = class {
    /** @param {import('../avr-runtime.js').AvrRuntime} runtime */
    constructor(runtime, pin, { order = "GRB" } = {}) {
      this.rt = runtime;
      this.pin = digitalIndex(runtime.board, pin);
      this.order = order;
      this.pixels = [];
      this.frames = 0;
      this._bytes = [];
      this._cur = 0;
      this._nbits = 0;
      this._rise = null;
      this._lastFall = null;
      this._off = runtime.onPinChange((p, high, t) => {
        if (p !== this.pin) return;
        if (high) {
          if (this._lastFall !== null && t - this._lastFall > RESET_US) this._commit();
          this._rise = t;
          return;
        }
        if (this._rise === null) return;
        const w = t - this._rise;
        this._rise = null;
        this._lastFall = t;
        if (w > 5) return;
        this._cur = this._cur << 1 | (w > ONE_US ? 1 : 0);
        if (++this._nbits === 8) {
          this._bytes.push(this._cur & 255);
          this._cur = 0;
          this._nbits = 0;
        }
      });
    }
    _commit() {
      const b = this._bytes;
      if (b.length >= 3) {
        const n = Math.floor(b.length / 3);
        const px = this.pixels.slice(0, Math.max(n, this.pixels.length));
        for (let i = 0; i < n; i++) {
          const [c0, c1, c2] = [b[i * 3], b[i * 3 + 1], b[i * 3 + 2]];
          px[i] = this.order === "RGB" ? [c0, c1, c2] : [c1, c0, c2];
        }
        this.pixels = px;
        this.frames++;
      }
      this._bytes = [];
      this._cur = 0;
      this._nbits = 0;
    }
    /** 스냅샷 직전에 부른다 — 마지막 장면 뒤로 리셋 시간이 지났으면 확정 */
    flush() {
      if (this._bytes.length && this._lastFall !== null && this.rt.timeUs - this._lastFall > RESET_US) this._commit();
    }
    reset() {
      this.pixels = [];
      this.frames = 0;
      this._bytes = [];
      this._cur = 0;
      this._nbits = 0;
      this._rise = null;
      this._lastFall = null;
    }
    dispose() {
      if (this._off) this._off();
    }
  };

  // src/devices/oled.js
  var ARGS_SSD1306 = {
    32: 1,
    33: 2,
    34: 2,
    38: 6,
    39: 6,
    41: 5,
    42: 5,
    129: 1,
    141: 1,
    163: 2,
    168: 1,
    211: 1,
    213: 1,
    214: 1,
    217: 1,
    218: 1,
    219: 1
  };
  var ARGS_SH1106 = { 129: 1, 141: 1, 168: 1, 173: 1, 211: 1, 213: 1, 217: 1, 218: 1, 219: 1, 220: 1 };
  var OledModel = class {
    /** @param {{address?:number, controller?:'ssd1306'|'sh1106'}} o */
    constructor({ address = 60, controller = "ssd1306" } = {}) {
      this.address = address;
      this.controller = controller === "sh1106" ? "sh1106" : "ssd1306";
      this.ramCols = this.controller === "sh1106" ? 132 : 128;
      this.colOffset = this.controller === "sh1106" ? 2 : 0;
      this.args = this.controller === "sh1106" ? ARGS_SH1106 : ARGS_SSD1306;
      this.reset();
    }
    reset() {
      this.ram = new Uint8Array(this.ramCols * 8);
      this.page = 0;
      this.col = 0;
      this.mode = 2;
      this.colStart = 0;
      this.colEnd = 127;
      this.pageStart = 0;
      this.pageEnd = 7;
      this.on = false;
      this.invert = false;
      this.allOn = false;
      this.contrast = 127;
      this.mux = 63;
      this.startLine = 0;
      this.offset = 0;
      this.segRemap = false;
      this.comRemap = false;
      this.scroll = null;
      this._ctrl = null;
      this._cmd = null;
      this._args = [];
      this._need = 0;
      this.version = 0;
    }
    // ── I2C 장치 규약 ──
    start() {
      this._ctrl = null;
    }
    stop() {
      this._ctrl = null;
    }
    read() {
      return this.on ? 0 : 64;
    }
    // 상태 읽기(쓰는 라이브러리는 없다)
    write(byte) {
      if (this._ctrl === null) {
        this._ctrl = byte;
        return true;
      }
      const isData = !!(this._ctrl & 64);
      if (isData) this._data(byte);
      else this._command(byte);
      if (this._ctrl & 128) this._ctrl = null;
      return true;
    }
    _data(b) {
      const i = this.page * this.ramCols + this.col;
      if (i >= 0 && i < this.ram.length && this.ram[i] !== b) {
        this.ram[i] = b;
        this.version++;
      }
      if (this.controller === "sh1106") {
        this.col = (this.col + 1) % this.ramCols;
        return;
      }
      if (this.mode === 0) {
        if (++this.col > this.colEnd) {
          this.col = this.colStart;
          if (++this.page > this.pageEnd) this.page = this.pageStart;
        }
      } else if (this.mode === 1) {
        if (++this.page > this.pageEnd) {
          this.page = this.pageStart;
          if (++this.col > this.colEnd) this.col = this.colStart;
        }
      } else {
        this.col = this.col + 1 & 127;
      }
    }
    _command(c) {
      if (this._need > 0) {
        this._args.push(c);
        if (--this._need === 0) this._exec(this._cmd, this._args);
        return;
      }
      const n = this.args[c];
      if (n) {
        this._cmd = c;
        this._args = [];
        this._need = n;
        return;
      }
      this._exec(c, []);
    }
    _exec(c, a) {
      const sh = this.controller === "sh1106";
      const changed = () => {
        this.version++;
      };
      if (c <= 15) {
        this.col = this.col & 240 | c;
        return;
      }
      if (c <= 31) {
        this.col = (c & 15) << 4 | this.col & 15;
        if (this.col >= this.ramCols) this.col %= this.ramCols;
        return;
      }
      if (!sh && c === 32) {
        this.mode = a[0] & 3;
        return;
      }
      if (!sh && c === 33) {
        this.colStart = a[0] & 127;
        this.colEnd = a[1] & 127;
        this.col = this.colStart;
        return;
      }
      if (!sh && c === 34) {
        this.pageStart = a[0] & 7;
        this.pageEnd = a[1] & 7;
        this.page = this.pageStart;
        return;
      }
      if (!sh && (c === 38 || c === 39)) {
        this.scroll = { dir: c === 38 ? "right" : "left", startPage: a[1] & 7, endPage: a[3] & 7, active: false };
        changed();
        return;
      }
      if (!sh && (c === 41 || c === 42)) {
        this.scroll = { dir: c === 41 ? "right" : "left", startPage: a[1] & 7, endPage: a[3] & 7, active: false };
        changed();
        return;
      }
      if (!sh && c === 46) {
        if (this.scroll) this.scroll.active = false;
        changed();
        return;
      }
      if (!sh && c === 47) {
        if (this.scroll) this.scroll.active = true;
        changed();
        return;
      }
      if (c >= 64 && c <= 127) {
        this.startLine = c & 63;
        changed();
        return;
      }
      if (c === 129) {
        this.contrast = a[0];
        changed();
        return;
      }
      if (c === 160 || c === 161) {
        this.segRemap = c === 161;
        changed();
        return;
      }
      if (c === 164 || c === 165) {
        this.allOn = c === 165;
        changed();
        return;
      }
      if (c === 166 || c === 167) {
        this.invert = c === 167;
        changed();
        return;
      }
      if (c === 168) {
        this.mux = Math.max(15, Math.min(63, a[0] & 63));
        changed();
        return;
      }
      if (c === 174 || c === 175) {
        this.on = c === 175;
        changed();
        return;
      }
      if (c >= 176 && c <= 183) {
        this.page = c & 7;
        return;
      }
      if (c === 192 || c === 200) {
        this.comRemap = c === 200;
        changed();
        return;
      }
      if (c === 211) {
        this.offset = a[0] & 63;
        changed();
        return;
      }
      if (sh && c === 220) {
        this.startLine = a[0] & 127;
        changed();
        return;
      }
    }
    /** 보이는 화면 줄 수(멀티플렉스 + 1) */
    get height() {
      return this.mux + 1;
    }
    /** 화면에 보이는 그대로(128 × height) — 페이지 묶음 바이트 배열(가로 128 × 페이지 수) */
    screen() {
      const h = this.height, pages = Math.ceil(h / 8);
      const out = new Uint8Array(128 * pages);
      const ram = this.ram, W = this.ramCols;
      for (let y = 0; y < h; y++) {
        const row = this.comRemap ? y : h - 1 - y;
        const line = row + this.startLine + this.offset & 63;
        const p = line >> 3, bit = 1 << (line & 7);
        const outByte = (y >> 3) * 128, outBit = 1 << (y & 7);
        for (let x = 0; x < 128; x++) {
          const c = this.segRemap ? x + this.colOffset : 127 - x + this.colOffset;
          if (ram[p * W + c] & bit) out[outByte + x] |= outBit;
        }
      }
      return out;
    }
    /** 스냅샷용 상태 */
    state() {
      return {
        w: 128,
        h: this.height,
        on: this.on,
        invert: this.invert,
        allOn: this.allOn,
        contrast: this.contrast,
        // 하드웨어 스크롤(Adafruit startscrollright/left): 칩이 스스로 옮기므로 RAM 은 그대로 — 그림 쪽이 움직여 보인다
        scroll: this.scroll && this.scroll.active ? { dir: this.scroll.dir, start: this.scroll.startPage, end: this.scroll.endPage } : null,
        bits: this.screen(),
        version: this.version
      };
    }
  };

  // src/devices/tm1637.js
  var Tm1637Model = class {
    /** @param {import('../avr-runtime.js').AvrRuntime} runtime */
    constructor(runtime, clkPin, dioPin) {
      this.rt = runtime;
      this.clk = digitalIndex(runtime.board, clkPin);
      this.dio = digitalIndex(runtime.board, dioPin);
      this.reset();
      this._off = runtime.onLineChange((pin, high) => {
        if (pin === this.dio) {
          this._mcuDio = high;
          this._dioChanged();
          return;
        }
        if (pin === this.clk) this._clkChanged(high);
      });
    }
    reset() {
      this.segs = [0, 0, 0, 0, 0, 0];
      this.on = false;
      this.brightness = 7;
      this.version = 0;
      this._clkHigh = true;
      this._mcuDio = true;
      this._line = true;
      this._inTx = false;
      this._bits = 0;
      this._cur = 0;
      this._first = true;
      this._ack = 0;
      this._addr = 0;
      this._fixed = false;
      this._writing = false;
      this._pull(false);
    }
    /** 칩이 DIO 를 당기는지 — MCU 가 입력으로 읽는 값(PIN)과 선 레벨에 반영 */
    _pull(low) {
      this._ackLow = low;
      try {
        this.rt.setDigitalInput(this.dio, !low);
      } catch (e) {
      }
    }
    _dioChanged() {
      const line = this._mcuDio && !this._ackLow;
      if (line === this._line) return;
      this._line = line;
      if (!this._clkHigh) return;
      if (!line) {
        this._inTx = true;
        this._bits = 0;
        this._cur = 0;
        this._first = true;
        this._ack = 0;
      } else {
        this._inTx = false;
        this._ack = 0;
      }
    }
    _clkChanged(high) {
      this._clkHigh = high;
      if (!high) {
        if (this._ack === 1) {
          this._ack = 2;
          this._pull(true);
          this._dioChanged();
        } else if (this._ack === 2) {
          this._ack = 0;
          this._pull(false);
          this._dioChanged();
        }
        return;
      }
      if (!this._inTx) return;
      if (this._ack === 2) {
        this._bits = 0;
        this._cur = 0;
        return;
      }
      if (this._bits < 8) {
        if (this._line) this._cur |= 1 << this._bits;
        if (++this._bits === 8) {
          this._byte(this._cur);
          this._ack = 1;
        }
      }
    }
    _byte(b) {
      if (this._first) {
        this._first = false;
        const kind = b & 192;
        if (kind === 64) {
          this._fixed = !!(b & 4);
          this._writing = false;
          return;
        }
        if (kind === 192) {
          this._addr = b & 7;
          this._writing = true;
          return;
        }
        if (kind === 128) {
          this.on = !!(b & 8);
          this.brightness = b & 7;
          this.version++;
          this._writing = false;
          return;
        }
        this._writing = false;
        return;
      }
      if (!this._writing) return;
      if (this._addr < 6 && this.segs[this._addr] !== b) {
        this.segs[this._addr] = b;
        this.version++;
      }
      if (!this._fixed) this._addr++;
    }
    state() {
      return { segs: this.segs.slice(), on: this.on, brightness: this.brightness, version: this.version };
    }
    dispose() {
      if (this._off) this._off();
    }
  };

  // src/devices/ht16k33.js
  var Ht16k33Model = class {
    constructor({ address = 112 } = {}) {
      this.address = address;
      this.reset();
    }
    reset() {
      this.ram = new Uint8Array(16);
      this.osc = false;
      this.on = false;
      this.blink = 0;
      this.brightness = 15;
      this._first = true;
      this._ptr = 0;
      this._writing = false;
      this.version = 0;
    }
    start() {
      this._first = true;
      this._writing = false;
    }
    stop() {
      this._first = true;
      this._writing = false;
    }
    read() {
      return this.ram[this._ptr & 15];
    }
    write(b) {
      if (this._first) {
        this._first = false;
        const hi = b & 240;
        if (hi === 0) {
          this._ptr = b & 15;
          this._writing = true;
          return true;
        }
        if (hi === 32) {
          this.osc = !!(b & 1);
          this.version++;
          return true;
        }
        if (hi === 128) {
          this.on = !!(b & 1);
          this.blink = b >> 1 & 3;
          this.version++;
          return true;
        }
        if (hi === 224) {
          this.brightness = b & 15;
          this.version++;
          return true;
        }
        return true;
      }
      if (this._writing) {
        if (this.ram[this._ptr] !== b) {
          this.ram[this._ptr] = b;
          this.version++;
        }
        this._ptr = this._ptr + 1 & 15;
      }
      return true;
    }
    state() {
      return { ram: Array.from(this.ram), on: this.on && this.osc, blink: this.blink, brightness: this.brightness, version: this.version };
    }
  };

  // src/devices/pca9685.js
  var OSC = 25e6;
  var Pca9685Model = class {
    constructor({ address = 64 } = {}) {
      this.address = address;
      this.reset();
    }
    reset() {
      this.reg = new Uint8Array(256);
      this.reg[0] = 17;
      this.reg[1] = 4;
      this.reg[254] = 30;
      this._ptr = 0;
      this._first = true;
      this.version = 0;
    }
    start(read) {
      if (!read) this._first = true;
    }
    stop() {
      this._first = true;
    }
    read() {
      const v2 = this.reg[this._ptr];
      this._ptr = this._ptr + 1 & 255;
      return v2;
    }
    write(b) {
      if (this._first) {
        this._first = false;
        this._ptr = b;
        return true;
      }
      const r = this._ptr;
      if (r === 254 && !(this.reg[0] & 16)) {
      } else this.reg[r] = b;
      if (r >= 250 && r <= 253) for (let n = 0; n < 16; n++) this.reg[6 + 4 * n + (r - 250)] = b;
      if (r === 0 && b & 128) this.reg[0] = b & 127;
      this._ptr = r + 1 & 255;
      this.version++;
      return true;
    }
    get freq() {
      return OSC / (4096 * (this.reg[254] + 1));
    }
    channel(n) {
      const b = 6 + 4 * n, R = this.reg;
      const on = R[b] | R[b + 1] << 8, off = R[b + 2] | R[b + 3] << 8;
      if (off & 4096) return 0;
      if (on & 4096) return 1;
      return ((off & 4095) - (on & 4095) + 4096) % 4096 / 4096;
    }
    state() {
      const sleep = !!(this.reg[0] & 16), f = this.freq;
      const duty = [], us = [];
      for (let n = 0; n < 16; n++) {
        const d = sleep ? 0 : this.channel(n);
        duty.push(Math.round(d * 1e4) / 1e4);
        us.push(Math.round(d * 1e6 / f));
      }
      return { freq: Math.round(f * 10) / 10, sleep, duty, us, version: this.version };
    }
  };

  // src/devices/stepper.js
  var StepperModel = class {
    /** @param {import('../avr-runtime.js').AvrRuntime} runtime */
    constructor(runtime, stepPin, dirPin) {
      this.rt = runtime;
      this.step = digitalIndex(runtime.board, stepPin);
      this.dir = digitalIndex(runtime.board, dirPin);
      this.reset();
      this._off = runtime.onPinChange((p, high, t) => {
        if (p === this.dir) {
          this._dirHigh = high;
          return;
        }
        if (p !== this.step || !high) return;
        this.pos += this._dirHigh ? 1 : -1;
        this._times.push(t);
        if (this._times.length > 32) this._times.shift();
        this.version++;
      });
    }
    reset() {
      this.pos = 0;
      this._dirHigh = false;
      this._times = [];
      this.version = 0;
    }
    /** 최근 걸음 빠르기(걸음/초) — 마지막 걸음이 0.3초보다 오래전이면 0(멈춤) */
    get sps() {
      const n = this._times.length;
      if (n < 2 || this.rt.timeUs - this._times[n - 1] > 3e5) return 0;
      return (n - 1) * 1e6 / (this._times[n - 1] - this._times[0]);
    }
    state() {
      return { pos: this.pos, sps: Math.round(this.sps), version: this.version };
    }
    dispose() {
      if (this._off) this._off();
    }
  };

  // src/devices/microbit.js
  var MB = {
    BASE: 448,
    ID: 448,
    // 읽기 = 0xB7 (대역 라이브러리가 «시뮬레이터 안» 인지 안다)
    DISP0: 449,
    // 화면 25비트(비트 y*5+x) — 0~3 바이트, DISP3 를 쓰는 순간 한 장면 확정
    DISP3: 452,
    INPUT: 453,
    // 읽기: 비트0 A · 1 B · 2 로고 · 3 P0 터치 · 4 P1 · 5 P2
    LIGHT: 454,
    // 읽기 0~255
    SOUND: 455,
    // 읽기 0~255
    TEMP: 456,
    // 읽기 int8 ℃
    ACC_SEL: 457,
    // 쓰기: k = 몇 표본(20ms) 전 값을 읽을지(0 = 지금) — 대역 라이브러리가 FIFO 처럼 여러 표본을 읽어 제스처를 계산한다
    ACC: 458,
    // 읽기 int16 ×3 (x·y·z mg, 낮은 바이트 먼저) — 0x1CA 를 읽는 순간 세 값을 잡아 둔다
    HEADING: 464,
    // 읽기 uint16 0~359 (0x1D0 을 읽는 순간 잡는다)
    MAG: 466,
    // 읽기 int16 ×3 (x·y·z, 0.1µT 단위) — 0x1D2 를 읽는 순간 잡는다
    // 0x1D8~0x1DA = PWM 알림 · 0x1E1~0x1E3 = 가상 ADC — 대역 공용(devices/proxy-io.js PROXY_REG)
    PWM_PIN: 472,
    // 쓰기: 다음 PWM_VAL 의 핀
    PWM_VAL: 473,
    // 쓰기: 그 핀의 analogWrite 값 0~255 → 듀티(하드웨어 PWM 이 없는 메가 핀)
    PWM_CLR: 474,
    // 쓰기: 그 핀의 듀티 덮어쓰기를 지운다(digitalWrite 가 다시 정함)
    CAL: 475,
    // 쓰기 1 = 나침반 보정 끝 · 읽기 = 보정했나(시뮬레이션 동안 기억 — 실물은 플래시에 남는다)
    END: 479
  };
  var clamp = (v2, lo, hi) => Math.max(lo, Math.min(hi, v2));
  var MicrobitModel = class _MicrobitModel {
    constructor() {
      this.inputs = {
        a: false,
        b: false,
        logo: false,
        touch: [false, false, false],
        light: 128,
        sound: 40,
        temp: 22,
        tiltX: 0,
        tiltY: 0,
        faceDown: false,
        // mg — 기울기 슬라이더(왼쪽 −, 로고 쪽이 들리면 +)
        heading: 0
        // 0 = 북 · 90 = 동
      };
      this.shakeUntil = -1;
      this.freefallUntil = -1;
      this.calibrated = false;
      this._holdUntil = { a: -1, b: -1, logo: -1, t0: -1, t1: -1, t2: -1 };
      this._now = 0;
      this.reset();
    }
    static get MIN_PRESS() {
      return 0.1;
    }
    /** 지금 눌려 있나(누르고 있거나, 누른 지 MIN_PRESS 안) */
    _pressed(key) {
      const i = this.inputs;
      const on = key[0] === "t" && key.length === 2 ? i.touch[Number(key[1])] : i[key];
      return !!on || this._now < this._holdUntil[key];
    }
    reset() {
      this.mask = 0;
      this._dispBytes = [0, 0, 0, 0];
      this.frames = 0;
      this.version = 0;
      this._accSel = 0;
      this._acc = [0, 0, -1e3];
      this._mag = [0, 0, 0];
      this._heading = 0;
    }
    /** 화면 쪽 입력 — { a, b, logo, touch:[p0,p1,p2], light, sound, temp, tiltX, tiltY, faceDown, heading, shake:true, freefall:true } 중 일부 */
    setInput(msg, simTime) {
      const i = this.inputs;
      for (const k of ["a", "b", "logo"]) if (k in msg) {
        const on = !!msg[k];
        if (on && !i[k]) this._holdUntil[k] = simTime + _MicrobitModel.MIN_PRESS;
        i[k] = on;
      }
      if ("faceDown" in msg) i.faceDown = !!msg.faceDown;
      if (Array.isArray(msg.touch)) {
        for (let n = 0; n < 3; n++) {
          const on = !!msg.touch[n];
          if (on && !i.touch[n]) this._holdUntil["t" + n] = simTime + _MicrobitModel.MIN_PRESS;
          i.touch[n] = on;
        }
      }
      if ("light" in msg) i.light = clamp(Math.round(msg.light), 0, 255);
      if ("sound" in msg) i.sound = clamp(Math.round(msg.sound), 0, 255);
      if ("temp" in msg) i.temp = clamp(Math.round(msg.temp), -40, 100);
      if ("tiltX" in msg) i.tiltX = clamp(Math.round(msg.tiltX), -1e3, 1e3);
      if ("tiltY" in msg) i.tiltY = clamp(Math.round(msg.tiltY), -1e3, 1e3);
      if ("heading" in msg) i.heading = (Math.round(msg.heading) % 360 + 360) % 360;
      if (msg.shake) this.shakeUntil = simTime + 0.6;
      if (msg.freefall) this.freefallUntil = simTime + 0.6;
    }
    /** t(초) 의 가속도 mg [x, y, z] — 마이크로비트 보드 좌표(MakeCode 와 같게: 화면이 위면 z = −1000) */
    accelAt(t) {
      if (t < this.freefallUntil) return [0, 0, 0];
      const i = this.inputs;
      const x = i.tiltX, y = i.tiltY;
      const z = Math.sqrt(Math.max(0, 1e6 - x * x - y * y)) * (i.faceDown ? 1 : -1);
      if (t < this.shakeUntil) {
        const s = Math.sin(2 * Math.PI * 7 * t) >= 0 ? 1 : -1;
        return [Math.round(x + 1500 * s), Math.round(y + 900 * s), Math.round(z)];
      }
      return [Math.round(x), Math.round(y), Math.round(z)];
    }
    /** 지구 자기장(수평 30µT + 수직 아래 40µT)을 방위에 맞춰 보드 좌표로 — 그림용 값(나침반 블록은 방위 레지스터를 쓴다) */
    magAt() {
      const h = this.inputs.heading * Math.PI / 180;
      return [Math.round(-300 * Math.sin(h)), Math.round(300 * Math.cos(h)), Math.round(400 * (this.inputs.faceDown ? -1 : 1))];
    }
    install(cpu, rt) {
      const M = MB;
      this.reset();
      const self2 = this;
      const timeNow = () => rt.time;
      const rd = cpu.readHooks, wr = cpu.writeHooks;
      rd[M.ID] = () => 183;
      for (let k = 0; k < 4; k++) {
        const addr = M.DISP0 + k;
        rd[addr] = () => self2.mask >>> 8 * k & 255;
        wr[addr] = (value) => {
          self2._dispBytes[k] = value & 255;
          if (addr === M.DISP3) {
            const m = (self2._dispBytes[0] | self2._dispBytes[1] << 8 | self2._dispBytes[2] << 16 | self2._dispBytes[3] << 24) & 33554431;
            if (m !== self2.mask) {
              self2.mask = m >>> 0;
              self2.frames++;
              self2.version++;
            }
          }
          cpu.data[addr] = value;
          return true;
        };
      }
      rd[M.INPUT] = () => {
        self2._now = timeNow();
        const p = (k) => self2._pressed(k);
        return (p("a") ? 1 : 0) | (p("b") ? 2 : 0) | (p("logo") ? 4 : 0) | (p("t0") ? 8 : 0) | (p("t1") ? 16 : 0) | (p("t2") ? 32 : 0);
      };
      rd[M.LIGHT] = () => self2.inputs.light & 255;
      rd[M.SOUND] = () => self2.inputs.sound & 255;
      rd[M.TEMP] = () => self2.inputs.temp & 255;
      wr[M.ACC_SEL] = (value) => {
        self2._accSel = value & 255;
        cpu.data[M.ACC_SEL] = value;
        return true;
      };
      const i16 = (arr, idx, hi) => {
        const v2 = arr[idx] & 65535;
        return hi ? v2 >> 8 : v2 & 255;
      };
      for (let k = 0; k < 6; k++) {
        rd[M.ACC + k] = () => {
          if (k === 0) self2._acc = self2.accelAt(timeNow() - self2._accSel * 0.02);
          return i16(self2._acc, k >> 1, k & 1);
        };
        rd[M.MAG + k] = () => {
          if (k === 0) self2._mag = self2.magAt();
          return i16(self2._mag, k >> 1, k & 1);
        };
      }
      rd[M.HEADING] = () => {
        self2._heading = self2.inputs.heading;
        return self2._heading & 255;
      };
      rd[M.HEADING + 1] = () => self2._heading >> 8 & 255;
      rd[M.CAL] = () => self2.calibrated ? 1 : 0;
      wr[M.CAL] = (value) => {
        self2.calibrated = !!(value & 1);
        cpu.data[M.CAL] = value;
        return true;
      };
    }
    state() {
      const i = this.inputs;
      return {
        display: this.mask,
        frames: this.frames,
        version: this.version,
        a: i.a,
        b: i.b,
        logo: i.logo,
        touch: i.touch.slice(),
        light: i.light,
        sound: i.sound,
        temp: i.temp,
        tiltX: i.tiltX,
        tiltY: i.tiltY,
        faceDown: i.faceDown,
        heading: i.heading,
        calibrated: this.calibrated
      };
    }
  };

  // src/devices/proxy-io.js
  var PROXY_REG = {
    PWM_PIN: 472,
    // 쓰기: 다음 PWM_VAL 의 핀
    PWM_VAL: 473,
    // 쓰기: 그 핀의 analogWrite 값 0~255 → 듀티
    PWM_CLR: 474,
    // 쓰기: 그 핀의 듀티 덮어쓰기를 지운다(digitalWrite 가 다시 정함)
    ADC_PIN: 481,
    // 쓰기: 읽을 GPIO → 그 순간 값을 잡아 둔다
    ADC_LO: 482,
    // 읽기: 12비트 값 아래 바이트
    ADC_HI: 483
    // 읽기: 위 바이트
  };
  var ProxyIoModel = class {
    constructor() {
      this._pwmPin = 0;
      this._adc = 0;
    }
    install(cpu, rt) {
      const R = PROXY_REG, self2 = this;
      const wr = cpu.writeHooks, rd = cpu.readHooks;
      wr[R.PWM_PIN] = (v2) => {
        self2._pwmPin = v2 & 255;
        cpu.data[R.PWM_PIN] = v2;
        return true;
      };
      wr[R.PWM_VAL] = (v2) => {
        rt.dutyOverride.set(self2._pwmPin, (v2 & 255) / 255);
        cpu.data[R.PWM_VAL] = v2;
        return true;
      };
      wr[R.PWM_CLR] = (v2) => {
        rt.dutyOverride.delete(v2 & 255);
        cpu.data[R.PWM_CLR] = v2;
        return true;
      };
      wr[R.ADC_PIN] = (v2) => {
        const volts = rt.analogVolts(v2 & 255);
        const frac = volts === null ? 0 : Math.max(0, Math.min(1, volts / rt.board.vref));
        self2._adc = Math.round(frac * 4095);
        cpu.data[R.ADC_PIN] = v2;
        return true;
      };
      rd[R.ADC_LO] = () => self2._adc & 255;
      rd[R.ADC_HI] = () => self2._adc >> 8 & 255;
    }
  };

  // src/devices/sensors-pulse.js
  var clamp2 = (v2, lo, hi) => Math.max(lo, Math.min(hi, v2));
  var UltrasonicModel = class {
    constructor(rt, trig, echo) {
      this.rt = rt;
      this.trig = trig;
      this.echo = echo;
      this.distance = 30;
      this.pings = 0;
      this._hiAt = -1;
      this._busyUntil = -1;
      rt.setDigitalInput(echo, false);
      this._off = rt.onPinChange((pin, high, t) => {
        if (pin !== trig) return;
        if (high) {
          this._hiAt = t;
          return;
        }
        if (this._hiAt < 0) return;
        const w = t - this._hiAt;
        this._hiAt = -1;
        if (w >= 5) this._ping(t);
      });
    }
    _ping(tUs) {
      if (tUs < this._busyUntil) return;
      const rt = this.rt;
      const width = clamp2(this.distance, 2, 400) * 58.31;
      this._busyUntil = tUs + 250 + width + 50;
      this.pings++;
      rt.after(250, () => {
        rt.setDigitalInput(this.echo, true);
        rt.after(width, () => rt.setDigitalInput(this.echo, false));
      });
    }
    setInput(d) {
      if (d && "distance" in d) this.distance = clamp2(Number(d.distance) || 0, 2, 400);
    }
    reset() {
      this._hiAt = -1;
      this._busyUntil = -1;
      this.rt.setDigitalInput(this.echo, false);
    }
    state() {
      return { distance: this.distance, pings: this.pings };
    }
    dispose() {
      if (this._off) this._off();
    }
  };
  var DhtModel = class {
    constructor(rt, pin, type) {
      this.rt = rt;
      this.pin = pin;
      this.type = /11/.test(String(type)) ? "dht11" : "dht22";
      this.temp = 25;
      this.hum = 50;
      this.reads = 0;
      this._lowAt = -1;
      this._busyUntil = -1;
      rt.setDigitalInput(pin, true);
      this._off = rt.onLineChange((p, high, t) => {
        if (p !== pin) return;
        if (!high) {
          this._lowAt = t;
          return;
        }
        if (this._lowAt < 0) return;
        const w = t - this._lowAt;
        this._lowAt = -1;
        if (w >= 500 && t >= this._busyUntil) this._respond(t);
      });
    }
    /** 지금 값 → 5바이트(습도 2 · 온도 2 · 검사합) */
    bytes() {
      const b = [0, 0, 0, 0, 0];
      if (this.type === "dht11") {
        const h = clamp2(Math.round(this.hum), 0, 100);
        const t = clamp2(this.temp, 0, 60);
        const ti = Math.floor(t), td = clamp2(Math.round((t - ti) * 10), 0, 9);
        b[0] = h;
        b[1] = 0;
        b[2] = ti;
        b[3] = td;
      } else {
        const h10 = clamp2(Math.round(this.hum * 10), 0, 1e3);
        const t10 = Math.round(Math.abs(this.temp) * 10);
        b[0] = h10 >> 8 & 255;
        b[1] = h10 & 255;
        b[2] = t10 >> 8 & 127 | (this.temp < 0 ? 128 : 0);
        b[3] = t10 & 255;
      }
      b[4] = b[0] + b[1] + b[2] + b[3] & 255;
      return b;
    }
    _respond(tUs) {
      const rt = this.rt, pin = this.pin;
      const seq = [[false, 120], [true, 80]];
      for (const byte of this.bytes()) for (let i = 7; i >= 0; i--) {
        seq.push([false, 50]);
        seq.push([true, byte >> i & 1 ? 70 : 26]);
      }
      seq.push([false, 50]);
      let at = 5;
      for (const [level, dur] of seq) {
        rt.after(at, () => rt.setDigitalInput(pin, level));
        at += dur;
      }
      rt.after(at, () => rt.setDigitalInput(pin, true));
      this._busyUntil = tUs + at + 10;
      this.reads++;
    }
    setInput(d) {
      if (!d) return;
      if ("temp" in d) this.temp = clamp2(Number(d.temp) || 0, -40, 80);
      if ("hum" in d) this.hum = clamp2(Number(d.hum) || 0, 0, 100);
    }
    reset() {
      this._lowAt = -1;
      this._busyUntil = -1;
      this.rt.setDigitalInput(this.pin, true);
    }
    state() {
      return { type: this.type, temp: this.temp, hum: this.hum, reads: this.reads };
    }
    dispose() {
      if (this._off) this._off();
    }
  };
  var IrRemoteModel = class {
    constructor(rt, pin) {
      this.rt = rt;
      this.pin = pin;
      this.sent = 0;
      this.last = -1;
      this._busyUntil = -1;
      rt.setDigitalInput(pin, true);
    }
    send(cmd, addr = 0) {
      const rt = this.rt, now2 = rt.timeUs;
      if (now2 < this._busyUntil) return false;
      const seq = [[false, 9e3], [true, 4500]];
      for (const byte of [addr & 255, ~addr & 255, cmd & 255, ~cmd & 255]) {
        for (let i = 0; i < 8; i++) {
          seq.push([false, 562]);
          seq.push([true, byte >> i & 1 ? 1687 : 562]);
        }
      }
      seq.push([false, 562]);
      let at = 0;
      for (const [level, dur] of seq) {
        rt.after(Math.max(1, at), () => rt.setDigitalInput(this.pin, level));
        at += dur;
      }
      rt.after(at, () => rt.setDigitalInput(this.pin, true));
      this._busyUntil = now2 + at + 4e4;
      this.sent++;
      this.last = cmd & 255;
      return true;
    }
    setInput(d) {
      if (d && "key" in d) {
        const k = Number(d.key);
        if (Number.isFinite(k)) this.send(k);
      }
    }
    reset() {
      this._busyUntil = -1;
      this.rt.setDigitalInput(this.pin, true);
    }
    state() {
      return { key: this.last, sent: this.sent };
    }
    dispose() {
    }
  };

  // src/devices/sensors-i2c.js
  var clamp3 = (v2, lo, hi) => Math.max(lo, Math.min(hi, v2));
  var RegI2C = class {
    constructor(address) {
      this.address = address;
      this.regs = new Uint8Array(256);
      this.ptr = 0;
      this._first = true;
    }
    start(read) {
      if (!read) this._first = true;
      else if (this.onReadStart) this.onReadStart(this.ptr);
    }
    write(b) {
      if (this._first) {
        this.ptr = b & 255;
        this._first = false;
        return true;
      }
      if (this.onWrite) this.onWrite(this.ptr, b & 255);
      else this.regs[this.ptr] = b & 255;
      this.ptr = this.ptr + 1 & 255;
      return true;
    }
    read() {
      const v2 = this.regs[this.ptr];
      this.ptr = this.ptr + 1 & 255;
      return v2;
    }
    stop() {
    }
  };
  var BMP_CAL = { T1: 27504, T2: 26435, T3: -1e3, P1: 36477, P2: -10685, P3: 3024, P4: 2855, P5: 140, P6: -7, P7: 15500, P8: -14600, P9: 6e3 };
  function bmpTemp(adcT) {
    const c = BMP_CAL;
    const var1 = ((adcT >> 3) - (c.T1 << 1)) * c.T2 >> 11;
    const x = (adcT >> 4) - c.T1;
    const var2 = (x * x >> 12) * c.T3 >> 14;
    const tFine = var1 + var2;
    return [(tFine * 5 + 128 >> 8) / 100, tFine];
  }
  function bmpPress(adcP, tFine) {
    const c = BMP_CAL, B = BigInt;
    let var1 = B(tFine) - 128000n;
    let var2 = var1 * var1 * B(c.P6);
    var2 = var2 + (var1 * B(c.P5) << 17n);
    var2 = var2 + (B(c.P4) << 35n);
    var1 = (var1 * var1 * B(c.P3) >> 8n) + (var1 * B(c.P2) << 12n);
    var1 = ((1n << 47n) + var1) * B(c.P1) >> 33n;
    if (var1 === 0n) return 0;
    let p = 1048576n - B(adcP);
    p = ((p << 31n) - var2) * 3125n / var1;
    var1 = B(c.P9) * (p >> 13n) * (p >> 13n) >> 25n;
    var2 = B(c.P8) * p >> 19n;
    p = (p + var1 + var2 >> 8n) + (B(c.P7) << 4n);
    return Number(p) / 256;
  }
  function invert(fn, want, increasing) {
    let lo = 0, hi = (1 << 20) - 1;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      const v2 = fn(mid);
      if (increasing ? v2 < want : v2 > want) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  var Bmp280Model = class extends RegI2C {
    constructor({ address = 118 } = {}) {
      super(address);
      this.temp = 25;
      this.pressure = 1013.25;
      const r = this.regs, c = BMP_CAL;
      r[208] = 88;
      const put16 = (reg, v2) => {
        r[reg] = v2 & 255;
        r[reg + 1] = v2 >> 8 & 255;
      };
      put16(136, c.T1);
      put16(138, c.T2);
      put16(140, c.T3);
      put16(142, c.P1);
      put16(144, c.P2);
      put16(146, c.P3);
      put16(148, c.P4);
      put16(150, c.P5);
      put16(152, c.P6);
      put16(154, c.P7);
      put16(156, c.P8);
      put16(158, c.P9);
      this._encode();
    }
    _encode() {
      const adcT = invert((a) => bmpTemp(a)[0], this.temp, true);
      const tFine = bmpTemp(adcT)[1];
      const adcP = invert((a) => bmpPress(a, tFine), this.pressure * 100, false);
      const r = this.regs;
      const put20 = (reg, v2) => {
        r[reg] = v2 >> 12 & 255;
        r[reg + 1] = v2 >> 4 & 255;
        r[reg + 2] = v2 << 4 & 240;
      };
      put20(247, adcP);
      put20(250, adcT);
    }
    setInput(d) {
      if (!d) return;
      if ("temp" in d) this.temp = clamp3(Number(d.temp) || 0, -40, 85);
      if ("pressure" in d) this.pressure = clamp3(Number(d.pressure) || 0, 300, 1100);
      this._encode();
    }
    state() {
      return { temp: this.temp, pressure: this.pressure };
    }
  };
  var Mpu6050Model = class _Mpu6050Model extends RegI2C {
    constructor({ address = 104 } = {}, rt = null) {
      super(address);
      this.rt = rt;
      this.target = { x: 0, y: 0, z: 0 };
      this.cur = { x: 0, y: 0, z: 0 };
      this.rate = { x: 0, y: 0, z: 0 };
      this.temp = 25;
      this._t = 0;
      this.regs[117] = 104;
    }
    _advance() {
      const t = this.rt ? this.rt.time : 0;
      const dt = t - this._t;
      if (dt <= 0) return;
      this._t = t;
      const maxStep = 180 * dt;
      for (const k of ["x", "y", "z"]) {
        const diff = this.target[k] - this.cur[k];
        if (Math.abs(diff) <= maxStep) {
          this.rate[k] = diff / dt;
          this.cur[k] = this.target[k];
        } else {
          this.rate[k] = Math.sign(diff) * 180;
          this.cur[k] += Math.sign(diff) * maxStep;
        }
      }
    }
    onReadStart(ptr) {
      if (ptr !== 59 && ptr !== 67) return;
      this._advance();
      const g = _Mpu6050Model.gravityFor(this.cur.x, this.cur.y);
      const s16 = (reg, v2) => {
        const n = clamp3(Math.round(v2), -32768, 32767) & 65535;
        this.regs[reg] = n >> 8;
        this.regs[reg + 1] = n & 255;
      };
      s16(59, g[0] * 16384);
      s16(61, g[1] * 16384);
      s16(63, g[2] * 16384);
      s16(65, this.temp * 340 - 12412);
      s16(67, this.rate.x * 65.5);
      s16(69, this.rate.y * 65.5);
      s16(71, this.rate.z * 65.5);
    }
    /**
     * 기울기 (x°, y°) → 중력 방향(단위 벡터, 센서 축). 라이브러리 각도 공식이 «기울기 슬라이더 값» 을 그대로 내도록 거꾸로 푼다:
     *   angleAccX = atan2(accY, accZ + |accX|) = x · angleAccY = −atan2(accX, accZ + |accY|) = y
     *   accZ = 1 로 두면 |accY| = tx(1 + |accX|), |accX| = ty(1 + |accY|) → |accX| = ty(1 + tx) / (1 − tx·ty) (tx·ty < 1 일 때)
     *   (공식이 두 축을 함께 기울이면 각도를 비튼다 — 물리 중력을 그대로 주면 30°·−20° 가 25°·−17° 로 읽혔다. 2026-12-03 시험)
     *   tx·ty ≥ 1(둘 다 45° 넘게)이면 풀 수 없어 물리 중력(−sin y, sin x·cos y, cos x·cos y)을 준다.
     */
    static gravityFor(xDeg, yDeg) {
      const a = xDeg * Math.PI / 180, b = yDeg * Math.PI / 180;
      const tx = Math.abs(Math.tan(a)), ty = Math.abs(Math.tan(b));
      let v2;
      if (Math.abs(xDeg) < 89.9 && Math.abs(yDeg) < 89.9 && tx * ty < 0.999) {
        const X = ty * (1 + tx) / (1 - tx * ty), Y = tx * (1 + X);
        v2 = [-Math.sign(b) * X, Math.sign(a) * Y, 1];
      } else {
        v2 = [-Math.sin(b), Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b)];
      }
      const n = Math.hypot(v2[0], v2[1], v2[2]) || 1;
      return [v2[0] / n, v2[1] / n, v2[2] / n];
    }
    setInput(d) {
      if (!d) return;
      for (const k of ["x", "y"]) if (k in d) this.target[k] = clamp3(Number(d[k]) || 0, -90, 90);
      if ("z" in d) this.target.z = clamp3(Number(d.z) || 0, -180, 180);
      if ("temp" in d) this.temp = clamp3(Number(d.temp) || 0, -40, 85);
    }
    reset() {
      this._t = 0;
      this.cur = { ...this.target };
      this.rate = { x: 0, y: 0, z: 0 };
    }
    state() {
      return { x: this.target.x, y: this.target.y, z: this.target.z, temp: this.temp };
    }
  };

  // src/devices/sensors-env.js
  var clamp4 = (v2, lo, hi) => Math.max(lo, Math.min(hi, v2));
  var num = (v2, d = 0) => {
    const n = Number(v2);
    return Number.isFinite(n) ? n : d;
  };
  function crc8(bytes, poly = 49, init = 255) {
    let c = init & 255;
    for (const b of bytes) {
      c ^= b & 255;
      for (let i = 0; i < 8; i++) c = c & 128 ? (c << 1 ^ poly) & 255 : c << 1 & 255;
    }
    return c;
  }
  var CmdI2C = class {
    constructor(address) {
      this.address = address;
      this.cmd = [];
      this.out = [];
      this._oi = 0;
    }
    start(read) {
      if (!read) {
        this._flush();
        this.cmd = [];
        return;
      }
      this._flush();
      this._oi = 0;
      if (this.onRead) this.onRead();
    }
    write(b) {
      this.cmd.push(b & 255);
      return true;
    }
    read() {
      const v2 = this._oi < this.out.length ? this.out[this._oi] : 255;
      this._oi++;
      return v2;
    }
    stop() {
      this._flush();
    }
    _flush() {
      if (this.cmd.length) {
        const c = this.cmd;
        this.cmd = [];
        if (this.onCommand) this.onCommand(c);
      }
    }
    reply(bytes) {
      this.out = bytes;
      this._oi = 0;
    }
  };
  var I2cWeightModel = class {
    constructor({ address = 99 } = {}) {
      this.address = address;
      this.weight = 0;
      this._i = 0;
    }
    start(read) {
      if (read) this._i = 0;
    }
    write() {
      return true;
    }
    read() {
      const g = clamp4(Math.round(this.weight), 0, 65535);
      const v2 = [255, g >> 8, g & 255][this._i];
      this._i++;
      return v2 === void 0 ? 255 : v2;
    }
    stop() {
    }
    setInput(d) {
      if (d && "weight" in d) this.weight = clamp4(num(d.weight), 0, 65535);
    }
    state() {
      return { weight: this.weight };
    }
  };
  var Bh1750Model = class {
    constructor({ address = 35 } = {}) {
      this.address = address;
      this.lux = 300;
      this.on = false;
      this.mode = 16;
      this.mt = 69;
      this._i = 0;
      this._raw = 0;
    }
    start(read) {
      if (read) {
        this._i = 0;
        this._raw = this.raw();
      }
    }
    write(b) {
      b &= 255;
      if (b === 0) this.on = false;
      else if (b === 1) this.on = true;
      else if ((b & 248) === 64) this.mt = this.mt & 31 | (b & 7) << 5;
      else if ((b & 224) === 96) this.mt = this.mt & 224 | b & 31;
      else if ([16, 17, 19, 32, 33, 35].includes(b)) {
        this.mode = b;
        this.on = true;
      }
      return true;
    }
    raw() {
      let r = Math.ceil(this.lux * 6 / 5 - 1e-9) * (this.mt / 69);
      if (this.mode === 17 || this.mode === 33) r *= 2;
      return clamp4(Math.round(r), 0, 65535);
    }
    read() {
      const v2 = this._i === 0 ? this._raw >> 8 : this._i === 1 ? this._raw & 255 : 255;
      this._i++;
      return v2;
    }
    stop() {
    }
    setInput(d) {
      if (d && "lux" in d) this.lux = clamp4(num(d.lux), 0, 54612);
    }
    state() {
      return { lux: this.lux };
    }
  };
  var Sht31Model = class extends CmdI2C {
    constructor({ address = 68 } = {}) {
      super(address);
      this.temp = 25;
      this.hum = 50;
      this.heater = false;
    }
    _word(v2) {
      const hi = v2 >> 8 & 255, lo = v2 & 255;
      return [hi, lo, crc8([hi, lo])];
    }
    _measure() {
      const t = clamp4(Math.round((this.temp + 45) * 65535 / 175), 0, 65535);
      const h = clamp4(Math.round(this.hum * 65535 / 100), 0, 65535);
      return [...this._word(t), ...this._word(h)];
    }
    onCommand(c) {
      if (c.length < 2) return;
      const code = c[0] << 8 | c[1];
      if (code === 12397) this.heater = true;
      else if (code === 12390 || code === 12450) this.heater = false;
      else if (code === 62253) this.reply(this._word(this.heater ? 8192 : 0));
      else if (code >> 8 === 36 || code >> 8 === 44 || code === 57344 || code >> 12 === 2) this.reply(this._measure());
    }
    setInput(d) {
      if (!d) return;
      if ("temp" in d) this.temp = clamp4(num(d.temp), -40, 125);
      if ("hum" in d) this.hum = clamp4(num(d.hum), 0, 100);
    }
    state() {
      return { temp: this.temp, hum: this.hum };
    }
  };
  var Si7021Model = class extends CmdI2C {
    constructor({ address = 64 } = {}) {
      super(address);
      this.temp = 25;
      this.hum = 50;
      this.user = 58;
    }
    _rawT() {
      return clamp4(Math.round((this.temp + 46.85) * 65536 / 175.72), 0, 65535);
    }
    _rawH() {
      return clamp4(Math.round((this.hum + 6) * 65536 / 125), 0, 65535);
    }
    _w(v2) {
      const hi = v2 >> 8 & 255, lo = v2 & 255;
      return [hi, lo, crc8([hi, lo], 49, 0)];
    }
    onCommand(c) {
      const a = c[0];
      if (a === 254) this.user = 58;
      else if (a === 231) this.reply([this.user]);
      else if (a === 230 && c.length > 1) this.user = c[1];
      else if (a === 245 || a === 229) this.reply(this._w(this._rawH()));
      else if (a === 243 || a === 227) this.reply(this._w(this._rawT()));
      else if (a === 224) this.reply(this._w(this._rawT()).slice(0, 2));
      else if (a === 250 && c[1] === 15) {
        const s = [18, 52, 86, 120];
        this.reply(s.flatMap((b) => [b, crc8([b], 49, 0)]));
      } else if (a === 252 && c[1] === 201) this.reply([21, 255, crc8([21, 255], 49, 0), 0, 0, crc8([0, 0], 49, 0), 255, 255]);
      else if (a === 132 && c[1] === 184) this.reply([32]);
    }
    setInput(d) {
      if (!d) return;
      if ("temp" in d) this.temp = clamp4(num(d.temp), -40, 125);
      if ("hum" in d) this.hum = clamp4(num(d.hum), 0, 100);
    }
    state() {
      return { temp: this.temp, hum: this.hum };
    }
  };
  var Mlx90614Model = class extends CmdI2C {
    constructor({ address = 90 } = {}) {
      super(address);
      this.object = 36.5;
      this.ambient = 25;
    }
    onCommand(c) {
      const reg = c[0] & 31, ram = (c[0] & 224) === 0;
      let raw = 0;
      if (ram && reg === 6) raw = this._raw(this.ambient);
      else if (ram && (reg === 7 || reg === 8)) raw = this._raw(this.object);
      else if (!ram && c[0] === 46) raw = this.address;
      const lo = raw & 255, hi = raw >> 8 & 255;
      const a = this.address << 1 & 255;
      this.reply([lo, hi, crc8([a, c[0], a | 1, lo, hi], 7, 0)]);
    }
    _raw(t) {
      return clamp4(Math.round((t + 273.15) / 0.02), 0, 32767);
    }
    setInput(d) {
      if (!d) return;
      if ("object" in d) this.object = clamp4(num(d.object), -70, 380);
      if ("ambient" in d) this.ambient = clamp4(num(d.ambient), -40, 125);
    }
    state() {
      return { object: this.object, ambient: this.ambient };
    }
  };
  var Sgp30Model = class extends CmdI2C {
    constructor({ address = 88 } = {}, rt = null) {
      super(address);
      this.rt = rt;
      this.eco2 = 400;
      this.tvoc = 0;
      this.initAt = null;
      this.base = [35187, 35502];
    }
    _now() {
      return this.rt ? this.rt.time : 0;
    }
    _words(ws) {
      return ws.flatMap((v2) => {
        const hi = v2 >> 8 & 255, lo = v2 & 255;
        return [hi, lo, crc8([hi, lo])];
      });
    }
    warmLeft() {
      return this.initAt === null ? 15 : Math.max(0, 15 - (this._now() - this.initAt));
    }
    onCommand(c) {
      if (c.length < 2) return;
      const code = c[0] << 8 | c[1];
      if (code === 13954) this.reply(this._words([0, 328, 27180]));
      else if (code === 8239) this.reply(this._words([34]));
      else if (code === 8195) this.initAt = this._now();
      else if (code === 8200) {
        const warm = this.warmLeft() > 0;
        this.reply(this._words(warm ? [400, 0] : [clamp4(Math.round(this.eco2), 400, 6e4), clamp4(Math.round(this.tvoc), 0, 6e4)]));
      } else if (code === 8272) this.reply(this._words([13600, 18200]));
      else if (code === 8213) this.reply(this._words(this.base));
      else if (code === 8222 && c.length >= 8) this.base = [c[5] << 8 | c[6], c[2] << 8 | c[3]];
      else if (code === 8242) this.reply(this._words([54272]));
      else if (code === 6) this.initAt = null;
    }
    setInput(d) {
      if (!d) return;
      if ("eco2" in d) this.eco2 = clamp4(num(d.eco2), 400, 6e4);
      if ("tvoc" in d) this.tvoc = clamp4(num(d.tvoc), 0, 6e4);
    }
    state() {
      return { eco2: this.eco2, tvoc: this.tvoc, warm: Math.ceil(this.warmLeft()) };
    }
  };

  // src/devices/rtc.js
  var bcd = (v2) => (v2 / 10 | 0) << 4 | v2 % 10;
  var unbcd = (b) => (b >> 4 & 15) * 10 + (b & 15);
  var Ds1307Model = class {
    constructor({ address = 104, startMs } = {}, rt = null) {
      this.address = address;
      this.rt = rt;
      this.regs = new Uint8Array(64);
      this.regs[7] = 3;
      this.ptr = 0;
      this._first = true;
      this._wroteTime = false;
      this.h12 = false;
      this.halted = false;
      const ms = Number.isFinite(startMs) ? startMs : Date.now();
      this._setClock(Math.floor(ms / 1e3), this._dowOf(Math.floor(ms / 1e3)));
    }
    _now() {
      return this.rt ? this.rt.time : 0;
    }
    _dowOf(sec) {
      const d = new Date(sec * 1e3).getUTCDay();
      return d === 0 ? 7 : d;
    }
    // 월 1 … 일 7(DFRobot 과 같게)
    /** 시계를 sec(지역 시간 초)·요일 dow 로 맞춘다 */
    _setClock(sec, dow) {
      this.baseSec = sec;
      this.baseDow = dow;
      this.baseT = this._now();
      this.frac = 0;
    }
    /** 지금 시각(초, 소수 포함) */
    _sec() {
      return this.halted ? this.baseSec + this.frac : this.baseSec + this.frac + (this._now() - this.baseT);
    }
    _refresh() {
      const s = Math.floor(this._sec());
      const d = new Date(s * 1e3);
      const r = this.regs;
      r[0] = (this.halted ? 128 : 0) | bcd(d.getUTCSeconds());
      r[1] = bcd(d.getUTCMinutes());
      const h = d.getUTCHours();
      if (this.h12) {
        const hh = h % 12 === 0 ? 12 : h % 12;
        r[2] = 64 | (h >= 12 ? 32 : 0) | bcd(hh);
      } else r[2] = bcd(h);
      const days = Math.floor(s / 86400) - Math.floor(this.baseSec / 86400);
      r[3] = ((this.baseDow - 1 + days) % 7 + 7) % 7 + 1;
      r[4] = bcd(d.getUTCDate());
      r[5] = bcd(d.getUTCMonth() + 1);
      r[6] = bcd(d.getUTCFullYear() % 100);
    }
    /** 시간 레지스터에 쓴 값 → 시계 다시 맞춤 */
    _apply() {
      const r = this.regs;
      const halt = !!(r[0] & 128);
      const sec = Math.min(59, unbcd(r[0] & 127)), min = Math.min(59, unbcd(r[1] & 127));
      let hour;
      this.h12 = !!(r[2] & 64);
      if (this.h12) {
        let h = unbcd(r[2] & 31);
        if (h === 12) h = 0;
        hour = r[2] & 32 ? h + 12 : h;
      } else hour = unbcd(r[2] & 63);
      const day = Math.max(1, unbcd(r[4] & 63)), mon = Math.max(1, Math.min(12, unbcd(r[5] & 31))), year = 2e3 + unbcd(r[6]);
      const s = Math.floor(Date.UTC(year, mon - 1, day, Math.min(23, hour), min, sec) / 1e3);
      this.halted = halt;
      this._setClock(s, r[3] & 7 || 1);
    }
    start(read) {
      this._refresh();
      if (!read) {
        this._first = true;
        this._wroteTime = false;
      }
    }
    write(b) {
      b &= 255;
      if (this._first) {
        this.ptr = b & 63;
        this._first = false;
        return true;
      }
      this.regs[this.ptr] = b;
      if (this.ptr <= 6) this._wroteTime = true;
      this.ptr = this.ptr + 1 & 63;
      return true;
    }
    read() {
      const v2 = this.regs[this.ptr];
      this.ptr = this.ptr + 1 & 63;
      return v2;
    }
    stop() {
      if (this._wroteTime) this._apply();
      this._wroteTime = false;
    }
    reset() {
    }
    /** 화면: {setMs} = 그 시각(지역 시간 ms)으로 맞춤(«지금 시각으로» 단추) */
    setInput(d) {
      if (d && Number.isFinite(Number(d.setMs))) {
        const s = Math.floor(Number(d.setMs) / 1e3);
        this._setClock(s, this._dowOf(s));
      }
    }
    state() {
      return { clock: Math.floor(this._sec()) * 1e3, halted: this.halted ? 1 : 0 };
    }
  };

  // src/devices/sensors-optical.js
  var num2 = (v2, d = 0) => {
    const n = Number(v2);
    return Number.isFinite(n) ? n : d;
  };
  var Vl53l0xModel = class extends RegI2C {
    constructor({ address = 41 } = {}, rebind = null) {
      super(address);
      this.rebind = rebind;
      this.mm = 300;
      const r = this.regs;
      r[192] = 238;
      r[193] = 170;
      r[194] = 16;
      r[138] = address;
      r[9] = 0;
      this._newAddr = null;
    }
    onWrite(reg, v2) {
      const r = this.regs;
      if (reg === 0 && r[255] === 1) {
        this.page1 = v2;
        return;
      }
      if (reg === 0) {
        r[0] = v2 & 1 ? 0 : v2;
        return;
      }
      if (reg === 138) {
        this._newAddr = v2 & 127;
        r[138] = v2 & 127;
        return;
      }
      r[reg] = v2;
    }
    stop() {
      if (this._newAddr !== null) {
        const to = this._newAddr;
        this._newAddr = null;
        if (to !== this.address && to > 0 && this.rebind && this.rebind(this.address, to)) this.address = to;
      }
    }
    onReadStart(ptr) {
      if (ptr > 31 || ptr + 12 <= 20) return;
      const out = this.mm >= 2e3;
      const mm = out ? 8190 : clamp4(Math.round(this.mm), 0, 8190);
      let raw = this.regs[9] === 1 ? Math.round(mm * 4) : mm;
      raw = clamp4(raw, 0, 65535);
      if (raw === 20) raw = 21;
      const sig = out ? 16 : clamp4(Math.round(6e7 / Math.max(30, mm) / Math.max(30, mm)), 64, 65535);
      const r = this.regs;
      r[20] = out ? 4 << 3 : 11 << 3;
      for (let i = 21; i <= 25; i++) r[i] = 0;
      r[26] = 0;
      r[27] = 48;
      r[28] = sig >> 8;
      r[29] = sig & 255;
      r[30] = raw >> 8;
      r[31] = raw & 255;
      r[19] = 7;
    }
    setInput(d) {
      if (d && "mm" in d) this.mm = clamp4(num2(d.mm), 0, 2e3);
    }
    state() {
      return { mm: this.mm };
    }
  };
  var ColorTcs34725Model = class {
    constructor({ address = 41 } = {}) {
      this.address = address;
      this.regs = new Uint8Array(32);
      this.ptr = 0;
      this._first = true;
      this.r = 255;
      this.g = 0;
      this.b = 0;
      this.regs[18] = 68;
      this.regs[19] = 17;
      this.regs[1] = 255;
      this.regs[15] = 0;
    }
    start(read) {
      if (!read) this._first = true;
      else this._fill();
    }
    write(b) {
      b &= 255;
      if (this._first) {
        this._first = false;
        if (b & 128) {
          if ((b & 96) === 96) this.regs[19] &= ~16;
          else this.ptr = b & 31;
        }
        return true;
      }
      if (this.ptr !== 18 && this.ptr !== 19) this.regs[this.ptr] = b;
      this.ptr = this.ptr + 1 & 31;
      return true;
    }
    read() {
      const v2 = this.regs[this.ptr];
      this.ptr = this.ptr + 1 & 31;
      return v2;
    }
    stop() {
    }
    _fill() {
      const ch = (x) => {
        const v2 = clamp4(Math.round(x), 0, 255);
        return v2 === 255 ? 25500 : 100 * v2 + 50;
      };
      const put = (reg, v2) => {
        this.regs[reg] = v2 & 255;
        this.regs[reg + 1] = v2 >> 8 & 255;
      };
      put(20, 25500);
      put(22, ch(this.r));
      put(24, ch(this.g));
      put(26, ch(this.b));
      this.regs[19] |= 1;
    }
    setInput(d) {
      if (!d) return;
      if ("r" in d) this.r = clamp4(num2(d.r), 0, 255);
      if ("g" in d) this.g = clamp4(num2(d.g), 0, 255);
      if ("b" in d) this.b = clamp4(num2(d.b), 0, 255);
    }
    state() {
      return { r: this.r, g: this.g, b: this.b };
    }
  };
  var SWIPE = { 3: [[70, 30, 50, 50], [30, 70, 50, 50]], 4: [[30, 70, 50, 50], [70, 30, 50, 50]], 1: [[50, 50, 70, 30], [50, 50, 30, 70]], 2: [[50, 50, 30, 70], [50, 50, 70, 30]] };
  var FARISH = [[100, 96, 100, 96], [80, 80, 80, 80], [80, 80, 80, 80], [80, 80, 80, 80], [80, 80, 80, 80], [80, 80, 80, 80]];
  var ZERO = Array.from({ length: 6 }, () => [60, 60, 60, 60]);
  var GESTURES = { left: 1, right: 2, up: 3, down: 4, near: 5, far: 6 };
  var Apds9960Model = class extends RegI2C {
    constructor({ address = 57 } = {}) {
      super(address);
      this.prox = 0;
      this.light = 300;
      this.r = 120;
      this.g = 100;
      this.b = 80;
      this.queue = [];
      this.last = 0;
      this._fifo = null;
      this._fi = 0;
      this.regs[146] = 171;
    }
    onWrite(reg, v2) {
      if (reg === 128) {
        this.regs[128] = v2 & 127;
        if (!(v2 & 64)) this.queue = [];
        return;
      }
      if (reg === 231 || reg === 229 || reg === 230) return;
      if (reg >= 146 && reg <= 156) return;
      if (reg === 174 || reg === 175 || reg >= 252) return;
      this.regs[reg] = v2;
    }
    onReadStart(ptr) {
      const r = this.regs;
      this._fifo = null;
      if (ptr >= 252) {
        const batch = this.queue.shift() || [];
        this._fifo = batch.flat();
        this._fi = 0;
        return;
      }
      const put = (reg, v2) => {
        v2 = Math.max(0, Math.min(65535, Math.round(v2)));
        r[reg] = v2 & 255;
        r[reg + 1] = v2 >> 8;
      };
      put(148, this.light);
      put(150, this.r);
      put(152, this.g);
      put(154, this.b);
      r[156] = Math.max(0, Math.min(255, Math.round(this.prox)));
      r[147] = 3;
      r[174] = this.queue.length ? this.queue[0].length : 0;
      r[175] = this.queue.length ? 1 : 0;
    }
    read() {
      if (this._fifo) {
        const v2 = this._fi < this._fifo.length ? this._fifo[this._fi] : 0;
        this._fi++;
        return v2;
      }
      return super.read();
    }
    _push(code) {
      if (!(this.regs[128] & 64)) return;
      const lerp = (a, b, n) => Array.from({ length: n }, (_, i) => a.map((x, k) => Math.round(x + (b[k] - x) * i / (n - 1))));
      if (SWIPE[code]) this.queue.push(lerp(SWIPE[code][0], SWIPE[code][1], 8));
      else if (code === 5) this.queue.push(FARISH, FARISH, ...Array.from({ length: 10 }, () => ZERO));
      else if (code === 6) this.queue.push(...Array.from({ length: 10 }, () => ZERO), FARISH, FARISH);
      else return;
      this.last = code;
    }
    setInput(d) {
      if (!d) return;
      if ("prox" in d) this.prox = clamp4(num2(d.prox), 0, 255);
      if ("light" in d) this.light = clamp4(num2(d.light), 0, 65535);
      if ("r" in d) this.r = clamp4(num2(d.r), 0, 65535);
      if ("g" in d) this.g = clamp4(num2(d.g), 0, 65535);
      if ("b" in d) this.b = clamp4(num2(d.b), 0, 65535);
      if ("gesture" in d) this._push(typeof d.gesture === "string" ? GESTURES[d.gesture] : num2(d.gesture));
    }
    state() {
      return { prox: this.prox, light: this.light, r: this.r, g: this.g, b: this.b, gesture: this.last, pending: this.queue.length };
    }
  };

  // src/devices/heart.js
  var num3 = (v2, d = 0) => {
    const n = Number(v2);
    return Number.isFinite(n) ? n : d;
  };
  var RATES = [50, 100, 200, 400, 800, 1e3, 1600, 3200];
  function maximRatio(spo2) {
    const s = clamp4(spo2, 80, 100);
    return (30.354 + Math.sqrt(Math.max(0, 30.354 * 30.354 - 4 * 45.06 * (s - 94.845)))) / (2 * 45.06);
  }
  var Max30102Model = class extends RegI2C {
    constructor({ address = 87 } = {}, rt = null) {
      super(address);
      this.rt = rt;
      this.finger = 1;
      this.bpm = 75;
      this.spo2 = 98;
      this.temp = 32.5;
      this.phase = 0;
      this._seed = 12345;
      this._reset();
    }
    _now() {
      return this.rt ? this.rt.time : 0;
    }
    _reset() {
      this.regs.fill(0);
      this.regs[255] = 21;
      this.regs[254] = 3;
      this.fifo = [];
      this.rd = 0;
      this.ovf = 0;
      this._bi = 0;
      this._restart();
    }
    _restart() {
      this.t0 = this._now();
      this.made = 0;
    }
    _fs() {
      const r = this.regs;
      return RATES[r[10] >> 2 & 7] / (1 << Math.min(5, r[8] >> 5 & 7));
    }
    _slots() {
      const r = this.regs, mode = r[9] & 7;
      if (mode === 2) return [1];
      if (mode === 3) return [1, 2];
      if (mode === 7) return [r[17] & 7, r[17] >> 4 & 7, r[18] & 7, r[18] >> 4 & 7].filter((s) => s >= 1 && s <= 3);
      return [];
    }
    _noise(a) {
      this._seed = this._seed * 1103515245 + 12345 & 2147483647;
      return (this._seed / 2147483647 * 2 - 1) * a;
    }
    _sample() {
      const fs = this._fs();
      let ir, red;
      if (this.finger) {
        const A = 700;
        const R = clamp4((103.5 - this.spo2) / 17, 0.19, 2);
        let dc = Math.min(25e4, Math.max(1e5, 56e3 / R));
        const k = Math.round(dc / 65536);
        if (Math.abs(dc - k * 65536) < A) dc = k * 65536 + A * 1.5 * (dc >= k * 65536 ? 1 : -1);
        this.phase = (this.phase + this.bpm / 60 / fs) % 1;
        const p = 2 * Math.PI * this.phase;
        const ac = A / 2 * (0.75 * Math.sin(p) + 0.25 * Math.sin(2 * p - 0.8)) + this._noise(2);
        ir = dc + ac;
        red = R * (dc + maximRatio(this.spo2) * ac);
      } else {
        ir = 3e3 + this._noise(6);
        red = 2e3 + this._noise(6);
      }
      const amp = { 1: this.regs[12], 2: this.regs[13], 3: this.regs[14] };
      const val = { 1: red, 2: ir, 3: this.finger ? ir * 0.3 : 1500 };
      return this._slots().map((s) => amp[s] ? clamp4(Math.round(val[s]), 0, 262143) : 0);
    }
    _gen() {
      const mode = this.regs[9];
      if (mode & 128 || !this._slots().length) {
        this._restart();
        return;
      }
      const due = Math.floor((this._now() - this.t0) * this._fs());
      if (due - this.made > 64) this.made = due - 32;
      while (this.made < due) {
        this.fifo.push(this._sample());
        this.made++;
        if (this.fifo.length > 31) {
          if (this.regs[8] & 16) {
            this.fifo.shift();
            this.rd = this.rd + 1 & 31;
            this.ovf = Math.min(31, this.ovf + 1);
            this._bi = 0;
          } else {
            this.fifo.pop();
          }
        }
      }
    }
    onWrite(reg, v2) {
      const r = this.regs;
      if (reg === 9) {
        if (v2 & 64) {
          this._reset();
          return;
        }
        r[9] = v2;
        this._restart();
        return;
      }
      if (reg === 4 || reg === 6) {
        this.fifo = [];
        this.rd = 0;
        this._bi = 0;
        this._restart();
        return;
      }
      if (reg === 5) {
        this.ovf = 0;
        return;
      }
      if (reg === 33) {
        r[33] = v2 & 254;
        if (v2 & 1) {
          const t = clamp4(this.temp, -40, 85);
          const ti = Math.floor(t);
          r[31] = ti & 255;
          r[32] = Math.round((t - ti) * 16) & 15;
          r[1] |= 2;
        }
        return;
      }
      if (reg === 255 || reg === 254 || reg === 7) return;
      r[reg] = v2;
      if (reg === 8 || reg === 10 || reg === 17 || reg === 18) this._restart();
    }
    onReadStart() {
      this._gen();
      const r = this.regs;
      r[4] = this.rd + this.fifo.length & 31;
      r[6] = this.rd;
      r[5] = this.ovf;
    }
    read() {
      const r = this.regs, p = this.ptr;
      if (p === 7) {
        const s = this.fifo[0];
        if (!s) return 0;
        const byte = s[Math.floor(this._bi / 3)], k = this._bi % 3;
        const v3 = k === 0 ? byte >> 16 & 3 : k === 1 ? byte >> 8 & 255 : byte & 255;
        this._bi++;
        if (this._bi >= s.length * 3) {
          this.fifo.shift();
          this.rd = this.rd + 1 & 31;
          this._bi = 0;
        }
        return v3;
      }
      const v2 = r[p];
      if (p === 0 || p === 1) r[p] = 0;
      this.ptr = p + 1 & 255;
      return v2;
    }
    setInput(d) {
      if (!d) return;
      if ("finger" in d) this.finger = num3(d.finger) ? 1 : 0;
      if ("bpm" in d) this.bpm = clamp4(num3(d.bpm), 30, 200);
      if ("spo2" in d) this.spo2 = clamp4(num3(d.spo2), 80, 100);
      if ("temp" in d) this.temp = clamp4(num3(d.temp), -40, 85);
    }
    state() {
      return { finger: this.finger, bpm: this.bpm, spo2: this.spo2, temp: this.temp };
    }
  };

  // src/session.js
  var i2cSensor = (make) => (rt, d) => {
    const m = make(rt, d);
    rt.attachI2C(m.address, m);
    return { model: m, state: () => m.state(), input: (x) => m.setInput(x || {}) };
  };
  var now = () => typeof performance !== "undefined" ? performance.now() : Date.now();
  var DEVICE_KINDS = {
    "lcd-i2c": (rt, d) => {
      const m = new LcdI2C({ address: d.address ?? 32, cols: d.cols ?? 16, rows: d.rows ?? 2 });
      rt.attachI2C(m.address, m);
      return { model: m, state: () => ({ lines: m.lines(), backlight: m.backlight, version: m.version }) };
    },
    servo: (rt, d) => {
      const m = new ServoModel(rt, d.pin);
      return { model: m, state: () => ({ angle: m.angle, pulseUs: m.pulseUs }), dispose: () => m.dispose() };
    },
    // 🆕 B4 (2026-12-01)
    tone: (rt, d) => {
      const m = new ToneModel(rt, d.pin);
      return { model: m, state: () => ({ playing: m.playing, freq: Math.round(m.freq) }), dispose: () => m.dispose() };
    },
    neopixel: (rt, d) => {
      const m = new NeoPixelModel(rt, d.pin, { order: d.order || "GRB" });
      return { model: m, state: () => {
        m.flush();
        return { pixels: m.pixels, frames: m.frames };
      }, dispose: () => m.dispose() };
    },
    // 🆕 2026-12-03 — 디스플레이(글자·숫자·그림이 화면에 나오게) · 움직임(PWM 드라이버·스텝 모터)
    oled: (rt, d) => {
      const m = new OledModel({ address: d.address ?? 60, controller: d.controller });
      rt.attachI2C(m.address, m);
      return { model: m, state: () => m.state() };
    },
    tm1637: (rt, d) => {
      const m = new Tm1637Model(rt, d.clk, d.dio);
      return { model: m, state: () => m.state(), dispose: () => m.dispose() };
    },
    ht16k33: (rt, d) => {
      const m = new Ht16k33Model({ address: d.address ?? 112 });
      rt.attachI2C(m.address, m);
      return { model: m, state: () => m.state() };
    },
    pca9685: (rt, d) => {
      const m = new Pca9685Model({ address: d.address ?? 64 });
      rt.attachI2C(m.address, m);
      return { model: m, state: () => m.state() };
    },
    stepper: (rt, d) => {
      const m = new StepperModel(rt, d.step, d.dir);
      return { model: m, state: () => m.state(), dispose: () => m.dispose() };
    },
    // 🆕 2026-12-03 센서 — 값은 화면 슬라이더에서(input = session.input({ kind:'device', id, data }))
    ultrasonic: (rt, d) => {
      const m = new UltrasonicModel(rt, d.trig, d.echo);
      return { model: m, state: () => m.state(), input: (x) => m.setInput(x), dispose: () => m.dispose() };
    },
    dht: (rt, d) => {
      const m = new DhtModel(rt, d.pin, d.type);
      return { model: m, state: () => m.state(), input: (x) => m.setInput(x), dispose: () => m.dispose() };
    },
    ir: (rt, d) => {
      const m = new IrRemoteModel(rt, d.pin);
      return { model: m, state: () => m.state(), input: (x) => m.setInput(x) };
    },
    bmp280: (rt, d) => {
      const m = new Bmp280Model({ address: d.address ?? 118 });
      rt.attachI2C(m.address, m);
      return { model: m, state: () => m.state(), input: (x) => m.setInput(x) };
    },
    mpu6050: (rt, d) => {
      const m = new Mpu6050Model({ address: d.address ?? 104 }, rt);
      rt.attachI2C(m.address, m);
      return { model: m, state: () => m.state(), input: (x) => m.setInput(x) };
    },
    // 🆕 2026-12-03(이어서) 나머지 I2C 센서 — 칩 흉내(devices/sensors-env.js · rtc.js · sensors-optical.js)
    ds1307: i2cSensor((rt, d) => new Ds1307Model({ address: d.address ?? 104, startMs: d.startMs }, rt)),
    // data {setMs}
    sht31: i2cSensor((rt, d) => new Sht31Model({ address: d.address ?? 68 })),
    // data {temp, hum}
    si7021: i2cSensor((rt, d) => new Si7021Model({ address: d.address ?? 64 })),
    // data {temp, hum}
    mlx90614: i2cSensor((rt, d) => new Mlx90614Model({ address: d.address ?? 90 })),
    // data {object, ambient}
    sgp30: i2cSensor((rt, d) => new Sgp30Model({ address: d.address ?? 88 }, rt)),
    // data {eco2, tvoc}
    weight: i2cSensor((rt, d) => new I2cWeightModel({ address: d.address ?? 99 })),
    // data {weight}
    bh1750: i2cSensor((rt, d) => new Bh1750Model({ address: d.address ?? 35 })),
    // data {lux}
    color: i2cSensor((rt, d) => new ColorTcs34725Model({ address: d.address ?? 41 })),
    // data {r, g, b}
    vl53l0x: i2cSensor((rt, d) => {
      const m = new Vl53l0xModel({ address: d.address ?? 41 }, (from, to) => rt.moveI2C(from, to, m));
      return m;
    }),
    apds9960: i2cSensor((rt, d) => new Apds9960Model({ address: d.address ?? 57 })),
    // data {prox, light, r, g, b, gesture:'up'|…|1~6}
    max30102: i2cSensor((rt, d) => new Max30102Model({ address: d.address ?? 87 }, rt)),
    // data {finger 0/1, bpm, spo2, temp}
    // 🆕 2026-12-03 마이크로비트 내장 기능(메가 대역 실행) — 5×5 화면·버튼·로고·핀 터치·빛·소리·온도·가속도·나침반 + 내장 스피커
    //   입력 = session.input({ kind:'device', id, data:{ a, b, logo, touch, light, sound, temp, tiltX, tiltY, faceDown, heading, shake, freefall } })
    microbit: (rt, d) => {
      const m = new MicrobitModel();
      rt.attachMemory(m);
      const spk = rt.board.speakerPin !== void 0 ? new ToneModel(rt, rt.board.speakerPin) : null;
      return {
        model: m,
        state: () => ({ ...m.state(), speaker: spk && spk.playing ? Math.round(spk.freq) : 0 }),
        input: (data) => m.setInput(data || {}, rt.time),
        dispose: () => {
          if (spk) spk.dispose();
        }
      };
    }
  };
  var SimSession = class {
    /**
     * @param {{ emit: (msg:object) => void, setTimer?: Function, clearTimer?: Function }} io
     *   emit — 상태·시리얼·오류를 바깥(화면 스레드)으로 보낸다
     */
    constructor(io) {
      this.emit = io.emit;
      this.setTimer = io.setTimer || ((fn, ms) => setTimeout(fn, ms));
      this.clearTimer = io.clearTimer || ((h) => clearTimeout(h));
      this.speedTarget = 1;
      this.sliceMs = 8;
      this.snapshotMs = 33;
      this.maxLagMs = 250;
      this.running = false;
      this.rt = null;
      this.devices = /* @__PURE__ */ new Map();
      this._timer = null;
      this._serialOut = [];
      this._speedWin = [];
    }
    /**
     * @param {{ board: string, hex: string, devices?: Array<{id:string, kind:string, [k:string]:any}>,
     *           inputs?: { digital?: Record<string,boolean>, analog?: Record<string,number> } }} cfg
     */
    load(cfg) {
      this.stop();
      for (const d of this.devices.values()) if (d.dispose) d.dispose();
      this.devices.clear();
      const rt = new AvrRuntime(cfg.board || "uno");
      const list = (cfg.devices || []).slice();
      if (rt.board.id === "microbit" || rt.board.id === "esp32" || rt.board.id === "pico") rt.attachMemory(new ProxyIoModel());
      if (rt.board.id === "microbit" && !list.some((d) => d.kind === "microbit")) list.push({ id: "microbit", kind: "microbit" });
      for (const d of list) {
        const make = DEVICE_KINDS[d.kind];
        if (!make) {
          this.emit({ type: "warn", message: `\uC2DC\uBBAC\uB808\uC774\uC158 \uBAA8\uB378\uC774 \uC5C6\uB294 \uC7A5\uCE58: ${d.kind}`, id: d.id });
          continue;
        }
        this.devices.set(d.id, make(rt, d));
      }
      for (const [pin, high] of Object.entries(cfg.inputs?.digital || {})) rt.setDigitalInput(pin, high);
      for (const [pin, v2] of Object.entries(cfg.inputs?.analog || {})) rt.setAnalogVoltage(pin, v2);
      rt.onSerialByte((b) => this._serialOut.push(b));
      const info = rt.load(cfg.hex);
      this.rt = rt;
      this._pinsLast = "";
      const n = rt.board.digital.length;
      this._dutyHigh = new Float64Array(n);
      this._dutySince = new Float64Array(n);
      this._dutyLevel = new Uint8Array(n);
      this._dutyWin0 = rt.timeUs;
      rt.onPinChange((pin, high, t) => {
        if (this._dutyLevel[pin]) this._dutyHigh[pin] += t - this._dutySince[pin];
        this._dutyLevel[pin] = high ? 1 : 0;
        this._dutySince[pin] = t;
      });
      this.emit({ type: "loaded", bytes: info.bytes, board: rt.board.id });
      this._snapshot(true);
      return info;
    }
    start() {
      if (!this.rt || this.running) return;
      this.running = true;
      this._wall0 = now();
      this._sim0 = this.rt.time;
      this._lastSnap = 0;
      this._speedWin = [];
      this._loop();
    }
    stop() {
      this.running = false;
      if (this._timer != null) this.clearTimer(this._timer);
      this._timer = null;
      if (this.rt) this._snapshot(true);
    }
    reset() {
      if (!this.rt) return;
      const was = this.running;
      this.stop();
      this.rt.reset();
      for (const d of this.devices.values()) if (d.model.reset) d.model.reset();
      this._serialOut = [];
      this.emit({ type: "reset" });
      if (was) this.start();
      else this._snapshot(true);
    }
    /** 배속 목표(0.05~4). 바꾸는 순간부터 새 기준으로 맞춘다 */
    setSpeed(value) {
      this.speedTarget = Math.max(0.05, Math.min(4, Number(value) || 1));
      this._wall0 = now();
      this._sim0 = this.rt ? this.rt.time : 0;
      this._speedWin = [];
    }
    /** 바깥 입력: { kind:'digital', pin, high } · { kind:'analog', pin, volts } · { kind:'serial', text } · { kind:'device', id, data } */
    input(msg) {
      if (!this.rt) return;
      if (msg.kind === "digital") this.rt.setDigitalInput(msg.pin, msg.high);
      else if (msg.kind === "analog") this.rt.setAnalogVoltage(msg.pin, msg.volts);
      else if (msg.kind === "serial") this.rt.serialWrite(msg.text);
      else if (msg.kind === "device") {
        const d = this.devices.get(msg.id);
        if (d && d.input) d.input(msg.data);
      }
    }
    _loop() {
      if (!this.running) return;
      const rt = this.rt;
      const t = now();
      let targetSim = this._sim0 + (t - this._wall0) / 1e3 * this.speedTarget;
      const lagMs = (targetSim - rt.time) * 1e3;
      if (lagMs > this.maxLagMs) {
        this._wall0 = t;
        this._sim0 = rt.time;
        targetSim = rt.time + this.sliceMs / 1e3;
      }
      const deadline = t + this.sliceMs;
      try {
        while (rt.time < targetSim && now() < deadline) {
          const cycles = Math.min(2e4, Math.ceil((targetSim - rt.time) * rt.fCpu));
          rt.runCycles(cycles);
        }
      } catch (e) {
        this.running = false;
        this.emit({ type: "error", message: String(e && e.message || e) });
        return;
      }
      const after = now();
      if (after - this._lastSnap >= this.snapshotMs) {
        this._snapshot(false);
        this._lastSnap = after;
      }
      const aheadMs = (rt.time - (this._sim0 + (after - this._wall0) / 1e3 * this.speedTarget)) * 1e3;
      this._timer = this.setTimer(() => this._loop(), aheadMs > 1 ? Math.min(aheadMs, 16) : 0);
    }
    _measureSpeed() {
      const t = now();
      this._speedWin.push([t, this.rt.time]);
      while (this._speedWin.length > 2 && t - this._speedWin[0][0] > 1e3) this._speedWin.shift();
      const [t0, s0] = this._speedWin[0];
      const span = (t - t0) / 1e3;
      return span > 0.05 ? (this.rt.time - s0) / span : 0;
    }
    _snapshot(force) {
      const rt = this.rt;
      const pins = rt.board.digital.map((_, i) => rt.pinState(i));
      const tNow = rt.timeUs, win = tNow - this._dutyWin0;
      const duty = pins.map((p, i) => {
        let d;
        if (win <= 0) d = p === "high" ? 1 : 0;
        else {
          const hi = this._dutyHigh[i] + (this._dutyLevel[i] ? tNow - this._dutySince[i] : 0);
          d = Math.max(0, Math.min(1, hi / win));
        }
        this._dutyHigh[i] = 0;
        this._dutySince[i] = tNow;
        return Math.round(d * 100) / 100;
      });
      this._dutyWin0 = tNow;
      for (const [pin, v2] of rt.dutyOverride) if (pin < duty.length) duty[pin] = Math.round(v2 * 100) / 100;
      const devices = {};
      for (const [id, d] of this.devices) devices[id] = d.state();
      let serial = "";
      if (this._serialOut.length) {
        serial = String.fromCharCode(...this._serialOut.splice(0));
      }
      this.emit({
        type: "state",
        simTime: rt.time,
        speed: this.running ? this._measureSpeed() : 0,
        running: this.running,
        baud: rt.serialBaud,
        pins,
        duty,
        devices,
        serial,
        force: !!force
      });
    }
  };

  // src/sim-worker.js
  var channel = new MessageChannel();
  var pending = null;
  channel.port1.onmessage = () => {
    const fn = pending;
    pending = null;
    if (fn) fn();
  };
  var MC = "mc";
  var session = new SimSession({
    emit: (msg) => self.postMessage(msg),
    setTimer: (fn, ms) => {
      if (ms > 0) return setTimeout(fn, ms);
      pending = fn;
      channel.port2.postMessage(0);
      return MC;
    },
    clearTimer: (h) => {
      if (h === MC) pending = null;
      else clearTimeout(h);
    }
  });
  self.onmessage = (ev) => {
    const m = ev.data || {};
    try {
      switch (m.type) {
        case "load":
          session.load(m);
          if (m.autostart) session.start();
          break;
        case "start":
          session.start();
          break;
        case "stop":
          session.stop();
          break;
        case "reset":
          session.reset();
          break;
        case "input":
          session.input(m);
          break;
        case "speed":
          session.setSpeed(m.value);
          break;
        default:
          self.postMessage({ type: "warn", message: "\uC54C \uC218 \uC5C6\uB294 \uBA54\uC2DC\uC9C0: " + m.type });
      }
    } catch (e) {
      self.postMessage({ type: "error", message: String(e && e.message || e) });
    }
  };
})();
