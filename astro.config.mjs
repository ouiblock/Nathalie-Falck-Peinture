import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://nathaliefalck.fr',
  output: 'server',
  adapter: cloudflare({
    imageService: 'passthrough',
    prerenderEnvironment: 'workerd',
    sessionKVBindingName: 'CONFIG',
  }),
  vite: {
    plugins: [tailwindcss()],
  },
});
