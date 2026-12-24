// The four native 3D studies ship as base64 text in models-src/ so they can
// travel through the same text-only repository workflow as the code, then
// decode to real .glb files in public/models/ before dev/build. The decoded
// files are gitignored; the .b64 sources are the committed originals.
// Model sources, creators and CC0 licences: public/asset-manifest.json.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'models-src');
const targetDir = path.join(root, 'public', 'models');

await mkdir(targetDir, { recursive: true });
for (const entry of await readdir(sourceDir)) {
  if (!entry.endsWith('.glb.b64')) continue;
  const encoded = await readFile(path.join(sourceDir, entry), 'utf8');
  const bytes = Buffer.from(encoded.replace(/\s+/g, ''), 'base64');
  if (bytes.subarray(0, 4).toString('ascii') !== 'glTF') {
    throw new Error(`${entry} did not decode to a GLB file`);
  }
  await writeFile(path.join(targetDir, entry.replace(/\.b64$/, '')), bytes);
}
