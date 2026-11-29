const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html","utf8");
const i18n = fs.readFileSync("i18n.js","utf8");
const script = fs.readFileSync("script.js","utf8");

test("global i18n layer is loaded after the app script", () => {
  assert.ok(html.indexOf('script.js') < html.indexOf('i18n.js'));
  assert.ok(html.includes('<script src="i18n.js"></script>'));
});

test("global i18n exposes the existing checklist translation map", () => {
  assert.ok(script.includes("window.FDTranslationMap=fa;"));
  assert.ok(i18n.includes("window.FDTranslationMap"));
});

test("i18n covers core navigation and page UI", () => {
  for (const phrase of [
    "FLIGHT OPS","AIRCRAFT","LEARNING","TOOLS","Dashboard","Checklists",
    "Flight planner & journal","Weather briefing","Aircraft encyclopedia",
    "My fleet","Compare aircraft","Aircraft logbook","Pilot knowledge quiz",
    "Airport directory","Settings","Backup & restore","Every flight.","Every step.",
    "Search Flight Deck…","SELECT AIRCRAFT","SEARCH CHECKLIST","Flight Dashboard.",
    "My Fleet.","Aircraft Logbook.","Airport Directory.","Pilot Knowledge.",
    "Weather Briefing.","Backup & Restore."
  ]) {
    assert.ok(i18n.includes('"' + phrase + '"'), "Missing UI phrase: " + phrase);
  }
});

test("i18n preserves reversible English originals and RTL mode", () => {
  assert.ok(i18n.includes("WeakMap"));
  assert.ok(i18n.includes('document.documentElement.dir = toFa ? "rtl" : "ltr"'));
  assert.ok(i18n.includes("dataset.fdI18nEn"));
});
