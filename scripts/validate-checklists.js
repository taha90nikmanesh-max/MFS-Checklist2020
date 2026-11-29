const fs = require("node:fs");
const path = require("node:path");

const sourcePath = path.join(__dirname, "..", "hangar-checklists.js");
const source = fs.readFileSync(sourcePath, "utf8");
const prefix = "window.hangarChecklistData =";
if (!source.startsWith(prefix)) throw new Error("Unexpected checklist bundle format");
const data = JSON.parse(source.slice(prefix.length).trim().replace(/;$/, ""));
const errors = [];
const ids = new Set();
const expectedAircraft = Array.from({ length: 20 }, (_, index) => String(index));
const documentedGenericFallback = new Set(["12"]);

for (const index of expectedAircraft) {
  if (!Object.prototype.hasOwnProperty.call(data, index) && !documentedGenericFallback.has(index)) {
    errors.push("Aircraft " + index + " has no checklist data");
  }
}
for (const [aircraftIndex, aircraft] of Object.entries(data)) {
  if (!aircraft || !Array.isArray(aircraft.phases) || aircraft.phases.length === 0) {
    errors.push("Aircraft " + aircraftIndex + " has no phases");
    continue;
  }
  for (const [phaseIndex, phase] of aircraft.phases.entries()) {
    if (!phase.id) errors.push("Missing phase id: aircraft " + aircraftIndex + ", phase " + phaseIndex);
    for (const [groupIndex, group] of (phase.groups || []).entries()) {
      for (const [itemIndex, item] of (group.items || []).entries()) {
        const location = "aircraft " + aircraftIndex + ", phase " + phaseIndex + ", group " + groupIndex + ", item " + itemIndex;
        if (!item.id) errors.push("Missing item id: " + location);
        else if (ids.has(item.id)) errors.push("Duplicate item id " + item.id);
        else ids.add(item.id);
        if (!String(item.label || "").trim()) errors.push("Missing label: " + location);
        if (!String(item.action || "").trim()) errors.push("Missing action: " + location);
        if (!String(item.info || "").trim()) errors.push("Empty info: " + location);
        if (typeof item.verified !== "boolean") errors.push("Missing boolean verified flag: " + location);
        if (typeof item.verificationRequired !== "boolean") errors.push("Missing boolean verificationRequired flag: " + location);
        if ([1, 3, 7, 8, 11, 19].includes(Number(aircraftIndex)) &&
            /\\d/.test([item.label, item.action, item.info].join(" ")) &&
            item.verified !== false) {
          errors.push("Numeric simulator value must remain unverified: " + location);
        }
      }
    }
  }
}
if (errors.length) {
  console.error(errors.join("\\n"));
  process.exitCode = 1;
} else {
  console.log("Checklist validation passed: " + ids.size + " unique items across " + Object.keys(data).length + " aircraft datasets.");
}
