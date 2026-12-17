(() => {
  const root = document.documentElement;
  try {
    if (localStorage.getItem('az-theme') === 'light') root.dataset.theme = 'light';
  } catch {}
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('#theme');
    const update = () => {
      const light = root.dataset.theme === 'light';
      const label = light ? 'Dark mode' : 'Light mode';
      button.querySelector('span').textContent = label;
      button.setAttribute('aria-label', 'Switch to ' + label.toLowerCase());
      button.title = button.getAttribute('aria-label');
    };
    update();
    button.hidden = false;
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('az-theme', root.dataset.theme); } catch {}
      update();
    });
  });
})();
