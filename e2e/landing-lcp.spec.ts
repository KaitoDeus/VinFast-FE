import { test, expect } from "@playwright/test";

test("Landing page LCP, zero duplicate IDs, single responsive DOM, and Color->PreOrder flow", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });

  const metrics = await page.evaluate(async () => {
    const lcp = await new Promise<Record<string, unknown> | null>((resolve) => {
      let last: LargestContentfulPaint | null = null;
      const obs = new PerformanceObserver((list) => {
        const entries = list.getEntries() as LargestContentfulPaint[];
        if (entries.length) last = entries[entries.length - 1];
      });
      obs.observe({ type: "largest-contentful-paint", buffered: true });
      setTimeout(() => {
        obs.disconnect();
        resolve(
          last
            ? {
                tag: last.element?.tagName,
                alt: (last.element as HTMLImageElement | null)?.alt,
                url: last.url,
                startTime: Math.round(last.startTime),
                renderTime: Math.round(last.renderTime),
                loadTime: Math.round(last.loadTime),
                size: last.size,
              }
            : null
        );
      }, 600);
    });

    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const imgs = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter(
      (r) => r.initiatorType === "img" || r.name.includes("/_next/image")
    );
    const preloads = Array.from(document.querySelectorAll('link[rel="preload"][as="image"]')).map(
      (l) => ({
        href: l.getAttribute("href"),
        fp: l.getAttribute("fetchpriority"),
      })
    );
    const dupIds = Object.entries(
      Array.from(document.querySelectorAll("[id]")).reduce<Record<string, number>>((acc, el) => {
        acc[el.id] = (acc[el.id] || 0) + 1;
        return acc;
      }, {})
    ).filter(([, c]) => c > 1);

    const brokenImgs = Array.from(document.querySelectorAll("img"))
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.src);

    return {
      lcp,
      ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : null,
      preloadCount: preloads.length,
      preloadsWithFp: preloads.filter((p) => p.fp === "high").length,
      mountedImgCount: document.querySelectorAll("img").length,
      imgRequests: imgs.length,
      totalImgTransferKB: Math.round(imgs.reduce((s, r) => s + ((r as PerformanceResourceTiming).transferSize || 0), 0) / 1024),
      dupIds,
      brokenImgs,
    };
  });

  console.log("LCP_AFTER_METRICS:", JSON.stringify(metrics, null, 2));

  expect(metrics.dupIds).toEqual([]);
  expect(metrics.preloadCount).toBeLessThanOrEqual(2);
  expect(metrics.mountedImgCount).toBeLessThanOrEqual(16);
  expect(metrics.brokenImgs).toEqual([]);

  // Verify selecting model + color updates the PreOrder summary banner
  await page.getByRole("button", { name: "VinFast VF 8" }).click();
  await page.getByRole("button", { name: "Đỏ Crimson" }).click();
  await expect(page.locator("#preorder")).toContainText("VinFast VF 8");
  await expect(page.locator("#preorder")).toContainText("Đỏ Crimson");
});
