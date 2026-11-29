export function parseCsvRow(line) {
  const out = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        value += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (ch === "," && !quoted) {
      out.push(value);
      value = "";
    } else {
      value += ch;
    }
  }
  out.push(value);
  return out;
}

export function greatCircleKm(a, b) {
  const rad = value => value * Math.PI / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatFlightTime(hours) {
  const mins = Math.max(0, Math.round(Number(hours || 0) * 60));
  return Math.floor(mins / 60) + " h " + String(mins % 60).padStart(2, "0") + " min";
}

export function localDateTimeValue(date = new Date()) {
  const pad = value => String(value).padStart(2, "0");
  return date.getFullYear()
    + "-" + pad(date.getMonth() + 1)
    + "-" + pad(date.getDate())
    + "T" + pad(date.getHours())
    + ":" + pad(date.getMinutes());
}

export function estimateFlightHours(km, aircraftName, aircraftList, cruiseSpeedsKmh) {
  const index = aircraftList.findIndex(aircraft => aircraft[0] === aircraftName);
  const speed = cruiseSpeedsKmh[index >= 0 ? index : 0] || 800;
  return (Number(km) * 1.08) / speed;
}
