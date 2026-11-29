import { parseCsvRow, greatCircleKm, formatFlightTime, localDateTimeValue, estimateFlightHours as estimateFlightHoursUtil } from "./modules/flight-utils.js";
import { initFlightSystems } from "./modules/flight-systems.js";

function parseCsvRow(line) {
 const out=[]; let value="", quoted=false;
 for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}else if(ch===","&&!quoted){out.push(value);value="";}else value+=ch;}out.push(value);return out;
}
function greatCircleKm(a,b){const rad=v=>v*Math.PI/180,dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 6371.0088*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
function formatFlightTime(hours){const mins=Math.max(0,Math.round(Number(hours||0)*60));return Math.floor(mins/60)+" h "+String(mins%60).padStart(2,"0")+" min";}
function localDateTimeValue(date=new Date()){const pad=v=>String(v).padStart(2,"0");return date.getFullYear()+"-"+pad(date.getMonth()+1)+"-"+pad(date.getDate())+"T"+pad(date.getHours())+":"+pad(date.getMinutes());}
function estimateFlightHoursUtil(km,aircraftName,aircraftList,cruiseSpeedsKmh){const index=aircraftList.findIndex(a=>a[0]===aircraftName),speed=cruiseSpeedsKmh[index>=0?index:0]||800;return Number(km)*1.08/speed;}
function initFlightSystems(){
 const host=document.querySelector("#settingsPage .settings-panel");
 if(host&&!document.querySelector("#flightModeSetting")){
  const row=document.createElement("div");row.className="setting-row";row.id="flightModeSetting";
  const copy=document.createElement("div");const strong=document.createElement("strong");strong.textContent="Flight mode";const small=document.createElement("small");small.textContent="Normal, training or emergency reference mode";copy.append(strong,small);
  const select=document.createElement("select");select.id="flightModeSelect";
  [["normal","Normal"],["training","Training"],["emergency","Emergency"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;select.append(o);});
  select.value=localStorage.getItem("fd-flight-mode-v1")||"normal";
  select.addEventListener("change",()=>{localStorage.setItem("fd-flight-mode-v1",select.value);let panel=document.querySelector("#flightSystemsPanel");if(panel)panel.remove();if(select.value!=="normal"){panel=document.createElement("section");panel.id="flightSystemsPanel";panel.className="feature-panel";const h=document.createElement("h3");h.textContent=select.value==="emergency"?"Emergency reference framework":"Training reference";const p=document.createElement("p");p.textContent="برای اطلاعات اختصاصی هر هواپیما، چک‌لیست داخل شبیه‌ساز را بررسی کن.";panel.append(h,p);host.append(panel);}});
  row.append(copy,select);host.append(row);
 }
 window.FDSimConnect={state:"unavailable",reason:"No native SimConnect bridge is exposed by the web runtime.",connect(){return Promise.reject(new Error("SimConnect bridge unavailable"));},disconnect(){this.state="unavailable";}};
}
const aircraft=[
["Airbus A320neo","Airliner · Fly-by-wire · FlyByWire A32NX","HANGAR01 Full checklist for the FlyByWire A32NX add-on. This is now the primary A320neo checklist in Flight Deck; it is not the default Asobo aircraft variant."],
["Aviat Pitts Special S2S","Aerobatic · Piston","Conventional stick-and-rudder cockpit; no airline FMC."],
["Boeing 747-8 Intercontinental","Wide-body · Four-engine jet","Overhead systems, MCP and FMC/CDU route management."],
["CubCrafters XCub","Utility · Piston","Conventional light-aircraft controls; no FMC."],
["Daher TBM 930","Single-engine turboprop · Garmin G3000","Use GTC / PFD / MFD flight-plan pages; not an airline MCDU."],
["Diamond DA40 NG","Single-engine diesel · Garmin G1000","Use G1000 FPL and PROC pages where modeled."],
["Diamond DA62","Twin-engine diesel · Garmin G1000","Use G1000 flight-plan pages; verify engine controls in the in-game checklist."],
["Extra 330LT","Aerobatic · Piston","Conventional aerobatic cockpit; no FMC."],
["Flight Design CTSL","Light sport · Piston","Basic light-aircraft cockpit; no FMC."],
["ICON A5","Amphibious · Light sport","Check water/land configuration in the in-game checklist; no FMC."],
["JMB VL-3","Very light aircraft · Piston","Basic light-aircraft cockpit; no FMC."],
["Robin CAP 10","Aerobatic · Piston","Conventional cockpit; no FMC."],
["Robin DR400/100 Cadet","Trainer · Piston","Basic trainer cockpit; no FMC."],
["Beechcraft Bonanza G36","Single-engine · Piston","Use installed avionics / navigation equipment; no airline FMC."],
["Beechcraft King Air 350i","Twin turboprop · Garmin avionics","Garmin-style flight planning and turboprop engine controls."],
["Cessna 152","Trainer · Piston","Basic analog cockpit; navigation via installed radios."],
["Cessna 172 Skyhawk (G1000)","Trainer · Garmin G1000","Use G1000 FPL / PROC pages; no airline-style MCDU."],
["Cessna 208B Grand Caravan EX","Single turboprop · Garmin avionics","Use installed Garmin flight-plan pages and turboprop checklist."],
["Cessna Citation CJ4","Business jet · Pro Line avionics","Use CJ4 FMS / integrated displays; not an Airbus MCDU."],
["Zlin Savage Cub","Light sport · Tailwheel","Basic tailwheel aircraft cockpit; no FMC."],

];
const phases=["Preflight & cockpit preparation","Navigation / flight planning","Before engine start","Pushback / ground handling","Engine start","Taxi","Before takeoff","Takeoff & climb","Cruise","Descent & approach","Landing & taxi-in","Shutdown"];
const generic=[
[["Parking brake","Pedestal / brake handle","Confirm set."],["Electrical power","Battery / master switch panel","Establish power and verify expected indications."],["Fuel quantity","Fuel gauges","Check simulator fuel load and selector position."],["Flight controls","Control stick / column and pedals","Check free movement and correct response."],["Flight instruments","Instrument panel","Check attitude, heading, altitude and navigation displays."],["Avionics / route","Radio stack / FMS / Garmin display","Set navigation source and review route if equipped."],["Doors and cabin","Door latches / annunciators","Confirm secure status."]],
[["Fuel / mixture / condition controls","Engine control panel","Set positions according to the aircraft's in-game checklist."],["Beacon","Exterior light switch","Set ON before engine start when fitted."],["Propeller area","External view","Confirm clear in the simulator."],["Engine instruments","Instrument panel","Review available engine indications."]],
[["Request pushback","Simulator toolbar / ground services","If the aircraft is at a compatible stand, request pushback and choose direction. This is a simulator ground-service action, not a cockpit switch."],["Parking brake","Pedestal / brake handle","Release only when ground crew is ready; set again when pushback is complete."],["Ground equipment","Simulator toolbar / external view","Disconnect equipment when appropriate."]],
[["Engine start","Starter / ignition / engine controls","Follow the aircraft-specific in-game checklist; do not assume a generic switch sequence."],["Engine indications","Engine gauges / EICAS","Monitor start and confirm stable indications."],["After start","Electrical / engine panel","Verify charging or generator indications where fitted."]],
[["Flight controls","Control stick / column and pedals","Check response during taxi."],["Flaps","Flap lever","Set takeoff configuration from the aircraft's in-game checklist."],["Trim","Trim indicator / wheel","Verify takeoff trim as shown in the checklist."],["Taxi lighting","Exterior light panel","Set suitable taxi lights when installed."],["Brakes","Brake pedals / handle","Check response at low speed."],["Navigation instruments","PFD / radio stack / compass","Confirm intended runway and navigation source."]],
[["Engine indications","Engine gauges","Verify normal indications for this aircraft."],["Flight instruments","Instrument panel","Check heading, altitude, airspeed and navigation."],["Transponder","Radio / transponder panel","Set the assigned simulator code and mode if fitted."],["Landing / taxi lights","Exterior light panel","Set for takeoff as appropriate."],["Takeoff configuration","Aircraft checklist / annunciators","Complete the modeled takeoff check; resolve warnings."]],
[["Takeoff","Throttle / power controls","Follow the aircraft's in-game takeoff procedure and monitor engine indications."],["Positive climb","Airspeed / altimeter / VSI","Confirm climb; use the aircraft-specific gear and flap sequence."],["Climb configuration","Flaps / gear / power controls","Configure according to the in-game checklist."],["Autopilot","Autopilot panel, if installed","Engage only if fitted and appropriate; verify active modes."]],
[["Engine monitoring","Engine gauges / EICAS","Monitor temperatures, pressures and fuel."],["Navigation progress","FMS / Garmin / radio navigation","Monitor route progress using installed equipment."],["Flight guidance","Autopilot / flight instruments","Verify active modes if autopilot is installed."]],
[["Arrival planning","FMS / Garmin / charts","Review arrival and approach using installed avionics; basic aircraft may use radio or visual navigation."],["Altimeter setting","Altimeter / avionics","Set the current simulator pressure setting."],["Approach configuration","Flaps / speedbrake / power controls","Use aircraft-specific in-game guidance."],["Landing gear","Gear lever, if installed","Select down when appropriate and verify indication."],["Landing lights","Exterior light panel","Set for landing when fitted."]],
[["Landing","Flight instruments / power controls","Monitor flight path, speed and aircraft indications."],["After landing","Flaps / lights / controls","Complete the aircraft-specific after-landing flow."],["Taxi-in","Brakes / steering","Follow taxi route and use appropriate lighting."],["Parking","Parking brake","Set at the parking position."]],
[["Engine shutdown","Mixture / condition / fuel controls","Follow the aircraft-specific in-game shutdown checklist."],["Electrical power","Battery / master switch panel","Connect external power if available; set desired simulator shutdown state."],["Avionics","Avionics master / display controls","Set as directed by the in-game checklist."],["Secure aircraft","Exterior lights / parking brake","Confirm aircraft secured."]
]];
const special={
0:{0:[["ADIRS","Overhead ADIRS panel","Set NAV and wait for alignment per simulator checklist."],["MCDU INIT / F-PLN","Center pedestal","Initialize flight and review route; check discontinuities."],["FCU / ECAM","Glareshield / main panel","Set initial altitude and review ECAM status."]],3:[["Engine master / start controls","Overhead / pedestal","Use the modeled A320neo start flow; monitor ECAM engine parameters."]]},
2:{0:[["IRS selectors","Overhead","Use the modeled alignment setting and wait for alignment."],["FMC route / performance","CDU on pedestal","Enter or review route and available performance pages."],["MCP","Glareshield","Set initial altitude and review selected modes."]],3:[["Engine start panel","Overhead","Follow the modeled 747 start procedure; monitor EICAS."]]},
4:{0:[["G3000 flight plan","GTC / PFD / MFD","Enter or import route with the modeled Garmin flight-plan pages."],["Engine controls","Pedestal","Review condition / propeller controls using the in-game checklist."]]},
5:{0:[["G1000 flight plan","PFD / MFD FPL page","Enter route and review waypoints; use PROC if supported."]]},
6:{0:[["G1000 flight plan","PFD / MFD FPL page","Enter route and review waypoints; use PROC if supported."]]},
14:{0:[["Garmin flight plan","PFD / MFD FPL pages","Review route and navigation source using the installed Garmin avionics."]]},
16:{0:[["Garmin flight plan","PFD / MFD","Use installed flight-plan pages if modeled; review route and navigation source."]]},
18:{0:[["CJ4 FMS","FMS keypad / integrated display","Initialize and review route with the CJ4's modeled FMS pages."]]}
};

const fa={
"Preflight & cockpit preparation":"آماده‌سازی پیش از پرواز و کابین","Before engine start":"پیش از روشن کردن موتورها","Pushback / ground handling":"پوش‌بک و خدمات زمینی","Engine start":"روشن کردن موتورها","Taxi":"خزش به سمت باند","Before takeoff":"پیش از برخاست","Takeoff & climb":"برخاست و اوج‌گیری","Cruise":"پرواز کروز","Descent & approach":"کاهش ارتفاع و تقرب","Landing & taxi-in":"فرود و حرکت تا پارکینگ","Shutdown":"خاموش کردن هواپیما","FMC / FMS / Flight planning":"تنظیم و برنامه‌ریزی FMC / FMS","Navigation / flight planning":"ناوبری و برنامه‌ریزی پرواز",
"Parking brake":"ترمز پارک","Electrical power":"برق هواپیما","Fuel quantity":"مقدار سوخت","Flight controls":"فرمان‌های پروازی","Flight instruments":"ابزارهای پروازی","Avionics / route":"اویونیک و مسیر پرواز","Doors and cabin":"درها و کابین","Fuel / mixture / condition controls":"سوخت و کنترل‌های موتور","Beacon":"چراغ بیکن","Propeller area":"محدوده ملخ","Engine instruments":"نشانگرهای موتور","Engine start":"روشن کردن موتور","Engine indications":"نشانگرهای موتور","After start":"پس از روشن شدن موتور","Request pushback":"درخواست پوش‌بک","Ground equipment":"تجهیزات زمینی","Flaps":"فلپ‌ها","Trim":"تریم","Taxi lighting":"چراغ‌های تاکسی","Brakes":"ترمزها","Navigation instruments":"ابزارهای ناوبری","Transponder":"ترانسپوندر","Landing / taxi lights":"چراغ‌های فرود و تاکسی","Takeoff configuration":"آماده‌سازی برخاست","Takeoff":"برخاست","Positive climb":"تأیید اوج‌گیری","Climb configuration":"تنظیمات اوج‌گیری","Autopilot":"خلبان خودکار","Engine monitoring":"پایش موتور","Navigation progress":"پیشرفت مسیر ناوبری","Flight guidance":"هدایت پرواز","Arrival planning":"برنامه‌ریزی ورود","Altimeter setting":"تنظیم ارتفاع‌سنج","Approach configuration":"آماده‌سازی تقرب","Landing gear":"ارابه فرود","Landing lights":"چراغ‌های فرود","Landing":"فرود","After landing":"پس از فرود","Taxi-in":"حرکت تا محل پارک","Parking":"پارک هواپیما","Engine shutdown":"خاموش کردن موتور","Avionics":"اویونیک","Secure aircraft":"ایمن‌سازی هواپیما",
"Pedestal / brake handle":"ترمز پارک","Battery / master switch panel":"کلید باتری و برق اصلی","Fuel gauges":"نشانگرهای سوخت","Control stick / column and pedals":"دسته یا فرمان و پدال‌ها","Instrument panel":"پنل ابزارها","Radio stack / FMS / Garmin display":"رادیو و نمایشگر ناوبری","Door latches / annunciators":"قفل درها و چراغ‌های هشدار","Engine control panel":"پنل کنترل موتور","Exterior light switch":"کلید چراغ‌های بیرونی","External view":"نمای بیرونی","Starter / ignition / engine controls":"استارتر و کنترل‌های روشن‌کردن موتور","Engine gauges / EICAS":"نشانگرهای موتور","Electrical / engine panel":"پنل برق و موتور","Simulator toolbar / ground services":"نوار ابزار شبیه‌ساز و خدمات زمینی","Pedestal / brake handle":"ترمز پارک","Simulator toolbar / external view":"نوار ابزار شبیه‌ساز و نمای بیرونی","Control stick / column and pedals":"دسته یا فرمان و پدال‌ها","Flap lever":"اهرم فلپ","Trim indicator / wheel":"نشانگر یا چرخ تریم","Exterior light panel":"پنل چراغ‌های بیرونی","Brake pedals / handle":"پدال یا اهرم ترمز","PFD / radio stack / compass":"نمایشگر پرواز، رادیو و قطب‌نما","Engine gauges":"نشانگرهای موتور","Radio / transponder panel":"پنل رادیو و ترانسپوندر","Aircraft checklist / annunciators":"چک‌لیست و چراغ‌های هشدار","Throttle / power controls":"اهرم گاز و کنترل توان","Airspeed / altimeter / VSI":"سرعت‌سنج، ارتفاع‌سنج و نشانگر سرعت عمودی","Flaps / gear / power controls":"فلپ، ارابه فرود و کنترل توان","Autopilot panel, if installed":"پنل خلبان خودکار، در صورت وجود","FMS / Garmin / radio navigation":"ناوبری FMS، گارمین یا رادیویی","Autopilot / flight instruments":"خلبان خودکار و ابزارهای پرواز","FMS / Garmin / charts":"FMS، گارمین یا نقشه‌ها","Altimeter / avionics":"ارتفاع‌سنج و اویونیک","Flaps / speedbrake / power controls":"فلپ، اسپیدبریک و کنترل توان","Gear lever, if installed":"اهرم ارابه فرود، در صورت وجود","Flight instruments / power controls":"ابزارهای پرواز و کنترل توان","Flaps / lights / controls":"فلپ‌ها، چراغ‌ها و کنترل‌ها","Brakes / steering":"ترمز و هدایت زمینی","Parking brake":"ترمز پارک","Mixture / condition / fuel controls":"کنترل مخلوط سوخت، وضعیت موتور و سوخت","Battery / master switch panel":"پنل باتری و برق اصلی","Avionics master / display controls":"کلید اصلی اویونیک و نمایشگرها",
"Confirm set.":"از تنظیم بودن آن مطمئن شوید.","Establish power and verify expected indications.":"برق را برقرار کنید و نشانگرها را بررسی کنید.","Check simulator fuel load and selector position.":"مقدار سوخت و وضعیت انتخاب‌گر را در شبیه‌ساز بررسی کنید.","Check free movement and correct response.":"آزادی حرکت و پاسخ صحیح کنترل‌ها را بررسی کنید.","Check attitude, heading, altitude and navigation displays.":"نمایشگرهای وضعیت، سمت، ارتفاع و ناوبری را بررسی کنید.","Set navigation source and review route if equipped.":"در صورت وجود، منبع ناوبری را انتخاب و مسیر را بررسی کنید.","Confirm secure status.":"از بسته و ایمن بودن آن مطمئن شوید.","Set positions according to the aircraft's in-game checklist.":"وضعیت کنترل‌ها را مطابق چک‌لیست داخل شبیه‌ساز تنظیم کنید.","Set ON before engine start when fitted.":"در صورت وجود، پیش از روشن کردن موتور روشن کنید.","Confirm clear in the simulator.":"در شبیه‌ساز بررسی کنید که محدوده آزاد است.","Review available engine indications.":"نشانگرهای موتور را بررسی کنید.","Follow the aircraft-specific in-game checklist; do not assume a generic switch sequence.":"طبق چک‌لیست اختصاصی همین هواپیما در شبیه‌ساز عمل کنید؛ ترتیب کلیدها را حدس نزنید.","Monitor start and confirm stable indications.":"فرایند روشن شدن را زیر نظر بگیرید و پایدار شدن نشانگرها را بررسی کنید.","Verify charging or generator indications where fitted.":"در صورت وجود، نشانگر شارژ یا ژنراتور را بررسی کنید.","If the aircraft is at a compatible stand, request pushback and choose direction. This is a simulator ground-service action, not a cockpit switch.":"اگر محل پارک امکان پوش‌بک دارد، از خدمات زمینی شبیه‌ساز درخواست پوش‌بک کنید و جهت را انتخاب کنید. این کار از منوی خدمات زمینی انجام می‌شود، نه با کلید کابین.","Release only when ground crew is ready; set again when pushback is complete.":"فقط پس از آماده شدن خدمات زمینی ترمز را آزاد کنید؛ پس از پایان پوش‌بک دوباره ترمز پارک را فعال کنید.","Disconnect equipment when appropriate.":"در صورت نیاز تجهیزات زمینی را جدا کنید.","Check response during taxi.":"هنگام تاکسی، پاسخ کنترل‌ها را بررسی کنید.","Set takeoff configuration from the aircraft's in-game checklist.":"وضعیت برخاست را مطابق چک‌لیست داخل شبیه‌ساز تنظیم کنید.","Verify takeoff trim as shown in the checklist.":"تریم برخاست را مطابق چک‌لیست بررسی کنید.","Set suitable taxi lights when installed.":"در صورت وجود، چراغ‌های تاکسی مناسب را روشن کنید.","Check response at low speed.":"در سرعت کم عملکرد آن را بررسی کنید.","Confirm intended runway and navigation source.":"باند موردنظر و منبع ناوبری را بررسی کنید.","Verify normal indications for this aircraft.":"عادی بودن نشانگرهای این هواپیما را بررسی کنید.","Check heading, altitude, airspeed and navigation.":"سمت، ارتفاع، سرعت و ناوبری را بررسی کنید.","Set the assigned simulator code and mode if fitted.":"در صورت وجود، کد و حالت اختصاص‌یافته در شبیه‌ساز را تنظیم کنید.","Set for takeoff as appropriate.":"متناسب با برخاست تنظیم کنید.","Complete the modeled takeoff check; resolve warnings.":"بررسی برخاست را در شبیه‌ساز انجام دهید و هشدارها را برطرف کنید.","Follow the aircraft's in-game takeoff procedure and monitor engine indications.":"طبق روش برخاست همین هواپیما در شبیه‌ساز عمل کنید و نشانگرهای موتور را زیر نظر بگیرید.","Confirm climb; use the aircraft-specific gear and flap sequence.":"اوج‌گیری را تأیید کنید و ترتیب جمع کردن ارابه فرود و فلپ را طبق چک‌لیست همین هواپیما انجام دهید.","Configure according to the in-game checklist.":"مطابق چک‌لیست داخل شبیه‌ساز تنظیم کنید.","Engage only if fitted and appropriate; verify active modes.":"فقط در صورت وجود و مناسب بودن فعال کنید و حالت‌های فعال را بررسی کنید.","Monitor temperatures, pressures and fuel.":"دما، فشارها و سوخت را زیر نظر بگیرید.","Monitor route progress using installed equipment.":"پیشرفت مسیر را با تجهیزات نصب‌شده بررسی کنید.","Verify active modes if autopilot is installed.":"در صورت وجود خلبان خودکار، حالت‌های فعال را بررسی کنید.","Review arrival and approach using installed avionics; basic aircraft may use radio or visual navigation.":"ورود و تقرب را با اویونیک نصب‌شده بررسی کنید؛ هواپیماهای ساده ممکن است از ناوبری رادیویی یا دیداری استفاده کنند.","Set the current simulator pressure setting.":"فشار هوای فعلی در شبیه‌ساز را تنظیم کنید.","Use aircraft-specific in-game guidance.":"از راهنمای اختصاصی همین هواپیما در شبیه‌ساز استفاده کنید.","Select down when appropriate and verify indication.":"در زمان مناسب ارابه فرود را پایین دهید و نشانگر آن را بررسی کنید.","Set for landing when fitted.":"در صورت وجود، برای فرود روشن کنید.","Monitor flight path, speed and aircraft indications.":"مسیر پرواز، سرعت و نشانگرهای هواپیما را زیر نظر بگیرید.","Complete the aircraft-specific after-landing flow.":"مراحل پس از فرود مخصوص همین هواپیما را انجام دهید.","Follow taxi route and use appropriate lighting.":"مسیر تاکسی را دنبال کنید و چراغ‌های مناسب را به‌کار ببرید.","Set at the parking position.":"در محل پارک فعال کنید.","Follow the aircraft-specific in-game shutdown checklist.":"چک‌لیست خاموش کردن مخصوص همین هواپیما را در شبیه‌ساز دنبال کنید.","Connect external power if available; set desired simulator shutdown state.":"در صورت امکان برق خارجی را وصل کنید و وضعیت خاموشی موردنظر را تنظیم کنید.","Set as directed by the in-game checklist.":"مطابق چک‌لیست داخل شبیه‌ساز تنظیم کنید.","Confirm aircraft secured.":"از ایمن و پارک بودن هواپیما مطمئن شوید."
};

generic[11]=[];
special[0][11]=[
["MCDU INIT","MCDU · INIT page","Review the simulator flight setup and available initialization fields."],
["F-PLN route","MCDU · F-PLN","Enter or review origin, destination and route legs; check waypoint order and discontinuities."],
["SEC F-PLN / alternate","MCDU · F-PLN","Review secondary flight plan or alternate options if modeled."],
["PERF pages","MCDU · PERF","Review takeoff, climb, cruise and approach pages using simulator-provided data."],
["FCU guidance","FCU · glareshield","Set intended simulator guidance targets and verify active modes on the displays."]
];
special[2][11]=[
["POS INIT","FMC CDU · POS INIT","Review the position reference shown by the simulator and complete the modeled initialization page."],
["RTE","FMC CDU · RTE","Enter or review origin, destination and route; check route legs and discontinuities."],
["DEP / ARR","FMC CDU · DEP ARR","Review available departure and arrival procedures for the selected simulator route."],
["LEGS","FMC CDU · LEGS","Review waypoint sequence, constraints shown by the simulator and route continuity."],
["PERF INIT","FMC CDU · PERF INIT","Review performance fields supplied by the simulator; do not guess missing values."],
["MCP / active modes","MCP · glareshield","Set intended simulator guidance targets and verify active modes."]
];
special[4][11]=[
["G3000 flight plan","GTC · Flight Plan","Create or load the route, then review the waypoint sequence on the map."],
["Departure / arrival","GTC · Procedures","Review available departure, arrival and approach procedures."],
["Route review","PFD / MFD","Confirm the active navigation source and displayed route."]
];
for (const i of [5,6,16,17]) { special[i] = special[i] || {}; special[i][11]=[
["FPL flight plan","G1000 / Garmin · FPL","Create or load the route and review waypoint sequence."],
["PROC procedures","G1000 / Garmin · PROC","Review available departure, arrival or approach procedures if modeled."],
["Map and navigation source","PFD / MFD","Check route depiction and confirm the intended navigation source."]
]; }
special[14][11]=[
["Flight plan","King Air Garmin avionics · FPL","Review or enter the route using the flight-plan pages available in the simulator."],
["Procedures","Garmin avionics · PROC","Review available procedures if supported by the modeled avionics."],
["Navigation source","PFD / MFD","Confirm the active navigation source and route depiction."]
];
special[18][11]=[
["FMS initialization","CJ4 FMS · initialization pages","Review the simulator's available initialization and route setup pages."],
["Route / legs","CJ4 FMS · route and legs pages","Enter or review the route and inspect waypoint sequence for discontinuities."],
["Departure / arrival","CJ4 FMS · procedures pages","Review departure, arrival and approach procedures available in the simulator."],
["Performance setup","CJ4 FMS · performance pages","Review simulator-provided performance fields; do not guess missing values."],
["Flight guidance","Integrated displays / autopilot panel","Confirm intended navigation source and active guidance modes."]
];


Object.assign(fa,{
"FMC / FMS / Flight planning":"تنظیم و برنامه‌ریزی FMC / FMS",
"MCDU INIT":"آماده‌سازی اولیه MCDU","F-PLN route":"مسیر پرواز F-PLN","SEC F-PLN / alternate":"مسیر ثانویه یا فرودگاه جایگزین","PERF pages":"صفحات عملکرد PERF","FCU guidance":"تنظیم هدایت پرواز FCU",
"POS INIT":"تعیین موقعیت اولیه POS INIT","RTE":"مسیر پرواز RTE","DEP / ARR":"رویه خروج و ورود DEP / ARR","LEGS":"فهرست نقاط مسیر LEGS","PERF INIT":"تنظیمات اولیه عملکرد PERF INIT","MCP / active modes":"پنل MCP و حالت‌های فعال",
"G3000 flight plan":"برنامه پرواز G3000","Departure / arrival":"رویه خروج و ورود","Route review":"بازبینی مسیر","FPL flight plan":"برنامه پرواز FPL","PROC procedures":"رویه‌های PROC","Map and navigation source":"نقشه و منبع ناوبری",
"Flight plan":"برنامه پرواز","Procedures":"رویه‌ها","Navigation source":"منبع ناوبری","FMS initialization":"آماده‌سازی اولیه FMS","Route / legs":"مسیر و فهرست نقاط","Performance setup":"تنظیمات عملکرد","Flight guidance":"هدایت پرواز",
"Review the simulator flight setup and available initialization fields.":"اطلاعات اولیه پرواز و فیلدهای موجود را در شبیه‌ساز بررسی کنید.",
"Enter or review origin, destination and route legs; check waypoint order and discontinuities.":"مبدأ، مقصد و مسیر را وارد یا بازبینی کنید؛ ترتیب نقاط مسیر و ناپیوستگی‌ها را بررسی کنید.",
"Review secondary flight plan or alternate options if modeled.":"در صورت پشتیبانی شبیه‌ساز، مسیر ثانویه یا فرودگاه جایگزین را بررسی کنید.",
"Review takeoff, climb, cruise and approach pages using simulator-provided data.":"صفحات برخاست، اوج‌گیری، کروز و تقرب را با داده‌های خود شبیه‌ساز بررسی کنید.",
"Set intended simulator guidance targets and verify active modes on the displays.":"مقادیر هدایت موردنظر را در شبیه‌ساز تنظیم و حالت‌های فعال را روی نمایشگرها بررسی کنید.",
"Review the position reference shown by the simulator and complete the modeled initialization page.":"مرجع موقعیت نمایش‌داده‌شده را بررسی و صفحه آماده‌سازی اولیه را تکمیل کنید.",
"Enter or review origin, destination and route; check route legs and discontinuities.":"مبدأ، مقصد و مسیر را وارد یا بازبینی کنید؛ نقاط مسیر و ناپیوستگی‌ها را بررسی کنید.",
"Review available departure and arrival procedures for the selected simulator route.":"رویه‌های خروج و ورود موجود برای مسیر انتخاب‌شده در شبیه‌ساز را بررسی کنید.",
"Review waypoint sequence, constraints shown by the simulator and route continuity.":"ترتیب نقاط مسیر، محدودیت‌های نمایش‌داده‌شده و پیوستگی مسیر را بررسی کنید.",
"Review performance fields supplied by the simulator; do not guess missing values.":"فیلدهای عملکردی ارائه‌شده توسط شبیه‌ساز را بررسی کنید و مقادیر ناموجود را حدس نزنید.",
"Create or load the route, then review the waypoint sequence on the map.":"مسیر را ایجاد یا بارگذاری کنید و ترتیب نقاط را روی نقشه بررسی کنید.",
"Review available departure, arrival and approach procedures.":"رویه‌های خروج، ورود و تقرب موجود را بررسی کنید.",
"Confirm the active navigation source and displayed route.":"منبع ناوبری فعال و مسیر نمایش‌داده‌شده را بررسی کنید.",
"Create or load the route and review waypoint sequence.":"مسیر را ایجاد یا بارگذاری کنید و ترتیب نقاط را بررسی کنید.",
"Review available departure, arrival or approach procedures if modeled.":"در صورت پشتیبانی شبیه‌ساز، رویه‌های خروج، ورود یا تقرب را بررسی کنید.",
"Check route depiction and confirm the intended navigation source.":"نمایش مسیر و منبع ناوبری موردنظر را بررسی کنید.",
"Review or enter the route using the flight-plan pages available in the simulator.":"با استفاده از صفحات برنامه پرواز موجود در شبیه‌ساز، مسیر را وارد یا بازبینی کنید.",
"Review available procedures if supported by the modeled avionics.":"در صورت پشتیبانی اویونیک شبیه‌سازی‌شده، رویه‌های موجود را بررسی کنید.",
"Confirm the active navigation source and route depiction.":"منبع ناوبری فعال و نمایش مسیر را بررسی کنید.",
"Review the simulator's available initialization and route setup pages.":"صفحات آماده‌سازی اولیه و تنظیم مسیر موجود در شبیه‌ساز را بررسی کنید.",
"Enter or review the route and inspect waypoint sequence for discontinuities.":"مسیر را وارد یا بازبینی کنید و ترتیب نقاط را از نظر ناپیوستگی بررسی کنید.",
"Review departure, arrival and approach procedures available in the simulator.":"رویه‌های خروج، ورود و تقرب موجود در شبیه‌ساز را بررسی کنید.",
"Confirm intended navigation source and active guidance modes.":"منبع ناوبری موردنظر و حالت‌های فعال هدایت را بررسی کنید."
});

function tr(value){return fa[value]||value}

Object.assign(fa,{
"Airliner · Fly-by-wire":"هواپیمای مسافربری · کنترل پرواز الکترونیکی","Aerobatic · Piston":"آکروباتیک · موتور پیستونی","Wide-body · Four-engine jet":"جت پهن‌پیکر · چهارموتوره","Utility · Piston":"کاربردی · موتور پیستونی","Single-engine turboprop · Garmin G3000":"تک‌موتوره توربوپراپ · گارمین G3000","Single-engine diesel · Garmin G1000":"تک‌موتوره دیزلی · گارمین G1000","Twin-engine diesel · Garmin G1000":"دو‌موتوره دیزلی · گارمین G1000","Light sport · Piston":"ورزشی سبک · موتور پیستونی","Amphibious · Light sport":"دوزیست · هواپیمای ورزشی سبک","Very light aircraft · Piston":"هواپیمای بسیار سبک · موتور پیستونی","Trainer · Piston":"آموزشی · موتور پیستونی","Single-engine · Piston":"تک‌موتوره · پیستونی","Twin turboprop · Garmin avionics":"دو‌موتوره توربوپراپ · اویونیک گارمین","Single turboprop · Garmin avionics":"تک‌موتوره توربوپراپ · اویونیک گارمین","Business jet · Pro Line avionics":"جت تجاری · اویونیک پرو‌لاین","Light sport · Tailwheel":"ورزشی سبک · ارابه فرود دُم‌چرخ",
"Overhead, MCDU, FCU and ECAM. Use the modeled Airbus checklist for exact switch flows.":"پنل بالاسری، MCDU، FCU و ECAM. برای ترتیب دقیق کلیدها از چک‌لیست شبیه‌سازی‌شده ایرباس استفاده کنید.",
"Conventional stick-and-rudder cockpit; no airline FMC.":"کابین متداول با دسته فرمان و پدال؛ فاقد FMC هواپیمای مسافربری.",
"Overhead systems, MCP and FMC/CDU route management.":"سامانه‌های پنل بالاسری، MCP و مدیریت مسیر با FMC/CDU.",
"Conventional light-aircraft controls; no FMC.":"کنترل‌های متداول هواپیمای سبک؛ فاقد FMC.",
"Use GTC / PFD / MFD flight-plan pages; not an airline MCDU.":"از صفحات برنامه پرواز GTC، PFD و MFD استفاده کنید؛ این هواپیما MCDU مسافربری ندارد.",
"Use G1000 FPL and PROC pages where modeled.":"در صورت شبیه‌سازی، از صفحات FPL و PROC سامانه G1000 استفاده کنید.",
"Use G1000 flight-plan pages; verify engine controls in the in-game checklist.":"از صفحات برنامه پرواز G1000 استفاده کنید و کنترل‌های موتور را با چک‌لیست داخل بازی تطبیق دهید.",
"Conventional aerobatic cockpit; no FMC.":"کابین متداول هواپیمای آکروباتیک؛ فاقد FMC.",
"Basic light-aircraft cockpit; no FMC.":"کابین پایه هواپیمای سبک؛ فاقد FMC.",
"Check water/land configuration in the in-game checklist; no FMC.":"تنظیمات حالت آب یا خشکی را در چک‌لیست داخل بازی بررسی کنید؛ فاقد FMC.",
"Basic trainer cockpit; no FMC.":"کابین پایه آموزشی؛ فاقد FMC.",
"Use installed avionics / navigation equipment; no airline FMC.":"از تجهیزات اویونیک و ناوبری نصب‌شده استفاده کنید؛ فاقد FMC مسافربری.",
"Garmin-style flight planning and turboprop engine controls.":"برنامه‌ریزی پرواز به سبک گارمین و کنترل‌های موتور توربوپراپ.",
"Use installed Garmin flight-plan pages and turboprop checklist.":"از صفحات برنامه پرواز گارمین و چک‌لیست توربوپراپ استفاده کنید.",
"Use CJ4 FMS / integrated displays; not an Airbus MCDU.":"از FMS و نمایشگرهای یکپارچه CJ4 استفاده کنید؛ این هواپیما MCDU ایرباس ندارد.",
"Basic tailwheel aircraft cockpit; no FMC.":"کابین پایه هواپیمای سبک دُم‌چرخ؛ فاقد FMC."
});


Object.assign(fa,{
"Battery 1 & 2":"باتری ۱ و ۲","External power":"برق خارجی","Fuel pumps":"پمپ‌های سوخت","APU MASTER":"کلید اصلی APU","APU START":"استارت APU","APU BLEED":"بلید هوای APU","MCDU / flight plan":"MCDU و برنامه پرواز","Thrust levers":"اهرم‌های گاز","Beacon light":"چراغ بیکن","Engine mode selector":"انتخاب‌گر حالت موتور","Engine Master 2":"کلید اصلی موتور شماره ۲","Engine Master 1":"کلید اصلی موتور شماره ۱",
"Overhead · ELEC panel":"پنل بالاسری · برق","Overhead · EXT PWR":"پنل بالاسری · برق خارجی","Overhead · FUEL panel":"پنل بالاسری · سوخت","Overhead · APU panel":"پنل بالاسری · APU","Overhead · AIR panel":"پنل بالاسری · سیستم هوا","Center pedestal · MCDU":"کنسول مرکزی · MCDU","Center pedestal":"کنسول مرکزی","Overhead · EXT LT panel":"پنل بالاسری · چراغ‌های بیرونی","Overhead · ENG panel":"پنل بالاسری · موتور",
"Switch both batteries ON and confirm the electrical indications in the simulator.":"هر دو باتری را در شبیه‌ساز روشن کن و نشانگرهای برق را بررسی کن.",
"If external power is available, connect it and verify the AVAIL indication.":"اگر برق خارجی در دسترس است، آن را وصل کن و نشانگر AVAIL را بررسی کن.",
"Switch the required fuel pumps ON before APU start. Check center-tank pump use against the simulated fuel load.":"پمپ‌های سوخت موردنیاز را پیش از استارت APU روشن کن. استفاده از پمپ‌های مخزن مرکزی را با مقدار سوخت شبیه‌ساز تطبیق بده.",
"Set APU MASTER ON and confirm the APU indications.":"کلید APU MASTER را روشن کن و نشانگرهای APU را بررسی کن.",
"Start the APU and wait for the AVAIL indication.":"APU را استارت کن و تا روشن شدن نشانگر AVAIL صبر کن.",
"Set APU BLEED ON when APU is available.":"پس از آماده شدن APU، کلید APU BLEED را روشن کن.",
"Confirm the route and required simulator flight setup have been reviewed.":"مطمئن شو مسیر و تنظیمات لازم پرواز در شبیه‌ساز بازبینی شده‌اند.",
"Confirm the parking brake is set.":"از فعال بودن ترمز پارک مطمئن شو.",
"Confirm both thrust levers are at IDLE.":"مطمئن شو هر دو اهرم گاز روی IDLE هستند.",
"Set BEACON ON before engine start.":"پیش از استارت موتورها، چراغ بیکن را روشن کن.",
"Select IGN/START when ready to begin the simulated engine start.":"وقتی آماده شروع استارت در شبیه‌ساز هستی، حالت IGN/START را انتخاب کن.",
"Disconnect external power when APU electrical supply is established; confirm EXT PWR is no longer supplying the aircraft.":"پس از برقرار شدن برق APU، برق خارجی را جدا کن و مطمئن شو دیگر برق هواپیما را تأمین نمی‌کند.",
"Verify the required fuel pumps remain ON for engine start.":"بررسی کن پمپ‌های سوخت موردنیاز برای استارت روشن باقی مانده باشند.",
"Confirm IGN/START is selected for the simulated start.":"بررسی کن برای استارت شبیه‌سازی‌شده حالت IGN/START انتخاب شده باشد.",
"Set ENG 2 MASTER ON and monitor the engine indications until stable.":"ENG 2 MASTER را روشن کن و نشانگرهای موتور شماره ۲ را تا پایدار شدن زیر نظر بگیر.",
"Set ENG 1 MASTER ON and monitor the engine indications until stable.":"ENG 1 MASTER را روشن کن و نشانگرهای موتور شماره ۱ را تا پایدار شدن زیر نظر بگیر.",
"After both engines are stable, return the selector to NORM.":"پس از پایدار شدن هر دو موتور، انتخاب‌گر را به NORM برگردان.",
"After engine bleed supply is available, set APU BLEED OFF.":"پس از در دسترس قرار گرفتن هوای بلید موتورها، APU BLEED را خاموش کن.",
"When the aircraft is supplied by its engine generators, switch APU MASTER OFF if no longer needed.":"وقتی ژنراتورهای موتورها برق هواپیما را تأمین می‌کنند و دیگر به APU نیاز نیست، APU MASTER را خاموش کن."
});
window.FDTranslationMap=fa;
const select=document.querySelector("#aircraft"),search=document.querySelector("#search"),phaseHost=document.querySelector("#phases"),unverifiedOnly=document.querySelector("#unverifiedOnly");let isFa=false;
aircraft.forEach((a,i)=>{const o=document.createElement("option");o.value=i;o.textContent=a[0];select.append(o)});
let current=0,checks={};try{checks=JSON.parse(localStorage.getItem("fd-msfs-checks")||"{}")}catch(e){checks={}}
if(window.FDProgressMigration&&window.hangarChecklistData){const migration=window.FDProgressMigration.migrateProgress(checks,window.hangarChecklistData);checks=migration.progress;if(migration.changed)localStorage.setItem("fd-msfs-checks",JSON.stringify(checks));}
function key(i,p,j){return window.FDProgressMigration?window.FDProgressMigration.keyFor(i,p,j,window.hangarChecklistData):i+"-"+p+"-"+j}
const a320BeforeStart=[
["Battery 1 & 2","Overhead · ELEC panel","Switch both batteries ON and confirm the electrical indications in the simulator."],
["External power","Overhead · EXT PWR","If external power is available, connect it and verify the AVAIL indication."],
["Fuel pumps","Overhead · FUEL panel","Switch the required fuel pumps ON before APU start. Check center-tank pump use against the simulated fuel load."],
["APU MASTER","Overhead · APU panel","Set APU MASTER ON and confirm the APU indications."],
["APU START","Overhead · APU panel","Start the APU and wait for the AVAIL indication."],
["APU BLEED","Overhead · AIR panel","Set APU BLEED ON when APU is available."],
["MCDU / flight plan","Center pedestal · MCDU","Confirm the route and required simulator flight setup have been reviewed."],
["Parking brake","Center pedestal","Confirm the parking brake is set."],
["Thrust levers","Center pedestal","Confirm both thrust levers are at IDLE."],
["Beacon light","Overhead · EXT LT panel","Set BEACON ON before engine start."],
["Engine mode selector","Center pedestal","Select IGN/START when ready to begin the simulated engine start."]
];
const a320EngineStart=[
["External power","Overhead · ELEC panel","Disconnect external power when APU electrical supply is established; confirm EXT PWR is no longer supplying the aircraft."],
["Fuel pumps","Overhead · FUEL panel","Verify the required fuel pumps remain ON for engine start."],
["Engine mode selector","Center pedestal","Confirm IGN/START is selected for the simulated start."],
["Engine Master 2","Overhead · ENG panel","Set ENG 2 MASTER ON and monitor the engine indications until stable."],
["Engine Master 1","Overhead · ENG panel","Set ENG 1 MASTER ON and monitor the engine indications until stable."],
["Engine mode selector","Center pedestal","After both engines are stable, return the selector to NORM."],
["APU BLEED","Overhead · AIR panel","After engine bleed supply is available, set APU BLEED OFF."],
["APU MASTER","Overhead · APU panel","When the aircraft is supplied by its engine generators, switch APU MASTER OFF if no longer needed."]
];

// Model-specific simulator checklist additions. Common checks remain, while each aircraft
// receives relevant cockpit/system checks; these are not approved real-world procedures.
const navigationChecklist=[[["MCDU route","MCDU","Review origin, destination, route and any discontinuities in the simulator.","مسیر در MCDU","MCDU","مبدأ، مقصد، مسیر و هرگونه ناپیوستگی مسیر را در شبیه‌ساز بررسی کن."],["FCU guidance","FCU / PFD","Review selected heading, altitude and navigation modes.","هدایت FCU","FCU / PFD","سمت، ارتفاع و حالت‌های ناوبری انتخاب‌شده را بررسی کن."],["ADIRS alignment status","Overhead ADIRS / PFD","Check the modeled alignment status and navigation indications.","وضعیت هم‌ترازی ADIRS","پنل ADIRS / PFD","وضعیت هم‌ترازی و نشانگرهای ناوبری شبیه‌سازی‌شده را بررسی کن."]],[["VFR route and landmarks","VFR chart / outside view","Review the planned visual route and recognizable landmarks.","مسیر دیداری و عوارض زمین","نقشه VFR / نمای بیرونی","مسیر دیداری برنامه‌ریزی‌شده و عوارض قابل‌شناسایی زمین را مرور کن."],["Radio navigation setup","Radio stack","Review the simulator frequencies and navigation source you intend to use.","تنظیم ناوبری رادیویی","پنل رادیو","فرکانس‌های شبیه‌ساز و منبع ناوبری موردنظر را بررسی کن."]],[["FMC route","FMC CDU","Review origin, destination, route legs and discontinuities.","مسیر FMC","FMC CDU","مبدأ، مقصد، مسیر و ناپیوستگی‌های مسیر را بررسی کن."],["FMC performance pages","FMC CDU","Review the modeled route and performance entries using the aircraft's in-game checklist.","صفحات عملکرد FMC","FMC CDU","ورودی‌های مسیر و عملکرد شبیه‌سازی‌شده را با چک‌لیست داخل بازی تطبیق بده."],["MCP guidance","MCP / PFD","Review selected altitude, heading and active flight-guidance modes.","هدایت MCP","MCP / PFD","ارتفاع، سمت و حالت‌های فعال هدایت پرواز را بررسی کن."]],[["VFR route","Navigation display / chart","Review the visual route and terrain references for the simulator flight.","مسیر VFR","نمایشگر ناوبری / نقشه","مسیر دیداری و نشانه‌های زمین را برای پرواز شبیه‌ساز مرور کن."],["Radio and compass","Radio stack / compass","Check the selected radio frequencies and heading reference.","رادیو و قطب‌نما","پنل رادیو / قطب‌نما","فرکانس‌های رادیویی و مرجع سمت را بررسی کن."]],[["G3000 flight plan","GTC / PFD / MFD","Review the route and waypoint sequence on the G3000.","برنامه پرواز G3000","GTC / PFD / MFD","مسیر و ترتیب نقاط مسیر را در G3000 بررسی کن."],["Departure and navigation source","GTC / PFD","Review the selected departure and active navigation source if modeled.","خروجی و منبع ناوبری","GTC / PFD","در صورت شبیه‌سازی، خروجی انتخاب‌شده و منبع فعال ناوبری را بررسی کن."]],[["G1000 flight plan","PFD / MFD · FPL","Review the route and waypoint sequence on the G1000.","برنامه پرواز G1000","PFD / MFD · FPL","مسیر و ترتیب نقاط مسیر را در G1000 بررسی کن."],["Navigation source and procedures","PFD / MFD · PROC","Review the active navigation source and any modeled procedure selection.","منبع ناوبری و رویه‌ها","PFD / MFD · PROC","منبع فعال ناوبری و رویه‌های انتخاب‌شده در صورت وجود را بررسی کن."]],[["G1000 flight plan","PFD / MFD · FPL","Review the route and waypoint sequence for the twin-engine flight.","برنامه پرواز G1000","PFD / MFD · FPL","مسیر و ترتیب نقاط مسیر را برای پرواز دو‌موتوره بررسی کن."],["Engine and navigation display","PFD / MFD","Review both engine indications and the active navigation source.","نمایشگر موتور و ناوبری","PFD / MFD","نشانگرهای هر دو موتور و منبع فعال ناوبری را بررسی کن."]],[["VFR route and landmarks","VFR chart / outside view","Review the visual route and landmarks for the simulator flight.","مسیر VFR و عوارض زمین","نقشه VFR / نمای بیرونی","مسیر دیداری و عوارض زمین را برای پرواز شبیه‌ساز مرور کن."],["Radio navigation setup","Radio stack","Review the radio frequencies and navigation source in use.","تنظیم ناوبری رادیویی","پنل رادیو","فرکانس‌های رادیویی و منبع ناوبری مورد استفاده را بررسی کن."]],[["VFR route","Navigation display / chart","Review the route and terrain references for the light-sport flight.","مسیر VFR","نمایشگر ناوبری / نقشه","مسیر و نشانه‌های زمین را برای پرواز هواپیمای سبک مرور کن."],["Radio and heading reference","Radio stack / compass","Check radio frequencies and the heading reference.","رادیو و مرجع سمت","پنل رادیو / قطب‌نما","فرکانس‌های رادیویی و مرجع سمت را بررسی کن."]],[["Water or runway destination","G3000 / outside view","Confirm the planned arrival surface is water or runway and review the destination area.","مقصد آبی یا باند","G3000 / نمای بیرونی","بررسی کن سطح فرود برنامه‌ریزی‌شده آب است یا باند و محدوده مقصد را مرور کن."],["Navigation source","G3000 / PFD","Review the active navigation source and route guidance.","منبع ناوبری","G3000 / PFD","منبع فعال ناوبری و راهنمای مسیر را بررسی کن."]],[["VFR route","Navigation display / chart","Review the visual route and landmarks.","مسیر VFR","نمایشگر ناوبری / نقشه","مسیر دیداری و عوارض زمین را مرور کن."],["Radio and compass","Radio stack / compass","Review the selected radio frequencies and heading reference.","رادیو و قطب‌نما","پنل رادیو / قطب‌نما","فرکانس‌های رادیویی و مرجع سمت را بررسی کن."]],[["VFR route and landmarks","VFR chart / outside view","Review the planned visual route and terrain references.","مسیر VFR و عوارض زمین","نقشه VFR / نمای بیرونی","مسیر دیداری و نشانه‌های زمین را مرور کن."],["Radio navigation setup","Radio stack","Review the radio frequencies and navigation source.","تنظیم ناوبری رادیویی","پنل رادیو","فرکانس‌های رادیویی و منبع ناوبری را بررسی کن."]],[["VFR route","VFR chart / navigation display","Review the visual route and destination area.","مسیر VFR","نقشه VFR / نمایشگر ناوبری","مسیر دیداری و محدوده مقصد را بررسی کن."],["Navigation radios","Radio stack / GPS","Review installed navigation equipment and selected frequencies.","رادیوهای ناوبری","پنل رادیو / GPS","تجهیزات ناوبری نصب‌شده و فرکانس‌های انتخاب‌شده را بررسی کن."]],[["Garmin flight plan","PFD / MFD","Review the route and navigation source on the King Air avionics.","برنامه پرواز گارمین","PFD / MFD","مسیر و منبع ناوبری را در اویونیک کینگ‌ایر بررسی کن."],["Departure and approach setup","PFD / MFD / FMS","Review available departure and arrival selections in the simulator.","تنظیم خروجی و تقرب","PFD / MFD / FMS","گزینه‌های خروجی و ورود موجود در شبیه‌ساز را بررسی کن."]],[["VFR route and landmarks","VFR chart / outside view","Review the planned visual route and destination.","مسیر VFR و عوارض زمین","نقشه VFR / نمای بیرونی","مسیر دیداری برنامه‌ریزی‌شده و مقصد را مرور کن."],["Radio frequencies","Radio stack","Review the selected communication and navigation frequencies.","فرکانس‌های رادیویی","پنل رادیو","فرکانس‌های ارتباطی و ناوبری انتخاب‌شده را بررسی کن."]],[["G1000 flight plan","PFD / MFD · FPL","Review the route and waypoint sequence on the G1000.","برنامه پرواز G1000","PFD / MFD · FPL","مسیر و ترتیب نقاط مسیر را در G1000 بررسی کن."],["PROC and navigation source","PFD / MFD · PROC","Review the active navigation source and selected procedure if modeled.","PROC و منبع ناوبری","PFD / MFD · PROC","منبع فعال ناوبری و رویه انتخاب‌شده را در صورت وجود بررسی کن."]],[["Garmin flight plan","PFD / MFD","Review the route and navigation source on the Caravan avionics.","برنامه پرواز گارمین","PFD / MFD","مسیر و منبع ناوبری را در اویونیک کاروان بررسی کن."],["Departure and arrival","PFD / MFD","Review available departure and arrival guidance in the simulator.","راهنمای خروج و ورود","PFD / MFD","راهنمای خروج و ورود موجود در شبیه‌ساز را بررسی کن."]],[["CJ4 FMS route","FMS keypad / MFD","Review origin, destination, route legs and any discontinuities.","مسیر FMS در CJ4","صفحه‌کلید FMS / MFD","مبدأ، مقصد، مسیر و هرگونه ناپیوستگی را بررسی کن."],["Pro Line flight guidance","PFD / MFD","Review selected navigation source, altitude and active guidance modes.","هدایت پرواز Pro Line","PFD / MFD","منبع ناوبری، ارتفاع و حالت‌های فعال هدایت پرواز را بررسی کن."]],[["VFR route and landmarks","VFR chart / outside view","Review the planned visual route and terrain references.","مسیر VFR و عوارض زمین","نقشه VFR / نمای بیرونی","مسیر دیداری و نشانه‌های زمین را مرور کن."],["Radio and compass","Radio stack / compass","Review the selected radio frequencies and heading reference.","رادیو و قطب‌نما","پنل رادیو / قطب‌نما","فرکانس‌های رادیویی و مرجع سمت را بررسی کن."]]];
navigationChecklist.forEach(profile=>profile.forEach(item=>{fa[item[0]]=item[1];fa[item[2]]=item[3];fa[item[4]]=item[5]}));
navigationChecklist.push([["VFR route and landmarks","مسیر VFR و عوارض زمین","VFR chart / outside view","نقشه VFR / نمای بیرونی","Review the planned visual route and terrain references.","مسیر دیداری برنامه‌ریزی‌شده و نشانه‌های زمین را مرور کن."],["Radio and compass","رادیو و قطب‌نما","Radio stack / compass","پنل رادیو / قطب‌نما","Review the selected radio frequencies and heading reference.","فرکانس‌های رادیویی و مرجع سمت را بررسی کن."]]);
navigationChecklist[19].forEach(item=>{fa[item[0]]=item[1];fa[item[2]]=item[3];fa[item[4]]=item[5]});
const pushbackAircraft=new Set([0,2,4,14,17,18]);
function itemsFor(i,p){
 if(p===1)return navigationChecklist[i].map(x=>[x[0],x[2],x[4]]);
 if(p===3&&!pushbackAircraft.has(i))return [];
 let base=[];
 if(i===0&&p===2)base=[...a320BeforeStart];
 else if(i===0&&p===4)base=[...a320EngineStart];
 else {
  const sourcePhase=p===0?0:p-1;
  base=[...generic[sourcePhase]];
  if(p===4&&special[i]&&special[i][3])base.push(...special[i][3]);
  if(p===2&&[2,18].includes(i))base=base.filter(x=>!/mixture|condition controls|propeller area/i.test(x[0]));
  if(p===2&&[4,14,17].includes(i))base=base.filter(x=>!/mixture|propeller area/i.test(x[0]));
 }
 return base;
}
function showChecklistLesson(item,phaseIndex){
const dialog=document.querySelector("#lessonDialog");
const action=item[0];
const purposeMap=[
[/parking brake|ترمز پارک/i,["The parking brake keeps the aircraft stationary while it is parked.","ترمز پارک هواپیما را هنگام توقف و پارک ثابت نگه می‌دارد."]],
[/electrical|battery|برق هواپیما|باتری/i,["Supplies electrical power to the aircraft's systems and equipment.","برق سامانه‌ها و تجهیزات هواپیما را تأمین می‌کند."]],
[/fuel|سوخت/i,["Shows or manages the aircraft's fuel quantity, selection or supply.","مقدار سوخت، انتخاب مخزن یا وضعیت سوخت‌رسانی موتور را نشان می‌دهد یا مدیریت می‌کند."]],
[/flight controls|فرمان‌های پروازی/i,["Confirms the primary controls can move and respond as intended.","برای اطمینان از حرکت آزاد و پاسخ درست فرمان‌های اصلی پرواز است."]],
[/flight instruments|instrument|instruments|ابزارهای پروازی|نشانگر/i,["Displays essential flight information such as speed, altitude, heading and attitude.","اطلاعات اصلی پرواز مانند سرعت، ارتفاع، سمت و وضعیت هواپیما را نمایش می‌دهد."]],
[/avionics|navigation|route|fms|fmc|mcdu|garmin|ناوبری|اویونیک|مسیر/i,["Supports route entry, navigation information and flight guidance, depending on the aircraft.","بسته به نوع هواپیما، برای واردکردن مسیر، نمایش اطلاعات ناوبری و هدایت پرواز استفاده می‌شود."]],
[/door|cabin|درها|کابین/i,["Indicates whether the aircraft's doors and cabin access points are closed and secured.","وضعیت بسته و ایمن بودن درها و ورودی‌های کابین را مشخص می‌کند."]],
[/beacon|light|چراغ/i,["Makes the aircraft more visible or provides lighting for the current ground or flight phase.","برای دیده‌شدن بهتر هواپیما یا روشنایی متناسب با مرحله زمینی و پروازی است."]],
[/engine|موتور/i,["Starts, controls or monitors engine operation, depending on the item.","بسته به این مورد، برای روشن‌کردن، کنترل یا پایش عملکرد موتور به کار می‌رود."]],
[/pushback|پوش.?بک/i,["Requests or manages ground movement that moves the aircraft away from its parking stand.","درخواست یا مدیریت حرکت زمینی هواپیما برای دورشدن از محل پارک را انجام می‌دهد."]],
[/flap|فلپ/i,["Changes wing configuration to affect lift and drag, especially at lower speeds.","با تغییر شکل بال، نیروی برآ و پسا را به‌ویژه در سرعت‌های پایین تغییر می‌دهد."]],
[/trim|تریم/i,["Reduces the control force needed to maintain the selected aircraft attitude.","نیروی لازم روی فرمان را برای حفظ وضعیت انتخاب‌شده هواپیما کاهش می‌دهد."]],
[/brake|ترمز/i,["Slows down or holds the aircraft during ground movement.","هنگام حرکت زمینی سرعت هواپیما را کم می‌کند یا آن را متوقف نگه می‌دارد."]],
[/transponder|ترانسپوندر/i,["Transmits the aircraft's identification and assigned code to simulated air-traffic systems.","شناسه و کد اختصاص‌یافته هواپیما را به سامانه ترافیک هوایی شبیه‌ساز ارسال می‌کند."]],
[/autopilot|خلبان خودکار/i,["Maintains selected flight-guidance modes with the aircraft's available automation.","با استفاده از سامانه خودکار هواپیما، حالت‌های انتخاب‌شده هدایت پرواز را حفظ می‌کند."]],
[/altimeter|ارتفاع.?سنج/i,["Displays the aircraft's indicated altitude using the selected pressure reference.","ارتفاع نشان‌داده‌شده هواپیما را بر اساس فشار مرجع انتخاب‌شده نمایش می‌دهد."]],
[/landing gear|gear lever|ارابه فرود/i,["Supports the aircraft on the ground; retractable systems raise or lower it in flight.","روی زمین وزن هواپیما را تحمل می‌کند و در مدل‌های جمع‌شونده، در پرواز باز و بسته می‌شود."]],
[/taxi|خزش|تاکسی/i,["Refers to the aircraft's controlled movement on the ground.","به حرکت کنترل‌شده هواپیما روی زمین گفته می‌شود."]],
[/takeoff|برخاست/i,["Relates to the aircraft's transition from the runway into flight.","به گذر هواپیما از حرکت روی باند به پرواز مربوط است."]],
[/climb|اوج.?گیری/i,["Relates to gaining altitude after takeoff.","به افزایش ارتفاع هواپیما پس از برخاست مربوط است."]],
[/cruise|کروز/i,["Relates to the main en-route portion of the flight.","به بخش اصلی مسیر پرواز پس از اوج‌گیری مربوط است."]],
[/descent|approach|تقرب|کاهش ارتفاع/i,["Prepares for arrival by reducing altitude and organizing the aircraft for approach.","برای نزدیک‌شدن به مقصد، کاهش ارتفاع و آماده‌سازی هواپیما برای تقرب است."]],
[/landing|فرود/i,["Relates to bringing the aircraft from flight onto the runway and into ground movement.","به نشاندن هواپیما روی باند و انتقال آن از پرواز به حرکت زمینی مربوط است."]],
[/shutdown|خاموش|secure aircraft|ایمن.?سازی/i,["Places the aircraft systems in the intended parked and secured state after the flight.","سامانه‌های هواپیما را پس از پرواز در وضعیت خاموش، پارک و ایمن قرار می‌دهد."]]
];
let purpose;
for(const [pattern,copy] of purposeMap){if(pattern.test(action)){purpose=copy[isFa?1:0];break;}}
if(!purpose)purpose=isFa?"این مورد برای بررسی وضعیت «"+tr(action)+"» در مرحله «"+tr(phases[phaseIndex]||"")+"» به کار می‌رود.":"This item is used to check the status of "+action+" during "+(phases[phaseIndex]||"this phase")+".";
document.querySelector("#lessonEyebrow").textContent=isFa?"کاربرد این مورد":"CHECKLIST ITEM";
document.querySelector("#lessonTitle").textContent=isFa?tr(action):action;
document.querySelector("#lessonAircraft").textContent=aircraft[current][0]+" · "+(isFa?tr(phases[phaseIndex]||""):phases[phaseIndex]||"");
document.querySelector("#lessonPurposeTitle").textContent=isFa?"این مورد چه کاری انجام می‌دهد؟":"What does this item do?";
document.querySelector("#lessonPurpose").textContent=purpose;
try{if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");}catch(err){dialog.setAttribute("open","");dialog.style.position="fixed";dialog.style.zIndex="9999";}
}
function render(){current=+select.value;const sourceChecklist=window.hangarChecklistData&&window.hangarChecklistData[current];const a=aircraft[current];document.querySelector("#name").textContent=a[0];document.querySelector("#category").textContent=(isFa?tr(a[1]):a[1]).toUpperCase();document.querySelector("#description").textContent=isFa?(fa[a[2]]||a[2]):a[2];document.documentElement.lang=isFa?"fa":"en";document.documentElement.dir=isFa?"rtl":"ltr";document.querySelector("#language").textContent=isFa?"English":"فارسی";document.querySelector("#checklistNav").textContent=isFa?"چک‌لیست":"CHECKLIST";document.querySelector("#journalNav").textContent=isFa?"دفتر پرواز":"FLIGHT JOURNAL";document.querySelector("#aircraftInfoNav").textContent=isFa?"اطلاعات هواپیما":"AIRCRAFT INFO";document.querySelector("#aircraftLabel").textContent=isFa?"انتخاب هواپیما":"SELECT AIRCRAFT";document.querySelector("#flightAircraftLabel").textContent=isFa?"هواپیمای این پرواز":"AIRCRAFT FOR THIS FLIGHT";document.querySelector("#searchLabel").textContent=isFa?"جست‌وجو در چک‌لیست":"SEARCH CHECKLIST";document.querySelector("#unverifiedFilterText").textContent=isFa?"فقط آیتم‌های تأییدنشده":"Only items needing verification";document.querySelector("#savedText").textContent=sourceChecklist?(sourceChecklist.addon?(isFa?"منبع: HANGAR01 · نسخه FlyByWire A32NX · حالت Full":"Source: HANGAR01 · FlyByWire A32NX · Full mode"):sourceChecklist.source==="NextSimFlight"?(isFa?"منبع: NextSimFlight · بازنویسی و سازگارشده با شبیه‌ساز":"Source: NextSimFlight · paraphrased for simulator"):sourceChecklist.source==="ICON Aircraft"?(isFa?"چک‌لیست اختصاصی شبیه‌ساز · متن رسمی ICON بازنشر نشده":"Original simulator companion · official ICON text not reproduced"):(isFa?"منبع: HANGAR01 · حالت Full · نسخه اقتباس‌شده":"Source: HANGAR01 · Full mode · adapted")):(isFa?"چک‌لیست اختصاصی شبیه‌ساز":"Simulator checklist");const sourceLink=document.querySelector("#sourceLink");const sourceInfo=({1:{labelFa:"چک‌لیست اختصاصی و تکمیل‌شده برای شبیه‌ساز MSFS 2020",labelEn:"Original expanded MSFS 2020 simulator checklist"},3:{labelFa:"چک‌لیست اختصاصی و تکمیل‌شده برای شبیه‌ساز MSFS 2020",labelEn:"Original expanded MSFS 2020 simulator checklist"},7:{labelFa:"چک‌لیست اختصاصی و تکمیل‌شده برای شبیه‌ساز MSFS 2020",labelEn:"Original expanded MSFS 2020 simulator checklist"},8:{labelFa:"چک‌لیست اختصاصی و تکمیل‌شده برای شبیه‌ساز MSFS 2020",labelEn:"Original expanded MSFS 2020 simulator checklist"},11:{labelFa:"چک‌لیست اختصاصی و تکمیل‌شده برای شبیه‌ساز MSFS 2020",labelEn:"Original expanded MSFS 2020 simulator checklist"},12:{labelFa:"چک‌لیست عمومی؛ داده‌ی اختصاصی اضافه نشده",labelEn:"Generic checklist; no aircraft-specific dataset has been added"},19:{labelFa:"چک‌لیست اختصاصی و تکمیل‌شده برای شبیه‌ساز MSFS 2020",labelEn:"Original expanded MSFS 2020 simulator checklist"}})[current];sourceLink.textContent=sourceInfo?(isFa?sourceInfo.labelFa:sourceInfo.labelEn):"";sourceLink.hidden=!sourceInfo;document.querySelector("#reset").textContent=isFa?"↺ پاک کردن پیشرفت این هواپیما":"↺ Reset this aircraft";document.querySelector("#expand").textContent=isFa?"باز کردن همه":"Expand all";document.querySelector("#collapse").textContent=isFa?"بستن همه":"Collapse all";document.querySelector("#print").textContent=isFa?"چاپ":"Print";document.querySelector(".disclaimer").textContent=isFa?"فقط برای شبیه‌ساز: این چک‌لیست دستورالعمل عملیاتی واقعی هواپیما نیست. جزئیات کابین ممکن است با نسخه شبیه‌ساز تفاوت داشته باشد. همیشه چک‌لیست داخل بازی و مستندات همان هواپیما را بررسی کنید.":"SIMULATOR REFERENCE ONLY. This is not approved real-world aircraft operating data. Cockpit modeling varies by aircraft and simulator version. Always cross-check with the in-game checklist and aircraft documentation.";phaseHost.innerHTML="";let total=0,done=0,visible=0;const q=search.value.trim().toLowerCase();
const phaseEntries=sourceChecklist?sourceChecklist.phases.map(phase=>({title:isFa?(phase.titleFa||tr(phase.title)):phase.title,items:phase.groups.flatMap(group=>group.items.map(item=>{const row=[isFa?(item.labelFa||tr(item.label)):item.label,[isFa?(group.titleFa||tr(group.title)):group.title,isFa?(item.actionFa||tr(item.action||"")):item.action].filter(Boolean).join(" · "),isFa?(item.infoFa||tr(item.info||"")):item.info||""];row.verified=item.verified;row.verificationRequired=item.verificationRequired;return row}))})):phases.map((title,p)=>({title,items:itemsFor(current,p)}));
phaseEntries.forEach(({title,items},p)=>{let matches=items.map((it,j)=>({it,j})).filter(x=>(x.it.join(" ")+" "+title).toLowerCase().includes(q)&&(!unverifiedOnly.checked||(x.it.verificationRequired&&x.it.verified===false)));total+=items.length;items.forEach((_,j)=>{if(checks[key(current,p,j)])done++});if(!matches.length)return;visible+=matches.length;const section=document.createElement("section");const completed=items.length>0&&items.every((_,idx)=>!!checks[key(current,p,idx)]);section.className="phase"+(completed?" closed":"");const head=document.createElement("button");head.className="phase-head";const phaseDone=matches.filter(x=>checks[key(current,p,x.j)]).length;const phasePct=matches.length?Math.round(phaseDone/matches.length*100):0;head.innerHTML="<strong>"+String(p+1).padStart(2,"0")+"</strong><span>"+(isFa?tr(title):title.toUpperCase())+"</span><small>"+phaseDone+"/"+matches.length+"</small><span class='phase-progress' title='"+phasePct+"%'><i style='width:"+phasePct+"%'></i></span><span class='arrow'>⌄</span>";head.onclick=()=>section.classList.toggle("closed");const body=document.createElement("div");body.className="phase-body";matches.forEach(({it,j})=>{const row=document.createElement("div");row.className="check"+(checks[key(current,p,j)]?" done":"");const cb=document.createElement("input");cb.type="checkbox";cb.checked=!!checks[key(current,p,j)];cb.onchange=()=>{checks[key(current,p,j)]=cb.checked;localStorage.setItem("fd-msfs-checks",JSON.stringify(checks));render()};const content=document.createElement("div");const action=document.createElement("div");action.className="action";action.dir=isFa?"rtl":"ltr";const actionTitle=document.createElement("strong");actionTitle.textContent=(isFa?tr(it[0]):it[0])+(it.verificationRequired&&it.verified===false?" ⚠️":"");if(it.verificationRequired&&it.verified===false)actionTitle.title="عدد باید با Kneeboard بازی چک شود / Check against the in-game Kneeboard";const actionDesc=document.createElement("span");actionDesc.textContent=isFa?tr(it[2]):it[2];const lessonBtn=document.createElement("button");lessonBtn.type="button";lessonBtn.className="lessonBtn";lessonBtn.dataset.phase=String(p);lessonBtn.dataset.item=String(j);lessonBtn.textContent="?";lessonBtn.setAttribute("aria-label",isFa?"نمایش آموزش این مورد":"Show item explanation");lessonBtn.title=(isFa?tr(it[0])+" — "+tr(it[2]):it[0]+" — "+it[2]);lessonBtn.onclick=e=>{e.stopPropagation();showChecklistLesson(it,p)};row.addEventListener("click",e=>{if(e.target===cb||e.target===lessonBtn)return;cb.click()});action.append(actionTitle,actionDesc,lessonBtn);const meta=document.createElement("div");meta.className="meta";meta.textContent=isFa?tr(it[1]):it[1];content.append(action,meta);row.append(cb,content);body.append(row)});section.append(head,body);phaseHost.append(section)});
document.querySelector("#empty").textContent=isFa?"موردی با این عبارت پیدا نشد.":"No checklist items match your search.";document.querySelector("#empty").hidden=visible!==0;document.querySelector("#count").textContent=isFa?done+" از "+total+" مورد انجام شده":done+" / "+total+" ITEMS COMPLETE";const pct=total?Math.round(done/total*100):0;document.querySelector("#percent").textContent=pct+"%";document.querySelector("#bar").style.width=pct+"%";
}
document.querySelector("#empty")||(()=>{const e=document.createElement("div");e.id="empty";e.className="empty";e.textContent="No checklist items match your search.";e.hidden=true;phaseHost.after(e)})();
document.querySelector("#lessonClose").onclick=()=>{const d=document.querySelector("#lessonDialog");if(d.open&&typeof d.close==="function")d.close();else d.removeAttribute("open")};document.querySelector("#lessonDialog").addEventListener("click",e=>{if(e.target===e.currentTarget){const d=e.currentTarget;if(d.open&&typeof d.close==="function")d.close();else d.removeAttribute("open")}});select.onchange=render;search.oninput=render;unverifiedOnly.onchange=render;document.querySelector("#reset").onclick=()=>{if(confirm(isFa?"پیشرفت چک‌لیست این هواپیما پاک شود؟":"Reset checklist progress for "+aircraft[current][0]+"?")){const aircraftData=window.hangarChecklistData&&window.hangarChecklistData[current];if(aircraftData){aircraftData.phases.forEach((phase,p)=>phase.groups.flatMap(group=>group.items).forEach((item,j)=>delete checks[key(current,p,j)]));}else{Object.keys(checks).filter(k=>k.startsWith(current+"-")).forEach(k=>delete checks[k]);}localStorage.setItem("fd-msfs-checks",JSON.stringify(checks));render()}};document.querySelector("#expand").onclick=()=>document.querySelectorAll(".phase").forEach(x=>x.classList.remove("closed"));document.querySelector("#collapse").onclick=()=>document.querySelectorAll(".phase").forEach(x=>x.classList.add("closed"));document.querySelector("#print").onclick=()=>window.print();document.querySelector("#language").onclick=()=>{isFa=!isFa;render();renderAircraftInfo()};if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}render();
// Flight journal: stored locally in this browser.
const flightForm=document.querySelector("#flightForm");
const flightDate=document.querySelector("#flightDate");
const flightHistoryHost=document.querySelector("#flightHistory");
const flightMessage=document.querySelector("#flightMessage");
const flightAircraftSelect=document.querySelector("#flightAircraft");
const estimatedDuration=document.querySelector("#estimatedDuration"),totalAirTime=document.querySelector("#totalAirTime"),flightCount=document.querySelector("#flightCount");
const cruiseSpeedsKmh=[840,250,900,190,320,270,270,300,210,160,300,230,210,300,500,200,230,180,740,190,840];


aircraft.forEach((a,i)=>{const option=document.createElement("option");option.value=i;option.textContent=a[0];flightAircraftSelect.append(option)});
const flightStoreKey="fd-msfs-flight-history-v1";

flightDate.value=localDateTimeValue();
function getFlightHistory(){try{return JSON.parse(localStorage.getItem(flightStoreKey)||"[]")}catch(e){return []}}
function updatePilotLevel(hours){const levels=[{hours:0,name:"دانشجوی پرواز"},{hours:50,name:"خلبان فوق‌سبک"},{hours:100,name:"خلبان هواپیمای سبک"},{hours:500,name:"کمک‌خلبان"},{hours:1000,name:"کاپیتان"}];let current=levels[0],next=null;for(let i=0;i<levels.length;i++){if(hours>=levels[i].hours)current=levels[i];else{next=levels[i];break}}const name=document.querySelector("#pilotLevel"),detail=document.querySelector("#pilotLevelDetail"),bar=document.querySelector("#pilotLevelBar");if(!name||!detail||!bar)return;name.textContent=current.name;if(next){const span=next.hours-current.hours,progress=Math.max(0,Math.min(100,((hours-current.hours)/span)*100));detail.textContent="تا "+next.name+": "+Math.max(0,(next.hours-hours).toFixed(1))+" ساعت باقی مانده";bar.style.width=progress+"%"}else{detail.textContent="بالاترین لول ثبت‌شده · 1000+ ساعت";bar.style.width="100%"}}
function drawFlightRatings(history,totalHours){
const stars=totalHours>=500?5:totalHours>=100?4:totalHours>=50?3:totalHours>=10?2:totalHours>0?1:0;
document.querySelector("#ratingStars").textContent="★".repeat(stars)+"☆".repeat(5-stars);
document.querySelector("#ratingLabel").textContent=stars===5?"استاد شبیه‌ساز":stars===4?"باتجربه":stars===3?"پlet offlineAirports = {"IKA":[35.4161,51.1522,"Tehran Imam Khomeini"],"OIIE":[35.4161,51.1522,"Tehran Imam Khomeini"],"OIII":[35.6892,51.3134,"Tehran Mehrabad"],"THR":[35.6892,51.3134,"Tehran Mehrabad"],"MHD":[36.2352,59.6409,"Mashhad"],"OIMM":[36.2352,59.6409,"Mashhad"],"SYZ":[29.5392,52.5898,"Shiraz"],"OISS":[29.5392,52.5898,"Shiraz"],"TBZ":[38.1339,46.235,"Tabriz"],"OITT":[38.1339,46.235,"Tabriz"],"IFN":[32.7508,51.8613,"Isfahan"],"OIFM":[32.7508,51.8613,"Isfahan"],"AWZ":[31.3374,48.7619,"Ahvaz"],"OIAW":[31.3374,48.7619,"Ahvaz"],"BND":[27.2183,56.3778,"Bandar Abbas"],"OIKB":[27.2183,56.3778,"Bandar Abbas"],"KIH":[26.5262,53.9802,"Kish"],"OIBK":[26.5262,53.9802,"Kish"],"BUZ":[28.9448,50.8346,"Bushehr"],"OIBB":[28.9448,50.8346,"Bushehr"],"ZAH":[29.4757,60.9062,"Zahedan"],"OIZH":[29.4757,60.9062,"Zahedan"],"RAS":[37.3253,49.6058,"Rasht"],"OIGG":[37.3253,49.6058,"Rasht"],"SRY":[36.6442,53.1888,"Sari"],"OINZ":[36.6442,53.1888,"Sari"],"KER":[30.2744,56.9511,"Kerman"],"OIKK":[30.2744,56.9511,"Kerman"],"DXB":[25.2532,55.3657,"Dubai"],"OMDB":[25.2532,55.3657,"Dubai"],"DOH":[25.2731,51.6081,"Doha"],"OTHH":[25.2731,51.6081,"Doha"],"AUH":[24.433,54.6511,"Abu Dhabi"],"OMAA":[24.433,54.6511,"Abu Dhabi"],"IST":[41.2753,28.7519,"Istanbul"],"LTFM":[41.2753,28.7519,"Istanbul"],"SAW":[40.8986,29.3092,"Istanbul Sabiha"],"LTFJ":[40.8986,29.3092,"Istanbul Sabiha"],"LHR":[51.47,-0.4543,"London Heathrow"],"EGLL":[51.47,-0.4543,"London Heathrow"],"CDG":[49.0097,2.5479,"Paris CDG"],"LFPG":[49.0097,2.5479,"Paris CDG"],"FRA":[50.0379,8.5622,"Frankfurt"],"EDDF":[50.0379,8.5622,"Frankfurt"],"JFK":[40.6413,-73.7781,"New York JFK"],"KJFK":[40.6413,-73.7781,"New York JFK"],"LAX":[33.9416,-118.4085,"Los Angeles"],"KLAX":[33.9416,-118.4085,"Los Angeles"],"AMS":[52.3105,4.7683,"Amsterdam"],"EHAM":[52.3105,4.7683,"Amsterdam"],"HND":[35.5494,139.7798,"Tokyo Haneda"],"RJTT":[35.5494,139.7798,"Tokyo Haneda"]};
const offlineAirportDatasetPromise = Promise.resolve();
ngBadges");host.innerHTML="";
badges.forEach(b=>{const item=document.createElement("div");item.className="rating-badge"+(b.ok?" earned":"");const mark=document.createElement("strong");mark.textContent=b.ok?"✓":"·";const label=document.createElement("b");label.textContent=b.label;const detail=document.createElement("small");detail.textContent=b.detail;item.append(mark,label,detail);host.append(item)});
}
function updateUtcClock(){const now=new Date();document.querySelector("#utcClock").textContent=now.toISOString().slice(11,19);document.querySelector("#utcDate").textContent=now.toISOString().slice(0,10)+" UTC"}
updateUtcClock();setInterval(updateUtcClock,1000);
function drawFlightHistory(){const history=getFlightHistory();flightHistoryHost.innerHTML="";const totalHours=history.reduce((sum,f)=>sum+(Number(f.hours)||estimateFlightHours(f.km,f.aircraft)),0);totalAirTime.textContent=formatFlightTime(totalHours);flightCount.textContent=String(history.length);updatePilotLevel(totalHours);drawFlightRatings(history,totalHours);if(!history.length){flightHistoryHost.textContent="هنوز پروازی ثبت نکرده‌ای.";return}const title=document.createElement("h3");title.textContent="سابقه پروازها";flightHistoryHost.append(title);history.slice().reverse().forEach((f,idx)=>{const row=document.createElement("div");row.className="flight-record";const main=document.createElement("div");const route=document.createElement("strong");route.textContent=f.origin+" → "+f.destination;const meta=document.createElement("small");const flightMeta=[f.airline,f.flightNumber].filter(Boolean).join(" · ");meta.textContent=[f.aircraft,flightMeta,new Date(f.date).toLocaleString()].filter(Boolean).join(" · ");main.append(route,meta);const dist=document.createElement("b");dist.textContent=formatJournalDistance(f)+" · "+formatFlightTime(Number(f.hours)||estimateFlightHours(f.km,f.aircraft));const del=document.createElement("button");del.type="button";del.textContent="حذف";del.onclick=()=>{const arr=getFlightHistory();arr.splice(arr.length-1-idx,1);localStorage.setItem(flightStoreKey,JSON.stringify(arr));drawFlightHistory()};row.append(main,dist,del);flightHistoryHost.append(row)})}
drawFlightHistory();
// Flight-journal aircraft selection is independent of the checklist selection.
let offlineAirports = {};
const offlineAirportDatasetPromise = fetch("./data/airports.json")
  .then(response => {
    if (!response.ok) throw new Error("Offline airport dataset unavailable");
    return response.json();
  })
  .then(dataset => {
    for (const airport of dataset.airports || []) {
      const entry = [Number(airport.lat), Number(airport.lon), airport.name];
      if (airport.code) offlineAirports[String(airport.code).toUpperCase()] = entry;
      if (airport.icao) offlineAirports[String(airport.icao).toUpperCase()] = entry;
    }
  })
  .catch(() => {});
let airportCsvPromise=null;

async function findAirport(value){
 await offlineAirportDatasetPromise;
 const q=value.trim().toUpperCase();
 if(offlineAirports[q]){const [lat,lon,name]=offlineAirports[q];return {name,lat,lon}}
 if(!airportCsvPromise){airportCsvPromise=fetch("https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/airports.csv").then(r=>{if(!r.ok)throw new Error();return r.text()}).then(csv=>{const lines=csv.split(/\r?\n/);const headers=parseCsvRow(lines.shift());return lines.map(line=>{const cols=parseCsvRow(line),o={};headers.forEach((h,i)=>o[h]=cols[i]||"");return o}).filter(a=>a.type!=="closed"&&a.latitude_deg&&a.longitude_deg)})}
 try{const rows=await airportCsvPromise;const a=rows.find(a=>[a.iata_code,a.ident,a.gps_code,a.local_code].some(code=>(code||"").toUpperCase()===q));if(a)return {name:a.name,lat:Number(a.latitude_deg),lon:Number(a.longitude_deg)}}catch(e){airportCsvPromise=null}
 try{const url="https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&featuretype=airport&q="+encodeURIComponent(q+" airport");const response=await fetch(url,{headers:{"Accept-Language":"en"}});if(response.ok){const results=await response.json();const a=results[0];if(a)return {name:a.name||q,lat:Number(a.lat),lon:Number(a.lon)}}}catch(e){}
 throw new Error("این فرودگاه در فهرست آفلاین نیست و دسترسی اینترنت برای دریافت اطلاعات برقرار نشد. اتصال اینترنت را بررسی کن یا کد فرودگاه دیگری وارد کن.")
}

flightForm.addEventListener("submit",async e=>{e.preventDefault();const origin=document.querySelector("#origin").value.trim(),destination=document.querySelector("#destination").value.trim();if(origin.toUpperCase()===destination.toUpperCase()){flightMessage.textContent="مبدأ و مقصد نمی‌توانند یکی باشند.";return}const btn=document.querySelector("#saveFlight");btn.disabled=true;btn.textContent="در حال محاسبه…";flightMessage.textContent="در حال جست‌وجوی فرودگاه‌ها (فهرست آفلاین و سپس اینترنت)…";try{const a=await findAirport(origin);await new Promise(resolve=>setTimeout(resolve,1100));const b=await findAirport(destination);const km=Math.round(greatCircleKm(a,b)),nm=Math.round(km/1.852);drawRouteMap(a,b,km,nm);const selectedAircraft=aircraft[Number(flightAircraftSelect.value)||0][0];const hours=estimateFlightHoursUtil(km,selectedAircraft,aircraft,cruiseSpeedsKmh);const entry={origin:origin.toUpperCase(),destination:destination.toUpperCase(),aircraft:selectedAircraft,airline:document.querySelector("#airlineName").value.trim(),flightNumber:document.querySelector("#flightNumber").value.trim().toUpperCase(),date:new Date(flightDate.value).toISOString(),km,nm,hours};const history=getFlightHistory();history.push(entry);localStorage.setItem(flightStoreKey,JSON.stringify(history));estimatedDuration.textContent="حدود "+formatFlightTime(hours);flightMessage.textContent="فاصله مستقیم: "+km.toLocaleString()+" کیلومتر ("+nm.toLocaleString()+" مایل دریایی). زمان تخمینی پرواز: "+formatFlightTime(hours)+". پرواز ثبت شد.";drawFlightHistory()}catch(err){flightMessage.textContent=err.message||"خطا در محاسبه؛ دوباره تلاش کن."}finally{btn.disabled=false;btn.textContent="محاسبه فاصله و ثبت پرواز"}});

// Aircraft profile page data.

const aircraftInfoData=[["Airliner · Fly-by-wire","A320 family first flew in 1987; the neo adds more efficient engines and updated systems.","1987","2016 (neo)","470 kt / 870 km/h","3,300 NM / 6,100 km","150–180","2 × LEAP-1A or PW1100G","Review MCDU route, FCU selected modes and ECAM status.","خانواده A320 در ۱۹۸۷ پرواز کرد؛ نسخه neo موتورهای کم‌مصرف‌تر و سامانه‌های به‌روزتری دارد.","۱۹۸۷","۲۰۱۶ (neo)","حدود ۴۷۰ گره / ۸۷۰ کیلومتر بر ساعت","حدود ۳۳۰۰ مایل دریایی / ۶۱۰۰ کیلومتر","۱۵۰ تا ۱۸۰ نفر","دو موتور LEAP-1A یا PW1100G","مسیر MCDU، حالت‌های FCU و پیام‌های ECAM را مرور کن."],["Aerobatic · Piston","The Pitts S-2 family is a classic two-seat aerobatic biplane design.","1970s","1970s","~150 kt / 278 km/h","~300–500 NM","1–2 (variant)","1 × Lycoming piston","Responsive controls; use gentle inputs and visual references.","از خانواده هواپیماهای آکروباتیک دوباله پیتس با طراحی کلاسیک.","دهه ۱۹۷۰","دهه ۱۹۷۰","حدود ۱۵۰ گره / ۲۷۸ کیلومتر بر ساعت","حدود ۳۰۰ تا ۵۰۰ مایل دریایی","بسته به نسخه یک یا دو نفر","یک موتور پیستونی لایکومینگ","فرمان‌ها حساس‌اند؛ ورودی نرم بده و دید بیرونی را حفظ کن."],["Wide-body · Four-engine jet","The 747-8 is the latest passenger 747, with a stretched fuselage, redesigned wing and GEnx engines.","2011","2012","493 kt / 913 km/h","7,730 NM / 14,320 km","410–467","4 × GE GEnx-2B","Use MCP and FMC/CDU; plan descent and turns early.","آخرین نسخه مسافربری ۷۴۷ با بدنه کشیده، بال بازطراحی‌شده و موتورهای GEnx.","۲۰۱۱","۲۰۱۲","حدود ۴۹۳ گره / ۹۱۳ کیلومتر بر ساعت","حدود ۷۷۳۰ مایل دریایی / ۱۴۳۲۰ کیلومتر","۴۱۰ تا ۴۶۷ نفر","چهار موتور GE GEnx-2B","از MCP و FMC استفاده کن؛ کاهش ارتفاع و گردش را زودتر برنامه‌ریزی کن."],["Utility · Piston","A modern backcountry utility aircraft designed for short and rough-field operations.","2016","2016","~135 kt / 250 km/h","~700 NM / 1,300 km","2","1 × Lycoming IO-360","Practice visual approaches and short-field handling.","هواپیمای چندمنظوره برای مناطق دورافتاده و باندهای کوتاه.","۲۰۱۶","۲۰۱۶","حدود ۱۳۵ گره / ۲۵۰ کیلومتر بر ساعت","حدود ۷۰۰ مایل دریایی / ۱۳۰۰ کیلومتر","دو نفر","یک موتور Lycoming IO-360","تقرب دیداری و کار با باند کوتاه را در شبیه‌ساز تمرین کن."],["Single-engine turboprop · Garmin G3000","A fast pressurized single-engine turboprop from Daher with Garmin G3000.","2016","2016","~330 kt / 611 km/h","~1,730 NM / 3,204 km","6","1 × PT6A-66D","Explore G3000 flight-plan pages; monitor engine and propeller indications.","توربوپراپ سریع تک‌موتوره داهر با کابین تحت فشار و Garmin G3000.","۲۰۱۶","۲۰۱۶","حدود ۳۳۰ گره / ۶۱۱ کیلومتر بر ساعت","حدود ۱۷۳۰ مایل دریایی / ۳۲۰۴ کیلومتر","شش نفر","یک موتور PT6A-66D","صفحات مسیر G3000 را بررسی و نشانگرهای موتور و ملخ را پایش کن."],["Single-engine diesel · Garmin G1000","A four-seat composite training and touring aircraft with a diesel engine.","2005 (family)","2005","~154 kt / 285 km/h","~940 NM / 1,740 km","4","1 × Austro AE300 diesel","Use PFD/MFD to practice navigation and stable approaches.","هواپیمای چهارسرنشینه آموزشی و مسافرتی با بدنه کامپوزیتی و موتور دیزلی.","۲۰۰۵ (خانواده)","۲۰۰۵","حدود ۱۵۴ گره / ۲۸۵ کیلومتر بر ساعت","حدود ۹۴۰ مایل دریایی / ۱۷۴۰ کیلومتر","چهار نفر","یک موتور دیزلی Austro AE300","از PFD و MFD برای تمرین ناوبری و تقرب پایدار استفاده کن."],["Twin-engine diesel · Garmin G1000","A modern composite twin-engine light aircraft with seating for up to seven.","2012","2015","~192 kt / 356 km/h","~1,280 NM / 2,370 km","Up to 7","2 × Austro AE330 diesel","Compare both engine indications and use G1000 flight-plan pages.","هواپیمای سبک دوموتوره با بدنه کامپوزیتی و ظرفیت حداکثر هفت نفر.","۲۰۱۲","۲۰۱۵","حدود ۱۹۲ گره / ۳۵۶ کیلومتر بر ساعت","حدود ۱۲۸۰ مایل دریایی / ۲۳۷۰ کیلومتر","تا هفت نفر","دو موتور دیزلی Austro AE330","نشانگرهای هر دو موتور را مقایسه و از صفحات مسیر G1000 استفاده کن."],["Aerobatic · Piston","A two-seat aerobatic aircraft derived from the Extra 300 family.","1990s","1990s","~200 kt / 370 km/h","~500 NM / 925 km","2","1 × Lycoming piston","Highly responsive; use small control inputs.","هواپیمای آکروباتیک دونفره از خانواده Extra 300 با مانورپذیری بالا.","دهه ۱۹۹۰","دهه ۱۹۹۰","حدود ۲۰۰ گره / ۳۷۰ کیلومتر بر ساعت","حدود ۵۰۰ مایل دریایی / ۹۲۵ کیلومتر","دو نفر","یک موتور پیستونی لایکومینگ","فرمان‌ها حساس‌اند؛ در شبیه‌ساز ورودی‌های کوچک بده."],["Light sport · Piston","A two-seat composite light-sport aircraft powered by a Rotax engine.","2000s","2000s","~110 kt / 204 km/h","~700 NM / 1,300 km","2","1 × Rotax 912-series","Useful for visual navigation and gentle airport circuits.","هواپیمای سبک ورزشی دونفره با بدنه کامپوزیتی و موتور روتاکس.","دهه ۲۰۰۰","دهه ۲۰۰۰","حدود ۱۱۰ گره / ۲۰۴ کیلومتر بر ساعت","حدود ۷۰۰ مایل دریایی / ۱۳۰۰ کیلومتر","دو نفر","یک موتور از خانواده Rotax 912","برای ناوبری دیداری و تمرین گردش اطراف فرودگاه مناسب است."],["Amphibious · Light sport","An amphibious light-sport aircraft designed to operate from land and water.","2008","2015","~95 kt / 176 km/h","~427 NM / 790 km","2","1 × Rotax 912 iS","Check land/water configuration before water operations.","هواپیمای سبک آب‌نشین و خاک‌نشین برای برخاست و فرود روی آب و زمین.","۲۰۰۸","۲۰۱۵","حدود ۹۵ گره / ۱۷۶ کیلومتر بر ساعت","حدود ۴۲۷ مایل دریایی / ۷۹۰ کیلومتر","دو نفر","یک موتور Rotax 912 iS","پیش از تمرین روی آب، وضعیت زمینی یا آبی هواپیما را بررسی کن."],["Very light aircraft · Piston","A sleek European ultralight with composite airframe and high cruise speed for its class.","2000s","2000s","~160 kt / 296 km/h","~800 NM / 1,480 km","2","1 × Rotax piston","Plan descent early; its cruise speed is high for an ultralight.","هواپیمای فوق‌سبک اروپایی با بدنه کامپوزیتی و سرعت کروز بالا.","دهه ۲۰۰۰","دهه ۲۰۰۰","حدود ۱۶۰ گره / ۲۹۶ کیلومتر بر ساعت","حدود ۸۰۰ مایل دریایی / ۱۴۸۰ کیلومتر","دو نفر","یک موتور پیستونی Rotax","به‌دلیل سرعت نسبتاً بالا، کاهش ارتفاع را زودتر برنامه‌ریزی کن."],["Aerobatic · Piston","A French two-seat aerobatic trainer used for instruction and competition.","1970s","1970s","~150 kt / 278 km/h","~500 NM / 925 km","2","1 × Lycoming piston","Use for visual-flight and basic aerobatic simulator practice.","هواپیمای آموزشی آکروباتیک فرانسوی دونفره برای آموزش و مسابقات.","دهه ۱۹۷۰","دهه ۱۹۷۰","حدود ۱۵۰ گره / ۲۷۸ کیلومتر بر ساعت","حدود ۵۰۰ مایل دریایی / ۹۲۵ کیلومتر","دو نفر","یک موتور پیستونی لایکومینگ","برای تمرین پرواز دیداری و مانورهای پایه مناسب است."],["Trainer · Piston","A French light-aircraft family used for touring and training; Cadet is trainer-oriented.","1970s","1970s","~120 kt / 222 km/h","~700 NM / 1,300 km","2","1 × Lycoming piston","Practice circuits, navigation and stable approaches.","خانواده هواپیماهای سبک فرانسوی برای سفر و آموزش؛ نسخه Cadet آموزشی‌تر است.","دهه ۱۹۷۰","دهه ۱۹۷۰","حدود ۱۲۰ گره / ۲۲۲ کیلومتر بر ساعت","حدود ۷۰۰ مایل دریایی / ۱۳۰۰ کیلومتر","دو نفر","یک موتور پیستونی لایکومینگ","الگوی ترافیک، ناوبری و تقرب پایدار را تمرین کن."],["Single-engine · Piston","The Bonanza family first flew in 1945; G36 is a modern six-seat variant.","1945","1947 (family)","~176 kt / 326 km/h","~900 NM / 1,667 km","Up to 6","1 × Continental piston","Review landing-gear status and installed navigation displays.","خانواده Bonanza نخستین بار در ۱۹۴۵ پرواز کرد؛ G36 نسخه مدرن شش‌نفره است.","۱۹۴۵","۱۹۴۷ (خانواده)","حدود ۱۷۶ گره / ۳۲۶ کیلومتر بر ساعت","حدود ۹۰۰ مایل دریایی / ۱۶۶۷ کیلومتر","تا شش نفر","یک موتور پیستونی Continental","وضعیت ارابه فرود و نمایشگرهای ناوبری را بررسی کن."],["Twin turboprop · Garmin avionics","The King Air 350i is a pressurized twin-turboprop business aircraft for corporate and charter operations.","2008","2009","~300 kt / 556 km/h","~1,800 NM / 3,334 km","9–11","2 × PT6A-60A","Monitor both engines and propellers; plan descent early.","King Air 350i هواپیمای تجاری دوموتوره توربوپراپ با کابین تحت فشار است.","۲۰۰۸","۲۰۰۹","حدود ۳۰۰ گره / ۵۵۶ کیلومتر بر ساعت","حدود ۱۸۰۰ مایل دریایی / ۳۳۳۴ کیلومتر","۹ تا ۱۱ مسافر","دو موتور PT6A-60A","نشانگرهای هر دو موتور و ملخ را پایش و کاهش ارتفاع را زودتر برنامه‌ریزی کن."],["Trainer · Piston","The Cessna 152 is a two-seat high-wing trainer introduced in 1977 and widely used by flight schools.","1977","1978","~107 kt / 198 km/h","~415 NM / 769 km","2","1 × Lycoming O-235","Practice straight-and-level flight, circuits and radio navigation.","سسنا ۱۵۲ هواپیمای آموزشی دونفره بال‌بالا است که از ۱۹۷۷ معرفی شد.","۱۹۷۷","۱۹۷۸","حدود ۱۰۷ گره / ۱۹۸ کیلومتر بر ساعت","حدود ۴۱۵ مایل دریایی / ۷۶۹ کیلومتر","دو نفر","یک موتور Lycoming O-235","پرواز مستقیم، الگوی ترافیک و ناوبری رادیویی را تمرین کن."],["Trainer · Garmin G1000","The Cessna 172 is a well-known light aircraft; the G1000 variant uses digital displays.","1955","1956","~122 kt / 226 km/h","~640 NM / 1,185 km","4","1 × Lycoming IO-360","Use G1000 PFD/MFD and flight-plan pages for instrument navigation practice.","سسنا ۱۷۲ از هواپیماهای سبک شناخته‌شده است؛ نسخه G1000 نمایشگرهای دیجیتال دارد.","۱۹۵۵","۱۹۵۶","حدود ۱۲۲ گره / ۲۲۶ کیلومتر بر ساعت","حدود ۶۴۰ مایل دریایی / ۱۱۸۵ کیلومتر","چهار نفر","یک موتور Lycoming IO-360","از صفحات PFD، MFD و مسیر G1000 برای تمرین ناوبری ابزاری استفاده کن."],["Single turboprop · Garmin avionics","The Grand Caravan is a utility turboprop for regional passenger, cargo and special operations; EX has an upgraded engine.","1982","1984","~186 kt / 344 km/h","~964 NM / 1,785 km","9–14","1 × PT6A-140","Monitor torque, ITT and propeller indications.","گرند کاراوان توربوپراپی برای مسافر، بار و مأموریت‌های منطقه‌ای است؛ نسخه EX موتور ارتقایافته دارد.","۱۹۸۲","۱۹۸۴","حدود ۱۸۶ گره / ۳۴۴ کیلومتر بر ساعت","حدود ۹۶۴ مایل دریایی / ۱۷۸۵ کیلومتر","۹ تا ۱۴ مسافر","یک موتور PT6A-140","نشانگرهای Torque، ITT و ملخ را پایش کن."],["Business jet · Pro Line avionics","The Citation CJ4 is a light business jet for fast point-to-point travel; first flight was in 2008.","2008","2010","~451 kt / 835 km/h","~2,165 NM / 4,010 km","8–10","2 × Williams FJ44-4A","Check FMS pages, selected altitude and active guidance modes after route changes.","Citation CJ4 جت تجاری سبکی برای سفرهای سریع است که نخستین پروازش در ۲۰۰۸ انجام شد.","۲۰۰۸","۲۰۱۰","حدود ۴۵۱ گره / ۸۳۵ کیلومتر بر ساعت","حدود ۲۱۶۵ مایل دریایی / ۴۰۱۰ کیلومتر","۸ تا ۱۰ مسافر","دو موتور Williams FJ44-4A","پس از تغییر مسیر، صفحات FMS، ارتفاع انتخابی و حالت‌های هدایت را کنترل کن."],["Light sport · Tailwheel","A lightweight tailwheel aircraft inspired by classic bush planes and designed for simple strips.","2000s","2000s","~95 kt / 176 km/h","~500 NM / 926 km","2","1 × Rotax piston","Tailwheel handling differs from tricycle gear; practice gentle taxi control.","هواپیمای سبک دم‌چرخ با الهام از هواپیماهای کلاسیک مناطق دورافتاده.","دهه ۲۰۰۰","دهه ۲۰۰۰","حدود ۹۵ گره / ۱۷۶ کیلومتر بر ساعت","حدود ۵۰۰ مایل دریایی / ۹۲۶ کیلومتر","دو نفر","یک موتور پیستونی Rotax","رفتار دم‌چرخ متفاوت است؛ تاکسی آرام را در شبیه‌ساز تمرین کن."]];
const infoAircraftSelect=document.getElementById("infoAircraftSelect");
aircraft.forEach((a,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=a[0];infoAircraftSelect.append(option)});
const takeoffSpeedExamples={
  0:["135 kt","145 kt","150 kt"],
  2:["150 kt","165 kt","175 kt"],
  14:["95 kt","105 kt","115 kt"],
  18:["105 kt","110 kt","115 kt"]
};
function renderAircraftInfo(){
 const infoIndex=Number(infoAircraftSelect.value)||0;const d=aircraftInfoData[infoIndex]||aircraftInfoData[0],f=isFa;
 const vals=f?[d[9],d[12],d[13],d[14],d[15],d[10],d[11],d[16]]:[d[1],d[4],d[5],d[6],d[7],d[2],d[3],d[8]];
 ["infoHistory","infoSpeed","infoRange","infoSeats","infoEngine","infoFirstFlight","infoService"].forEach((id,i)=>document.getElementById(id).textContent=vals[i]);document.getElementById("infoSummary").textContent=f?(fa[aircraft[infoIndex][2]]||aircraft[infoIndex][2]):aircraft[infoIndex][2];
 document.getElementById("infoName").textContent=aircraft[infoIndex][0];document.getElementById("infoClass").textContent=aircraft[infoIndex][1];
 const labels=f?["دانشنامه هواپیماها","دانشنامه <i>هواپیماها.</i>","مشخصات هواپیما","سرعت کروز","برد پروازی","ظرفیت","موتور","تاریخچه و پیشینه","نکات پروازی و راهنمای MSFS","اولین پرواز","ورود به خدمت / دوره"]:["AIRCRAFT DATABASE","Aircraft <i>Encyclopedia.</i>","AIRCRAFT PROFILE","CRUISE SPEED","RANGE","SEATING","ENGINE","History & background","Flight notes & MSFS tips","FIRST FLIGHT","INTRODUCED / ERA"];
 ["infoEyebrow","infoPageTitle","infoCategory","specSpeedLabel","specRangeLabel","specSeatsLabel","specEngineLabel","historyTitle","tipsTitle","firstFlightLabel","serviceLabel"].forEach((id,i)=>{const el=document.getElementById(id);if(id==="infoPageTitle")el.innerHTML=labels[i];else el.textContent=labels[i]});
 document.getElementById("infoPageIntro").textContent=f?"هواپیما را از فهرست زیر انتخاب کن؛ این انتخاب فقط مخصوص همین صفحه است و مستقل از چک‌لیست و دفتر پرواز عمل می‌کند.":"Choose an aircraft below. This selection belongs only to this page and is independent of the checklist and flight journal.";document.getElementById("infoAircraftLabel").textContent=f?"انتخاب هواپیما برای این صفحه":"SELECT AIRCRAFT FOR THIS PAGE";
 const ul=document.getElementById("infoTips");ul.innerHTML="";const li=document.createElement("li");li.textContent=vals[7];ul.append(li);
 const speeds=takeoffSpeedExamples[infoIndex];
 document.getElementById("takeoffSpeedsTitle").textContent=f?"سرعت‌های مرجع برخاست":"TAKEOFF REFERENCE SPEEDS";
 document.getElementById("infoV1").textContent=speeds?speeds[0]:(f?"برای این هواپیما کاربرد عمومی ندارد":"Not generally applicable");
 document.getElementById("infoVR").textContent=speeds?speeds[1]:(f?"در اطلاعات عملکردی همان مدل بررسی شود":"Check aircraft-specific performance data");
 document.getElementById("infoV2").textContent=speeds?speeds[2]:(f?"در اطلاعات عملکردی همان مدل بررسی شود":"Check aircraft-specific performance data");
 document.getElementById("takeoffSpeedsNote").textContent=f?"مقادیر عددی فقط نمونه‌های تقریبی آموزشی برای شبیه‌ساز هستند؛ سرعت واقعی به وزن، باند، دما و شرایط هوا بستگی دارد. برای هواپیماهای سبک، V1 معمولاً کاربرد ندارد و سرعت‌های برخاست باید از اطلاعات همان مدل گرفته شوند.":"Numeric values are illustrative simulator examples only. Actual speeds depend on weight, runway, temperature and conditions. V1 is generally not used for light single-engine aircraft; consult the aircraft-specific performance data.";
 document.getElementById("infoDisclaimer").textContent=f?"مشخصات و سرعت‌ها تقریبی‌اند و ممکن است با مدل شبیه‌ساز تفاوت داشته باشند. این صفحه مرجع آموزشی شبیه‌ساز است، نه دستورالعمل پرواز واقعی.":"Specifications and speeds are approximate and may vary by simulator model. Educational simulator reference only, not real-world operating guidance.";
}

// Separate checklist and flight journal screens.
const checklistPage=document.querySelector("#checklistPage"),journalPage=document.querySelector("#journalPage"),aircraftInfoPage=document.querySelector("#aircraftInfoPage"),checklistNav=document.querySelector("#checklistNav"),journalNav=document.querySelector("#journalNav"),aircraftInfoNav=document.querySelector("#aircraftInfoNav");
function showPage(page){const journal=page==="journal",info=page==="info";checklistPage.hidden=journal||info;journalPage.hidden=!journal;aircraftInfoPage.hidden=!info;checklistNav.classList.toggle("active",!journal&&!info);journalNav.classList.toggle("active",journal);aircraftInfoNav.classList.toggle("active",info);window.scrollTo(0,0)}
checklistNav.addEventListener("click",()=>showPage("checklist"));journalNav.addEventListener("click",()=>showPage("journal"));aircraftInfoNav.addEventListener("click",()=>{renderAircraftInfo();showPage("info")});infoAircraftSelect.addEventListener("change",renderAircraftInfo);


// Additional Flight Deck tools: route sketch, checklist training, comparison,
// preferences and portable flight-log exports. Existing journal/statistics stay intact.
const comparePage=document.getElementById("comparePage"),settingsPage=document.getElementById("settingsPage");
const compareNav=document.getElementById("compareNav"),settingsNav=document.getElementById("settingsNav");
const originalShowPage=showPage;
showPage=function(page){
 const pages={dashboard:"dashboardPage",checklist:"checklistPage",info:"aircraftInfoPage",journal:"journalPage",compare:"comparePage",settings:"settingsPage",fleet:"fleetPage",aircraftLog:"aircraftLogPage",airport:"airportPage",exam:"examPage",weather:"weatherPage",backup:"backupPage"};
 Object.entries(pages).forEach(([key,id])=>{const el=document.getElementById(id);if(el)el.hidden=key!==page;});
 document.querySelectorAll(".page-tab").forEach(b=>b.classList.remove("active"));
 const activeMap={checklist:"checklistNav",info:"aircraftInfoNav",journal:"journalNav",compare:"compareNav",settings:"settingsNav"};
 const activeId=activeMap[page];if(activeId)document.getElementById(activeId)?.classList.add("active");
 document.querySelectorAll(".nav-group").forEach(g=>{g.classList.remove("open");g.querySelector(".nav-trigger")?.setAttribute("aria-expanded","false")});
 if(page==="info")renderAircraftInfo();if(page==="compare")renderCompare();if(page==="dashboard")renderDashboard();if(page==="fleet")renderFleet();if(page==="aircraftLog")renderAircraftLog();if(page==="airport")renderAirports();if(page==="exam")renderExam();
 window.scrollTo(0,0);
};
compareNav.addEventListener("click",()=>showPage("compare"));
settingsNav.addEventListener("click",()=>showPage("settings"));

// Route sketch uses airport coordinates already resolved by the flight planner.
// It is deliberately labelled schematic and is not a navigation chart.
function drawRouteMap(a,b,km,nm){
  const panel=document.getElementById("routeMapPanel"),canvas=document.getElementById("routeMapCanvas");
  const x1=90,x2=710,y1=145,y2=145;
  const curve="M "+x1+" "+y1+" Q 400 15 "+x2+" "+y2;
  const fmt=n=>Number(n).toFixed(2);
  canvas.innerHTML='<svg viewBox="0 0 800 210" role="img" aria-label="Schematic flight route"><defs><pattern id="routeGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#29404f" stroke-width="1"/></pattern></defs><rect width="800" height="210" fill="url(#routeGrid)"/><path d="'+curve+'" fill="none" stroke="#68d9d0" stroke-width="3" stroke-dasharray="8 7"/><circle cx="'+x1+'" cy="'+y1+'" r="7" fill="#e8bb72"/><circle cx="'+x2+'" cy="'+y2+'" r="7" fill="#e8bb72"/><text x="'+x1+'" y="177" fill="#edf4f7" text-anchor="middle" font-size="14">'+escapeSvg(document.getElementById("origin").value.toUpperCase())+'</text><text x="'+x2+'" y="177" fill="#edf4f7" text-anchor="middle" font-size="14">'+escapeSvg(document.getElementById("destination").value.toUpperCase())+'</text><text x="400" y="74" fill="#68d9d0" text-anchor="middle" font-size="13">'+km.toLocaleString()+" km"+'</text></svg>';
  document.getElementById("routeMapTitle").textContent=document.getElementById("origin").value.toUpperCase()+" → "+document.getElementById("destination").value.toUpperCase();
  document.getElementById("routeMapSubtitle").textContent=a.name+" · "+b.name;
  document.getElementById("routeMapDistance").textContent=km.toLocaleString()+" km · "+nm.toLocaleString()+" NM";
  document.getElementById("routeMapNote").textContent=isFa?"نمایش شماتیک مسیر بر اساس مختصات فرودگاه‌هاست؛ نقشه ناوبری یا مسیر واقعی پرواز نیست. مختصات: "+fmt(a.lat)+", "+fmt(a.lon)+" → "+fmt(b.lat)+", "+fmt(b.lon):"Schematic airport-to-airport illustration only; not a navigation chart or actual cleared route.";
  panel.hidden=false;
}
function escapeSvg(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[ch]));}

