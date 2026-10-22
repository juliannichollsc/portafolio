/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { renderHead, renderStaticProfile } from './build/seo.ts';

/** Injects SEO tags and a static, crawlable profile generated from src/content. */
function staticProfile(siteUrl: string | undefined): Plugin {
  return {
    name: 'static-profile',
    transformIndexHtml(html) {
      return html.replace('<!--seo-head-->', renderHead(siteUrl)).replace('<!--static-profile-->', renderStaticProfile());
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react(), staticProfile(env.VITE_SITE_URL || undefined)],
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 1200,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
    },
  };
});
