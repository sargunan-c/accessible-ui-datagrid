import { useState } from 'react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { Select, type SelectOption } from '../components/Select';
import { Skeleton } from '../components/Skeleton';
import { Table, type TableColumn } from '../components/Table';
import { useToast } from '../components/Toast';
import { Tooltip } from '../components/Tooltip';
import styles from './App.module.css';

interface ServiceNode {
  id: string;
  service: string;
  region: string;
  latencyMs: number;
  uptime: string;
}

const SAMPLE_NODES: ServiceNode[] = [
  { id: 'srv-1', service: 'Auth Gateway', region: 'us-east-1', latencyMs: 18, uptime: '99.99%' },
  { id: 'srv-2', service: 'Grid Query API', region: 'eu-west-1', latencyMs: 24, uptime: '99.98%' },
  { id: 'srv-3', service: 'Audit Ledger', region: 'ap-south-1', latencyMs: 41, uptime: '99.95%' },
  { id: 'srv-4', service: 'Search Indexer', region: 'us-west-2', latencyMs: 31, uptime: '99.97%' },
];

const SERVICE_COLUMNS: TableColumn<ServiceNode>[] = [
  { id: 'service', header: 'Service', accessorKey: 'service', sortable: true },
  { id: 'region', header: 'Region', accessorKey: 'region', sortable: true },
  {
    id: 'latencyMs',
    header: 'Latency',
    accessorKey: 'latencyMs',
    sortable: true,
    align: 'right',
    cell: (row) => `${row.latencyMs} ms`,
  },
  { id: 'uptime', header: 'Uptime', accessorKey: 'uptime', align: 'right' },
];

