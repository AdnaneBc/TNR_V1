const btn = document.getElementById("refresh");
const result = document.getElementById("result");

/* ID du tab inspecté */
const tabId = chrome.devtools.inspectedWindow.tabId;

btn.onclick = () => {
  refresh();
};

function refresh() {
  result.innerHTML = "Chargement...";

  chrome.runtime.sendMessage(
    {
      type: "EXEC_TC_VARS",
      tabId: tabId, // 👈 CRITIQUE
    },

    (res) => {
      if (!res || !res.tc) {
        result.innerHTML = "❌ tc_vars introuvable";
        return;
      }

      const tc = res.tc;

      const key = [tc.env, tc.site, tc.univers, tc.parcours, tc.page].join("|");

      chrome.runtime.sendMessage(
        { type: "GET_RULE", key },

        (rule) => {
          render(tc, rule, key);
        },
      );
    },
  );
}

function render(tc, rule, key) {
  let html = `
    <p><b>KEY:</b> ${key}</p>
  `;

  if (!rule) {
    html += `<p class="ko">❌ Aucune règle trouvée</p>`;
    result.innerHTML = html;
    return;
  }

  html += `
    <p class="ok">✅ Règle trouvée (ligne ${rule.line})</p>

    <table>
      <tr>
        <th>Variable</th>
        <th>Attendu</th>
        <th>Réel</th>
        <th>Status</th>
      </tr>
  `;

  const vars = ["env", "site", "univers", "parcours", "page"];

  vars.forEach((v) => {
    const r = norm(tc[v]);
    const e = norm(rule[v]);

    const ok = r === e;

    html += `
      <tr>
        <td>${v}</td>
        <td>${e}</td>
        <td>${r}</td>
        <td class="${ok ? "ok" : "ko"}">
          ${ok ? "OK" : "KO"}
        </td>
      </tr>
    `;
  });

  html += "</table>";

  result.innerHTML = html;
}

function norm(v) {
  if (!v) return "";
  return String(v).trim();
}
