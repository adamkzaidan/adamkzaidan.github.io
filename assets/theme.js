(() => {
  const root = document.documentElement;
  try {
    if (localStorage.getItem('az-theme') === 'light') root.dataset.theme = 'light';
  } catch {}
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('#theme');
    const update = () => {
      const light = root.dataset.theme === 'light';
      button.textContent = light ? 'Dark mode' : 'Light mode';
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
