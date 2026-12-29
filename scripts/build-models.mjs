// Reconstruit tous les modèles 3D, ou ceux dont le nom contient l'un des mots donnés. Usage : node scripts/build-models.mjs [248098 roues …]
//
// Les assemblages passent en parallèle ; la moto entière, faite de leurs fichiers, vient en dernier.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = path.dirname(fileURLToPath(import.meta.url));
const words = process.argv.slice(2);
const wanted = (name) => !words.length || words.some((word) => name.includes(word));
const names = readdirSync(folder).filter((name) => /^build-.*\.mjs$/.test(name) && name !== 'build-models.mjs' && wanted(name));
const queue = names.filter((name) => name !== 'build-moto.mjs');
let failures = 0;

const run = (name) => new Promise((resolve) => {
  const started = Date.now();
  const child = spawn(process.execPath, ['--experimental-strip-types', '--disable-warning=ExperimentalWarning', path.join(folder, name)]);
  const lines = [];
  child.stdout.on('data', (data) => lines.push(data));
  child.stderr.on('data', (data) => lines.push(data));
  child.on('close', (code) => {
    if (code) failures += 1;
    console.log(`${name} (${((Date.now() - started) / 1000).toFixed(1)} s)${code ? ' ÉCHEC' : ''}\n${lines.join('').trimEnd()}`);
    resolve();
  });
});
const worker = async () => { while (queue.length) await run(queue.shift()); };
await Promise.all(Array.from({ length: Math.max(1, Math.min(8, availableParallelism() - 4)) }, worker));
if (names.includes('build-moto.mjs')) await run('build-moto.mjs');
process.exitCode = failures ? 1 : 0;
