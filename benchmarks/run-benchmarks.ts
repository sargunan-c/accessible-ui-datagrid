import os from 'node:os';
import { generateEmployeeDataset } from '../src/data-grid/utils/dataset';
import { measureSync } from '../src/data-grid/utils/performance';

function runBenchmarks() {
  const heapBefore = process.memoryUsage().heapUsed;

  const genRuns: number[] = [];
  let dataset = generateEmployeeDataset(100_000, 202601);
  for (let i = 0; i < 5; i++) {
    const { result, durationMs } = measureSync(() =>
      generateEmployeeDataset(100_000, 202601),
    );
    dataset = result;
    genRuns.push(durationMs);
  }
  const heapAfterDataset = process.memoryUsage().heapUsed;

  const filterRuns: number[] = [];
  let filteredCount = 0;
  for (let i = 0; i < 10; i++) {
    const { result, durationMs } = measureSync(() =>
      dataset.filter(
        (row) =>
          row.department === 'Engineering' &&
          row.employeeName.toLowerCase().includes('ada'),
      ),
    );
    filteredCount = result.length;
    filterRuns.push(durationMs);
  }

  const sortStringRuns: number[] = [];
  for (let i = 0; i < 5; i++) {
    const { durationMs } = measureSync(() =>
      [...dataset].sort((a, b) => a.employeeName.localeCompare(b.employeeName)),
    );
    sortStringRuns.push(durationMs);
  }

  const sortNumericRuns: number[] = [];
  for (let i = 0; i < 5; i++) {
    const { durationMs } = measureSync(() =>
      [...dataset].sort((a, b) => a.salary - b.salary),
    );
    sortNumericRuns.push(durationMs);
  }

  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const min = (arr: number[]) => Math.min(...arr);
  const max = (arr: number[]) => Math.max(...arr);

  const report = {
    environment: {
      node: process.version,
      platform: `${os.platform()} ${os.release()} (${os.arch()})`,
      cpu: os.cpus()[0]?.model ?? 'unknown',
      cpuCores: os.cpus().length,
      totalMemoryGB: Number((os.totalmem() / 1024 ** 3).toFixed(2)),
    },
    records: dataset.length,
    datasetGenerationMs: {
      avg: Number(avg(genRuns).toFixed(2)),
      min: Number(min(genRuns).toFixed(2)),
      max: Number(max(genRuns).toFixed(2)),
    },
    filter100KMs: {
      matchedRecords: filteredCount,
      avg: Number(avg(filterRuns).toFixed(2)),
      min: Number(min(filterRuns).toFixed(2)),
      max: Number(max(filterRuns).toFixed(2)),
    },
    sort100KStringLocaleMs: {
      avg: Number(avg(sortStringRuns).toFixed(2)),
      min: Number(min(sortStringRuns).toFixed(2)),
      max: Number(max(sortStringRuns).toFixed(2)),
    },
    sort100KNumericMs: {
      avg: Number(avg(sortNumericRuns).toFixed(2)),
      min: Number(min(sortNumericRuns).toFixed(2)),
      max: Number(max(sortNumericRuns).toFixed(2)),
    },
    estimatedDatasetHeapMB: Number(
      ((heapAfterDataset - heapBefore) / (1024 * 1024)).toFixed(2),
    ),
  };

  console.log(JSON.stringify(report, null, 2));
}

runBenchmarks();
