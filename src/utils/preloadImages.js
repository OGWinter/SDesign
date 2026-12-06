/**
 * Preloads unique image URLs and awaits decode() so GPU textures are ready
 * before cards land. Enforces a per-image timeout so broken URLs never hang.
 */
export function preloadImages(urls, { onProgress, timeoutMs = 5000 } = {}) {
  const uniqueUrls = Array.from(new Set(urls.filter(Boolean)));
  const total = uniqueUrls.length;

  if (total === 0) {
    onProgress?.(1, 0, 0);
    return { promise: Promise.resolve(), cancel: () => {} };
  }

  let settled = 0;
  let cancelled = false;

  const markOneDone = () => {
    if (cancelled) return;
    settled += 1;
    onProgress?.(settled / total, settled, total);
  };

  const tasks = uniqueUrls.map(
    (url) =>
      new Promise((resolve) => {
        const img = new Image();
        let finished = false;

        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          markOneDone();
          resolve();
        };

        const timer = setTimeout(finish, timeoutMs);

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(finish).catch(finish);
          } else {
            finish();
          }
        };

        img.onerror = finish;
        img.src = url;
      })
  );

  return {
    promise: Promise.all(tasks).then(() => undefined),
    cancel: () => {
      cancelled = true;
    },
  };
}
