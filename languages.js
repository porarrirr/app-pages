// The same links describe the available translations to readers and search engines.
(() => {
  const links = document.querySelectorAll('link[rel="alternate"][hreflang][title]');
  for (const picker of document.querySelectorAll('select[data-languages]')) {
    for (const link of links) {
      const current = link.hreflang === document.documentElement.lang;
      const option = new Option(link.title, link.getAttribute('href'), current, current);
      option.lang = link.hreflang;
      option.dir = 'auto';
      picker.add(option);
    }
    picker.addEventListener('change', () => {
      const target = new URL(picker.value, location.href);
      target.hash = location.hash;
      location.assign(target);
    });
    // Browsers can restore the previous selection when navigating back.
    addEventListener('pageshow', () => {
      picker.value = picker.querySelector('option[selected]').value;
    });
    picker.hidden = false;
  }
})();
