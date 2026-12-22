const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#primary-navigation');
const mobile = matchMedia('(max-width: 1060px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
  navigation.toggleAttribute('data-open', open);
}

function syncMenu() {
  menu.hidden = !mobile.matches;
  navigation.toggleAttribute('data-enhanced', mobile.matches);
  setMenu(false);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a') && mobile.matches) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.hasAttribute('data-open')) {
    setMenu(false);
    menu.focus();
  }
});
mobile.addEventListener('change', syncMenu);
syncMenu();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const heroVideo = document.querySelector('#hero-video');
const heroControl = document.querySelector('.hero-control');

function playHero() {
  if (!heroVideo.getAttribute('src')) heroVideo.src = heroVideo.dataset.src;
  heroVideo.play().catch(syncHeroControl);
}

function syncHeroControl() {
  heroControl.textContent = heroVideo.paused ? 'Play background video' : 'Pause background video';
}

heroVideo.addEventListener('playing', () => {
  heroVideo.classList.add('is-playing');
  syncHeroControl();
});
heroVideo.addEventListener('pause', syncHeroControl);
heroVideo.addEventListener('error', () => {
  heroVideo.classList.remove('is-playing');
  heroControl.hidden = true;
});
heroControl.addEventListener('click', () => {
  if (heroVideo.paused) playHero();
  else heroVideo.pause();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) heroVideo.pause();
});
heroControl.hidden = false;
if (!reducedMotion.matches && !navigator.connection?.saveData) playHero();

const dialog = document.querySelector('#media-dialog');
const mediaTitle = dialog.querySelector('#media-title');
const dialogVideo = dialog.querySelector('video');
const dialogImage = dialog.querySelector('img');
let opener;
let resumeHero = false;

document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-film], [data-photo]');
  if (!link || typeof dialog.showModal !== 'function' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  opener = link;
  resumeHero = !heroVideo.paused;
  heroVideo.pause();
  const isFilm = Boolean(link.dataset.film);
  mediaTitle.textContent = link.dataset.film || link.dataset.photo;
  dialogVideo.hidden = !isFilm;
  dialogImage.hidden = isFilm;
  if (isFilm) {
    dialogVideo.poster = link.dataset.poster;
    dialogVideo.src = link.href;
    dialogVideo.setAttribute('aria-label', mediaTitle.textContent);
  } else {
    dialogImage.src = link.href;
    dialogImage.alt = link.querySelector('img').alt;
  }
  dialog.showModal();
  if (isFilm && !reducedMotion.matches) dialogVideo.play().catch(() => {});
});

dialog.addEventListener('close', () => {
  dialogVideo.pause();
  dialogVideo.removeAttribute('src');
  dialogVideo.load();
  dialogImage.removeAttribute('src');
  if (resumeHero && !reducedMotion.matches) playHero();
  opener?.focus();
});

const form = document.querySelector('#inquiry-form');
const arrival = form.elements.arrival;
const departure = form.elements.departure;
const resortTime = 'Asia/Manila';
const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: resortTime, year: 'numeric', month: '2-digit', day: '2-digit',
});
const guestDate = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric',
});

function nextDay(date) {
  const next = new Date(date + 'T00:00:00Z');
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

function updateDateLimits() {
  const parts = Object.fromEntries(dayFormat.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  arrival.min = [parts.year, parts.month, parts.day].join('-');
  departure.min = nextDay(arrival.value || arrival.min);
}

updateDateLimits();
arrival.addEventListener('input', () => {
  updateDateLimits();
  if (departure.value && departure.value < departure.min) departure.value = '';
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateDateLimits();
  if (!form.reportValidity()) return;

  const formatDate = (date) => guestDate.format(new Date(date + 'T00:00:00Z'));
  const guests = form.elements.guests.value;
  const message = [
    'Hi Seascape Beach Resort! I’d like to ask about room availability and rates.',
    '',
    'Check-in: ' + formatDate(arrival.value),
    'Check-out: ' + formatDate(departure.value),
    'Guests: ' + guests,
  ].join('\n');
  window.location.assign('https://wa.me/639064456259?text=' + encodeURIComponent(message));
});
