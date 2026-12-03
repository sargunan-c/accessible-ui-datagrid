import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const PREVIEW_URL = 'http://127.0.0.1:4175';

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

interface TraceEvent {
  name: string;
  cat: string;
  ph: string;
  ts: number;
  dur?: number;
  args?: Record<string, unknown>;
}

async function main() {
  const preview = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', '4175', '--strictPort'],
    { stdio: 'ignore', shell: process.platform === 'win32' },
  );

  try {
    await waitForServer(PREVIEW_URL);
    const browser = await chromium.launch();
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
    await page.locator('[data-testid="grid-body"] [role="row"]').first().waitFor({ state: 'visible' });

    const client = await context.newCDPSession(page);
    const traceChunks: string[] = [];
    client.on('Tracing.dataCollected', (payload) => {
      for (const ev of payload.value) {
        traceChunks.push(JSON.stringify(ev));
      }
    });

    const enableCpuProfile = process.argv.includes('--cpu-profile');
    if (enableCpuProfile) {
      await client.send('Profiler.enable');
      await client.send('Profiler.setSamplingInterval', { interval: 100 });
      await client.send('Profiler.start');
    }

    await client.send('Tracing.start', {
      categories: 'devtools.timeline,blink.user_timing,v8.execute',
      transferMode: 'ReportEvents',
    });

    const scrollMetrics = await page.evaluate(`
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
            resolve({
              frames: frameTimes.length,
              avgFrameMs: Number(avg.toFixed(2)),
              p95FrameMs: Number(p95.toFixed(2)),
              minFrameMs: Number(Math.min(...frameTimes).toFixed(2)),
              maxFrameMs: Number(Math.max(...frameTimes).toFixed(2)),
              estimatedFps: Number(Math.min(120, 1000 / avg).toFixed(1)),
            });
          }
        }

        requestAnimationFrame((t) => {
          last = t;
          requestAnimationFrame(tick);
        });
      })
    `);

    await new Promise<void>((resolve) => {
      client.once('Tracing.tracingComplete', () => resolve());
      void client.send('Tracing.end');
    });

    let topJsFunctions: Array<{ name: string; hits: number; pct: number }> = [];
    if (enableCpuProfile) {
      const { profile } = await client.send('Profiler.stop');
      const nodeHits = new Map<number, number>();
      for (const sampleId of profile.samples ?? []) {
        nodeHits.set(sampleId, (nodeHits.get(sampleId) ?? 0) + 1);
      }
      const totalSamples = profile.samples?.length ?? 1;
      const funcTotals = new Map<string, number>();
      for (const node of profile.nodes) {
        const hits = nodeHits.get(node.id) ?? 0;
        if (hits === 0) continue;
        const fn = node.callFrame.functionName || '(anonymous)';
        const url = node.callFrame.url ? node.callFrame.url.split('/').pop() : '';
        const key = `${fn} (${url}:${node.callFrame.lineNumber}:${node.callFrame.columnNumber})`;
        funcTotals.set(key, (funcTotals.get(key) ?? 0) + hits);
      }
      topJsFunctions = Array.from(funcTotals.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([name, hits]) => ({
          name,
          hits,
          pct: Number(((hits / totalSamples) * 100).toFixed(1)),
        }));
    }

    const events: TraceEvent[] = traceChunks.map((s) => JSON.parse(s) as TraceEvent);
    const totalsMs: Record<string, number> = {};
    const counts: Record<string, number> = {};
    const eventTypes: Record<string, { count: number; totalMs: number }> = {};
    let forcedLayouts = 0;

    for (const ev of events) {
      if (ev.ph === 'X' && typeof ev.dur === 'number') {
        const ms = ev.dur / 1000;
        totalsMs[ev.name] = (totalsMs[ev.name] ?? 0) + ms;
        counts[ev.name] = (counts[ev.name] ?? 0) + 1;
        if (ev.name === 'EventDispatch') {
          const data = ev.args?.data as { type?: string } | undefined;
          const t = data?.type ?? 'unknown';
          const cur = eventTypes[t] ?? { count: 0, totalMs: 0 };
          cur.count += 1;
          cur.totalMs = Number((cur.totalMs + ms).toFixed(2));
          eventTypes[t] = cur;
        }
        const beginData = ev.args?.beginData as { stackTrace?: unknown } | undefined;
        if (ev.name === 'Layout' && beginData?.stackTrace) {
          forcedLayouts += 1;
        }
      }
    }

    const interestingNames = [
      'RunTask',
      'FireAnimationFrame',
      'FunctionCall',
      'EvaluateScript',
      'EventDispatch',
      'UpdateLayoutTree',
      'Layout',
      'Paint',
      'CompositeLayers',
      'Commit',
      'Layerize',
      'HitTest',
    ];

    const breakdown: Record<string, { count: number; totalMs: number; avgMs: number }> = {};
    for (const name of interestingNames) {
      const total = totalsMs[name] ?? 0;
      const count = counts[name] ?? 0;
      if (count > 0) {
        breakdown[name] = {
          count,
          totalMs: Number(total.toFixed(2)),
          avgMs: Number((total / count).toFixed(3)),
        };
      }
    }

    console.log(
      JSON.stringify(
        {
          scrollMetrics,
          forcedLayoutEvents: forcedLayouts,
          eventTypes,
          traceBreakdown: breakdown,
          topJsFunctions,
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