// Step-through checklist practice: displays one existing checklist row at a time.
let trainingActive=false,trainingIndex=0;
const trainingPanel=document.getElementById("trainingPanel");
function trainingRows(){return Array.from(document.querySelectorAll("#phases .check"))}
function refreshTraining(){
 const rows=trainingRows();
 rows.forEach((row,i)=>{row.classList.toggle("training-current",trainingActive&&i===trainingIndex);row.hidden=trainingActive&&i!==trainingIndex});
 document.querySelectorAll("#phases .phase").forEach(phase=>{phase.hidden=trainingActive&&!phase.querySelector(".training-current")});
 trainingPanel.hidden=!trainingActive;
 document.getElementById("trainingStart").textContent=trainingActive?(isFa?"تمرین فعال است":"Training active"):(isFa?"حالت تمرین":"Training mode");
 if(trainingActive&&rows.length){
  const row=rows[trainingIndex];document.getElementById("trainingCounter").textContent=(isFa?"مورد ":"Item ")+(trainingIndex+1)+(isFa?" از ":" of ")+rows.length;
  document.getElementById("trainingPrompt").textContent=row.querySelector(".action strong")?.textContent||"";
  document.getElementById("trainingPrev").disabled=trainingIndex===0;document.getElementById("trainingNext").textContent=trainingIndex===rows.length-1?(isFa?"پایان":"Finish"):(isFa?"بعدی":"Next");
 }else if(trainingActive){trainingActive=false;refreshTraining()}
}
document.getElementById("trainingStart").addEventListener("click",()=>{
 if(!trainingActive){trainingActive=true;trainingIndex=0;}else trainingActive=false;
 render();refreshTraining();
});
document.getElementById("trainingPrev").addEventListener("click",()=>{trainingIndex=Math.max(0,trainingIndex-1);refreshTraining()});
document.getElementById("trainingNext").addEventListener("click",()=>{const n=trainingRows().length;if(trainingIndex>=n-1){trainingActive=false;render();}else trainingIndex++;refreshTraining()});
document.getElementById("trainingExit").addEventListener("click",()=>{trainingActive=false;render();refreshTraining()});
const baseRender=render;
render=function(){baseRender();if(trainingActive){trainingIndex=Math.min(trainingIndex,Math.max(0,trainingRows().length-1));refreshTraining();}};

