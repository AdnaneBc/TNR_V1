/* ================================
   TNR BACKGROUND - STABLE V2
   ================================ */

let trackingIndex = {};

console.log("[TNR BG] Background chargé");

/* ================================
   RESTORE INDEX ON START
   ================================ */

chrome.storage.local.get("trackingIndex", (data) => {
  if (data.trackingIndex) {
    trackingIndex = data.trackingIndex;

    console.log(
      "[TNR BG] Index restauré :",
      Object.keys(trackingIndex).length,
      "pages",
    );
  } else {
    console.log("[TNR BG] Aucun index sauvegardé");
  }
});

/* ================================
   MESSAGE BUS
   ================================ */

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  /* ============================
     STORE INDEX
     ============================ */

  if (msg.type === "STORE_INDEX") {
    trackingIndex = msg.payload || {};

    chrome.storage.local.set({ trackingIndex }, () => {
      console.log(
        "[TNR BG] Index sauvegardé :",
        Object.keys(trackingIndex).length,
        "pages",
      );

      console.log(
        "[TNR BG] Sample keys:",
        Object.keys(trackingIndex).slice(0, 10),
      );
    });

    sendResponse({ status: "ok" });

    return true;
  }

  /* ============================
     GET RULE
     ============================ */

  if (msg.type === "GET_RULE") {
    const rule = trackingIndex[msg.key] || null;

    sendResponse(rule);

    return true;
  }

  /* ============================
     EXEC TC_VARS (CRITICAL)
     ============================ */

  if (msg.type === "EXEC_TC_VARS") {
    const tabId = msg.tabId; // 👈 TOUJOURS utiliser ça

    if (!tabId) {
      console.warn("[TNR BG] tabId manquant");

      sendResponse({ tc: null });

      return true;
    }

    chrome.scripting.executeScript(
      {
        target: { tabId },

        world: "MAIN",

        func: () => {
          return window.tc_vars || null;
        },
      },
      (results) => {
        if (chrome.runtime.lastError) {
          console.error(
            "[TNR BG] executeScript error:",
            chrome.runtime.lastError.message,
          );

          sendResponse({ tc: null });

          return;
        }

        if (!results || !results[0]) {
          console.warn("[TNR BG] Aucun résultat injecté");

          sendResponse({ tc: null });

          return;
        }

        sendResponse({
          tc: results[0].result || null,
        });
      },
    );

    return true; // async
  }

  /* ============================
     FALLBACK
     ============================ */

  console.warn("[TNR BG] Message inconnu :", msg);
});
