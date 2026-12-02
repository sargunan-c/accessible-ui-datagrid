import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const PREVIEW_URL = 'http://127.0.0.1:4174';

async function waitForServer(url: string, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  const preview = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', '4174', '--strictPort'],
    { stdio: 'ignore', shell: process.platform === 'win32' },
  );

  try {
    await waitForServer(PREVIEW_URL);
    const browser = await chromium.launch({
      args: ['--enable-precise-memory-info'],
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    const navStart = Date.now();
    await page.goto(PREVIEW_URL, { waitUntil: 'domcontentloaded' });
    await page
      .locator('[data-testid="grid-body"] [role="row"]')
      .first()
      .waitFor({ state: 'visible' });
    const firstGridVisibleMs = Date.now() - navStart;

    const timingMetrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      const bodyRows = document.querySelectorAll(
        '[data-testid="grid-body"] [role="row"]',
      ).length;
      const totalDomNodes = document.querySelectorAll('*').length;
      const perfWithMemory = performance as Performance & {
        memory?: { usedJSHeapSize: number; totalJSHeapSize: number };
      };
      return {
        domContentLoadedMs: nav ? Number(nav.domContentLoadedEventEnd.toFixed(2)) : null,
        domInteractiveMs: nav ? Number(nav.domInteractive.toFixed(2)) : null,
        mountedVirtualRows: bodyRows,
        totalDomNodes,
        usedJSHeapMB: perfWithMemory.memory
          ? Number((perfWithMemory.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2))
          : null,
      };
    });

    const sortNumericStart = await page.evaluate(() => performance.now());
    await page.getByRole('button', { name: 'Sort by Salary' }).click();
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-column-id="salary"]');
      return el?.getAttribute('aria-sort') === 'ascending';
    });
    const sortNumericInteractionMs = await page.evaluate(
      (start) =>
        new Promise<number>((resolve) =>
          requestAnimationFrame(() =>
            resolve(Number((performance.now() - start).toFixed(2))),
          ),
        ),
      sortNumericStart,
    );

    const sortStringStart = await page.evaluate(() => performance.now());
    await page.getByRole('button', { name: 'Sort by Employee Name' }).click();
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-column-id="employeeName"]');
      return el?.getAttribute('aria-sort') === 'ascending';
    });
    const sortStringInteractionMs = await page.evaluate(
      (start) =>
        new Promise<number>((resolve) =>
          requestAnimationFrame(() =>
            resolve(Number((performance.now() - start).toFixed(2))),
          ),
        ),
      sortStringStart,
    );

    const filterStart = await page.evaluate(() => performance.now());
    await page.getByLabel('Department', { exact: true }).selectOption('Engineering');
    await page.waitForFunction(() => {
      const text =
        document.querySelector('[data-testid="footer-filtered-records"]')?.textContent ??
        '';
      return !text.includes('100,000');
    });
    const filterInteractionMs = await page.evaluate(
      (start) =>
        new Promise<number>((resolve) =>
          requestAnimationFrame(() =>
            resolve(Number((performance.now() - start).toFixed(2))),
          ),
        ),
      filterStart,
    );

    await page.getByRole('button', { name: 'Reset filters' }).click();
    await page.waitForFunction(() => {
      const text =
        document.querySelector('[data-testid="footer-filtered-records"]')?.textContent ??
        '';
      return text.includes('100,000');
    });

    const smoothScrollMetrics = await page.evaluate(`
      new Promise((resolve) => {
        const viewport = document.querySelector('[data-testid="grid-viewport"]');
        const frameTimes = [];
        let last = performance.now();
        let step = 0;

        function tick(now) {
          frameTimes.push(now - last);
          last = now;
          step += 1;
          viewport.scrollTop += 80;
          if (step < 40) {
            requestAnimationFrame(tick);
          } else {
            const sorted = [...frameTimes].sort((a, b) => a - b);
            const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
            const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? avg;
            const mountedRowsAfterScroll = document.querySelectorAll(
              '[data-testid="grid-body"] [role="row"]',
            ).length;
            resolve({
              frames: frameTimes.length,
              scrollDeltaPxPerFrame: 80,
              avgFrameMs: Number(avg.toFixed(2)),
              p95FrameMs: Number(p95.toFixed(2)),
              estimatedFps: Number(Math.min(120, 1000 / avg).toFixed(1)),
              mountedRowsAfterScroll,
            });
          }
        }

        requestAnimationFrame((t) => {
          last = t;
          requestAnimationFrame(tick);
        });
      })
    `);

    const rapidJumpMetrics = await page.evaluate(`
      new Promise((resolve) => {
        const viewport = document.querySelector('[data-testid="grid-viewport"]');
        const frameTimes = [];
        let last = performance.now();
        let step = 0;

        function tick(now) {
          frameTimes.push(now - last);
          last = now;
          step += 1;
          viewport.scrollTop += 600;
          if (step < 30) {
            requestAnimationFrame(tick);
          } else {
            const sorted = [...frameTimes].sort((a, b) => a - b);
            const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
            const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? avg;
            const mountedRowsAfterScroll = document.querySelectorAll(
              '[data-testid="grid-body"] [role="row"]',
            ).length;
            resolve({
              frames: frameTimes.length,
              scrollDeltaPxPerFrame: 600,
              avgFrameMs: Number(avg.toFixed(2)),
              p95FrameMs: Number(p95.toFixed(2)),
              estimatedFps: Number(Math.min(120, 1000 / avg).toFixed(1)),
              mountedRowsAfterScroll,
            });
          }
        }

        requestAnimationFrame((t) => {
          last = t;
          requestAnimationFrame(tick);
        });
      })
    `);

    console.log(
      JSON.stringify(
        {
          browser: `Chromium ${browser.version()}`,
          firstGridVisibleFromNavMs: firstGridVisibleMs,
          ...timingMetrics,
          sort100KNumericInteractionMs: sortNumericInteractionMs,
          sort100KStringInteractionMs: sortStringInteractionMs,
          filter100KInteractionMs: filterInteractionMs,
          smoothScrollBenchmark: smoothScrollMetrics,
          rapidJumpScrollBenchmark: rapidJumpMetrics,
        },
        null,
        2,
      ),
    );

    await browser.close();
  } finally {
    preview.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
