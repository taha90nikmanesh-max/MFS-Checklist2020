(function (root) {
  const ID_MIGRATION = Object.freeze({
  "aircraft-00-cockpit-preparation-power-up-external-power": "aircraft-00-cockpit-preparation-power-up-external-power-on",
  "aircraft-00-cockpit-preparation-power-up-external-power-2": "aircraft-00-cockpit-preparation-power-up-external-power-off",
  "aircraft-02-after-takeoff-climb-initial-climb-flaps": "aircraft-02-after-takeoff-climb-initial-climb-flaps-retract",
  "aircraft-02-after-takeoff-climb-initial-climb-flaps-2": "aircraft-02-after-takeoff-climb-initial-climb-flaps-verify-up",
  "aircraft-04-engine-start-after-start-flow-generator": "aircraft-04-engine-start-after-start-flow-generator-st-by-test",
  "aircraft-04-engine-start-after-start-flow-generator-2": "aircraft-04-engine-start-after-start-flow-generator-main",
  "aircraft-04-approach-final-approach-flaps": "aircraft-04-approach-final-approach-flaps-t-o",
  "aircraft-04-approach-final-approach-flaps-2": "aircraft-04-approach-final-approach-flaps-ldg",
  "aircraft-04-shutdown-secure-engine-cool-cutoff-throttle": "aircraft-04-shutdown-secure-engine-cool-cutoff-throttle-cool-down",
  "aircraft-04-shutdown-secure-engine-cool-cutoff-throttle-2": "aircraft-04-shutdown-secure-engine-cool-cutoff-throttle-cutoff",
  "aircraft-08-engine-start-engine-start-choke": "aircraft-08-engine-start-engine-start-choke-on-for-cold-engine",
  "aircraft-08-engine-start-engine-start-choke-2": "aircraft-08-engine-start-engine-start-choke-off-after-start",
  "aircraft-10-start-engine-start-choke": "aircraft-10-engine-start-engine-start-choke-as-required",
  "aircraft-10-start-engine-start-choke-2": "aircraft-10-engine-start-engine-start-choke-off",
  "aircraft-10-balked-balked-landing-go-around-flaps": "aircraft-10-balked-landing-go-around-balked-landing-go-around-flaps-set",
  "aircraft-10-balked-balked-landing-go-around-flaps-2": "aircraft-10-balked-landing-go-around-balked-landing-go-around-flaps-retract",
  "aircraft-13-preflight-cockpit-inspection-battery-1-2": "aircraft-13-preflight-cockpit-inspection-battery-1-2-on",
  "aircraft-13-preflight-cockpit-inspection-battery-1-2-2": "aircraft-13-preflight-cockpit-inspection-battery-1-2-off",
  "aircraft-13-engine-start-cold-start-throttle": "aircraft-13-engine-start-cold-start-throttle-full-open",
  "aircraft-13-engine-start-cold-start-throttle-2": "aircraft-13-engine-start-cold-start-throttle-1-2-inch-open",
  "aircraft-13-engine-start-cold-start-throttle-3": "aircraft-13-engine-start-cold-start-throttle-1000-1200-rpm",
  "aircraft-13-before-takeoff-run-up-throttle": "aircraft-13-before-takeoff-run-up-throttle-1700-rpm",
  "aircraft-13-before-takeoff-run-up-throttle-2": "aircraft-13-before-takeoff-run-up-throttle-2000-rpm",
  "aircraft-13-before-takeoff-run-up-throttle-3": "aircraft-13-before-takeoff-run-up-throttle-1000-1200-rpm",
  "aircraft-14-preflight-cabin-battery": "aircraft-14-preflight-cabin-battery-on-momentarily-check-voltage-24v",
  "aircraft-14-preflight-cabin-battery-2": "aircraft-14-preflight-cabin-battery-off-for-walkaround",
  "aircraft-14-engine-start-start-right-then-left-condition-lever-right": "aircraft-14-engine-start-start-right-then-left-condition-lever-right-low-idle",
  "aircraft-14-engine-start-start-right-then-left-condition-lever-right-2": "aircraft-14-engine-start-start-right-then-left-condition-lever-right-high-idle",
  "aircraft-18-approach-configuration-flaps": "aircraft-18-approach-configuration-flaps-15",
  "aircraft-18-approach-configuration-flaps-2": "aircraft-18-approach-configuration-flaps-35",
  "aircraft-19-engine-start-engine-start-choke": "aircraft-19-engine-start-engine-start-choke-on-for-cold-engine",
  "aircraft-19-engine-start-engine-start-choke-2": "aircraft-19-engine-start-engine-start-choke-off-after-start"
});

  function itemAt(data, aircraftIndex, phaseIndex, itemIndex) {
    const aircraft = data && data[String(aircraftIndex)];
    const phase = aircraft && aircraft.phases && aircraft.phases[phaseIndex];
    if (!phase || !Array.isArray(phase.groups)) return null;
    const items = phase.groups.flatMap(group => Array.isArray(group.items) ? group.items : []);
    return items[itemIndex] || null;
  }

  function keyFor(aircraftIndex, phaseIndex, itemIndex, data) {
    const item = itemAt(data, aircraftIndex, phaseIndex, itemIndex);
    return item && typeof item.id === "string" && item.id
      ? "item:" + item.id
      : aircraftIndex + "-" + phaseIndex + "-" + itemIndex;
  }

  function migrateProgress(progress, data) {
    const migrated = { ...(progress && typeof progress === "object" && !Array.isArray(progress) ? progress : {}) };
    let changed = false;

    // Explicitly migrate stable IDs that were renamed to descriptive IDs.
    for (const [oldId, newId] of Object.entries(ID_MIGRATION)) {
      const oldKey = "item:" + oldId;
      const newKey = "item:" + newId;
      if (Object.prototype.hasOwnProperty.call(migrated, oldKey)) {
        if (!Object.prototype.hasOwnProperty.call(migrated, newKey)) migrated[newKey] = migrated[oldKey];
        delete migrated[oldKey];
        changed = true;
      }
    }

    // Migrate legacy version-2 index keys to the current stable IDs.
    for (const [aircraftIndex, aircraft] of Object.entries(data || {})) {
      for (const [phaseIndex, phase] of (aircraft.phases || []).entries()) {
        const items = (phase.groups || []).flatMap(group => Array.isArray(group.items) ? group.items : []);
        for (const [itemIndex, item] of items.entries()) {
          if (!item || typeof item.id !== "string" || !item.id) continue;
          const legacyKey = aircraftIndex + "-" + phaseIndex + "-" + itemIndex;
          const stableKey = "item:" + item.id;
          if (Object.prototype.hasOwnProperty.call(migrated, legacyKey)) {
            if (!Object.prototype.hasOwnProperty.call(migrated, stableKey)) migrated[stableKey] = migrated[legacyKey];
            delete migrated[legacyKey];
            changed = true;
          }
        }
      }
    }
    return { progress: migrated, changed };
  }

  const api = { keyFor, migrateProgress, ID_MIGRATION };
  root.FDProgressMigration = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
