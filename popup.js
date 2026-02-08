/* ================================
   TNR POPUP - V1 CLEAN
   ================================ */

console.log("[TNR] Popup chargé");

document.getElementById("load").onclick = async () => {
  const file = document.getElementById("file").files[0];

  if (!file) {
    alert("Choisis un fichier");
    return;
  }

  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer);

  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json(sheet);

  console.log("[TNR] Colonnes:", Object.keys(rows[0]));

  const index = buildIndex(rows);

  chrome.runtime.sendMessage({
    type: "STORE_INDEX",
    payload: index,
  });

  document.getElementById("status").innerText =
    "Plan chargé : " + Object.keys(index).length + " pages";
};

/* ================================
   BUILD INDEX
   ================================ */

function buildIndex(rows) {
  const index = {};

  rows.forEach((row, i) => {
    const clean = normalize(row);

    const env = cleanValue(clean.env);
    const site = cleanValue(clean.site);
    const univers = cleanValue(clean.univers);
    const parcours = cleanValue(clean.parcours);
    const page = cleanValue(clean.page);

    if (!env || !site || !univers || !parcours || !page) return;

    const key = [env, site, univers, parcours, page].join("|");

    index[key] = {
      env,
      site,
      univers,
      parcours,
      page,
      jira: clean.JIRA || null,
      line: i + 2,
    };
  });

  console.log("[TNR] Sample keys:", Object.keys(index).slice(0, 10));

  return index;
}

/* ================================
   NORMALIZE HEADERS
   ================================ */

function normalize(row) {
  const clean = {};

  Object.keys(row).forEach((k) => {
    const key = k
      .replace(/\n/g, " ")
      .replace(/\(.*?\)/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

    if (key === "env") clean.env = row[k];
    if (key === "site") clean.site = row[k];
    if (key === "univers") clean.univers = row[k];
    if (key === "parcours") clean.parcours = row[k];
    if (key === "page") clean.page = row[k];
    if (key === "jira") clean.JIRA = row[k];
  });

  return clean;
}

/* ================================
   CLEAN VALUES
   ================================ */

function cleanValue(v) {
  if (!v) return null;

  return String(v)
    .replace(/\(.*?\)/g, "")
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean)
    .pop();
}
