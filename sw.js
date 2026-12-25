// 每次修改 index.html 或新增/更新 CSV 檔案後，記得把這個版本號往上加（例如 v8 -> v9）
const CACHE_NAME = 'dafu-daily-bible-v8';

// 在這裡列出所有需要離線快取的檔案（包含多個 CSV 進度表）
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './bible-cunp.json',

  // ===== 雲端 CSV 讀經進度表清單（與 index.html 的 AUTO_LOAD_CSVS 保持一致） =====
  './一年速讀聖經進度表.csv',
   './2027每日研經釋義進度.csv'
  // './2027_yearly.csv',
  // './2027_psalms.csv'
];

// 安裝階段：將上方清單的所有檔案寫入離線快取
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // 逐一快取，避免單一 CSV 檔名打錯時導致整個離線快取失敗
      return Promise.allSettled(
        ASSETS.map((url) => cache.add(url))
      );
    })
  );
  self.skipWaiting();
});

// 啟用階段：自動刪除舊版本的快取，釋放手機空間
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 攔截請求：有網路時優先抓最新版並更新快取；沒網路時改讀離線快取
self.addEventListener('fetch', (e) => {
  // 只處理 GET 請求
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok) {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, resClone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
