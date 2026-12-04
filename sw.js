/**
 * Brixel Editor — Service Worker
 *
 * 두 역할을 하나의 SW 로 통합:
 *  1) PWA: network-first 캐시 → 설치 + 오프라인 (모든 OS).
 *  2) Cross-origin isolation: 응답에 COOP/COEP(credentialless) 주입 →
 *     SharedArrayBuffer/WASM 컴파일러(크롬북) 활성화. GitHub Pages 헤더 제약 우회.
 *  (coi-serviceworker 와 scope `/` 충돌을 피하려고 COI 로직을 여기로 병합)
 */

const CACHE_VERSION = 'brixel-v11';   // 2026-12-02 v11: 옛 동적 캐시(컴파일러 대용량 파일이 들어갔던 것) 비우기
const CACHE_STATIC  = `${CACHE_VERSION}-static`;
const CACHE_DYNAMIC = `${CACHE_VERSION}-dynamic`;

// 🆕 2026-12-04 개발 서버(localhost·127.0.0.1)에서는 아무것도 캐시하지 않는다.
//   왜: 사전 캐시(PRECACHE_URLS)는 «설치할 때 한 번»만 쓰이고 CACHE_VERSION 이 바뀌어야 버려진다.
//   그래서 고친 내용이 화면에 안 나왔다 — 실측 2026-12-04: 서버는 1.4.28(70,452B)을 주는데 화면은
//   캐시 속 1.4.19(61,791B). brixel/*.js 는 사전 캐시가 아니라 새 판이 와서 «새 블록 + 옛 화면»이 섞였다.
//   COOP/COEP 주입(브라우저 컴파일러의 SharedArrayBuffer)은 개발에서도 그대로 한다.
const DEV = ['localhost', '127.0.0.1'].indexOf(self.location.hostname) >= 0;

// 페이지 첫 로드 시 미리 캐시할 핵심 정적 자원
const PRECACHE_URLS = [
    './',
    'index.html',
    'assets/styles.min.css',
    'styles.css',
    'manifest.json',
    'icon.png',
    'brixel-logo.svg',
    'brixel-editor-logo.svg',
    'brixel-logo-transparent.svg'
];

// 설치 — 정적 자원 사전 캐싱
self.addEventListener('install', (event) => {
    event.waitUntil(
        (DEV
            ? Promise.resolve()                       // 개발 서버: 사전 캐시 안 함
            : caches.open(CACHE_STATIC)
                .then((cache) => cache.addAll(PRECACHE_URLS).catch(err => {
                    console.warn('[SW] 일부 자원 사전 캐시 실패:', err);
                })))
            .then(() => self.skipWaiting())
    );
});

// 활성화 — 옛 캐시 정리
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys.filter((k) => DEV || !k.startsWith(CACHE_VERSION))   // 개발 서버: 남김없이 비운다
                    .map((k) => caches.delete(k))
            )
        ).then(() => self.clients.claim())
    );
});

// COOP/COEP 헤더 주입 — cross-origin isolation (SharedArrayBuffer/WASM 컴파일러).
// coi-serviceworker 의 credentialless 로직을 캐시 전략과 병합.
const COEP_CREDENTIALLESS = true;
function withCoiHeaders(response) {
    // opaque(no-cors, status 0) 응답은 헤더 수정 불가 → 그대로 반환
    if (!response || response.status === 0) return response;
    const h = new Headers(response.headers);
    h.set('Cross-Origin-Embedder-Policy', COEP_CREDENTIALLESS ? 'credentialless' : 'require-corp');
    if (!COEP_CREDENTIALLESS) h.set('Cross-Origin-Resource-Policy', 'cross-origin');
    h.set('Cross-Origin-Opener-Policy', 'same-origin');
    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: h
    });
}

// fetch — COI 헤더 주입 + network-first 캐시(오프라인 fallback)
self.addEventListener('fetch', (event) => {
    const { request } = event;
    // GET / HTTP 만, 그 외 스킴 무시
    if (request.method !== 'GET') return;
    if (!request.url.startsWith('http')) return;
    // 에이전트 API / WebSocket 은 가로채지 않음 (실시간 통신 보존).
    // ⚠️ 'http://localhost:' 광역 제외 금지 — 사이트가 localhost 로 서빙될 때
    //    모든 요청이 걸려 COI 헤더가 안 입혀진다. 에이전트는 /api/(GET) + ws:// + POST(아래 GET 체크)로 충분히 걸러짐.
    if (request.url.includes('/api/') || request.url.startsWith('ws://')) return;

    // COEP credentialless: cross-origin no-cors 요청은 credentials 제거
    const req = (COEP_CREDENTIALLESS && request.mode === 'no-cors')
        ? new Request(request, { credentials: 'omit' })
        : request;

    // 개발 서버: 캐시를 아예 거치지 않는다 — 늘 서버의 지금 파일. 실패하면 실패를 그대로 보여 준다
    // (옛 캐시로 때우면 «고친 게 안 보인다»가 조용히 생긴다). COI 헤더는 그대로 입힌다.
    if (DEV) {
        event.respondWith(fetch(req).then((r) => withCoiHeaders(r)));
        return;
    }

    event.respondWith(
        fetch(req)
            .then((response) => {
                // 같은 출처 정상 응답은 캐시(원본 저장) 후 COI 헤더 입혀 반환
                // (2026-12-02) 브라우저 컴파일러 파일(수백 MB~1GB)은 서비스워커 캐시에 넣지 않는다 — brixel-wasm.js 가 OPFS 에 따로 보관
                const isCompilerAsset = /qemu-system-x86_64\.(data|wasm)(\?|$)|\/wasm-[a-z0-9]+-dev\//.test(request.url);
                if (response.status === 200 && response.type === 'basic' && !isCompilerAsset) {
                    const copy = response.clone();
                    caches.open(CACHE_DYNAMIC).then((cache) => cache.put(request, copy));
                }
                return withCoiHeaders(response);
            })
            // (2026-12-02) index.html 대체는 «페이지 이동»에만. 예전엔 모든 요청에 index.html 을 돌려줘서,
            //   브라우저 컴파일러 파일(교차 출처 · 서버 500 → CORS 실패)을 받을 때 웹페이지가 대신 들어가
            //   「offset is out of bounds」 같은 엉뚱한 오류가 났다. 다른 요청은 캐시에 없으면 실패를 그대로 알린다.
            .catch(() =>
                caches.match(request)
                    .then((cached) => cached || (request.mode === 'navigate' ? caches.match('index.html') : null))
                    .then((cached) => cached ? withCoiHeaders(cached) : Response.error())
            )
    );
});
