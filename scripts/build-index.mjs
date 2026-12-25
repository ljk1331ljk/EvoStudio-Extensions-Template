// Writes evostudio.json: the list of every extension in this repo, which EvoIDE reads to show what the repo has.
// 
// Needs only Node 18 or later. It does a quick check; EvoIDE checks every file fully when someone adds it.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const s = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full); else yield full;
  }
}
const file = path.join(root, 'evostudio.json');
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const items = [], problems = [];
for (const full of walk(root)) {
  const rel = path.relative(root, full).split(path.sep).join('/');
  if (!/\.extension\.json$/i.test(rel)) continue;
  const bytes = fs.readFileSync(full);
  let d;
  try { d = JSON.parse(bytes.toString('utf8')); } catch { problems.push(`${rel}: not valid JSON`); continue; }
  if (d.evostudioExtension !== 1 || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(d.id || '') || !Array.isArray(d.blocks) || !d.blocks.length) { problems.push(`${rel}: not an EvoIDE extension (see FORMAT.md)`); continue; }
  const info = d.info || {};
  items.push({
    path: rel, kind: 'extension', name: s(info.name, 80) || d.id,
    ...(s(info.about, 400) ? { about: s(info.about, 400) } : {}),
    version: crypto.createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'), // git's blob id
    size: bytes.length,
    ...(Array.isArray(d.targets) && d.targets.length ? { targets: d.targets } : {}), // which robots it is for (the app lists it only for those)
    ...(Array.isArray(d.boards) && d.boards.length ? { boards: d.boards } : {}),
  });
}
items.sort((a, b) => a.path.localeCompare(b.path));
const index = { evostudioLibrary: 1, name: old.name || path.basename(root), about: old.about || '', author: old.author || '', items };
fs.writeFileSync(file, JSON.stringify(index, null, 2) + '\n');
console.log(`evostudio.json: ${items.length} extensions`);
for (const p of problems) console.warn(`skipped ${p}`);