// Aircraft comparison uses the existing aircraft profile dataset.
const compareA=document.getElementById("compareAircraftA"),compareB=document.getElementById("compareAircraftB");
aircraft.forEach((a,i)=>{[compareA,compareB].forEach(sel=>{const o=document.createElement("option");o.value=String(i);o.textContent=a[0];sel.append(o)})});
compareA.value="0";compareB.value="2";
function renderCompare(){
 const ia=Number(compareA.value),ib=Number(compareB.value),a=aircraftInfoData[ia],b=aircraftInfoData[ib];
 const fields=isFa?[["کلاس",0,0],["سرعت کروز",12,12],["برد",13,13],["ظرفیت",14,14],["موتور",15,15],["اولین پرواز",10,10]]:[["Class",0,0],["Cruise speed",4,4],["Range",5,5],["Seats",6,6],["Engine",7,7],["First flight",2,2]];
 const host=document.getElementById("compareResults");host.innerHTML="";
 const table=document.createElement("table");table.className="compare-table";
 const header=document.createElement("tr");[isFa?"مشخصات":"SPECIFICATION",aircraft[ia][0],aircraft[ib][0]].forEach(v=>{const th=document.createElement("th");th.textContent=v;header.append(th)});table.append(header);
 fields.forEach(([label,faIndex,enIndex])=>{const tr=document.createElement("tr");[label,isFa?a[faIndex]:a[enIndex],isFa?b[faIndex]:b[enIndex]].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td)});table.append(tr)});
 host.append(table);
}
compareA.addEventListener("change",renderCompare);compareB.addEventListener("change",renderCompare);

