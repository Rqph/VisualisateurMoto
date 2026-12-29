// Fil séparé où tourne Sculta : un calcul qui s'éternise peut ainsi être interrompu sans perdre le reste du modèle.
import { workerData } from 'node:worker_threads';
import { loadSculta } from 'sculta-3d';

const { port, signal } = workerData;
const flag = new Int32Array(signal);
const engine = await loadSculta();
port.on('message', ({ code, files }) => {
  const session = engine.createSession();
  let reply;
  try {
    session.setUnit('mm');
    for (const [name, bytes] of files) session.insertAsset(name, bytes);
    const seen = session.eval(code, { strict: false }).parts.out;
    if (!seen) throw new Error('le script doit définir « out »');
    const info = { closed: seen.watertight && seen.non_manifold_edges === 0, volume: seen.volume, faces: seen.faces, components: seen.components };
    reply = { info, bytes: session.exportBytes('stl', { part: 'out' }) };
  } catch (error) {
    reply = { error: String(error.message ?? error) };
  } finally {
    session.free();
  }
  port.postMessage(reply);
  Atomics.store(flag, 0, 1);
  Atomics.notify(flag, 0);
});
