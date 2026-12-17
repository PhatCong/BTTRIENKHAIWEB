import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function collect(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? collect(path) : path.endsWith('.js') ? [path] : [];
  });
}
const files = ['src', 'tests', 'scripts'].flatMap(collect);
let failures = 0;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.error || result.status !== 0) {
    failures += 1;
    console.error(`FAIL ${file}`, result.error?.message ?? result.stderr);
  }
}
console.log(`Syntax: ${files.length - failures}/${files.length} files passed.`);
process.exitCode = failures ? 1 : 0;
