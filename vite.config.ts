/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// GitHub Pages sert le site sous /<nom-du-repo>/ ; surchargeable via BASE_PATH.
const base = process.env.BASE_PATH ?? '/coco/';

export default defineConfig({
  base,
  plugins: [svelte()],
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
  },
});
