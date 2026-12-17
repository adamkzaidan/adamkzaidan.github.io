import { initialK, orbits } from './orbits.mjs';

const figure = document.querySelector('#standard-map');
const canvas = figure.querySelector('canvas');
const stage = figure.querySelector('.plot');
const ctx = canvas.getContext('2d');
const controls = figure.querySelector('.controls');
const slider = figure.querySelector('input');
const value = figure.querySelector('output');
const button = figure.querySelector('button');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let running = false;
let frame = 0;
let timer = 0;
let direction = 1;
let painted = '';

function draw() {
  frame = 0;
  if (!visible || document.hidden) return;
  const width = Math.round(stage.clientWidth * Math.min(devicePixelRatio, 2));
  const height = Math.round(stage.clientHeight * Math.min(devicePixelRatio, 2));
  const k = slider.valueAsNumber;
  const theme = document.documentElement.dataset.theme;
  const key = [width, height, k, theme].join('/');
  if (!width || !height || key === painted) return;

  canvas.width = width;
  canvas.height = height;
  const colors = theme === 'light'
    ? ['rgba(19,99,90,.42)', 'rgba(31,82,115,.42)', 'rgba(50,105,82,.42)']
    : ['rgba(118,198,191,.50)', 'rgba(116,156,191,.52)', 'rgba(173,201,165,.49)'];
  const dot = Math.max(1, Math.min(1.45, width / 560));
  const points = [new Path2D(), new Path2D(), new Path2D()];
  orbits(k, (x, y, layer) => points[layer].rect(
    Math.min(width - dot, x * width), Math.min(height - dot, y * height), dot, dot
  ));
  // A single fill per layer keeps dense chaotic regions legible.
  points.forEach((path, index) => {
    ctx.fillStyle = colors[index];
    ctx.fill(path);
  });
  painted = key;
  canvas.setAttribute('aria-label', 'Standard-map phase portrait at K = ' + k.toFixed(2) + '. Horizontal axis x, vertical axis p.');
  canvas.hidden = false;
  figure.querySelector('.fallback').hidden = true;
  figure.querySelector('.static-k').hidden = true;
  controls.hidden = false;
}

function schedule() {
  if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
}

function setRunning(next) {
  running = next;
  button.textContent = next ? 'Pause' : 'Play';
  button.setAttribute('aria-label', button.textContent + ' sweep of K');
  button.classList.toggle('playing', next);
  clearInterval(timer);
  if (!running || !visible || document.hidden) return;
  timer = setInterval(() => {
    const step = Math.round(slider.valueAsNumber * 20);
    if (step >= 120) direction = -1;
    if (step <= 0) direction = 1;
    slider.value = String((step + direction) / 20);
    update();
  }, 190);
}

function update() {
  value.value = slider.valueAsNumber.toFixed(2);
  schedule();
}

if (ctx && 'IntersectionObserver' in window && 'ResizeObserver' in window && 'Path2D' in window) {
  slider.value = String(initialK);
  slider.addEventListener('input', () => {
    setRunning(false);
    update();
  });
  button.addEventListener('click', () => setRunning(!running));
  motion.addEventListener('change', event => {
    if (event.matches) setRunning(false);
  });
  document.addEventListener('visibilitychange', () => {
    setRunning(running);
    schedule();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    setRunning(running);
    schedule();
  }).observe(stage);
  new ResizeObserver(schedule).observe(stage);
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });
}
