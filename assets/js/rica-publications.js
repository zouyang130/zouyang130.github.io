const controls = document.querySelector('[data-publication-filters]');
if (controls) {
  const groups = [...document.querySelectorAll('[data-year-group]')].map(group => ({
    group, entries: [...group.querySelectorAll('[data-publication]')]
  }));
  const normalize = value => value.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase();
  for (const {entries} of groups) {
    for (const entry of entries) entry.searchText = normalize(entry.dataset.search);
  }
  const fields = controls.elements;
  const count = document.querySelector('[data-publication-count]');
  const empty = document.querySelector('[data-publication-empty]');
  function filter() {
    const terms = normalize(fields.q.value).trim().split(/\s+/).filter(Boolean);
    const {value: year} = fields.year;
    const {value: type} = fields.type;
    let total = 0;
    for (const {group, entries} of groups) {
      let visible = 0;
      for (const entry of entries) {
        const match = (!year || year === entry.dataset.year) &&
          (!type || type === entry.dataset.type) &&
          terms.every(term => entry.searchText.includes(term));
        entry.hidden = !match;
        if (match) visible++;
      }
      group.hidden = visible === 0;
      total += visible;
    }
    count.textContent = (terms.length || year || type) ? `${total} publication${total === 1 ? '' : 's'}` : '';
    empty.hidden = total !== 0;
  }
  controls.addEventListener('input', filter);
  controls.addEventListener('change', filter);
  controls.addEventListener('reset', () => requestAnimationFrame(filter));
  controls.addEventListener('submit', event => event.preventDefault());
  controls.hidden = false;
  filter();
}
