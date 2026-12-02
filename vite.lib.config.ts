import { resolve } from 'node:path';
import { copyFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { visualizer } from 'rollup-plugin-visualizer';

function copyTokensPlugin() {
  return {
    name: 'copy-tokens-css',
    closeBundle() {
      mkdirSync(resolve(__dirname, 'dist'), { recursive: true });
      copyFileSync(
        resolve(__dirname, 'src/styles/tokens.css'),
        resolve(__dirname, 'dist/tokens.css'),
      );
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    dts({
      tsconfigPath: './tsconfig.lib.json',
      rollupTypes: false,
      exclude: [
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.stories.ts',
        '**/*.stories.tsx',
        'src/demo/**',
      ],
    }),
    visualizer({
      filename: 'docs/bundle-analysis.html',
      gzipSize: true,
      brotliSize: true,
      template: 'treemap',
    }),
    copyTokensPlugin(),
  ],
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        'components/Button/index': resolve(__dirname, 'src/components/Button/index.ts'),
        'components/Input/index': resolve(__dirname, 'src/components/Input/index.ts'),
        'components/Select/index': resolve(__dirname, 'src/components/Select/index.ts'),
        'components/Modal/index': resolve(__dirname, 'src/components/Modal/index.ts'),
        'components/Toast/index': resolve(__dirname, 'src/components/Toast/index.ts'),
        'components/Tooltip/index': resolve(__dirname, 'src/components/Tooltip/index.ts'),
        'components/Skeleton/index': resolve(__dirname, 'src/components/Skeleton/index.ts'),
        'components/Pagination/index': resolve(__dirname, 'src/components/Pagination/index.ts'),
        'components/Table/index': resolve(__dirname, 'src/components/Table/index.ts'),
        'data-grid/index': resolve(__dirname, 'src/data-grid/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
      cssFileName: 'accessible-ui',
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        '@tanstack/react-table',
        '@tanstack/react-virtual',
      ],
      output: {
        preserveModules: false,
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
  },
});
