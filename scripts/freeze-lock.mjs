import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { brotliCompressSync, constants } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lockPath = path.join(root, 'package-lock.json');
const outputDir = path.join(root, '.locks');
const archivePath = path.join(outputDir, 'package-lock.json.br');
const checksumPath = path.join(outputDir, 'package-lock.sha256');

const lock = await readFile(lockPath);
JSON.parse(lock.toString('utf8'));
const checksum = createHash('sha256').update(lock).digest('hex');
const archive = brotliCompressSync(lock, {
  params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
});
await mkdir(outputDir, { recursive: true });
await Promise.all([
  writeFile(archivePath, archive),
  writeFile(checksumPath, `${checksum}  package-lock.json\n`),
]);
console.log(`Frozen package-lock.json (${lock.length} → ${archive.length} bytes, ${checksum.slice(0, 12)}…)`);
