import type { Department, EmployeeRecord, EmploymentStatus } from '../types/grid.types';

const FIRST_NAMES = [
  'Aarav', 'Ada', 'Alan', 'Amara', 'Ananya', 'Arthur', 'Beatrice', 'Benjamin',
  'Camila', 'Carlos', 'Clara', 'Daniel', 'David', 'Elena', 'Eli', 'Emma',
  'Fatima', 'Gabriel', 'Grace', 'Hannah', 'Hassan', 'Iris', 'Isaac', 'Jade',
  'Julian', 'Kaito', 'Kavya', 'Liam', 'Linus', 'Lucas', 'Maya', 'Mateo',
  'Mei', 'Nadia', 'Noah', 'Nora', 'Olivia', 'Omar', 'Priya', 'Rachel',
  'Rafael', 'Rohan', 'Samuel', 'Sara', 'Sophia', 'Tariq', 'Victor', 'Zara',
] as const;

const LAST_NAMES = [
  'Anderson', 'Babbage', 'Banerjee', 'Brooks', 'Chen', 'Costa', 'Das', 'Diaz',
  'Edwards', 'Fernandez', 'Fischer', 'Garcia', 'Gupta', 'Hamilton', 'Hopper', 'Ibrahim',
  'Jain', 'Johansson', 'Kapoor', 'Khan', 'Kim', 'Kowalski', 'Kumar', 'Lee',
  'Lovelace', 'Martinez', 'Mehta', 'Miller', 'Moreau', 'Nakamura', 'Nair', 'Nguyen',
  'Okafor', 'Oswald', 'Patel', 'Pereira', 'Quinn', 'Rao', 'Reynolds', 'Rossi',
  'Sato', 'Sharma', 'Silva', 'Singh', 'Tanaka', 'Turing', 'Vance', 'Zhang',
] as const;

export const DEPARTMENTS: readonly Department[] = [
  'Engineering',
  'Product',
  'Design',
  'Finance',
  'Operations',
  'Security',
  'People',
  'Sales',
] as const;

export const EMPLOYMENT_STATUSES: readonly EmploymentStatus[] = [
  'Active',
  'Remote',
  'On Leave',
  'Contract',
] as const;

const LOCATIONS = [
  'San Francisco, US',
  'New York, US',
  'London, UK',
  'Berlin, DE',
  'Tokyo, JP',
  'Toronto, CA',
  'Bengaluru, IN',
  'Sydney, AU',
] as const;

const JOB_TITLES: Record<Department, readonly string[]> = {
  Engineering: ['Staff Engineer', 'Senior Frontend Engineer', 'Systems Architect', 'Platform Engineer'],
  Product: ['Principal PM', 'Senior Product Manager', 'Technical PM', 'Product Analyst'],
  Design: ['Staff Product Designer', 'Design Systems Lead', 'UX Researcher', 'Senior Designer'],
  Finance: ['VP Finance', 'Financial Controller', 'FP&A Lead', 'Senior Accountant'],
  Operations: ['Operations Director', 'Program Manager', 'Supply Chain Lead', 'Ops Specialist'],
  Security: ['Principal Security Engineer', 'AppSec Lead', 'Cloud Security Architect', 'SOC Analyst'],
  People: ['People Partner', 'Talent Acquisition Lead', 'Compensation Analyst', 'HRBP'],
  Sales: ['Enterprise AE', 'Solutions Architect', 'Revenue Operations Lead', 'Account Director'],
};

/**
 * Mulberry32 deterministic PRNG so every benchmark and E2E run produces
 * identical records without external randomness.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function padNumber(num: number, width: number): string {
  return String(num).padStart(width, '0');
}

export function generateEmployeeDataset(
  count = 100_000,
  seed = 202601,
): EmployeeRecord[] {
  const rand = createSeededRng(seed);
  const records: EmployeeRecord[] = new Array<EmployeeRecord>(count);

  const firstLen = FIRST_NAMES.length;
  const lastLen = LAST_NAMES.length;
  const deptLen = DEPARTMENTS.length;
  const locLen = LOCATIONS.length;
  const statusLen = EMPLOYMENT_STATUSES.length;

  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[(rand() * firstLen) | 0]!;
    const last = LAST_NAMES[(rand() * lastLen) | 0]!;
    const department = DEPARTMENTS[(rand() * deptLen) | 0]!;
    const titles = JOB_TITLES[department];
    const jobTitle = titles[(rand() * titles.length) | 0]!;
    const location = LOCATIONS[(rand() * locLen) | 0]!;
    const status = EMPLOYMENT_STATUSES[(rand() * statusLen) | 0]!;

    const salary = 65_000 + (((rand() * 200) | 0) * 1_000);
    const year = 2016 + ((rand() * 10) | 0);
    const month = 1 + ((rand() * 12) | 0);
    const day = 1 + ((rand() * 28) | 0);
    const performanceScore = Math.round((2.2 + rand() * 2.8) * 10) / 10;

    const seq = i + 1;
    const id = `EMP-${padNumber(seq, 6)}`;
    const employeeName = `${first} ${last}`;
    const email = `${first.toLowerCase()}.${last.toLowerCase()}.${seq}@enterprise.io`;
    const joiningDate = `${year}-${padNumber(month, 2)}-${padNumber(day, 2)}`;

    records[i] = {
      id,
      employeeName,
      email,
      department,
      location,
      jobTitle,
      salary,
      status,
      joiningDate,
      performanceScore,
    };
  }

  return records;
}

let cachedDefaultDataset: EmployeeRecord[] | null = null;

export function getDefaultEmployeeDataset(): EmployeeRecord[] {
  if (!cachedDefaultDataset) {
    cachedDefaultDataset = generateEmployeeDataset(100_000, 202601);
  }
  return cachedDefaultDataset;
}
