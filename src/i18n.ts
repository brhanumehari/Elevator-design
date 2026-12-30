// UI dictionaries. Amharic: starter translations — VERIFY with a native speaker before release.
// Drawing sheet text stays English (industry convention) until a verified translation pack exists.
export const STR = {
  en: {
    inputs: 'Inputs', results: 'Results', drawings: 'Drawings', export: 'Export', projects: 'Projects',
    project: 'Project', standardType: 'Standard & type', capacity: 'Capacity & travel',
    shaftCar: 'Shaft & car', doors: 'Doors & options', autoSize: 'Auto-size from standard table',
    save: 'Save current project (offline)', importJson: 'Import JSON project', measure: 'Measure',
    exportBlocked: 'Export blocked: a rule FAILS. Fix it in Results, or override there.',
    noProjects: 'No saved projects yet. Storage is IndexedDB on this device — no login, works offline.',
  },
  am: {
    inputs: 'ግብዓቶች', results: 'ውጤቶች', drawings: 'ሥዕሎች', export: 'ላክ', projects: 'ፕሮጀክቶች',
    project: 'ፕሮጀክት', standardType: 'ደረጃ እና ዓይነት', capacity: 'አቅም እና ጉዞ',
    shaftCar: 'ሻፍት እና ካር', doors: 'በር እና አማራጮች', autoSize: 'ከደረጃ ሰንጠረዥ በራስ-ሰር አስተካክል',
    save: 'የአሁኑን ፕሮጀክት አስቀምጥ (ከመስመር ውጭ)', importJson: 'JSON ፕሮጀክት አስገባ', measure: 'ለካ',
    exportBlocked: 'ላክ ታግዷል፦ አንድ ሕግ ወድቋል። በውጤቶች ውስጥ አስተካክል ወይም እዚያ ዝለል።',
    noProjects: 'እስካሁን የተቀመጠ ፕሮጀክት የለም። ማከማቻው በዚህ መሣሪያ ላይ ነው — መግቢያ አያስፈልግም፣ ከመስመር ውጭ ይሠራል።',
  },
} as const;
