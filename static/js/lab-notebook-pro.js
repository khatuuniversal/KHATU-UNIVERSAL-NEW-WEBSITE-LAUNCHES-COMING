/* KHATU UNIVERSAL — Study Lab Saved Notebook Pro + Connected Google AI Apps Hub */
(function () {
  "use strict";

  const NOTES_KEY = "ku_lab_custom_notes_v1";
  const LINKS_KEY = "ku_google_ai_links_v1";
  const DEFAULT_NLM = "https://notebooklm.google.com/";
  const DEFAULT_GEM = "https://gemini.google.com/app";

  let editingId = null;

  function safeText(v) {
    return String(v == null ? "" : v);
  }

  function escHtml(v) {
    return safeText(v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
    const st = document.getElementById("ku-nb-status");
    if (st) st.textContent = msg;
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    const str = JSON.stringify(val);
    try {
      localStorage.setItem(key, str);
    } catch (_) {}
    try {
      if (typeof window.kuSyncWorkspaceKey === "function") {
        window.kuSyncWorkspaceKey(key, str);
      }
    } catch (_) {}
  }

  function loadNotes() {
    const arr = loadJson(NOTES_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveNotes(arr) {
    saveJson(NOTES_KEY, arr.slice(0, 100));
  }

  function validateGoogleAiUrl(raw, allowedHosts, fallback) {
    const trimmed = safeText(raw).trim();
    if (!trimmed) return "";
    try {
      const u = new URL(trimmed);
      if (u.protocol !== "https:") return null;
      const h = u.hostname.toLowerCase();
      if (!allowedHosts.some((d) => h === d || h.endsWith("." + d))) return null;
      return u.toString();
    } catch (_) {
      return null;
    }
  }

  function getSavedReactionsText() {
    const list = [];
    try {
      const rows = document.querySelectorAll("#notebook-list .info-row");
      rows.forEach((row) => {
        const strong = row.querySelector("strong");
        const span = row.querySelector("span");
        if (strong) {
          list.push(`- **${safeText(strong.textContent).trim()}** (${safeText(span ? span.textContent : "Reaction").trim()})`);
        }
      });
    } catch (_) {}
    return list;
  }

  function buildMarkdownExport() {
    const notes = loadNotes();
    const reactions = getSavedReactionsText();
    const lines = [
      "# KHATU UNIVERSAL — Study Lab Notebook",
      `Exported: ${new Date().toLocaleString()}`,
      ""
    ];
    lines.push("## My Study Notes");
    if (!notes.length) {
      lines.push("_No custom notes yet._");
    } else {
      notes.forEach((n) => {
        lines.push(`### ${safeText(n.title || "Untitled Note")}`);
        if (n.updatedAt) lines.push(`*Updated: ${new Date(n.updatedAt).toLocaleString()}*`);
        lines.push("");
        lines.push(safeText(n.body));
        lines.push("");
      });
    }
    lines.push("");
    lines.push("## Saved Chemistry Reactions");
    if (!reactions.length) {
      lines.push("_No saved reactions yet._");
    } else {
      lines.push(...reactions);
    }
    lines.push("");
    return lines.join("\n");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }

  function formatTime(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    } catch (_) {
      return "";
    }
  }

  function renderNotes() {
    const listEl = document.getElementById("ku-nb-notes-list");
    const countEl = document.getElementById("ku-nb-count");
    const searchEl = document.getElementById("ku-nb-search");
    if (!listEl) return;

    const all = loadNotes();
    if (countEl) countEl.textContent = String(all.length);

    const q = safeText(searchEl ? searchEl.value : "").trim().toLowerCase();
    const filtered = q
      ? all.filter((n) => (safeText(n.title) + " " + safeText(n.body)).toLowerCase().includes(q))
      : all;

    if (!filtered.length) {
      listEl.innerHTML = `<div style="padding:14px;border-radius:12px;border:1px dashed var(--ku-ice-border-strong);color:var(--ku-ice-muted);font-size:0.85rem;">${q ? "No notes match your search." : "No custom study notes yet. Write your first note above and click Save Note."}</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (n) => `<div class="ku-nb-note-card" data-note-id="${escHtml(n.id)}">
          <div class="ku-nb-note-head">
            <div>
              <div class="ku-nb-note-title">${escHtml(n.title || "Untitled Note")}</div>
              <div class="ku-nb-note-meta">Saved ${escHtml(formatTime(n.updatedAt || n.createdAt))}</div>
            </div>
            <div class="ku-nb-note-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-nb-copy="${escHtml(n.id)}">Copy</button>
              <button type="button" class="btn btn-ghost btn-sm" data-nb-edit="${escHtml(n.id)}">Edit</button>
              <button type="button" class="btn btn-ghost btn-sm" data-nb-del="${escHtml(n.id)}">Delete</button>
            </div>
          </div>
          <p class="ku-nb-note-body">${escHtml(n.body)}</p>
        </div>`
      )
      .join("");

    listEl.querySelectorAll("[data-nb-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-nb-copy");
        const found = loadNotes().find((x) => x.id === id);
        if (!found) return;
        try {
          await copyText(`${found.title}\n\n${found.body}`);
          notify("Note copied!");
        } catch (_) {
          notify("Copy blocked by browser.");
        }
      });
    });

    listEl.querySelectorAll("[data-nb-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-nb-edit");
        const found = loadNotes().find((x) => x.id === id);
        if (!found) return;
        editingId = found.id;
        const ti = document.getElementById("ku-nb-title");
        const bi = document.getElementById("ku-nb-body");
        const sb = document.getElementById("ku-nb-save-btn");
        const cb = document.getElementById("ku-nb-cancel-edit");
        if (ti) ti.value = found.title || "";
        if (bi) bi.value = found.body || "";
        if (sb) sb.textContent = "Update Note";
        if (cb) cb.classList.remove("hidden");
        if (ti) ti.focus();
      });
    });

    listEl.querySelectorAll("[data-nb-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-nb-del");
        const next = loadNotes().filter((x) => x.id !== id);
        saveNotes(next);
        if (editingId === id) resetComposer();
        renderNotes();
        notify("Note deleted.");
      });
    });
  }

  function resetComposer() {
    editingId = null;
    const ti = document.getElementById("ku-nb-title");
    const bi = document.getElementById("ku-nb-body");
    const sb = document.getElementById("ku-nb-save-btn");
    const cb = document.getElementById("ku-nb-cancel-edit");
    if (ti) ti.value = "";
    if (bi) bi.value = "";
    if (sb) sb.textContent = "Save Note";
    if (cb) cb.classList.add("hidden");
  }

  function hydrateLinks() {
    const links = loadJson(LINKS_KEY, {});
    const nlmInput = document.getElementById("ku-nlm-url");
    const nlmOpen = document.getElementById("ku-nlm-open");
    const nlmStatus = document.getElementById("ku-nlm-status");
    const gemInput = document.getElementById("ku-gem-url");
    const gemOpen = document.getElementById("ku-gem-open");
    const gemStatus = document.getElementById("ku-gem-status");

    const nlmUrl = safeText(links.notebooklm || "");
    const gemUrl = safeText(links.gemini || "");

    if (nlmInput) nlmInput.value = nlmUrl;
    if (nlmOpen) nlmOpen.href = nlmUrl || DEFAULT_NLM;
    if (nlmStatus) nlmStatus.textContent = nlmUrl ? "Linked ✓" : "Not Linked";

    if (gemInput) gemInput.value = gemUrl;
    if (gemOpen) gemOpen.href = gemUrl || DEFAULT_GEM;
    if (gemStatus) gemStatus.textContent = gemUrl ? "Linked ✓" : "Not Linked";
  }

  function init() {
    const saveBtn = document.getElementById("ku-nb-save-btn");
    if (!saveBtn) return;

    saveBtn.addEventListener("click", () => {
      const ti = document.getElementById("ku-nb-title");
      const bi = document.getElementById("ku-nb-body");
      const title = safeText(ti ? ti.value : "").trim() || "Study Note";
      const body = safeText(bi ? bi.value : "").trim();
      if (!body) {
        notify("Write something in your note first.");
        return;
      }
      const notes = loadNotes();
      const now = Date.now();
      if (editingId) {
        const idx = notes.findIndex((n) => n.id === editingId);
        if (idx >= 0) {
          notes[idx] = { ...notes[idx], title, body, updatedAt: now };
        }
        saveNotes(notes);
        resetComposer();
        renderNotes();
        notify("Note updated!");
      } else {
        notes.unshift({
          id: "nb_" + now + "_" + Math.random().toString(36).slice(2, 7),
          title,
          body,
          createdAt: now,
          updatedAt: now
        });
        saveNotes(notes);
        resetComposer();
        renderNotes();
        notify("Note saved!");
      }
    });

    document.getElementById("ku-nb-cancel-edit")?.addEventListener("click", resetComposer);
    document.getElementById("ku-nb-search")?.addEventListener("input", renderNotes);

    document.getElementById("ku-nb-export-md")?.addEventListener("click", () => {
      downloadFile("khatu-study-lab-notebook.md", buildMarkdownExport(), "text/markdown;charset=utf-8");
      notify("Exported .md notebook!");
    });

    // NotebookLM controls
    document.getElementById("ku-nlm-save")?.addEventListener("click", () => {
      const inp = document.getElementById("ku-nlm-url");
      const checked = validateGoogleAiUrl(inp ? inp.value : "", ["notebooklm.google.com"], DEFAULT_NLM);
      if (checked === null) {
        notify("Enter a valid https://notebooklm.google.com URL.");
        return;
      }
      const links = loadJson(LINKS_KEY, {});
      links.notebooklm = checked;
      saveJson(LINKS_KEY, links);
      hydrateLinks();
      notify(checked ? "NotebookLM link saved!" : "NotebookLM link cleared.");
    });

    document.getElementById("ku-nlm-copy")?.addEventListener("click", async () => {
      try {
        await copyText(buildMarkdownExport());
        notify("Notes copied — paste as a source in NotebookLM!");
      } catch (_) {
        notify("Copy blocked by browser.");
      }
    });

    document.getElementById("ku-nlm-download")?.addEventListener("click", () => {
      downloadFile("khatu-study-lab-notebooklm-source.md", buildMarkdownExport(), "text/markdown;charset=utf-8");
      notify("Downloaded .md source for NotebookLM!");
    });

    // Gemini App controls
    document.getElementById("ku-gem-save")?.addEventListener("click", () => {
      const inp = document.getElementById("ku-gem-url");
      const checked = validateGoogleAiUrl(inp ? inp.value : "", ["gemini.google.com"], DEFAULT_GEM);
      if (checked === null) {
        notify("Enter a valid https://gemini.google.com URL.");
        return;
      }
      const links = loadJson(LINKS_KEY, {});
      links.gemini = checked;
      saveJson(LINKS_KEY, links);
      hydrateLinks();
      notify(checked ? "Gemini App link saved!" : "Gemini App link cleared.");
    });

    document.getElementById("ku-gem-copy-open")?.addEventListener("click", async () => {
      const links = loadJson(LINKS_KEY, {});
      const target = links.gemini || DEFAULT_GEM;
      try {
        await copyText("Summarize and quiz me on these KHATU UNIVERSAL Study Lab notes:\n\n" + buildMarkdownExport());
        notify("Notes copied — opening Gemini App!");
      } catch (_) {
        notify("Opening Gemini App...");
      }
      window.open(target, "_blank", "noopener,noreferrer");
    });

    document.getElementById("ku-gem-open-agent")?.addEventListener("click", () => {
      const win = document.getElementById("ku-agent-window");
      if (win) win.classList.add("open");
      else if (typeof window.goToPage === "function") window.goToPage("coder");
    });

    // Re-render when switching to Notebook tab
    document.querySelectorAll('[data-labtab="notebook"]').forEach((b) => {
      b.addEventListener("click", () => {
        renderNotes();
        hydrateLinks();
      });
    });

    // Customer Support quick-topic chips & Open AI Support trigger
    document.querySelectorAll("[data-sup-topic]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const topic = chip.getAttribute("data-sup-topic");
        const sel = document.getElementById("cf-topic");
        const msg = document.getElementById("cf-msg");
        if (sel && topic) {
          sel.value = topic;
        }
        if (msg) {
          msg.focus();
          msg.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        if (typeof window.showToast === "function") window.showToast("Topic selected: " + topic);
      });
    });
    document.getElementById("ku-sup-open-ai")?.addEventListener("click", () => {
      const panel = document.getElementById("ai-panel");
      const fab = document.getElementById("ai-fab");
      if (panel && panel.classList.contains("hidden")) {
        if (fab && !fab.classList.contains("hidden")) fab.click();
        else panel.classList.remove("hidden");
      }
      document.getElementById("ai-input")?.focus();
    });

    renderNotes();
    hydrateLinks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
