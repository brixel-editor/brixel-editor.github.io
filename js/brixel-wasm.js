/**
 * @file brixel-wasm.js — 브라우저 안에서 avr-gcc 로 Arduino 스케치를 컴파일하는 클라이언트.
 * @description
 *   container2wasm 으로 만든 Linux VM(QEMU/emscripten) 안의 컴파일 서비스
 *   (compile-service.py + brixel-compile.py) 와 통신한다.
 *   - 코드 주입: xterm.paste → PTY stdin (BRIXEL_BOARD/base64/BRIXEL_GO 프로토콜)
 *   - HEX 회수: master.onWrite 로 stdout 캡처 → HEX_START..HEX_END 파싱
 *
 *   PC 에이전트가 없는 크롬북/데스크톱 크롬에서 "무설치·무서버" 컴파일에 사용.
 *   업로드는 WebSerialAvrUploader(Web Serial) 가 담당한다.
 *
 *   ⚠ 동작 요건: cross-origin isolation (COOP/COEP 헤더) — SharedArrayBuffer/pthreads.
 *      GitHub Pages 에선 coi-serviceworker.js 로 헤더를 주입해야 한다.
 *
 * 사용:
 *   import { BrixelWasmCompiler } from './js/brixel-wasm.js';
 *   const c = new BrixelWasmCompiler({ assetBase: 'https://.../wasm/', onLog: console.log });
 *   await c.init();                      // VM 다운로드(~460MB) + 부팅 (1회성)
 *   const r = await c.compile(code, 'uno');  // { ok, hex, flashBytes, flashPct, compileMs }
 */

const XTERM_URL    = 'https://unpkg.com/xterm@5.3.0/lib/xterm.js';
const XTERMPTY_URL = 'https://unpkg.com/xterm-pty/index.js';

/** 번역 사전에서 문구 찾기(사전이 없으면 한국어) */
const T = (key, ko) => (typeof window !== 'undefined' && window.IDEI18n) ? window.IDEI18n.getMsg(key, ko) : ko;

export class BrixelWasmCompiler {
  /** 컴파일러 파일을 서버에서 못 받았을 때 사용자에게 보일 문구(원인 코드는 괄호 안) */
  static serverMissingMsg(why, url) {
    const name = String(url || '').split('/').pop();
    return T('wasm_server_missing', '브라우저 컴파일러 파일({name})을 서버에서 받지 못했어요 [{why}]. 잠시 뒤 다시 해 보거나, PC 에이전트를 설치해 컴파일하세요.')
      .replace('{name}', name).replace('{why}', why);
  }

  /**
   * @param {object} opts
   * @param {string} opts.assetBase  WASM 자산(load.js/out.js/qemu*.{wasm,data}/dist/vendor) 의 기준 URL (끝에 / 포함)
   * @param {(msg:string)=>void} [opts.onLog]      로그 콜백
   * @param {(p:number,msg?:string)=>void} [opts.onProgress]  0~100 진행률 (다운로드/부팅)
   * @param {HTMLElement|null} [opts.terminalEl]   xterm 표시용 요소(없으면 화면 밖 hidden)
   */
  constructor({ assetBase = './wasm/', dataUrl = null, onLog = () => {}, onProgress = () => {}, terminalEl = null } = {}) {
    // 절대 URL 로 정규화: dynamic import() 는 "모듈(/js/) 기준", <script src> 은 "문서(/) 기준"
    // 으로 상대경로를 다르게 해석하므로, 절대 URL 로 통일해야 둘 다 올바르게 동작한다.
    const withSlash = assetBase.endsWith('/') ? assetBase : assetBase + '/';
    this.assetBase = (typeof document !== 'undefined')
      ? new URL(withSlash, document.baseURI).href
      : withSlash;
    // 대용량 rootfs(qemu-system-x86_64.data, ~464MB)만 별도 URL(GitHub Release 등)에서 받기.
    // 작은 파일(out.js/load.js/arg-module.js/qemu.wasm)은 same-origin(assetBase)에 두면
    // cross-origin ES 모듈 import(CORS) 문제를 피한다.
    this.dataUrl = dataUrl;
    this.onLog = onLog;
    this.onProgress = onProgress;
    this.terminalEl = terminalEl;
    this._ready = null;
    this._booted = false;
    this._busy = false;
    this._captureBuf = '';
    this._waiters = new Set();
    this._xterm = null;
    this._master = null;
    this._slave = null;
  }

