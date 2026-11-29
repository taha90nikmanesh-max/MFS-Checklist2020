const modeKey = "fd-flight-mode-v1";
const modeLabels = {
  normal: "Normal",
  training: "Training",
  emergency: "Emergency"
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error("Unable to load " + path);
  return response.json();
}

function addFlightModeControl() {
  const host = document.querySelector("#settingsPage .settings-panel");
  if (!host || document.querySelector("#flightModeSetting")) return;
  const row = el("div", "setting-row");
  row.id = "flightModeSetting";
  const copy = el("div");
  copy.append(el("strong", "", "Flight mode"), el("small", "", "Normal, training or emergency reference mode"));
  const select = document.createElement("select");
  select.id = "flightModeSelect";
  for (const mode of Object.keys(modeLabels)) {
    const option = document.createElement("option");
    option.value = mode;
    option.textContent = modeLabels[mode];
    select.append(option);
  }
  select.value = localStorage.getItem(modeKey) || "normal";
  select.addEventListener("change", () => {
    localStorage.setItem(modeKey, select.value);
    renderModePanel(select.value);
  });
  row.append(copy, select);
  host.append(row);
  renderModePanel(select.value);
}

async function renderModePanel(mode) {
  const old = document.querySelector("#flightSystemsPanel");
  if (old) old.remove();
  if (mode === "normal") return;

  const panel = el("section", "feature-panel");
  panel.id = "flightSystemsPanel";
  panel.append(el("small", "", mode === "emergency" ? "EMERGENCY REFERENCE" : "TRAINING REFERENCE"));

  try {
    if (mode === "emergency") {
      const data = await loadJson("./data/emergency-framework.json");
      panel.append(el("h3", "", "Emergency framework"));
      panel.append(el("p", "", data.note));
      const list = el("div", "training-list");
      for (const [letter, title, en, fa] of data.items) {
        const item = el("article", "feature-panel");
        item.append(el("strong", "", letter + " — " + title));
        item.append(el("p", "", document.documentElement.lang === "fa" ? fa : en));
        list.append(item);
      }
      panel.append(list);
    } else {
      const [speeds, piston] = await Promise.all([
        loadJson("./data/v-speeds.json"),
        loadJson("./data/piston-template.json")
      ]);
      panel.append(el("h3", "", "Verification-first training data"));
      panel.append(el("p", "", piston.note));
      const table = el("div", "airport-list");
      for (const item of speeds.items) {
        const row = el("div", "airport-row");
        row.append(
          el("strong", "", item.name),
          el("span", "", "V1: — · VR: — · V2: — · source required")
        );
        table.append(row);
      }
      panel.append(table);
      panel.append(el("h3", "", piston.title));
      for (const item of piston.items) {
        const row = el("div", "setting-row");
        row.append(el("strong", "", item[0] + " — " + item[1]), el("small", "", item[2]));
        panel.append(row);
      }
    }
  } catch (error) {
    panel.append(el("p", "", "Flight-systems data is unavailable offline."));
  }

  const settings = document.querySelector("#settingsPage .settings-panel");
  if (settings) settings.append(panel);
}

export function initFlightSystems() {
  addFlightModeControl();

  window.FDSimConnect = {
    state: "unavailable",
    reason: "No native SimConnect bridge is exposed by the web runtime.",
    connect() {
      this.state = "unavailable";
      return Promise.reject(new Error("SimConnect bridge is not available in this browser runtime."));
    },
    disconnect() {
      this.state = "unavailable";
    }
  };
}
