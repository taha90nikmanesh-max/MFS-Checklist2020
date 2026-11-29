const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { migrateProgress, keyFor, ID_MIGRATION } = require("../progress-migration");

const root = path.join(__dirname, "..");
const dataSource = fs.readFileSync(path.join(root, "hangar-checklists.js"), "utf8");
const dataPrefix = "window.hangarChecklistData =";
const data = JSON.parse(dataSource.slice(dataSource.indexOf(dataPrefix) + dataPrefix.length).trim().replace(/;$/, ""));
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "backup-v2-six-aircraft.json"), "utf8"));
const oldIds = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "checklist-ids.before.json"), "utf8"));
const migrationMap = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "checklist-id-migration-map.json"), "utf8"));

function flattenItems(aircraftIndex, phaseIndex) {
  return data[String(aircraftIndex)].phases[phaseIndex].groups.flatMap(group => group.items || []);
}

test("version-2 backup fixture migrates real checklist ticks for all six aircraft", () => {
  assert.equal(fixture.format, "FlightDeckBackup");
  assert.equal(fixture.version, 2);
  const oldProgress = JSON.parse(fixture.storage["fd-msfs-checks"]);
  const result = migrateProgress(oldProgress, data);
  const expected = { "1": true, "3": false, "7": true, "8": false, "11": true, "19": false };

  for (const [aircraftIndex, checked] of Object.entries(expected)) {
    const firstItem = flattenItems(aircraftIndex, 0)[0];
    const stableKey = keyFor(aircraftIndex, 0, 0, data);
    assert.equal(stableKey, "item:" + firstItem.id);
    assert.equal(result.progress[stableKey], checked, "tick must remain on " + data[aircraftIndex].model);
    assert.equal(Object.hasOwn(result.progress, aircraftIndex + "-0-0"), false);
  }
  assert.equal(Object.keys(result.progress).length, 6);
});

test("backup v2 -> restore -> migrate -> backup v3 round-trip preserves every tick", () => {
  const restoredV2 = JSON.parse(JSON.stringify(fixture));
  const localStorageAfterRestore = {
    "fd-msfs-checks": restoredV2.storage["fd-msfs-checks"]
  };
  const migrated = migrateProgress(JSON.parse(localStorageAfterRestore["fd-msfs-checks"]), data);
  const backupV3 = {
    format: "FlightDeckBackup",
    version: 3,
    storage: { "fd-msfs-checks": JSON.stringify(migrated.progress) }
  };
  const restoredV3 = JSON.parse(JSON.stringify(backupV3));
  const secondMigration = migrateProgress(JSON.parse(restoredV3.storage["fd-msfs-checks"]), data);
  assert.deepEqual(secondMigration.progress, migrated.progress);
  assert.equal(secondMigration.changed, false);
});

test("renamed stable IDs have an explicit migration mapping", () => {
  const [oldId, newId] = Object.entries(ID_MIGRATION)[0];
  assert.equal(migrationMap[oldId], newId);
  const result = migrateProgress({ ["item:" + oldId]: true }, data);
  assert.equal(result.progress["item:" + newId], true);
  assert.equal(Object.hasOwn(result.progress, "item:" + oldId), false);
});

test("ID snapshot allows only explicitly mapped renames and preserves all other IDs", () => {
  const currentIds = Object.values(data).flatMap(aircraft =>
    aircraft.phases.flatMap(phase => phase.groups.flatMap(group => group.items.map(item => item.id)))
  );
  const current = new Set(currentIds);
  assert.equal(current.size, currentIds.length, "current item IDs must be unique");
  assert.equal(oldIds.length, currentIds.length, "item count must remain unchanged");

  const changed = oldIds.filter(id => !current.has(id));
  assert.deepEqual(new Set(changed), new Set(Object.keys(migrationMap)));
  for (const oldId of oldIds) {
    if (current.has(oldId)) continue;
    assert.ok(migrationMap[oldId], "unannounced ID change: " + oldId);
    assert.ok(current.has(migrationMap[oldId]), "mapped ID does not exist: " + migrationMap[oldId]);
  }
  for (const newId of currentIds) {
    assert.ok(oldIds.includes(newId) || Object.values(migrationMap).includes(newId), "new ID has no baseline or mapping: " + newId);
  }
});
