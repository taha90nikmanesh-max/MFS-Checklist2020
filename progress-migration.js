(function (root) {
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

  const api = { keyFor, migrateProgress };
  root.FDProgressMigration = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
