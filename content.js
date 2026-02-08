/* ================================
   TNR CONTENT SCRIPT - V1 FINAL
   ================================ */

console.log("[TNR] content.js chargé");

/* ================================
   START AFTER LOAD
   ================================ */

setTimeout(fetchTcVars, 3000);

/* ================================
   FETCH TC_VARS
   ================================ */

function fetchTcVars() {
  console.log("[TNR] Tentative récupération tc_vars...");

  chrome.runtime.sendMessage({ type: "EXEC_TC_VARS" }, (res) => {
    if (!res || !res.tc) {
      console.warn("[TNR] tc_vars introuvable");
      return;
    }

    console.log("[TNR] tc_vars récupéré", res.tc);

    runTNR(res.tc);
  });
}

/* ================================
   CORE
   ================================ */

function runTNR(tc) {
  console.log("[TNR] runTNR lancé");

  const key = buildKey(tc);

  console.log("[TNR] KEY =", key);

  chrome.runtime.sendMessage(
    { type: "GET_RULE", key },

    (rule) => {
      /* ===== PAS DE REGLE ===== */

      if (!rule) {
        console.table([
          {
            Status: "KO",
            Key: key,
            JIRA: "—",
            Ligne: "—",
          },
        ]);

        return;
      }

      /* ===== COMPARAISON ===== */

      const details = [];

      compare("env", tc.env, rule.env, details);
      compare("site", tc.site, rule.site, details);
      compare("univers", tc.univers, rule.univers, details);
      compare("parcours", tc.parcours, rule.parcours, details);
      compare("page", tc.page, rule.page, details);

      const hasKO = details.some((d) => d.Status === "❌ KO");

      const globalStatus = hasKO ? "KO" : "OK";

      /* ===== RESUME ===== */

      console.group("[TNR] RESULTAT");

      console.table([
        {
          Status: globalStatus,
          Key: key,
          JIRA: rule.jira || "—",
          Ligne: rule.line || "—",
        },
      ]);

      /* ===== DETAIL ===== */

      console.group("Comparaison variables");

      console.table(details);

      console.groupEnd();
      console.groupEnd();
    },
  );
}

/* ================================
   HELPERS
   ================================ */

function buildKey(tc) {
  return [tc.env, tc.site, tc.univers, tc.parcours, tc.page]
    .map(norm)
    .join("|");
}

function compare(name, real, expected, out) {
  const r = norm(real);
  const e = norm(expected);

  out.push({
    Variable: name,
    Attendu: e || "—",
    Reel: r || "—",
    Status: r === e ? "✅ OK" : "❌ KO",
  });
}

function norm(v) {
  if (!v) return "";

  return String(v).trim();
}
