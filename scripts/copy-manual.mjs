import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(
  projectRoot,
  'Benelli TRK 502 X Parts',
  'TRK502 TRK502X Owners Manual - FR.pdf'
);
const destination = resolve(
  projectRoot,
  'dist',
  'Benelli TRK 502 X Parts',
  'TRK502 TRK502X Owners Manual - FR.pdf'
);

await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);

console.log('Manuel utilisateur français copié dans dist.');
