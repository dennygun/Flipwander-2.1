// Collects the icons the app uses from Lucide into js/icons.js.
// Usage: npm i --no-save lucide@0.460.0 && node scripts/icons.mjs [path to node_modules]
import { writeFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
import { iconNames } from "./icon-names.mjs";
const root = fileURLToPath(new URL("..", import.meta.url));
const lucide = await import(pathToFileURL(resolve(process.argv[2] || join(root, "node_modules"), "lucide/dist/esm/lucide.js")).href);
// Added to Lucide after the pinned version.
const EXTRA = { "cloud-check": '<path d="m17 15-5.500 5.500L9 18"/><path d="M5 17.743A7 7 0 1 1 15.710 10h1.790a4.500 4.500 0 0 1 1.500 8.742"/>' };
const missing = [], out = {};
for (const name of iconNames(root)) {
  if (EXTRA[name]) { out[name] = EXTRA[name]; continue; }
  const def = lucide.icons[name.replace(/(^|-)(\w)/g, (_, d, c) => c.toUpperCase())];
  if (!def) { missing.push(name); continue; }
  const nodes = Array.isArray(def[2]) ? def[2] : def;
  out[name] = nodes.map(([tag, attrs]) => "<" + tag + Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => ` ${k}="${v}"`).join("") + "/>").join("");
}
if (missing.length) { console.error("Not in Lucide: " + missing.join(", ")); process.exit(1); }
writeFileSync(join(root, "js/icons.js"), "/* Lucide icons (ISC licence), made by scripts/icons.mjs. */\nconst FW_ICONS = " + JSON.stringify(out, null, 1) + ";\n");
console.log(Object.keys(out).length + " icons");