const ROLE_OPTIONS: SelectOption[] = [
  { value: 'admin', label: 'Administrator' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
  { value: 'auditor', label: 'External Auditor (Disabled)', disabled: true },
];

export function ComponentGallery() {
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableEmpty, setTableEmpty] = useState(false);
  const [tableSelection, setTableSelection] = useState<string[]>(['srv-1']);
  const { toast, dismissAll } = useToast();

  const emailError =
    email.length > 0 && !email.includes('@')
      ? 'Please enter a valid email address.'
      : undefined;

  return (
    <section
      id="components"
      className={styles.section}
      aria-labelledby="gallery-section-title"
    >
      <div>
        <h2 id="gallery-section-title" className={styles.sectionTitle}>
          Accessible Component Library
        </h2>
        <p className={styles.sectionSubtitle}>
          Nine independent, keyboard-accessible, CSS-Module-styled UI primitives built on
          shared design tokens.
        </p>
      </div>

      <div className={styles.galleryGrid}>
        {/* 1. Button */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>1. Button</h3>
            <p className={styles.cardDesc}>
              Five variants, three sizes, loading state, icons, and full-width support.
            </p>
          </div>
          <div className={styles.rowGroup}>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </div>
          <div className={styles.rowGroup}>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
            <Button
              loading={loadingBtn}
              loadingText="Saving..."
              onClick={() => {
                setLoadingBtn(true);
                setTimeout(() => setLoadingBtn(false), 1200);
              }}
            >
              Trigger Loading
            </Button>
          </div>
        </article>

        {/* 2. Input */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>2. Input</h3>
            <p className={styles.cardDesc}>
              Text, email, password, number types with accessible labels, helper text, and errors.
            </p>
          </div>
          <div className={styles.colGroup}>
            <Input
              label="Work Email"
              type="email"
              required
              placeholder="ada@enterprise.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={emailError}
              helperText="Type an address without @ to preview live error state."
              fullWidth
            />
            <Input
              label="Employee Code"
              type="number"
              defaultValue="1042"
              disabled
              fullWidth
            />
          </div>
        </article>

        {/* 3. Select */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>3. Select</h3>
            <p className={styles.cardDesc}>
              Native accessible single select with disabled options and empty state.
            </p>
          </div>
          <div className={styles.colGroup}>
            <Select
              label="Access Role"
              options={ROLE_OPTIONS}
              value={role}
              onValueChange={setRole}
              helperText={`Selected role: ${role}`}
              fullWidth
            />
            <Select
              label="Archived Regions"
              options={[]}
              emptyMessage="No archived regions available"
              fullWidth
            />
          </div>
        </article>

        {/* 4. Modal */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>4. Modal</h3>
            <p className={styles.cardDesc}>
              Focus trap, Escape handling, backdrop lock, and focus restoration on close.
            </p>
          </div>
          <div className={styles.rowGroup}>
            <Button onClick={() => setModalOpen(true)}>Open Modal Dialog</Button>
          </div>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Create Workspace Policy"
            description="Configure retention and audit rules for this directory."
            footer={
              <>
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setModalOpen(false);
                    toast({
                      title: 'Policy updated',
                      description: 'Retention rules saved successfully.',
                      variant: 'success',
                    });
                  }}
                >
                  Save Policy
                </Button>
              </>
            }
          >
            <div className={styles.colGroup}>
              <Input
                label="Policy Name"
                defaultValue="SOC2-Standard-Retention"
                fullWidth
              />
              <Select
                label="Retention Window"
                options={[
                  { value: '90', label: '90 Days' },
                  { value: '365', label: '1 Year' },
                  { value: '2555', label: '7 Years' },
                ]}
                defaultValue="365"
                fullWidth
              />
            </div>
          </Modal>
        </article>

        {/* 5. Toast */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>5. Toast</h3>
            <p className={styles.cardDesc}>
              Queued live-region announcements with auto-dismiss and manual dismiss.
            </p>
          </div>
          <div className={styles.rowGroup}>
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                toast({
                  title: 'Export completed',
                  description: '100,000 rows exported cleanly.',
                  variant: 'success',
                })
              }
            >
              Success Toast
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                toast({
                  title: 'Sync failed',
                  description: 'Upstream service timed out.',
                  variant: 'error',
                })
              }
            >
              Error Toast
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                toast({
                  title: 'Rate limit approaching',
                  variant: 'warning',
                })
              }
            >
              Warning Toast
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                toast({
                  title: 'New release ready',
                  variant: 'info',
                })
              }
            >
              Info Toast
            </Button>
            <Button variant="ghost" size="sm" onClick={dismissAll}>
              Dismiss All
            </Button>
          </div>
        </article>

        {/* 6. Tooltip */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>6. Tooltip</h3>
            <p className={styles.cardDesc}>
              Hover & keyboard focus activation, Escape dismissal, configurable placement.
            </p>
          </div>
          <div className={styles.rowGroup}>
            <Tooltip content="Appears above trigger" placement="top">
              <Button variant="outline" size="sm">
                Top
              </Button>
            </Tooltip>
            <Tooltip content="Appears below trigger" placement="bottom">
              <Button variant="outline" size="sm">
                Bottom
              </Button>
            </Tooltip>
            <Tooltip content="Appears left" placement="left">
              <Button variant="outline" size="sm">
                Left
              </Button>
            </Tooltip>
            <Tooltip content="Appears right" placement="right">
              <Button variant="outline" size="sm">
                Right
              </Button>
            </Tooltip>
          </div>
        </article>

        {/* 7. Skeleton */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>7. Skeleton</h3>
            <p className={styles.cardDesc}>
              Text, circular, and rectangular loading placeholders respecting reduced motion.
            </p>
          </div>
          <div className={styles.rowGroup}>
            <Skeleton variant="circular" width={44} height={44} label="Loading avatar" />
            <div style={{ flex: 1 }}>
              <Skeleton variant="text" lines={2} label="Loading profile details" />
            </div>
          </div>
          <Skeleton variant="rectangular" height={56} label="Loading card banner" />
        </article>

        {/* 8. Pagination */}
        <article className={styles.card}>
          <div>
            <h3 className={styles.cardTitle}>8. Pagination</h3>
            <p className={styles.cardDesc}>
              Controlled page navigation, ellipsis ranges, and configurable page size.
            </p>
          </div>
          <Pagination
            page={page}
            totalItems={240}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setPage(1);
            }}
          />
        </article>

        {/* 9. Generic Table<T> */}
        <article className={`${styles.card} ${styles.cardFull}`}>
          <div className={styles.sectionHeader}>
            <div>
              <h3 className={styles.cardTitle}>9. Generic Table&lt;T&gt;</h3>
              <p className={styles.cardDesc}>
                Strongly typed columns, sorting, selection, loading skeletons, and empty state.
              </p>
            </div>
            <div className={styles.rowGroup}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setTableLoading((prev) => !prev)}
              >
                {tableLoading ? 'Show Data' : 'Toggle Loading'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setTableEmpty((prev) => !prev)}
              >
                {tableEmpty ? 'Restore Rows' : 'Toggle Empty'}
              </Button>
            </div>
          </div>

          <Table<ServiceNode>
            data={tableEmpty ? [] : SAMPLE_NODES}
            columns={SERVICE_COLUMNS}
            getRowId={(row) => row.id}
            caption="Cluster Service Health"
            selectable
            selectedRowIds={tableSelection}
            onSelectionChange={setTableSelection}
            loading={tableLoading}
            emptyMessage="No active service nodes found."
          />
        </article>
      </div>
    </section>
  );
}
