import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
/** Every icon name used in the scripts and in index.html. */
export function iconNames(root) {
  const names = new Set();
  for (const f of readdirSync(join(root, "js")).filter(f => f !== "icons.js")) {
    const src = readFileSync(join(root, "js", f), "utf8");
    for (const m of src.matchAll(/\bicon\(("[^)]*)\)|\bicon\([^)"]*\?([^)]*)\)/g)) for (const s of (m[1] || m[2]).split(/,(?![^"]*:)/)[0].matchAll(/"([a-z0-9-]+)"/g)) names.add(s[1]);
    for (const m of src.matchAll(/\bicon: "([a-z0-9-]+)"/g)) names.add(m[1]);
    for (const m of src.matchAll(/menuItem\("[^"]+", "([a-z0-9-]+)"/g)) names.add(m[1]);
    const sync = src.match(/const SYNC_TEXT = \{[\s\S]*?\};/);
    if (sync) for (const m of sync[0].matchAll(/, "([a-z0-9-]+)"\]/g)) names.add(m[1]);
  }
  for (const m of readFileSync(join(root, "index.html"), "utf8").matchAll(/data-icon="([a-z0-9-]+)"/g)) names.add(m[1]);
  return [...names].sort();
}
