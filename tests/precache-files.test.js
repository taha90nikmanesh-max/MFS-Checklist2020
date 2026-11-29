const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");

test("every local script and link referenced by index.html is precached", () => {
  const filesBlock = sw.match(/const FILES = \[([\s\S]*?)\];/);
  assert.ok(filesBlock, "sw.js must declare FILES");
  const files = new Set(JSON.parse("[" + filesBlock[1] + "]"));
  const tags = html.match(/<(?:script|link)\b[^>]*>/gi) || [];
  const referenced = [];
  for (const tag of tags) {
    const attr = /\b(?:src|href)\s*=\s*["']([^"']+)["']/i.exec(tag);
    if (!attr) continue;
    const value = attr[1];
    if (/^(?:https?:|data:|#|\/\/)/i.test(value)) continue;
    const normalized = "./" + value.replace(/^\.\//, "").split(/[?#]/)[0];
    referenced.push(normalized);
    assert.ok(files.has(normalized), "Missing from service-worker FILES: " + normalized);
  }
  assert.ok(referenced.includes("./progress-migration.js"));
});

test("the service worker keeps install-time precaching and network-first fallback", () => {
  assert.match(sw, /cache\.addAll\(FILES\)/);
  assert.match(sw, /await fetch\(request\)/);
  assert.match(sw, /cache\.match\(request\)/);
  assert.match(sw, /await self\.skipWaiting\(\)/);
  assert.match(sw, /await self\.clients\.claim\(\)/);
});
