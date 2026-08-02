const body = document.body;
const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || new URLSearchParams(window.location.search).has('static');

const setHeader = () => header.classList.toggle('scrolled', window.scrollY > 40);
setHeader();
window.addEventListener('scroll', setHeader, { passive: true });

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.querySelector('.sr-only').textContent = isOpen ? 'Menüyü aç' : 'Menüyü kapat';
  nav.classList.toggle('open', !isOpen);
  body.classList.toggle('menu-open', !isOpen);
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.querySelector('.sr-only').textContent = 'Menüyü aç';
    nav.classList.remove('open');
    body.classList.remove('menu-open');
  });
});

const revealElements = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((element) => element.classList.add('in-view'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  revealElements.forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 3, 2) * 90}ms`;
    revealObserver.observe(element);
  });
}

if (!reduceMotion) {
  const motif = document.querySelector('.motif-band');
  window.addEventListener('scroll', () => {
    const rect = motif.parentElement.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      motif.style.translate = `0 ${rect.top * -0.035}px`;
    }
  }, { passive: true });
}

const player = document.querySelector('[data-player]');
const playerMedia = player.querySelector('.player-media');
const playerTitle = player.querySelector('[data-player-title]');
const playerToggle = player.querySelector('.player-toggle');
const playerClose = player.querySelector('.player-close');
const playerProgress = player.querySelector('.player-progress');
const playerTime = player.querySelector('[data-player-time]');

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) return '00:00';
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
};

const syncPlayer = () => {
  const ratio = playerMedia.duration ? (playerMedia.currentTime / playerMedia.duration) * 100 : 0;
  playerProgress.value = ratio;
  playerTime.textContent = formatTime(playerMedia.currentTime);
};

document.querySelectorAll('[data-track]').forEach((button) => {
  button.addEventListener('click', async () => {
    playerTitle.textContent = button.dataset.track;
    player.classList.add('active');
    player.classList.remove('paused');
    player.setAttribute('aria-hidden', 'false');
    playerToggle.innerHTML = '<span aria-hidden="true">Ⅱ</span>';
    playerToggle.setAttribute('aria-label', 'Duraklat');
    try {
      playerMedia.currentTime = 0;
      await playerMedia.play();
    } catch {
      player.classList.add('paused');
      playerToggle.innerHTML = '<span aria-hidden="true">▶</span>';
      playerToggle.setAttribute('aria-label', 'Oynat');
    }
  });
});

playerToggle.addEventListener('click', async () => {
  if (playerMedia.paused) {
    await playerMedia.play();
  } else {
    playerMedia.pause();
  }
});

playerMedia.addEventListener('play', () => {
  player.classList.remove('paused');
  playerToggle.innerHTML = '<span aria-hidden="true">Ⅱ</span>';
  playerToggle.setAttribute('aria-label', 'Duraklat');
});

playerMedia.addEventListener('pause', () => {
  player.classList.add('paused');
  playerToggle.innerHTML = '<span aria-hidden="true">▶</span>';
  playerToggle.setAttribute('aria-label', 'Oynat');
});

playerMedia.addEventListener('timeupdate', syncPlayer);
playerProgress.addEventListener('input', () => {
  if (playerMedia.duration) playerMedia.currentTime = (Number(playerProgress.value) / 100) * playerMedia.duration;
});

playerClose.addEventListener('click', () => {
  playerMedia.pause();
  player.classList.remove('active');
  player.setAttribute('aria-hidden', 'true');
});

const lightbox = document.querySelector('[data-lightbox]');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('p');

document.querySelectorAll('[data-photo]').forEach((button) => {
  button.addEventListener('click', () => {
    const preview = button.querySelector('img');
    lightboxImage.src = button.dataset.photo;
    lightboxImage.alt = preview.alt;
    lightboxCaption.textContent = button.dataset.caption;
    lightbox.showModal();
    body.classList.add('modal-open');
  });
});

const closeDialog = (dialog) => {
  if (dialog.open) dialog.close();
  body.classList.remove('modal-open');
};

lightbox.querySelector('.modal-close').addEventListener('click', () => closeDialog(lightbox));
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeDialog(lightbox);
});

const videoModal = document.querySelector('[data-video-modal]');
const modalVideo = videoModal.querySelector('video');
document.querySelector('[data-video-open]').addEventListener('click', () => {
  if (!playerMedia.paused) playerMedia.pause();
  videoModal.showModal();
  body.classList.add('modal-open');
});

videoModal.querySelector('.modal-close').addEventListener('click', () => {
  modalVideo.pause();
  closeDialog(videoModal);
});

videoModal.addEventListener('click', (event) => {
  if (event.target === videoModal) {
    modalVideo.pause();
    closeDialog(videoModal);
  }
});

[lightbox, videoModal].forEach((dialog) => {
  dialog.addEventListener('close', () => body.classList.remove('modal-open'));
});
videoModal.addEventListener('close', () => modalVideo.pause());

const contactForm = document.querySelector('#contact-form');
const formStatus = contactForm.querySelector('.form-status');
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(contactForm);
  const subject = encodeURIComponent(`[${data.get('subject')}] TürkoDisko web sitesi iletişim`);
  const bodyText = encodeURIComponent(`Ad / Kurum: ${data.get('name')}\nE-posta: ${data.get('email')}\n\n${data.get('message')}`);
  const recipient = data.get('subject') === 'Konser / Festival'
    ? 'booking@heimproduction.com'
    : 'turkodisko.info@gmail.com';
  formStatus.textContent = 'E-posta uygulaman açılıyor…';
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${bodyText}`;
});

document.querySelector('[data-year]').textContent = new Date().getFullYear();
