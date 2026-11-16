import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { brotliDecompressSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const archivePath = path.join(root, '.locks', 'package-lock.json.br');
const checksumPath = path.join(root, '.locks', 'package-lock.sha256');
const outputPath = path.join(root, 'package-lock.json');

const [archive, expectedRaw] = await Promise.all([
  readFile(archivePath),
  readFile(checksumPath, 'utf8'),
]);
const lock = brotliDecompressSync(archive);
const expected = expectedRaw.trim().split(/\s+/)[0];
const actual = createHash('sha256').update(lock).digest('hex');
if (!expected || actual !== expected) {
  throw new Error(`Lock snapshot checksum mismatch: expected ${expected || '<missing>'}, got ${actual}`);
}
JSON.parse(lock.toString('utf8'));
await writeFile(outputPath, lock);
console.log(`Restored package-lock.json (${actual.slice(0, 12)}…)`);
