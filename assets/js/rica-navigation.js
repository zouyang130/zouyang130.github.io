(() => {
  const indexURL = document.currentScript.dataset.searchIndex;
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const key = "wc-color-theme";
  let selected = "auto";
  try {
    const value = localStorage.getItem(key);
    if (value === "light" || value === "dark") selected = value;
  } catch {}
  function apply() {
    const dark = selected === "dark" || (selected === "auto" && system.matches);
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
  }
  apply();
  system.addEventListener("change", () => { if (selected === "auto") apply(); });
  const slot = document.querySelector("header nav.navbar > .ml-auto");
  if (!slot) return;
  slot.insertAdjacentHTML("beforeend", '<button type="button" class="rica-nav-icon" title="Search" aria-label="Search site" aria-haspopup="dialog" aria-controls="rica-site-search" data-rica-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button><details class="rica-appearance"><summary class="rica-nav-icon" aria-label="Display mode" title="Display mode"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 14A8.7 8.7 0 0 1 10 3.4 8.8 8.8 0 1 0 20.6 14Z"/></svg></summary><fieldset><legend>Display mode</legend><label><input type="radio" name="rica-mode" value="light"> Light</label><label><input type="radio" name="rica-mode" value="dark"> Dark</label><label><input type="radio" name="rica-mode" value="auto"> Auto</label></fieldset></details>');
  const appearance = slot.querySelector(".rica-appearance");
  const summary = appearance.querySelector("summary");
  for (const radio of appearance.querySelectorAll("input")) radio.checked = radio.value === selected;
  appearance.addEventListener("change", event => {
    selected = event.target.value;
    try {
      if (selected === "auto") localStorage.removeItem(key);
      else localStorage.setItem(key, selected);
    } catch {}
    apply();
  });
  document.addEventListener("click", event => { if (!appearance.contains(event.target)) appearance.open = false; });
  appearance.addEventListener("keydown", event => {
    if (event.key === "Escape" && appearance.open) {
      appearance.open = false;
      summary.focus();
    }
  });

  const trigger = slot.querySelector("[data-rica-search]");
  document.body.insertAdjacentHTML("beforeend", '<dialog id="rica-site-search" aria-labelledby="rica-search-title"><div class="rica-search-head"><h2 id="rica-search-title">Search site</h2><button type="button" aria-label="Close search" title="Close search">×</button></div><label class="sr-only" for="rica-search-input">Search the website</label><input type="search" id="rica-search-input" placeholder="Search research, publications, people and news…" autocomplete="off"><p class="rica-search-status" role="status"></p><ul class="rica-search-results"></ul></dialog>');
  const dialog = document.getElementById("rica-site-search");
  const query = dialog.querySelector("input");
  const results = dialog.querySelector("ul");
  const status = dialog.querySelector("[role=status]");
  let index;
  let token = 0;
  const normalize = text => String(text || "").normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase();
  async function search() {
    const run = ++token;
    const phrase = normalize(query.value.trim());
    const words = phrase.match(/[\p{L}\p{N}]+/gu) || [];
    results.replaceChildren();
    if (!words.length) {
      status.textContent = "Enter a name, topic or publication title.";
      return;
    }
    status.textContent = "Searching…";
    try {
      index ||= fetch(indexURL).then(response => {
        if (!response.ok) throw new Error("Search index unavailable");
        return response.json();
      }).then(entries => entries.map(item => ({ item, title: normalize(item.title), meta: normalize([item.type, item.blurb].join(" ")), terms: normalize(item.terms) }))).catch(error => { index = null; throw error; });
      const entries = await index;
      if (run !== token) return;
      const matches = entries.map(entry => {
        let score = entry.title.includes(phrase) ? 24 : 0;
        for (const word of words) {
          if (entry.title.includes(word)) score += 8;
          else if (entry.meta.includes(word)) score += 4;
          else if (entry.terms.includes(word)) score += 1;
          else return null;
        }
        return { item: entry.item, score };
      }).filter(Boolean).sort((a, b) => b.score - a.score);
      status.textContent = matches.length ? (matches.length > 16 ? "Top 16 of " : "") + matches.length + (matches.length === 1 ? " result." : " results.") : "No matching pages or publications.";
      for (const { item } of matches.slice(0, 16)) {
        const row = document.createElement("li");
        const a = document.createElement("a");
        a.href = item.url;
        a.textContent = item.title;
        const description = document.createElement("p");
        description.textContent = [item.type, item.blurb].filter(Boolean).join(" · ");
        row.append(a, description);
        results.append(row);
      }
    } catch {
      if (run === token) status.textContent = "Search could not load. Try again.";
    }
  }
  trigger.addEventListener("click", () => {
    appearance.open = false;
    dialog.showModal();
    query.focus();
    search();
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => trigger.focus());
  dialog.addEventListener("click", event => {
    const link = event.target.closest(".rica-search-results a");
    if (!link) return;
    event.stopPropagation();
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.close();
    window.location.assign(link.href);
  });
  query.addEventListener("input", search);
})();
