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
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadVideo(); }
    });
  }

  // دکمه بازگشت به بالا (خودکار ساخته می‌شود)
  if (!document.querySelector('.back-top')) {
    const btn = document.createElement('button');
    btn.className = 'back-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'بازگشت به بالای صفحه');
    btn.innerHTML = '↑';
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);

    const onScroll = () => btn.classList.toggle('show', window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // اشتراک‌گذاری بومی (Web Share API) — روی دکمه‌های data-share
  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const data = {
        title: document.title,
        text: btn.dataset.share || document.title,
        url: location.href
      };
      if (navigator.share) {
        try { await navigator.share(data); } catch (_) {}
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(location.href);
        btn.textContent = 'لینک کپی شد ✓';
        setTimeout(() => (btn.textContent = 'اشتراک‌گذاری'), 1800);
      }
    });
  });
});
