// Fails the build when the player page grows past its budget (it ships inside the app).
import { readFileSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '../dist');
renameSync(join(dist, 'host.html'), join(dist, 'body-player.html'));
const bytes = readFileSync(join(dist, 'body-player.html')).byteLength;
const BUDGET_BYTES = 900_000;
console.log(`body-player.html: ${(bytes / 1e3).toFixed(0)} kB (budget ${BUDGET_BYTES / 1e3} kB)`);
if (bytes > BUDGET_BYTES) process.exit(1);