// Preferences are local to this browser profile.
const preferenceKey="fd-msfs-preferences-v1";
function getPrefs(){try{return JSON.parse(localStorage.getItem(preferenceKey)||"{}")}catch(e){return {}}}
function applyPrefs(){
 const p=getPrefs();document.getElementById("themeSetting").value=p.theme||"dark";
 document.getElementById("densitySetting").value=p.density||"comfortable";
 document.getElementById("unitSetting").value=p.unit||"km";
 document.body.classList.toggle("theme-light",p.theme==="light");
 document.body.classList.toggle("density-compact",p.density==="compact");
}
["themeSetting","densitySetting","unitSetting"].forEach(id=>document.getElementById(id).addEventListener("change",()=>{
 const p={theme:document.getElementById("themeSetting").value,density:document.getElementById("densitySetting").value,unit:document.getElementById("unitSetting").value};
 localStorage.setItem(preferenceKey,JSON.stringify(p));applyPrefs();drawFlightHistory();
 document.getElementById("settingsSaved").textContent=isFa?"تنظیمات ذخیره شد.":"Settings saved on this device.";
}));
applyPrefs();

// Portable flight history: CSV opens in Excel; JSON is a restorable backup.
function downloadTextFile(name,content,type){
 const blob=new Blob(["\uFEFF",content],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);
}
function csvCell(v){return '"'+String(v??"").replace(/"/g,'""')+'"'}
document.getElementById("exportCsv").addEventListener("click",()=>{
 const history=getFlightHistory(),headers=["origin","destination","aircraft","airline","flightNumber","date","distance_km","distance_nm","estimated_hours"];
 const lines=[headers.join(","),...history.map(f=>[f.origin,f.destination,f.aircraft,f.airline,f.flightNumber,f.date,f.km,f.nm,f.hours].map(csvCell).join(","))];
 downloadTextFile("flight-deck-logbook.csv",lines.join("\r\n"),"text/csv;charset=utf-8");
});
document.getElementById("exportJson").addEventListener("click",()=>downloadTextFile("flight-deck-backup.json",JSON.stringify({version:1,exportedAt:new Date().toISOString(),flights:getFlightHistory()},null,2),"application/json"));
document.getElementById("printLogbook").addEventListener("click",()=>window.print());

// Theme and compact-density presentation.

function formatJournalDistance(f){
 const unit=getPrefs().unit||"km";
 if(unit==="nm")return Number(f.nm).toLocaleString()+" NM · "+Number(f.km).toLocaleString()+" km";
 if(unit==="mi")return (Number(f.km)*0.621371).toFixed(0)+" mi · "+Number(f.km).toLocaleString()+" km";
 return Number(f.km).toLocaleString()+" km · "+Number(f.nm).toLocaleString()+" NM";
}

select.addEventListener("change",()=>{if(trainingActive){trainingActive=false;trainingPanel.hidden=true;}});
search.addEventListener("input",()=>{if(trainingActive){trainingIndex=0;refreshTraining();}});


// Extended Flight Deck modules. All records remain local to this browser.
const favoriteKey="fd-msfs-favorites-v1",weatherKey="fd-msfs-weather-v1";
const readJson=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||"null")??fallback}catch(e){return fallback}};
const writeJson=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
function renderDashboard(){
 const history=getFlightHistory(),hours=history.reduce((n,f)=>n+(Number(f.hours)||estimateFlightHours(f.km,f.aircraft)),0),fav=readJson(favoriteKey,[]);
 document.getElementById("dashHours").textContent=formatFlightTime(hours);document.getElementById("dashFlights").textContent=history.length;document.getElementById("dashFleet").textContent=aircraft.length;document.getElementById("dashFavorites").textContent=fav.length;
 const note=document.getElementById("dashboardNotice");note.textContent=history.length?("آخرین پرواز ثبت‌شده: "+history[history.length-1].origin+" → "+history[history.length-1].destination):"هنوز پروازی ثبت نشده؛ از Flight Planner شروع کن.";
}
function renderFleet(){
 const host=document.getElementById("fleetList"),fav=readJson(favoriteKey,[]);host.innerHTML="";
 aircraft.forEach((a,i)=>{const row=document.createElement("div");row.className="fleet-row";const info=document.createElement("div"),name=document.createElement("strong"),meta=document.createElement("small");name.textContent=a[0];meta.textContent=a[1];info.append(name,meta);const btn=document.createElement("button");btn.type="button";btn.textContent=fav.includes(i)?"★ Saved":"☆ Add favorite";btn.setAttribute("aria-pressed",String(fav.includes(i)));btn.onclick=()=>{const next=readJson(favoriteKey,[]),at=next.indexOf(i);if(at>=0)next.splice(at,1);else next.push(i);writeJson(favoriteKey,next);renderFleet();};row.append(info,btn);host.append(row)});
}
function renderAircraftLog(){
 const host=document.getElementById("aircraftLogRows"),history=getFlightHistory();host.innerHTML="";
 aircraft.forEach((a,i)=>{const flights=history.filter(f=>f.aircraft===a[0]),hours=flights.reduce((n,f)=>n+(Number(f.hours)||estimateFlightHours(f.km,f.aircraft)),0),row=document.createElement("div");row.className="airport-row";const info=document.createElement("div"),name=document.createElement("strong"),meta=document.createElement("small");name.textContent=a[0];meta.textContent=flights.length+" flight(s) · "+formatFlightTime(hours);info.append(name,meta);row.append(info);host.append(row)});
}
const airportData=[
["OIIE","IKA","Imam Khomeini International","Tehran, Iran","3305 ft","Main runway data varies by chart"],
["OIII","THR","Mehrabad International","Tehran, Iran","3962 ft","Multiple paved runways"],
["LTBA","ISL","Istanbul Atatürk","Istanbul, Türkiye","163 ft","Legacy airport; simulator scenery dependent"],
["LTFM","IST","Istanbul Airport","Istanbul, Türkiye","325 ft","Multiple long runways"],
["OMDB","DXB","Dubai International","Dubai, UAE","62 ft","Multiple runways"],
["EGLL","LHR","London Heathrow","London, United Kingdom","83 ft","Two parallel runways"],
["EDDF","FRA","Frankfurt Airport","Frankfurt, Germany","364 ft","Multiple runways"],
["LFPG","CDG","Paris Charles de Gaulle","Paris, France","392 ft","Multiple runways"],
["KJFK","JFK","John F. Kennedy International","New York, USA","13 ft","Multiple runways"],
["KLAX","LAX","Los Angeles International","Los Angeles, USA","125 ft","Parallel runway pairs"],
["OTHH","DOH","Hamad International","Doha, Qatar","13 ft","Multiple runways"],
["UBBB","GYD","Heydar Aliyev International","Baku, Azerbaijan","−10 ft","Multiple runways"]
];
function renderAirports(){
 const q=(document.getElementById("airportSearch").value||"").toLowerCase(),host=document.getElementById("airportResults");host.innerHTML="";
 airportData.filter(a=>a.join(" ").toLowerCase().includes(q)).forEach(a=>{const row=document.createElement("div");row.className="airport-row";const info=document.createElement("div"),name=document.createElement("strong"),meta=document.createElement("small");name.textContent=a[2]+" · "+a[0]+" / "+a[1];meta.textContent=a[3]+" · Elevation "+a[4]+" · "+a[5];info.append(name,meta);row.append(info);host.append(row)});
 if(!host.children.length)host.textContent="No matching airport in this sample directory.";
}
document.getElementById("airportSearch").addEventListener("input",renderAirports);
const quiz=[
["What does the altimeter primarily indicate?",["Aircraft altitude","Ground speed","Engine temperature"],0],
["What does IAS stand for?",["Indicated Airspeed","Instrument Approach System","Initial Altitude Setting"],0],
["Which display commonly shows attitude and heading information?",["PFD","Cabin lighting panel","Fuel truck display"],0],
["What does ATIS provide in a simulator?",["Recorded airport information","Aircraft maintenance history","Passenger manifest"],0],
["What does the heading indicator show?",["Direction the aircraft is pointing","Distance to destination","Outside temperature"],0],
["What is a waypoint?",["A defined navigation point","A type of engine","A runway lighting color"],0],
["What does QNH setting help the altimeter indicate?",["Altitude referenced to mean sea level","Cabin pressure only","Wind speed"],0],
["What is a checklist for in the simulator?",["A structured reminder of modeled tasks","A replacement for aircraft documentation","An automatic flight control"],0]
];
let quizIndex=0,quizScore=0,quizAnswered=false;
function renderExam(){
 const q=quiz[quizIndex];document.getElementById("examProgress").textContent="Question "+(quizIndex+1)+" / "+quiz.length;document.getElementById("examScore").textContent="Score: "+quizScore;document.getElementById("examQuestion").textContent=q[0];document.getElementById("examFeedback").textContent="";document.getElementById("examNext").disabled=true;quizAnswered=false;
 const host=document.getElementById("examAnswers");host.innerHTML="";q[1].forEach((answer,i)=>{const b=document.createElement("button");b.type="button";b.textContent=String.fromCharCode(65+i)+". "+answer;b.onclick=()=>{if(quizAnswered)return;quizAnswered=true;const correct=i===q[2];if(correct)quizScore++;Array.from(host.children).forEach((x,j)=>{x.disabled=true;if(j===q[2])x.classList.add("correct");else if(j===i)x.classList.add("incorrect")});document.getElementById("examFeedback").textContent=correct?"Correct.":"Not quite. Correct answer: "+q[1][q[2]];document.getElementById("examScore").textContent="Score: "+quizScore;document.getElementById("examNext").disabled=false;};host.append(b)});
 document.getElementById("examNext").textContent=quizIndex===quiz.length-1?"Finish":"Next question";
}
document.getElementById("examNext").addEventListener("click",()=>{if(!quizAnswered)return;if(quizIndex===quiz.length-1){document.getElementById("examQuestion").textContent="Quiz complete · "+quizScore+" / "+quiz.length;document.getElementById("examAnswers").innerHTML="";document.getElementById("examFeedback").textContent="این نتیجه فقط برای تمرین مفاهیم شبیه‌ساز است.";document.getElementById("examNext").disabled=true;}else{quizIndex++;renderExam()}});
document.getElementById("examRestart").addEventListener("click",()=>{quizIndex=0;quizScore=0;renderExam()});
function saveWeather(){
 const ids=["weatherFrom","weatherTo","weatherWind","weatherVisibility","weatherClouds","weatherTemp","weatherNotes"],data={};ids.forEach(id=>data[id]=document.getElementById(id).value);writeJson(weatherKey,data);document.getElementById("weatherSaved").textContent="Briefing saved on this device.";
}
document.getElementById("saveWeather").addEventListener("click",saveWeather);
document.getElementById("clearWeather").addEventListener("click",()=>{["weatherFrom","weatherTo","weatherWind","weatherVisibility","weatherClouds","weatherTemp","weatherNotes"].forEach(id=>document.getElementById(id).value="");localStorage.removeItem(weatherKey);document.getElementById("weatherSaved").textContent="Briefing cleared."});
const savedWeather=readJson(weatherKey,{});Object.entries(savedWeather).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.value=value});
function fullBackupData(){
 const storage={};
 ["fd-msfs-checks",flightStoreKey,"msfs-flight-history-v1",preferenceKey,favoriteKey,weatherKey].forEach(k=>{const value=localStorage.getItem(k);if(value!==null)storage[k]=value});
 return {format:"FlightDeckBackup",version:3,createdAt:new Date().toISOString(),storage};
}
document.getElementById("fullBackup").addEventListener("click",()=>downloadTextFile("flight-deck-full-backup.json",JSON.stringify(fullBackupData(),null,2),"application/json"));
function validateBackupStorage(storage){
 if(!storage||typeof storage!=="object"||Array.isArray(storage))throw new Error("Invalid backup storage object");
 const allowed=new Set(["fd-msfs-checks",flightStoreKey,"msfs-flight-history-v1",preferenceKey,favoriteKey,weatherKey]);
 const parsed={};
 for(const [key,raw] of Object.entries(storage)){
  if(!allowed.has(key))throw new Error("Unknown backup key: "+key);
  if(typeof raw!=="string")throw new Error("Backup value must be a JSON string: "+key);
  let value;try{value=JSON.parse(raw)}catch(error){throw new Error("Invalid JSON value for "+key)}
  if(key==="fd-msfs-checks"&&(value===null||typeof value!=="object"||Array.isArray(value)))throw new Error("Checklist progress must be an object");
  if((key===flightStoreKey||key==="msfs-flight-history-v1")&&!Array.isArray(value))throw new Error("Flight history must be an array");
  if(key===favoriteKey&&(!Array.isArray(value)||value.some(x=>!Number.isInteger(x))))throw new Error("Favorites must be an array of aircraft indexes");
  if((key===preferenceKey||key===weatherKey)&&(value===null||typeof value!=="object"||Array.isArray(value)))throw new Error("Settings and weather data must be objects");
  parsed[key]=raw;
 }
 return parsed;
}
document.getElementById("restoreFile").addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  if(data.format!=="FlightDeckBackup"||![2,3].includes(data.version))throw new Error("Unsupported backup format or version");
  const validated=validateBackupStorage(data.storage);
  if(data.version===2&&Object.prototype.hasOwnProperty.call(validated,"msfs-flight-history-v1")&&!Object.prototype.hasOwnProperty.call(validated,flightStoreKey))validated[flightStoreKey]=validated["msfs-flight-history-v1"];
  const keys=Object.keys(validated);
  if(!keys.length)throw new Error("The backup contains no restorable data");
  const omitted=["fd-msfs-checks",flightStoreKey,preferenceKey,favoriteKey,weatherKey].filter(key=>!Object.prototype.hasOwnProperty.call(validated,key));
  const warning=omitted.length?"\nThese categories are not present and will be left unchanged: "+omitted.join(", "):"";
  if(!confirm("Restore "+keys.length+" validated categories? A safety backup of this device will be created first."+warning))return;
  localStorage.setItem("fd-msfs-pre-restore-backup-v1",JSON.stringify(fullBackupData()));
  Object.entries(validated).forEach(([key,value])=>{if(key!=="msfs-flight-history-v1")localStorage.setItem(key,value)});
  document.getElementById("backupStatus").textContent="Backup restored. Reloading the app…";location.reload();
 }catch(err){document.getElementById("backupStatus").textContent="Could not restore this file: "+err.message;}finally{e.target.value=""}
});
function runGlobalSearch(){
 const q=document.getElementById("globalSearch").value.trim().toLowerCase();if(!q)return;
 const targets=[["checklist","checklist"],["aircraft","info"],["journal","journal"],["planner","journal"],["compare","compare"],["setting","settings"],["fleet","fleet"],["logbook","aircraftLog"],["airport","airport"],["quiz","exam"],["exam","exam"],["cockpit","cockpit"],["weather","weather"],["backup","backup"]];
 const found=targets.find(([term])=>term.includes(q)||q.includes(term));if(found){showPage(found[1]);return}
 const idx=aircraft.findIndex(a=>a[0].toLowerCase().includes(q));if(idx>=0){select.value=String(idx);render();showPage("checklist");return}
 document.getElementById("notificationsButton").title="No matching section or aircraft found.";
}
document.getElementById("globalSearch").addEventListener("keydown",e=>{if(e.key==="Enter")runGlobalSearch()});
document.getElementById("notificationsButton").addEventListener("click",()=>{const h=getFlightHistory(),fav=readJson(favoriteKey,[]);alert("Flight Deck summary\nFlights logged: "+h.length+"\nFavorite aircraft: "+fav.length+"\nAll information is stored locally in this browser.")});
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
document.querySelectorAll(".nav-trigger").forEach(trigger=>trigger.addEventListener("click",()=>{const group=trigger.closest(".nav-group"),open=!group.classList.contains("open");document.querySelectorAll(".nav-group").forEach(g=>{g.classList.remove("open");g.querySelector(".nav-trigger")?.setAttribute("aria-expanded","false")});group.classList.toggle("open",open);trigger.setAttribute("aria-expanded",String(open))}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".nav-group.open").forEach(g=>{g.classList.remove("open");g.querySelector(".nav-trigger")?.setAttribute("aria-expanded","false")})});
["dashboardNav","fleetNav","aircraftLogNav","airportNav","examNav","weatherNav","backupNav"].forEach(id=>{const map={dashboardNav:"dashboard",fleetNav:"fleet",aircraftLogNav:"aircraftLog",airportNav:"airport",examNav:"exam",weatherNav:"weather",backupNav:"backup"};document.getElementById(id).addEventListener("click",()=>showPage(map[id]))});
document.getElementById("notificationsButton").title="Show local app summary";
renderDashboard();

initFlightSystems();
