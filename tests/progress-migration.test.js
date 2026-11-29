const test = require("node:test");
const assert = require("node:assert/strict");
const { keyFor, migrateProgress } = require("../progress-migration");

const data = {
  0: {
    phases: [{
      id: "preflight",
      groups: [{ items: [{ id: "aircraft-00-preflight-battery", label: "Battery" }, { id: "aircraft-00-preflight-fuel", label: "Fuel" }] }]
    }]
  }
};

test("maps legacy numeric keys to stable item IDs", () => {
  const result = migrateProgress({ "0-0-0": true, "0-0-1": false }, data);
  assert.deepEqual(result.progress, {
    "item:aircraft-00-preflight-battery": true,
    "item:aircraft-00-preflight-fuel": false
  });
  assert.equal(result.changed, true);
});

test("does not overwrite an existing stable tick", () => {
  const result = migrateProgress({
    "0-0-0": false,
    "item:aircraft-00-preflight-battery": true
  }, data);
  assert.equal(result.progress["item:aircraft-00-preflight-battery"], true);
  assert.equal(Object.hasOwn(result.progress, "0-0-0"), false);
});

test("preserves unrelated progress keys", () => {
  const result = migrateProgress({ "19-3-4": true, "0-0-0": true }, data);
  assert.equal(result.progress["19-3-4"], true);
  assert.equal(result.progress["item:aircraft-00-preflight-battery"], true);
});

test("uses the legacy key when an item has no stable ID", () => {
  const incomplete = { 0: { phases: [{ groups: [{ items: [{}] }] }] } };
  assert.equal(keyFor(0, 0, 0, incomplete), "0-0-0");
});
