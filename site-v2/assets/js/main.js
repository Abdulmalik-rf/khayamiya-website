(() => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');

  // Mobile menu.
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero photo: opens from an inset, rounded frame to the full width while its top rises
  // from the bottom of the screen to the top (CSS reads --p, 0 to 1).
  const media = document.querySelector('[data-expand]');
  if (media && !reduce) {
    let ticking = false;
    const paint = () => {
      ticking = false;
      const r = media.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
      media.style.setProperty('--p', p.toFixed(3));
    };
    paint();
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', paint);
  }

  // Services rail: the arrow buttons move it by one card. The page is right to left,
  // so "next" moves the row towards the left (negative scrollLeft).
  const rail = document.querySelector('.rail');
  if (rail) {
    const btns = [...document.querySelectorAll('.rail-btn')];
    const step = () => (rail.querySelector('.card')?.offsetWidth || 300) + 20;
    btns.forEach((b) => b.addEventListener('click', () => {
      rail.scrollBy({ left: -Number(b.dataset.dir) * step(), behavior: reduce ? 'auto' : 'smooth' });
    }));
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const at = Math.abs(rail.scrollLeft);
      btns[0].disabled = at < 4;
      btns[1].disabled = at > max - 4;
    };
    update();
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  // Reveal sections as they scroll into view.
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  // Projects gallery: filter the photos by kind of work, and open one enlarged.
  const gallery = document.getElementById('gallery');
  const lightbox = document.getElementById('lightbox');
  if (gallery) {
    const shots = [...gallery.querySelectorAll('.shot')];
    const filters = [...document.querySelectorAll('.filter')];

    filters.forEach((btn) => btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filters.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      shots.forEach((shot) => { shot.hidden = cat !== 'all' && shot.dataset.cat !== cat; });
    }));

    // Without <dialog> support the links simply open the large photo.
    if (lightbox && typeof lightbox.showModal === 'function') {
      const img = lightbox.querySelector('img');
      const cap = lightbox.querySelector('.lb-cap');
      const count = lightbox.querySelector('.lb-count');
      const digits = new Intl.NumberFormat('ar-EG');
      let list = [];
      let at = 0;

      const show = (i) => {
        at = (i + list.length) % list.length;
        const link = list[at].querySelector('a');
        img.src = link.href;
        img.alt = link.querySelector('img').alt;
        cap.textContent = `${link.querySelector('.shot-cat').textContent} · ${link.querySelector('.shot-title').textContent}`;
        count.textContent = `${digits.format(at + 1)} / ${digits.format(list.length)}`;
        // have the following photo ready
        new Image().src = list[(at + 1) % list.length].querySelector('a').href;
      };
      const step = (by) => show(at + by);

      gallery.addEventListener('click', (e) => {
        const link = e.target.closest('.shot a');
        if (!link) return;
        e.preventDefault();
        list = shots.filter((shot) => !shot.hidden);   // browse only what the filter shows
        show(list.indexOf(link.parentElement));
        lightbox.showModal();
      });

      lightbox.querySelector('.lb-close').addEventListener('click', () => lightbox.close());
      lightbox.querySelector('.lb-prev').addEventListener('click', () => step(-1));
      lightbox.querySelector('.lb-next').addEventListener('click', () => step(1));
      // a click on the dark surround, outside the photo and the buttons, closes it
      lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
      // the page reads right to left, so the next photo is to the left
      lightbox.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') step(1);
        if (e.key === 'ArrowRight') step(-1);
      });
      let startX = null;
      lightbox.addEventListener('pointerdown', (e) => { startX = e.pointerType === 'touch' ? e.clientX : null; });
      lightbox.addEventListener('pointerup', (e) => {
        if (startX === null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 50) step(dx > 0 ? 1 : -1);
      });
    }
  }

  // Contact form. NOT CONNECTED YET: it only validates and shows a notice.
  // TODO: send the enquiry to the company (email service, WhatsApp, or a server endpoint).
  const form = document.querySelector('.form');
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = 'هذا نموذج تجريبي: لم يُربط بعد بوسيلة لاستقبال الطلبات.';
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
