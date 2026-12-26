/* ═══════════════════════════════════════════════════════════
   PDF Loader — خواندن pdfs.json از همان دامنه (سریع و بدون فیلتر)
   ═══════════════════════════════════════════════════════════ */
(async function () {
  const containers = document.querySelectorAll('[data-pdf-container]');
  if (!containers.length) return;

  let manifest = null;
  try {
    const res = await fetch('pdfs.json?v=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    manifest = await res.json();
  } catch (err) {
    console.error('[PDF Loader] manifest error:', err);
    containers.forEach((el) => {
      el.innerHTML =
        '<div class="state-error">لیست جزوات بارگذاری نشد. لطفاً صفحه را رفرش کنید یا چند لحظه بعد دوباره تلاش کنید.</div>';
    });
    return;
  }

  containers.forEach((el) => {
    const grade = el.dataset.pdfContainer;
    const data = manifest.grades && manifest.grades[grade];

    if (!data || !Array.isArray(data.modules) || data.modules.length === 0) {
      el.innerHTML =
        '<div class="state-empty">هنوز جزوه‌ای برای این پایه آپلود نشده است. به‌زودی اضافه می‌شود.</div>';
      return;
    }

    let html = '';
    let total = 0;

    data.modules.forEach((mod) => {
      const items = Array.isArray(mod.items) ? mod.items : [];
      if (!items.length) return;
      total += items.length;

      html += `
        <div class="module-block">
          <div class="module-title">
            <h2>${mod.title || ('پودمان ' + mod.id)}</h2>
            <span class="module-count">${items.length} جزوه</span>
          </div>
          <div class="pdf-list">
      `;

      items.forEach((item) => {
        const file = item.file || '#';
        const title = item.title || file.split('/').pop().replace(/\.pdf(\?.*)?$/i, '');
        html += `
            <a class="pdf-row" href="${file}" target="_blank" rel="noopener noreferrer">
              <span class="pdf-icon">PDF</span>
              <span class="pdf-info">
                <strong>${title}</strong>
                <small>${mod.title || ('پودمان ' + mod.id)} · فرمت PDF</small>
              </span>
              <span class="pdf-download">مشاهده / دانلود</span>
            </a>
        `;
      });

      html += `</div></div>`;
    });

    el.innerHTML = total
      ? html
      : '<div class="state-empty">هنوز جزوه‌ای برای این پایه آپلود نشده است.</div>';
  });
})();
