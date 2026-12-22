const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#primary-navigation');
const mobile = matchMedia('(max-width: 800px)');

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

const video = document.querySelector('#coast-video');
const videoControl = document.querySelector('.video-control');
const videoLabel = videoControl.querySelector('.video-label');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function syncPlayback() {
  videoControl.classList.toggle('is-paused', video.paused);
  videoLabel.textContent = video.paused ? 'Play video' : 'Pause video';
}

function playCoast() {
  if (!video.getAttribute('src')) video.src = video.dataset.src;
  video.play().catch(() => syncPlayback());
}

video.addEventListener('playing', () => {
  video.classList.add('is-playing');
  syncPlayback();
});
video.addEventListener('pause', syncPlayback);
video.addEventListener('error', () => {
  video.classList.remove('is-playing');
  videoControl.hidden = true;
});
videoControl.addEventListener('click', () => {
  if (video.paused) playCoast();
  else video.pause();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) video.pause();
});

videoControl.hidden = false;
syncPlayback();
if (!reducedMotion.matches && !navigator.connection?.saveData) {
  if (document.readyState === 'complete') playCoast();
  else window.addEventListener('load', () => {
    if (!reducedMotion.matches && !video.getAttribute('src')) playCoast();
  }, { once: true });
}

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
