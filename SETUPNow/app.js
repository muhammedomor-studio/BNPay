/* BNPay SETUPNow Interactive Script */
(function () {
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // Copy helper
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || 'কপি করা হয়েছে ✓');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg || 'কপি করা হয়েছে ✓');
    }
  }

  // Code block copy buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const block = btn.closest('.code-block');
      const code = block ? block.querySelector('pre')?.innerText || '' : '';
      if (code) copyText(code, 'কোড কপি করা হয়েছে ✓');
    });
  });

  // Inline secret/value copy buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy') || '';
      if (val) copyText(val, `${val} কপি হয়েছে ✓`);
    });
  });

  // Mobile sidebar toggle
  const menuBtn = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebarNav');
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
    sidebar.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => sidebar.classList.remove('open'));
    });
  }

  // Reading progress + TOC ScrollSpy
  const progressBar = document.getElementById('progressBar');
  const tocLinks = Array.from(document.querySelectorAll('.toc a'));
  const sections = tocLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;

    const offset = window.scrollY + 130;
    let activeId = sections[0]?.id || '';
    for (const sec of sections) {
      if (sec.offsetTop <= offset) activeId = sec.id;
    }
    tocLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Interactive code tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.getAttribute('data-tab-group');
      const target = btn.getAttribute('data-tab-target');
      document.querySelectorAll(`.tab-btn[data-tab-group="${group}"]`).forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      document.querySelectorAll(`.tab-panel[data-tab-group="${group}"]`).forEach((p) => {
        p.classList.toggle('active', p.id === target);
      });
    });
  });

  // FAQ Accordion
  document.querySelectorAll('.faq-q').forEach((q) => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open', !isOpen);
      const icon = q.querySelector('.faq-icon');
      if (icon) icon.textContent = isOpen ? '+' : '−';
    });
  });

  // Persistent Setup Checklist
  const STORAGE_KEY = 'bnpay_setupnow_checklist_v1';
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch {
    saved = {};
  }
  const checkboxes = Array.from(document.querySelectorAll('.check-item input[type="checkbox"]'));
  const checkText = document.getElementById('checkProgressText');
  const checkFill = document.getElementById('checkProgressFill');
  const resetBtn = document.getElementById('resetChecklist');

  function updateChecklistUi() {
    let doneCount = 0;
    checkboxes.forEach((cb) => {
      const item = cb.closest('.check-item');
      if (cb.checked) doneCount++;
      if (item) item.classList.toggle('done', cb.checked);
    });
    const total = checkboxes.length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    if (checkText) checkText.textContent = `${doneCount} / ${total} ধাপ সম্পন্ন (${pct}%)`;
    if (checkFill) checkFill.style.width = `${pct}%`;
  }

  checkboxes.forEach((cb) => {
    const id = cb.getAttribute('data-check-id');
    if (id && saved[id]) cb.checked = true;
    cb.addEventListener('change', () => {
      if (id) {
        saved[id] = cb.checked;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        } catch {
          // ignore storage errors
        }
      }
      updateChecklistUi();
    });
  });
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      saved = {};
      checkboxes.forEach((cb) => (cb.checked = false));
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      updateChecklistUi();
      showToast('চেকলিস্ট রিসেট হয়েছে');
    });
  }
  updateChecklistUi();
})();
