/* 스윙 레이더 — 폰 바탕화면 앱(홈 화면 추가) 실행용 서비스 워커
 *
 *  - 화면(index.html) : 인터넷에서 새것을 먼저 받고, 인터넷이 없을 때만 저장본을 연다.
 *  - data/*.json      : 매일 바뀌는 스캔 자료라 항상 인터넷에서 새로 받는다(network-first).
 *                       작은 핵심 파일만 최근 40개까지 저장해 두고, 인터넷이 없을 때 대신 쓴다.
 *  - 아이콘·매니페스트 : 저장본을 먼저 쓰고 뒤에서 새것으로 바꿔 둔다.
 */
const SHELL_CACHE = "swing-radar-shell-v4";
const DATA_CACHE = "swing-radar-data-v1";
const DATA_KEEP = 40;
const SCOPE = new URL("./", self.location.href).pathname; // "/swing-radar/"

const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([SHELL_CACHE, DATA_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isCacheableData(pathname) {
  const name = pathname.slice(SCOPE.length + "data/".length);
  if (name.startsWith("charts/") || name.startsWith("stocks/")) return false;
  if (name === "quotes.json") return false; // 3MB가 넘는 시세 전체 파일은 저장하지 않는다
  return name.endsWith(".json");
}

async function trimCache(cache, max) {
  const keys = await cache.keys();
  if (keys.length <= max) return;
  for (let i = 0; i < keys.length - max; i++) {
    await cache.delete(keys[i]);
  }
}

async function dataNetworkFirst(req) {
  const cache = await caches.open(DATA_CACHE);
  try {
    const res = await fetch(req);
    if (res && res.ok && isCacheableData(new URL(req.url).pathname)) {
      const copy = res.clone();
      cache.put(req, copy)
        .then(() => trimCache(cache, DATA_KEEP))
        .catch(() => {});
    }
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    return new Response(JSON.stringify({ ok: false, offline: true }), {
      status: 503,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
}

async function pageNetworkFirst(req) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(req, { cache: "no-store" });
    if (res && res.ok) {
      cache.put("index.html", res.clone()).catch(() => {});
    }
    return res;
  } catch (err) {
    const hit = (await cache.match(req)) || (await cache.match("index.html")) || (await cache.match("./"));
    if (hit) return hit;
    return new Response(
      "<!doctype html><html lang='ko'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>" +
      "<title>스윙 레이더</title><body style='font-family:sans-serif;padding:24px;line-height:1.6'>" +
      "<b>인터넷에 연결되지 않았어요.</b><br>잠시 뒤 다시 열어 주세요.</body></html>",
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

async function shellStaleWhileRevalidate(req) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req)
    .then((res) => {
      if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
      return res;
    })
    .catch(() => null);
  if (hit) return hit;
  const res = await net;
  return res || new Response("", { status: 504 });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try {
    url = new URL(req.url);
  } catch (err) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE)) return;

  if (url.pathname.startsWith(SCOPE + "data/")) {
    event.respondWith(dataNetworkFirst(req));
    return;
  }
  if (req.mode === "navigate" || url.pathname === SCOPE || url.pathname === SCOPE + "index.html") {
    event.respondWith(pageNetworkFirst(req));
    return;
  }
  event.respondWith(shellStaleWhileRevalidate(req));
});
