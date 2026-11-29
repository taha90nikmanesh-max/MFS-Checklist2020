/**
 * A checklist item needs verification only when it contains an operational
 * numeric value. Digits used solely as control/engine identifiers or step
 * numbers are not operational values.
 */
function hasOperationalNumericValue(item) {
  const label = String(item && item.label || "");
  const action = String(item && item.action || "");
  const info = String(item && item.info || "");
  const allText = label + " " + action + " " + info;

  // Numeric value followed by an explicit operational unit.
  const unitValue = /(?:\d+(?:[.,]\d+)?|[¼½¾⅓⅔])\s*(?:rpm|kt|kts|psi|bar|inches?|inch|feet|ft|°\s*[cf]|degrees?|%|percent|cycles?|seconds?|secs?|minutes?|mins?|hours?|hrs?|gallons?|gal|liters?|litres?|lbs?|lb|kg|nm|gph|in\s*hg)\b/i;
  if (unitValue.test(allText)) return true;

  // Some values are attached to a named performance/engine setting without
  // repeating a unit in the same field (for example, a flap detent).
  const numericValue = /(?:\d+(?:[.,]\d+)?|[¼½¾⅓⅔])/;
  const operationalParameter = /\b(?:rpm|airspeed|speed|rotate|rotation|climb|approach|flaps?|oil\s*(?:temp(?:erature)?|pressure)|pressure|temperature|torque|n[12]|power|throttle|prop(?:eller)?\s*cycle|fuel\s*(?:quantity|pressure|flow)|altitude|manifold|voltage|current|load|stall|vne|vno|va|vx|vy|vs|vfe|vr)\b/i;
  if (operationalParameter.test(label) && numericValue.test(action)) return true;

  // Explicitly numbered flap settings are operational configuration values;
  // numbered controls such as Battery 1+2 and Engine Master 1 are not.
  if (/^\s*flaps?\s*[-:]*\s*\d+(?:[.,]\d+)?\s*$/i.test(label) && /\b(?:set|select|use|check)\b/i.test(action)) return true;

  return false;
}

module.exports = { hasOperationalNumericValue };
