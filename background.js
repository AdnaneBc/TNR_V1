/* ================================
   TNR BACKGROUND - V1 STABLE
   ================================ */

let trackingIndex = {};

console.log("[TNR BG] Background chargé");

/* ================================
   RESTORE INDEX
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
  /* ========= STORE ========= */

  if (msg.type === "STORE_INDEX") {
    trackingIndex = msg.payload || {};

    chrome.storage.local.set({ trackingIndex }, () => {
      console.log(
        "[TNR BG] Index sauvegardé :",
        Object.keys(trackingIndex).length,
        "pages",
      );
    });

    return;
  }

  /* ========= GET RULE ========= */

  if (msg.type === "GET_RULE") {
    const rule = trackingIndex[msg.key] || null;

    sendResponse(rule);

    return true;
  }

  /* ========= EXEC TC_VARS ========= */

  if (msg.type === "EXEC_TC_VARS") {
    if (!sender.tab?.id) {
      sendResponse({ tc: null });
      return true;
    }

    chrome.scripting.executeScript(
      {
        target: { tabId: sender.tab.id },
        world: "MAIN",

        func: () => window.tc_vars || null,
      },
      (res) => {
        if (chrome.runtime.lastError) {
          sendResponse({ tc: null });
          return;
        }

        sendResponse({ tc: res?.[0]?.result || null });
      },
    );

    return true;
  }
});
