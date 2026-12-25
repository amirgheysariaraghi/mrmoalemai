document.addEventListener('DOMContentLoaded', () => {
  // منوی موبایل
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // کلیک‌به‌پخش ویدیو آپارات
  const facade = document.getElementById('videoFacade');
  if (facade) {
    const loadVideo = () => {
      const src = facade.dataset.embed;
      if (!src) return;
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.allowFullscreen = true;
      iframe.setAttribute('allow', 'autoplay; fullscreen');
      iframe.setAttribute('title', 'ویدیوی معرفی آقا معلم هوشمند');
      facade.innerHTML = '';
      facade.appendChild(iframe);
      facade.style.cursor = 'default';
    };
    facade.addEventListener('click', loadVideo);
    facade.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        loadVideo();
      }
    });
  }
});
