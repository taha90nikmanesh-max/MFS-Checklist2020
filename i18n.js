/* Global UI language layer.
 * The checklist data already contains a large verified Persian map (window.FDTranslationMap).
 * This layer extends that map to the entire application UI and keeps the English source
 * text reversible when switching back.
 */
(() => {
  const extra = {
    "FLIGHT DECK":"فلایت دک","MSFS 2020 · STANDARD EDITION":"مایکروسافت فلایت سیمولاتور ۲۰۲۰ · نسخه استاندارد",
    "CHECKLISTS OFFLINE · AIRPORT SEARCH ONLINE":"چک‌لیست‌ها آفلاین · جست‌وجوی فرودگاه آنلاین",
    "FLIGHT OPS":"عملیات پرواز","AIRCRAFT":"هواپیما","LEARNING":"آموزش","TOOLS":"ابزارها",
    "Dashboard":"داشبورد","Overview & quick access":"نمای کلی و دسترسی سریع",
    "Checklists":"چک‌لیست‌ها","20 aircraft · flight phases":"۲۰ هواپیما · مراحل پرواز",
    "Flight planner & journal":"برنامه‌ریزی و دفتر پرواز","Routes · flight history":"مسیرها · سابقه پرواز",
    "Weather briefing":"گزارش هواشناسی","Manual conditions log":"ثبت دستی شرایط",
    "Aircraft encyclopedia":"دانشنامه هواپیما","Specifications & notes":"مشخصات و یادداشت‌ها",
    "My fleet":"ناوگان من","Favorites & aircraft hours":"علاقه‌مندی‌ها و ساعات هواپیما",
    "Compare aircraft":"مقایسه هواپیماها","Side-by-side profiles":"مقایسه مشخصات کنار هم",
    "Aircraft logbook":"دفتر ثبت هواپیما","Per-aircraft usage":"کارکرد هر هواپیما",
    "Pilot knowledge quiz":"آزمون دانش خلبانی","Simulator learning questions":"سؤالات آموزشی شبیه‌ساز",
    "Airport directory":"فهرست فرودگاه‌ها","Codes, runways & elevation":"کدها، باندها و ارتفاع",
    "Settings":"تنظیمات","Appearance & units":"ظاهر و واحدها",
    "Backup & restore":"پشتیبان‌گیری و بازیابی","Save or restore this device":"ذخیره یا بازیابی اطلاعات دستگاه",
    "Search Flight Deck…":"جست‌وجو در فلایت دک…","Notifications":"اعلان‌ها",
    "SIMULATOR CHECKLIST COMPANION":"همراه چک‌لیست شبیه‌ساز",
    "Every flight.":"هر پرواز.","Every step.":"هر مرحله.",
    "Aircraft-specific checklist flows for the original Microsoft Flight Simulator 2020 Standard Edition.":"روندهای چک‌لیست اختصاصی هواپیماها برای نسخه استاندارد Microsoft Flight Simulator 2020.",
    "AIRCRAFT":"هواپیما","FLIGHT PHASES":"مراحل پرواز","LOCAL":"محلی","PROGRESS SAVE":"ذخیره پیشرفت",
    "SELECT AIRCRAFT":"انتخاب هواپیما","SEARCH CHECKLIST":"جست‌وجو در چک‌لیست","Search action, panel, system…":"جست‌وجوی عملیات، پنل یا سامانه…",
    "Only items needing verification":"فقط آیتم‌های تأییدنشده","Reset this aircraft":"بازنشانی این هواپیما",
    "Progress is saved in this browser.":"پیشرفت در این مرورگر ذخیره می‌شود.",
    "AIRCRAFT DATABASE":"پایگاه داده هواپیماها","Aircraft Encyclopedia.":"دانشنامه هواپیماها.",
    "Aircraft":"هواپیما","SELECT AIRCRAFT FOR THIS PAGE":"انتخاب هواپیما برای این صفحه",
    "TAKEOFF REFERENCE SPEEDS":"سرعت‌های مرجع برخاست","HISTORY":"تاریخچه","TIPS":"نکات",
    "FLIGHT JOURNAL":"دفتر پرواز","Flight Logbook.":"دفتر ثبت پرواز",
    "FLIGHT JOURNAL":"دفتر پرواز","New flight":"پرواز جدید",
    "ROUTE OVERVIEW":"نمای کلی مسیر","Flight route":"مسیر پرواز",
    "Schematic route illustration, not a navigational chart.":"نمایش شماتیک مسیر است و نقشه ناوبری نیست.",
    "ESTIMATED THIS FLIGHT":"برآورد این پرواز","TOTAL TIME IN AIR":"مجموع زمان پرواز",
    "FLIGHTS LOGGED":"پروازهای ثبت‌شده","SIMULATOR PROFILE":"پروفایل شبیه‌ساز",
    "Save briefing":"ذخیره گزارش","Clear":"پاک کردن","Save briefing":"ذخیره گزارش",
    "FLEET COMPARISON":"مقایسه ناوگان","Aircraft Compare.":"مقایسه هواپیماها",
    "SPECIFICATION":"مشخصات","Class":"کلاس","Cruise speed":"سرعت کروز","Range":"برد","Seats":"ظرفیت","Engine":"موتور","First flight":"اولین پرواز",
    "FLIGHT DECK PREFERENCES":"تنظیمات فلایت دک","App Settings.":"تنظیمات برنامه",
    "Appearance":"ظاهر","Dark":"تیره","Light":"روشن","comfortable":"راحت","compact":"فشرده",
    "Distance unit":"واحد فاصله","kilometers / nautical miles":"کیلومتر / مایل دریایی",
    "FLIGHT DECK COMMAND":"مرکز فرمان فلایت دک","Flight Dashboard.":"داشبورد پرواز",
    "FLIGHT HOURS":"ساعات پرواز","Recorded in your logbook":"ثبت‌شده در دفتر پرواز",
    "Saved flight records":"سوابق پرواز ذخیره‌شده","FLEET SIZE":"اندازه ناوگان",
    "Aircraft in this edition":"هواپیماهای این نسخه","FAVORITES":"علاقه‌مندی‌ها",
    "Your preferred aircraft":"هواپیماهای موردعلاقه شما","QUICK ACTIONS":"دسترسی سریع",
    "Open checklist":"باز کردن چک‌لیست","Plan a flight":"برنامه‌ریزی پرواز","My fleet":"ناوگان من","Knowledge quiz":"آزمون دانش",
    "PERSONAL HANGAR":"آشیانه شخصی","My Fleet.":"ناوگان من",
    "AIRCRAFT RECORDS":"سوابق هواپیما","Aircraft Logbook.":"دفتر ثبت هواپیما",
    "AIRPORT DIRECTORY":"فهرست فرودگاه‌ها","Airport Directory.":"فهرست فرودگاه‌ها",
    "Search by ICAO, IATA or airport name…":"جست‌وجو با ICAO، IATA یا نام فرودگاه…",
    "FLIGHT DECK ACADEMY":"آکادمی فلایت دک","Pilot Knowledge.":"دانش خلبانی",
    "Question 1 / 8":"سؤال ۱ / ۸","Score: 0":"امتیاز: ۰","Next question":"سؤال بعدی",
    "Restart quiz":"شروع دوباره آزمون","Correct.":"درست است.","Not quite. Correct answer:":"تقریباً؛ پاسخ درست:",
    "FLIGHT WEATHER NOTES":"یادداشت‌های هواشناسی پرواز","Weather Briefing.":"گزارش هواشناسی",
    "DEPARTURE":"مبدأ","DESTINATION":"مقصد","WIND · DIRECTION":"باد · جهت","VISIBILITY":"دید",
    "CLOUDS":"ابرها","TEMPERATURE":"دما","NOTES":"یادداشت‌ها",
    "DATA PORTABILITY":"قابلیت انتقال داده","Backup & Restore.":"پشتیبان‌گیری و بازیابی",
    "Download full backup (JSON)":"دانلود پشتیبان کامل (JSON)","Choose backup file":"انتخاب فایل پشتیبان",
    "CHECKLIST TRAINING":"تمرین چک‌لیست","Item 1 of 1":"مورد ۱ از ۱","Focus on one checklist item at a time.":"هر بار روی یک آیتم چک‌لیست تمرکز کن.",
    "CHECKLIST ITEM":"آیتم چک‌لیست","What does this item do?":"این آیتم چه کاری انجام می‌دهد؟",
    "Close":"بستن","Print":"چاپ","Expand all":"باز کردن همه","Collapse all":"بستن همه",
    "Source: HANGAR01 · Full mode · adapted":"منبع: HANGAR01 · حالت Full · نسخه اقتباس‌شده",
    "Source: HANGAR01 · FlyByWire A32NX · Full mode":"منبع: HANGAR01 · FlyByWire A32NX · حالت Full",
    "Source: NextSimFlight · paraphrased for simulator":"منبع: NextSimFlight · بازنویسی و سازگارشده با شبیه‌ساز",
    "No matching airport in this sample directory.":"فرودگاه مطابق جست‌وجو در این فهرست نمونه پیدا نشد.",
    "Briefing saved on this device.":"گزارش در این دستگاه ذخیره شد.","Briefing cleared.":"گزارش پاک شد.",
    "Settings saved on this device.":"تنظیمات در این دستگاه ذخیره شد.",
    "No matching section or aircraft found.":"بخش یا هواپیمای مطابق جست‌وجو پیدا نشد.",
    "Show local app summary":"نمایش خلاصه برنامه",
    "Flights logged:":"پروازهای ثبت‌شده:","Favorite aircraft:":"هواپیماهای موردعلاقه:",
    "All information is stored locally in this browser.":"همه اطلاعات در همین مرورگر ذخیره می‌شوند.",
    "Quiz complete":"آزمون تمام شد","Finish":"پایان","Next":"بعدی","Item":"مورد","of":"از",
    "Flight Deck summary":"خلاصه فلایت دک","flight(s)":"پرواز","Saved":"ذخیره‌شده","Add favorite":"افزودن به علاقه‌مندی‌ها",
    "No source available":"منبعی در دسترس نیست"
  };

  Object.assign(extra, {
    "MSFS 2020 · Flight Deck Checklists":"چک‌لیست‌های فلایت دک · MSFS 2020",
    "UTC · ZULU":"UTC · زولو","FLIGHT PHASES":"مراحل پرواز","COMPLETE":"تکمیل",
    "0 ITEMS":"۰ آیتم","Loading…":"در حال بارگذاری…",
    "SIMULATOR REFERENCE ONLY. This is not approved real-world aircraft operating data. Cockpit modeling varies by aircraft and simulator version. Always cross-check with the in-game checklist and aircraft documentation.":"فقط مرجع برای شبیه‌ساز است. این اطلاعات برای بهره‌برداری واقعی از هواپیما تأییدشده نیست. مدل کابین ممکن است با نسخه هواپیما و شبیه‌ساز متفاوت باشد. همیشه با چک‌لیست داخل شبیه‌ساز و مستندات هواپیما تطبیق دهید.",
    "Encyclopedia.":"دانشنامه.","Flight":"پرواز","Logbook.":"دفتر ثبت پرواز.",
    "M04":"M04","Flight route":"مسیر پرواز","FLIGHT RANK":"رتبه پروازی",
    "0 h 00 min":"۰ ساعت و ۰۰ دقیقه","FLEET COMPARISON":"مقایسه ناوگان",
    "Compare.":"مقایسه.","App":"برنامه","Settings.":"تنظیمات.",
    "Dashboard.":"داشبورد.","My":"من","Fleet.":"ناوگان.",
    "Aircraft":"هواپیما","Directory.":"فهرست.","Pilot":"خلبانی","Knowledge.":"دانش.",
    "Weather":"هواشناسی","Briefing.":"گزارش.","Backup":"پشتیبان","& Restore.":"و بازیابی.",
    "Choose backup file":"انتخاب فایل پشتیبان","Download full backup (JSON)":"دانلود پشتیبان کامل (JSON)",
    "Checklist item":"آیتم چک‌لیست","What does this item do?":"این آیتم چه کاری انجام می‌دهد؟",
    "License":"مجوز","HANGAR01":"HANGAR01"
  });
  const map = Object.assign({}, extra, window.FDTranslationMap || {});
  const reverse = Object.fromEntries(Object.entries(map).map(([en,fa]) => [fa,en]));
  const originals = new WeakMap();

  const isElementText = node => node && node.nodeType === Node.TEXT_NODE && node.parentElement &&
    !["SCRIPT","STYLE","NOSCRIPT"].includes(node.parentElement.tagName);

  function translateNode(node, toFa) {
    if (!isElementText(node)) return;
    const raw = originals.get(node) ?? node.nodeValue;
    if (originals.has(node) || /^[A-Za-z0-9]/.test(raw.trim())) originals.set(node, raw);
    const source = originals.get(node) ?? raw;
    if (toFa) {
      const key = source.trim();
      let value = map[key];
      if (!value) {
        value = key.replace(/^Question (\\d+) \\/ (\\d+)$/, "سؤال $1 / $2")
          .replace(/^Score: (\\d+)$/, "امتیاز: $1")
          .replace(/^Item (\\d+) of (\\d+)$/, "مورد $1 از $2")
          .replace(/^(\\d+) flight\\(s\\) · /, "$1 پرواز · ");
      }
      if (value && value !== key) node.nodeValue = source.replace(key, value);
    } else {
      const current = node.nodeValue.trim();
      let value = reverse[current];
      if (!value) {
        const q = current.match(/^سؤال (\\d+) \\/ (\\d+)$/);
        const s = current.match(/^امتیاز: (\\d+)$/);
        const item = current.match(/^مورد (\\d+) از (\\d+)$/);
        const flights = current.match(/^(\\d+) پرواز · /);
        value = q ? "Question "+q[1]+" / "+q[2] : s ? "Score: "+s[1] : item ? "Item "+item[1]+" of "+item[2] : flights ? current.replace(/^\\d+ پرواز · /, flights[1]+" flight(s) · ") : null;
      }
      if (value) node.nodeValue = node.nodeValue.replace(current, value);
      else if (originals.has(node)) node.nodeValue = originals.get(node);
    }
  }

  function translateAttributes(root, toFa) {
    const nodes = [root, ...(root.querySelectorAll?.("*") || [])];
    for (const el of nodes) {
      if (!el || !el.attributes) continue;
      for (const attr of ["placeholder","title","aria-label"]) {
        const current = el.getAttribute(attr);
        if (!current) continue;
        if (!el.dataset.fdI18nEn) el.dataset.fdI18nEn = current;
        const source = el.dataset.fdI18nEn;
        if (toFa) el.setAttribute(attr, map[source] || source);
        else el.setAttribute(attr, source);
      }
    }
  }

  function apply() {
    const toFa = document.documentElement.lang === "fa";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => translateNode(n, toFa));
    translateAttributes(document.body, toFa);
    document.documentElement.dir = toFa ? "rtl" : "ltr";
  }

  const observer = new MutationObserver(mutations => {
    if (mutations.some(m => m.type === "attributes" && m.attributeName === "lang")) {
      apply();
      return;
    }
    if (document.documentElement.lang === "fa" || document.documentElement.lang === "en") {
      for (const m of mutations) {
        m.addedNodes.forEach(node => {
          if (node.nodeType === Node.TEXT_NODE) translateNode(node, document.documentElement.lang === "fa");
          else if (node.nodeType === Node.ELEMENT_NODE) {
            translateAttributes(node, document.documentElement.lang === "fa");
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach(n => translateNode(n, document.documentElement.lang === "fa"));
          }
        });
      }
    }
  });

  window.FDGlobalI18n = {apply, map};
  observer.observe(document.documentElement, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["lang"]});
  apply();
})();
