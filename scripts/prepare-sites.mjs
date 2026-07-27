import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const serverDirectory = resolve('dist/server');
const serverEntry = resolve(serverDirectory, 'index.js');

const workerSource = `export default {
  async fetch(request, env) {
    if (!env?.ASSETS?.fetch) {
      return new Response('Static assets binding unavailable', { status: 500 });
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || request.method !== 'GET') {
      return response;
    }

    const url = new URL(request.url);
    const isApplicationRoute = !url.pathname.split('/').pop()?.includes('.');
    if (!isApplicationRoute) {
      return response;
    }

    return env.ASSETS.fetch(new Request(new URL('/index.html', request.url), request));
  }
};
`;

await mkdir(serverDirectory, { recursive: true });
await writeFile(serverEntry, workerSource, 'utf8');
console.log('Entrée d’hébergement Sites préparée.');
