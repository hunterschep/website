// Sun navigation: scrolling moves the sun along its path, from midnight (0) through noon (.5) to midnight (1).
const HOURS = [0, 0.25, 0.5, 0.74, 0.86, 1];
const sun = document.querySelector('.sun');
const dot = sun.querySelector('circle');
const links = [...sun.querySelectorAll('ol a')];
const headings = links.map((link) => document.querySelector(link.hash));
const x = (hour) => hour * 280;
const y = (hour) => 28 + 22 * Math.cos(2 * Math.PI * hour);

sun.querySelector('path').setAttribute('d', 'M' + Array.from({ length: 71 }, (_, i) => `${x(i / 70)} ${y(i / 70)}`).join('L'));
links.forEach((link, i) => { link.style.left = `${16 + x(HOURS[i])}px`; });

function moveSun() {
  const middle = innerHeight / 2;
  const tops = headings.map((heading) => heading.getBoundingClientRect().top - middle);
  const current = Math.max(0, tops.findLastIndex((top) => top <= 0));
  const last = current === headings.length - 1;
  const span = last ? 1 : tops[current + 1] - tops[current];
  const progress = last ? 0 : Math.min(1, Math.max(0, -tops[current] / span));
  const hour = HOURS[current] + (last ? 0 : (HOURS[current + 1] - HOURS[current]) * progress);
  dot.setAttribute('cx', x(hour));
  dot.setAttribute('cy', y(hour));
  sun.classList.toggle('is-up', y(hour) <= 28.5);
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let queued = false;
function queueMove() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; moveSun(); });
}
addEventListener('scroll', queueMove, { passive: true });
addEventListener('resize', queueMove);
moveSun();

// Viewer
const viewer = document.querySelector('.viewer');
const picture = viewer.querySelector('img');
const caption = viewer.querySelector('p');
const photos = [...document.querySelectorAll('[data-photo]')];
let index = 0;

function show(next) {
  index = (next + photos.length) % photos.length;
  const thumb = photos[index].querySelector('img');
  picture.src = photos[index].href;
  picture.alt = thumb.alt;
  picture.style.background = `center / contain no-repeat url("${thumb.currentSrc || thumb.src}")`;
  caption.textContent = photos[index].getAttribute('aria-label').replace('Enlarge: ', '');
}

photos.forEach((photo, i) => photo.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  show(i);
  viewer.showModal();
}));
viewer.addEventListener('click', (event) => {
  const { step, close } = event.target.dataset;
  if (step) show(index + Number(step));
  else if (close !== undefined || event.target === viewer || event.target === picture) viewer.close();
});
viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') show(index + 1);
  if (event.key === 'ArrowLeft') show(index - 1);
});
viewer.addEventListener('close', () => {
  picture.removeAttribute('src');
  photos[index].focus({ preventScroll: true });
  photos[index].scrollIntoView({ block: 'nearest', behavior: 'instant' });
});
