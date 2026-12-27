// Full-window viewer. Without JavaScript, each photo links to its largest file.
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
  caption.textContent = photos[index].closest('figure').querySelector('figcaption').textContent;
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
