const test = require("node:test");
const assert = require("node:assert/strict");
const { hasOperationalNumericValue } = require("../scripts/verification-rule");

const positive = [
  ["RPM ABOUT 1700", { label: "RPM", action: "ABOUT 1700 RPM" }],
  ["rotation speed", { label: "Rotate", action: "ABOUT 65 KT" }],
  ["propeller cycles", { label: "Prop Cycle", action: "2 CYCLES" }],
  ["throttle fraction", { label: "Throttle", action: "ABOUT ¼ OPEN" }],
  ["oil temperature", { label: "Oil Temperature", action: "90°C" }],
  ["oil pressure", { label: "Oil Pressure", action: "25 PSI" }],
  ["flap detent", { label: "Flaps 10", action: "SET" }],
  ["N1 percentage", { label: "N1", action: "MONITOR 12%" }],
  ["fuel flow", { label: "Fuel Flow", action: "5 GPH" }],
  ["timed hold", { label: "Hold", action: "30 seconds" }],
  ["approach speed", { label: "Approach Speed", action: "80 KTS" }],
  ["torque limit", { label: "Torque", action: "100%" }]
];

const negative = [
  ["battery identifiers", { label: "Battery 1+2", action: "ON" }],
  ["magneto identifier", { label: "Mag 1", action: "CHECK" }],
  ["engine master identifier", { label: "Engine Master 2", action: "ON" }],
  ["step number", { label: "Step 2", action: "CHECK THE PANEL" }],
  ["runway number", { label: "Runway 27", action: "CONFIRM" }],
  ["aircraft model year", { label: "MSFS 2020", action: "CHECK" }],
  ["generator identifier", { label: "Generator 2", action: "MAIN" }],
  ["non-numeric flap state", { label: "Flaps", action: "UP" }],
  ["RPM check without value", { label: "RPM", action: "CHECK RPM DROP" }],
  ["generic fuel check", { label: "Fuel Quantity", action: "CHECK" }],
  ["battery voltage not numeric", { label: "Battery", action: "CHECK VOLTAGE" }],
  ["number only in info as simulator year", { label: "Parking Brake", action: "SET", info: "MSFS 2020 simulator item" }]
];

test("operational numeric classifier has at least ten positive examples", () => {
  assert.ok(positive.length >= 10);
  for (const [name, item] of positive) assert.equal(hasOperationalNumericValue(item), true, name);
});

test("operational numeric classifier rejects identifiers and incidental numbers", () => {
  assert.ok(negative.length >= 10);
  for (const [name, item] of negative) assert.equal(hasOperationalNumericValue(item), false, name);
});
