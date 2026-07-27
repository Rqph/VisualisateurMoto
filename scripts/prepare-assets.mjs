import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const partsRoot = path.join(root, 'Benelli TRK 502 X Parts');
const sourceDataPath = path.join(partsRoot, 'source-data.json');
const publicRoot = path.join(root, 'public');
const diagramRoot = path.join(publicRoot, 'diagrams');
const dataRoot = path.join(publicRoot, 'data');
const manualRoot = path.join(publicRoot, 'manual');

const systemRules = [
  ['engine', /moteur|cames|culasse|crank|allumage|crankcase|engine cover|pompe à eau|embrayage|gear-box|corps de papillon|lubrification|echappement|filtre à air|radiateur/i],
  ['chassis', /châssis|bras oscillant|front footpeg|rear food peg|béquille|bracket/i],
  ['wheels', /roue|jante|brake|frein|fourche|garde boue/i],
  ['bodywork', /réservoir|face avant|fairing|carénage|tail guard|head-lights|eclairage|handlebar/i],
  ['electrical', /eletric|electric|allumage|head-lights|eclairage/i],
  ['service', /outils|kit entretien|kit chaîne/i]
];

function slugify(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function classify(title) {
  const match = systemRules.find(([, pattern]) => pattern.test(title));
  return match?.[0] ?? 'misc';
}

function findDiagramFile(view) {
  const candidates = [
    path.join(partsRoot, `${view.diagramId} - ${view.title}`, `Dessin ${view.diagramId}.png`)
  ];

  const folderPrefix = `${view.diagramId} - `;
  const knownFolders = globalThis.__partsFolders ?? [];
  const folder = knownFolders.find((name) => name.includes(folderPrefix) || name.includes(`- ${view.diagramId} -`));
  if (folder) {
    candidates.push(path.join(partsRoot, folder, `Dessin ${view.diagramId}.png`));
  }

  return candidates.find((candidate) => existsSync(candidate));
}

async function listFolders() {
  const { readdir } = await import('node:fs/promises');
  const entries = await readdir(partsRoot, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}

async function main() {
  if (!existsSync(sourceDataPath)) {
    throw new Error(`Missing source data: ${sourceDataPath}`);
  }

  await mkdir(diagramRoot, { recursive: true });
  await mkdir(dataRoot, { recursive: true });
  await mkdir(manualRoot, { recursive: true });

  globalThis.__partsFolders = await listFolders();

  const source = JSON.parse(await readFile(sourceDataPath, 'utf8'));
  const views = source.views.map((view, index) => {
    const imageFile = findDiagramFile(view);
    if (!imageFile) {
      throw new Error(`Missing diagram PNG for ${view.diagramId} - ${view.title}`);
    }

    const publicName = `${String(index + 1).padStart(2, '0')}-${view.diagramId}-${slugify(view.title)}.png`;
    return {
      index: index + 1,
      diagramId: view.diagramId,
      title: view.title,
      system: classify(view.title),
      sourceUrl: view.url,
      imageSourceUrl: view.imageUrl,
      imagePath: `/diagrams/${publicName}`,
      parts: view.parts
    };
  });

  for (const view of views) {
    const sourceView = source.views.find((item) => item.diagramId === view.diagramId);
    const imageFile = findDiagramFile(sourceView);
    await copyFile(imageFile, path.join(publicRoot, view.imagePath));
  }

  const manualImages = [
    ['specifications-1.png', path.join(root, 'tmp', 'manual_hi', 'manual-082.png')],
    ['specifications-2.png', path.join(root, 'tmp', 'manual_hi', 'manual-083.png')],
    ['specifications-3.png', path.join(root, 'tmp', 'manual_hi', 'manual-084.png')],
    ['electrical-system.png', path.join(root, 'tmp', 'manual_hi', 'manual-085.png')]
  ];
  for (const [name, from] of manualImages) {
    if (existsSync(from)) {
      await copyFile(from, path.join(manualRoot, name));
    }
  }

  await writeFile(
    path.join(dataRoot, 'parts.json'),
    JSON.stringify(
      {
        model: 'Benelli TRK 502X EFI 4T ABS E4 2018-2020',
        source: source.source,
        generatedAt: new Date().toISOString(),
        views
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(`Prepared ${views.length} diagrams in ${path.relative(root, publicRoot)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
