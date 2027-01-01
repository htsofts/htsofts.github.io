(() => {
  'use strict';

  // 1. Mobile navigation toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 680) closeMenu();
    });
  }

  // 2. Native <dialog> light-dismiss fallback for browsers without closedBy
  const dialogs = document.querySelectorAll('dialog');
  const supportsClosedBy = 'closedBy' in HTMLDialogElement.prototype;

  dialogs.forEach((dialog) => {
    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    if (!supportsClosedBy) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) dialog.close();
      });
    }
  });

  // 3. Info modal triggers
  document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const target = document.getElementById(trigger.dataset.openDialog);
      if (target && typeof target.showModal === 'function') {
        target.showModal();
      }
    });
  });

  // 4. Screenshot Lightbox Gallery
  const lightbox = document.getElementById('lightbox-dialog');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbCounter = document.getElementById('lb-counter');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let activeItems = [];
  let activeIndex = 0;

  const renderSlide = () => {
    const item = activeItems[activeIndex];
    if (!item || !lbImg) return;
    lbImg.src = item.dataset.full || '';
    lbImg.alt = item.querySelector('img')?.alt || item.dataset.caption || '';
    lbCaption.textContent = item.dataset.caption || '';
    lbCounter.textContent = `${activeIndex + 1} / ${activeItems.length}`;
  };

  const stepSlide = (delta) => {
    if (!activeItems.length) return;
    activeIndex = (activeIndex + delta + activeItems.length) % activeItems.length;
    renderSlide();
  };

  document.querySelectorAll('.screenshot-strip').forEach((strip) => {
    const buttons = Array.from(strip.querySelectorAll('.shot-btn'));
    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        activeItems = buttons;
        activeIndex = idx;
        renderSlide();
        lightbox?.showModal();
      });
    });
  });

  lbPrev?.addEventListener('click', () => stepSlide(-1));
  lbNext?.addEventListener('click', () => stepSlide(1));

  lightbox?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') stepSlide(-1);
    if (event.key === 'ArrowRight') stepSlide(1);
  });

  // 5. Copy website link button
  const copyToast = document.getElementById('copy-toast');
  let toastTimer = null;

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      const t = window.HTSOFT_T || ((k) => k);
      try {
        await navigator.clipboard.writeText(text);
        if (copyToast) copyToast.textContent = `${t('contact.copied')}${text}`;
      } catch {
        if (copyToast) copyToast.textContent = `${t('contact.address')}${text}`;
      }
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        if (copyToast) copyToast.textContent = '';
      }, 3000);
    });
  });

  // 6. Scroll reveal fallback for browsers without native view-timeline support
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    'IntersectionObserver' in window
  ) {
    const revealEls = document.querySelectorAll('.reveal');
    revealEls.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          entry.target.style.opacity = '';
          entry.target.style.transform = '';
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }
})();