  /** 라이브러리 스크립트(load.js, arg-module.js)를 classic script 로 주입하고 로드 완료를 기다린다. */
  _injectScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('script load failed: ' + src));
      document.head.appendChild(s);
    });
  }

  /**
   * URL 을 ArrayBuffer 로 가져오되 Cache API 로 영구 캐싱한다.
   * 캐시 히트면 다운로드 생략(다음 방문부터 403MB 안 받음). 미스면 받으며 진행률 콜백.
   * @param {string} url
   * @param {(pct:number,recv:number,total:number)=>void} [onProg]
   */
  // ── 내려받은 컴파일러 파일 보관(2026-12-02) ──
  //   예전엔 Cache API 에 넣었는데 400MB 넘는 .data 는 «Unexpected internal error» 로 저장이 안 돼 새로고침마다 다시 받았다.
  //   → OPFS(브라우저 전용 파일 저장소 — 큰 파일용)에 저장 + 서버 파일 정보(ETag·수정 시각·크기)를 같이 적어 두고,
  //     다음에 쓸 때 HEAD 로 서버 정보가 같은지만 확인(서버 판이 바뀌면 다시 받는다 · 오프라인이면 저장본 사용).
  static _opfsName(url) { return url.replace(/^https?:\/\//, '').replace(/[^A-Za-z0-9._-]/g, '_').slice(-200); }
  static async _opfsDir() {
    if (!(navigator.storage && navigator.storage.getDirectory)) return null;
    const root = await navigator.storage.getDirectory();
    return root.getDirectoryHandle('brixel-wasm', { create: true });
  }
  static _sig(h) { return [h.get('etag') || '', h.get('last-modified') || '', h.get('content-length') || ''].join('|'); }
  /** 이 주소의 파일이 이미 저장돼 있나(서버와 같은 판인지는 안 본다 — 미리 부팅할지 정할 때) */
  static async isStored(url) {
    try {
      const dir = await BrixelWasmCompiler._opfsDir(); if (!dir) return false;
      await dir.getFileHandle(BrixelWasmCompiler._opfsName(url) + '.meta');
      return true;
    } catch (e) { return false; }
  }

  async _fetchCached(url, onProg) {
    const name = BrixelWasmCompiler._opfsName(url);
    // 개발 폴더(localhost 의 wasm-<종류>-dev/)는 저장하지 않는다 — 다시 만들면 바로 새 판을 쓰게(2026-12-02)
    const isDev = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/wasm-[a-z0-9]+-dev\//.test(url);
    let dir = null;
    if (!isDev) { try { dir = await BrixelWasmCompiler._opfsDir(); } catch (e) { /* 비공개 창 등 */ } }
    try { caches.delete('brixel-wasm-v1'); } catch (e) {}   // 옛 Cache API 저장본(안 쓰는 것) 정리
    if (dir) {
      try {
        const meta = JSON.parse(await (await (await dir.getFileHandle(name + '.meta')).getFile()).text());
        let same = true;
        try {
          const h = await fetch(url, { method: 'HEAD', cache: 'no-store' });
          if (h.ok) same = BrixelWasmCompiler._sig(h.headers) === meta.sig;
        } catch (e) { /* 오프라인 — 저장본 사용 */ }
        if (same) {
          const f = await (await dir.getFileHandle(name)).getFile();
          if (f.size === meta.size) {
            this.onLog(T('wasm_cached', '💾 저장된 컴파일러 사용 (다운로드 생략): {name}').replace('{name}', url.split('/').pop()));
            if (onProg) onProg(100, f.size, f.size);
            return await f.arrayBuffer();
          }
        } else {
          this.onLog(T('wasm_new_version', '🔄 서버의 컴파일러가 새 판이에요 — 다시 받습니다: {name}').replace('{name}', url.split('/').pop()));
        }
      } catch (e) { /* 저장본 없음 */ }
    }
    const resp = await fetch(url, { cache: 'no-store' });
    if (!resp.ok) throw new Error(BrixelWasmCompiler.serverMissingMsg(resp.status, url));
    // 웹페이지(HTML)가 대신 오면 = 서버에 파일이 없거나 오류(예전 서비스워커가 index.html 을 대신 주기도 했다)
    if (/text\/html/i.test(resp.headers.get('content-type') || '')) throw new Error(BrixelWasmCompiler.serverMissingMsg('HTML', url));
    const total = +resp.headers.get('content-length') || 0;
    let buf;
    if (resp.body && total && onProg) {
      // content-length 는 압축 전송(gzip)이면 «압축된 크기»라 실제 내용보다 작을 수 있다 → 넘치면 버퍼를 키운다
      //   (예전엔 고정 크기 버퍼에 넣다가 「offset is out of bounds」 로 죽었다 — 2026-12-02)
      let u8 = new Uint8Array(total);
      const reader = resp.body.getReader();
      let recv = 0, last = -1;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (recv + value.length > u8.length) {
          const bigger = new Uint8Array(Math.max(u8.length * 2, recv + value.length));
          bigger.set(u8.subarray(0, recv));
          u8 = bigger;
        }
        u8.set(value, recv);
        recv += value.length;
        const pct = Math.min(100, Math.round((recv / total) * 100));
        if (pct !== last) { last = pct; onProg(pct, recv, total); }
      }
      buf = recv === u8.length ? u8.buffer : u8.slice(0, recv).buffer;
    } else {
      buf = await resp.arrayBuffer();
    }
    // .wasm 은 첫 4바이트가 「\0asm」 이어야 한다 — 아니면 엉뚱한 파일(캐시에 넣지 않는다)
    if (/\.wasm(\?|$)/.test(url)) {
      const m = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
      if (!(m[0] === 0 && m[1] === 0x61 && m[2] === 0x73 && m[3] === 0x6d)) throw new Error(BrixelWasmCompiler.serverMissingMsg('not wasm', url));
    }
    if (dir) {
      try {
        try { if (navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
        const fh = await dir.getFileHandle(name, { create: true });
        const w = await fh.createWritable();
        await w.write(buf); await w.close();
        const mh = await dir.getFileHandle(name + '.meta', { create: true });
        const mw = await mh.createWritable();
        await mw.write(JSON.stringify({ sig: BrixelWasmCompiler._sig(resp.headers), size: buf.byteLength, url, at: Date.now() }));
        await mw.close();
        this.onLog(T('wasm_saved', '💾 컴파일러를 이 브라우저에 저장했어요(다음부터 다운로드 생략): {name}').replace('{name}', url.split('/').pop()));
      } catch (e) { this.onLog(T('wasm_save_fail', '⚠️ 컴파일러 저장 실패(다음에 다시 받아요): {error}').replace('{error}', e.message)); }
    }
    return buf;
  }

  _wireCapture() {
    const dec = new TextDecoder();
    this._master.onWrite(([data, ack]) => {
      this._captureBuf += dec.decode(data, { stream: true });
      this._waiters.forEach((w) => w());
      ack();
    });
  }

  /** marker(문자열 substring 또는 RegExp)가 캡처 버퍼에 나타날 때까지 대기. */
  _waitFor(marker, timeoutMs) {
    return new Promise((resolve, reject) => {
      const t0 = Date.now();
      let timer = null;
      const test = () => {
        if (marker instanceof RegExp) return this._captureBuf.match(marker);
        const i = this._captureBuf.indexOf(marker);
        return i >= 0 ? i : null;
      };
      const tryResolve = () => {
        const r = test();
        if (r !== null && r !== undefined) { this._waiters.delete(w); if (timer) clearTimeout(timer); resolve(r); return true; }
        if (Date.now() - t0 > timeoutMs) { this._waiters.delete(w); if (timer) clearTimeout(timer); reject(new Error('timeout: ' + marker)); return true; }
        return false;
      };
      const w = () => tryResolve();
      if (tryResolve()) return;
      this._waiters.add(w);
      // VM 이 출력 없이 멈춰도 타임아웃이 발동하도록 강제 타이머. (onWrite 콜백이 안 와도 reject)
      timer = setTimeout(() => tryResolve(), timeoutMs + 50);
    });
  }

  /** VM 자산 다운로드 + 부팅. 멱등(여러 번 호출해도 1회만). */
  init() {
    if (this._ready) return this._ready;
    this._ready = (async () => {
      if (!self.crossOriginIsolated) {
        this.onLog(T('wasm_need_isolation', '⚠️ crossOriginIsolated=false — COOP/COEP 헤더(coi-serviceworker) 필요'));
      }
      // 1) xterm + xterm-pty 로드 (paste 주입 / onWrite 캡처용)
      await import(XTERM_URL);
      await import(XTERMPTY_URL);
      this.onProgress(5, 'assets');

      // 2) Module 준비 (load.js 가 이걸 참조)
      const base = this.assetBase;
      const Module = (self.Module = self.Module || {});
      const dataUrl = this.dataUrl;
      Module.locateFile = (p) => (dataUrl && p.endsWith('.data')) ? dataUrl : base + p;  // .data 만 별도 URL
      // out.js 를 same-origin Blob URL 로 변환한다.
      //  emscripten pthread 워커는 same-origin 또는 blob 스크립트만 허용 → cross-origin(gorillacell)
      //  URL 을 mainScriptUrlOrBlob 에 그대로 쓰면 new Worker() 가 SecurityError 로 막힌다.
      //  blob URL 은 same-origin 으로 취급되어 워커 생성이 가능하다.
      let outResp;
      // 2026-12-03: 작은 파일(out.js·load.js·arg-module.js)은 늘 새로 받는다 — 서버의 컴파일러를 새 판으로 바꿨는데 브라우저 캐시의
      //   옛 load.js(.data 안 파일 위치표)가 새 .data 와 섞여 VM 이 «Not a migration stream» 으로 부팅 92% 에서 멈췄다(실측).
      const fresh = '?v=' + Date.now();
      try { outResp = await fetch(base + 'out.js' + fresh, { cache: 'no-store' }); } catch (e) { throw new Error(BrixelWasmCompiler.serverMissingMsg(e.message, base + 'out.js')); }
      if (!outResp.ok || /text\/html/i.test(outResp.headers.get('content-type') || '')) {
        throw new Error(BrixelWasmCompiler.serverMissingMsg(outResp.ok ? 'HTML' : outResp.status, base + 'out.js'));
      }
      const outBlobUrl = URL.createObjectURL(new Blob([await outResp.text()], { type: 'text/javascript' }));
      Module.mainScriptUrlOrBlob = outBlobUrl;   // 워커가 이 blob URL 로 생성됨 (same-origin)
      Module.preRun = Module.preRun || [];
      Module.printErr = (t) => this.onLog(t);

      // 2.5) wasm(41MB) — Cache API 캐싱 후 Module.wasmBinary 로 주입(emscripten 내부 fetch 생략)
      Module.wasmBinary = await this._fetchCached(
        base + 'qemu-system-x86_64.wasm',
        (pct, recv, total) => this.onProgress(5 + Math.round(pct * 0.1), `${T('wasm_prog_engine', '엔진')} ${(recv / 1048576) | 0}/${(total / 1048576) | 0}MB`)
      );

      // 2.6) 대용량 rootfs(.data, ~403MB) — Cache API 캐싱 + getPreloadedPackage 로 주입.
      //   load.js 내부 fetch 대신 사용 → 진행률 표시 + 다음부터 다운로드 생략(영구 캐시).
      const dataResolved = (dataUrl) || (base + 'qemu-system-x86_64.data');
      const dataBuf = await this._fetchCached(
        dataResolved,
        (pct, recv, total) => this.onProgress(15 + Math.round(pct * 0.7), `${T('wasm_prog_download', '다운로드')} ${(recv / 1048576) | 0}/${(total / 1048576) | 0}MB`)
      );
      Module.getPreloadedPackage = () => dataBuf;

      // 3) load.js (데이터 패키지 등록 — getPreloadedPackage 로 즉시) + arg-module.js (QEMU 인자)
      await this._injectScript(base + 'load.js' + fresh);
      await this._injectScript(base + 'arg-module.js' + fresh);
      this.onProgress(88, 'boot');

      // 4) PTY 구성
      const { master, slave } = openpty();
      this._master = master;
      this._slave = slave;
      Module.pty = slave;

      // xterm (paste 주입 통로). 표시 요소 없으면 화면 밖.
      let host = this.terminalEl;
      if (!host) {
        host = document.createElement('div');
        host.style.cssText = 'position:absolute;left:-9999px;width:600px;height:200px;';
        document.body.appendChild(host);
      }
      this._xterm = new Terminal({ convertEol: false });
      this._xterm.open(host);
      this._xterm.loadAddon(master);
      this._wireCapture();

      // 5) /pack/info + TTY poll preRun (하네스와 동일)
      const info = 't:' + Math.round(Date.now() / 1000) + '\n';
      Module.preRun.push((mod) => { try { mod.FS.mkdir('/pack'); } catch (e) {} mod.FS.writeFile('/pack/info', info); });
      let readableCallbacks = [];
      slave.onReadable(() => { readableCallbacks.forEach((cb) => cb()); readableCallbacks = []; });
      Module.preRun.push((mod) => {
        mod.TTY.stream_ops.poll = (stream, timeout, notifyCallback) => {
          if (slave.readable) return 1;
          if (notifyCallback != null) {
            notifyCallback.registerCleanupFunc(() => {
              const i = readableCallbacks.indexOf(notifyCallback);
              if (i !== -1) readableCallbacks.splice(i, 1);
            });
            readableCallbacks.push(notifyCallback);
          }
          return 0;
        };
      });

      // 6) out.js (emscripten) 동적 import 후 부팅 — blob URL 로 import (same-origin)
      const mod = await import(outBlobUrl);
      const initEmscriptenModule = mod.default;
      initEmscriptenModule(Module);   // 비동기 부팅 시작 (await 하면 종료까지 안 끝남)

      // 7) 컴파일 서비스 준비(BRIXEL_READY) 대기
      this.onProgress(92, 'booting VM');
      await this._waitFor('BRIXEL_READY', 600000);
      this._booted = true;
      this.onProgress(100, 'ready');
      this.onLog(T('wasm_ready', '✅ WASM 컴파일러 준비 완료'));
    })();
    // 초기화 실패(예: 대용량 다운로드 중 네트워크 끊김)가 영구 캐시되지 않도록 리셋 →
    // 다음 호출에서 재시도 가능(새로고침 불필요).
    this._ready.catch(() => { this._ready = null; });
    return this._ready;
  }

  /**
   * Arduino 스케치를 컴파일한다.
   * @param {string} code   생성된 .ino C++ 코드
   * @param {string} board  'uno' | 'nano' | 'mega' | 'leonardo'
   * @returns {Promise<{ok:boolean, rc:number, hex:?string, flashBytes:?number, flashPct:?number, compileMs:?number, wallMs:number, raw:string}>}
   */
  async compile(code, board = 'uno') {
    await this.init();
    if (this._busy) throw new Error('compile already in progress');
    this._busy = true;
    try {
      this._captureBuf = '';
      const b64 = btoa(unescape(encodeURIComponent(code)));
      const lines = [];
      for (let i = 0; i < b64.length; i += 200) lines.push(b64.slice(i, i + 200));
      lines.push('BRIXEL_GO');
      const t0 = performance.now();
      // 2026-12-02: 한꺼번에 붙여 넣으면 VM 의 터미널 입력 버퍼(약 4KB)가 넘쳐 글자가 사라졌다
      //   (두 번째 컴파일이 «BRIXEL_GO» 를 잃고 끝없이 기다림 — 실측). → 조금씩 보낸다.
      //   새 VM 은 줄 묶음마다 «BRIXEL_ACK n» 으로 받았다고 알린다. 옛 VM(ACK 없음)은 시간 간격을 두고 보낸다.
      this._xterm.paste('BRIXEL_BOARD ' + board + '\n');
      let ackMode = false;
      try { await this._waitFor(/BRIXEL_ACK 0\r*\n/, 3000); ackMode = true; } catch (e) { /* 옛 VM */ }
      const STEP = 8;   // 8줄 ≈ 1.6KB — 버퍼의 절반 아래
      for (let i = 0; i < lines.length; i += STEP) {
        this._xterm.paste(lines.slice(i, i + STEP).join('\n') + '\n');
        const sent = Math.min(i + STEP, lines.length);
        if (sent >= lines.length) break;
        if (ackMode) {
          try { await this._waitFor(new RegExp('BRIXEL_ACK ' + sent + '\\r*\\n'), 20000); }
          catch (e) { ackMode = false; await new Promise((r) => setTimeout(r, 300)); }
        } else {
          await new Promise((r) => setTimeout(r, 300));
        }
      }
      // 2026-12-03: 180초 → 600초 — 한글 OLED 처럼 큰 라이브러리를 쓰는 코드의 첫 컴파일이 이 PC 에서도 98초였다(느린 학교 PC 는 180초를 넘김 — 운영자 실기)
      const rcM = await this._waitFor(/BRIXEL_DONE (\d+)/, 600000);
      const wallMs = Math.round(performance.now() - t0);
      const m = this._captureBuf;
      const rc = rcM ? parseInt(rcM[1], 10) : -1;
      const hs = m.indexOf('HEX_START');
      const he = m.indexOf('HEX_END');
      let hex = null;
      if (hs >= 0 && he > hs) hex = m.slice(hs + 'HEX_START'.length, he).replace(/\r/g, '').trim();
      // ESP32·피코(기록 재현 판): 파일은 «FILE_START <이름> <바이트 수>» base64 줄들 «FILE_END» (2026-12-02)
      const files = [];
      //   2026-12-03: 셋째 칸 = 굽는 주소(ESP32 «0x1000» 등 · 피코는 «-»)
      //   넷째 칸 «gz» = gzip 으로 줄여 보낸 것(2026-12-03 — 터미널로 넘기는 시간이 길었다) → 브라우저 기본 DecompressionStream 으로 푼다
      const fre = /FILE_START (\S+) (\d+)(?: (\S+))?(?: (gz))?\r*\n([\s\S]*?)FILE_END/g;
      let fm;
      while ((fm = fre.exec(m))) {
        const bin = atob(fm[5].replace(/[^A-Za-z0-9+/=]/g, ''));
        let data = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
        if (fm[4] === 'gz') data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
        const address = fm[3] && fm[3] !== '-' ? parseInt(fm[3], 16) : null;
        if (data.length === +fm[2]) files.push({ name: fm[1], data, address });
      }
      const fb = m.match(/FLASH_BYTES=(\d+)/);
      const pct = m.match(/FLASH_PCT=(\d+)/);
      const cms = m.match(/COMPILE_MS=(\d+)/);
      return {
        ok: rc === 0 && (!!hex || files.length > 0),
        rc, hex, files,
        flashBytes: fb ? +fb[1] : null,
        flashPct: pct ? +pct[1] : null,
        compileMs: cms ? +cms[1] : null,
        wallMs,
        raw: m,
      };
    } finally {
      this._busy = false;
    }
  }

  get isReady() { return this._booted; }
}

if (typeof window !== 'undefined') window.BrixelWasmCompiler = BrixelWasmCompiler;
