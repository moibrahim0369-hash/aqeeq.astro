(() => {
  // Keep the relationship selector in view while the visitor compares the options.
  document.addEventListener('click', event => {
    const option = event.target.closest?.('#lpcompat #cpm-modes [data-cpm]');
    if (!option) return;
    const select = document.querySelector('#lpcompat #syn-type');
    if (!select) return;

    event.stopPropagation();
    select.value = option.dataset.cpm;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, true);
})();
