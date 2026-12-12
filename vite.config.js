import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer, defineConfig } from 'vite';

function prerenderPlugin() {
  let outDir = 'dist';
  let isBuild = false;
  return {
    name: 'portfolio-prerender',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
      isBuild = config.command === 'build';
    },
    async closeBundle() {
      if (!isBuild) return;
      const htmlPath = path.resolve(outDir, 'index.html');
      if (!fs.existsSync(htmlPath)) return;
      const ssr = await createServer({
        server: { middlewareMode: true },
        appType: 'custom',
        optimizeDeps: { noDiscovery: true },
      });
      try {
        const { App } = await ssr.ssrLoadModule('/src/main.jsx');
        const markup = renderToString(React.createElement(App));
        const html = fs.readFileSync(htmlPath, 'utf8');
        const injected = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
        fs.writeFileSync(htmlPath, injected, 'utf8');
      } finally {
        await ssr.close();
      }
    },
  };
}

export default defineConfig({
  plugins: [prerenderPlugin()],
});
