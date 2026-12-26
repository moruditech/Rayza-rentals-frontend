/** Fails when two packages or apps define the same CSS class name. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', '.next']);

function cssFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(path);
    return entry.name.endsWith('.css') ? [path] : [];
  });
}

/** The first class of each selector: the name a rule "defines". */
function definedClasses(css) {
  const names = new Set();
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selectors] of withoutComments.matchAll(/([^{}]+)\{/g)) {
    for (const selector of selectors.split(',')) {
      const match = /^\.([a-zA-Z_][\w-]*)/.exec(selector.trim());
      if (match) names.add(match[1]);
    }
  }
  return names;
}

const owners = new Map();
for (const group of ['packages', 'apps']) {
  for (const workspace of readdirSync(group)) {
    for (const file of cssFiles(join(group, workspace))) {
      for (const name of definedClasses(readFileSync(file, 'utf8'))) {
        const set = owners.get(name) ?? new Set();
        owners.set(name, set.add(`${group}/${workspace}`));
      }
    }
  }
}

const clashes = [...owners].filter(([, set]) => set.size > 1);
for (const [name, set] of clashes)
  console.error(`.${name} is defined in ${[...set].join(' and ')}`);
if (clashes.length > 0) process.exit(1);
console.log(`Class names: ${owners.size} checked, no collisions.`);
