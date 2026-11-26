import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'node_modules', 'pyodide');
const destDir = path.join(rootDir, 'public', 'pyodide');

const CORE_FILES = [
  'pyodide.mjs',
  'pyodide.asm.js',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];

if (!fs.existsSync(srcDir)) {
  console.error('[copy-pyodide] node_modules/pyodide not found. Run npm install first.');
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });

let copied = 0;
for (const file of CORE_FILES) {
  const from = path.join(srcDir, file);
  const to = path.join(destDir, file);
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, to);
    copied += 1;
  } else {
    console.warn(`[copy-pyodide] Optional/missing file skipped: ${file}`);
  }
}

console.log(`[copy-pyodide] Copied ${copied}/${CORE_FILES.length} core Pyodide files to public/pyodide/`);
