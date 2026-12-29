(() => {
  'use strict';

  // Native lazy loading can fetch several screens ahead on fast connections.
  const images = document.querySelectorAll('img[data-src]');
  function loadImage(image) {
    image.src = image.dataset.src;
    image.removeAttribute('data-src');
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        loadImage(entry.target);
      }
    });
    images.forEach(image => observer.observe(image));
  } else {
    images.forEach(loadImage);
  }

  const visitors = document.querySelector('.visitors');
  visitors.addEventListener('toggle', () => {
    const template = visitors.querySelector('template');
    if (visitors.open && template) template.replaceWith(template.content);
  });

  const root = document.documentElement;
  const theme = document.getElementById('theme');
  function updateLabel() {
    const light = root.dataset.theme === 'light';
    theme.title = light ? 'Switch to terminal theme' : 'Switch to light theme';
    theme.setAttribute('aria-label', theme.title);
  }
  updateLabel();
  theme.hidden = false;
  theme.addEventListener('click', () => {
    const light = root.dataset.theme !== 'light';
    root.dataset.theme = light ? 'light' : 'terminal';
    document.querySelector('meta[name="theme-color"]').content = light ? '#ffffff' : '#101719';
    updateLabel();
    try { localStorage.setItem('ylx-theme', root.dataset.theme); } catch { /* Session only. */ }
  });

  const menus = document.querySelectorAll('.contact, .nav-more');
  document.addEventListener('click', event => {
    menus.forEach(menu => {
      if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    menus.forEach(menu => {
      if (!menu.open) return;
      menu.open = false;
      menu.querySelector('summary').focus();
    });
  });

  const portrait = document.querySelector('.portrait');
  const flipper = portrait.querySelector('.flipper');
  const photos = portrait.dataset.photos.trim().split(/\s+/).filter(Boolean);
  photos.push(flipper.firstElementChild.src);
  let index = 0;
  let busy = false;
  let queued = false;

  let next;
  function prepare() {
    if (next) return;
    const image = new Image();
    image.alt = '';
    image.src = photos[index];
    next = image.decode().then(() => image, () => null);
  }
  async function flip() {
    if (busy) {
      queued = true;
      return;
    }
    busy = true;
    prepare();
    const photo = await next;
    next = null;
    index = (index + 1) % photos.length;
    if (!photo) {
      busy = queued = false;
      return;
    }
    // Replace only the hidden face, then decode one photo ahead.
    if (flipper.childElementCount === 1) flipper.append(photo);
    else if (portrait.classList.contains('flipped')) flipper.firstElementChild.replaceWith(photo);
    else flipper.lastElementChild.replaceWith(photo);
    portrait.classList.toggle('flipped');
    prepare();
    // Reduced motion has no transition; a cancelled transition must also release the queue.
    const transitions = flipper.getAnimations();
    await Promise.allSettled(transitions.map(animation => animation.finished));
    if (queued && transitions.length) {
      // Show the completed face briefly before reversing on a rapid double tap.
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    busy = false;
    if (queued) {
      queued = false;
      flip();
    }
  }
  if (photos.length > 1) {
    portrait.addEventListener('pointerenter', prepare, { once: true });
    portrait.addEventListener('focus', prepare, { once: true });
    portrait.addEventListener('click', flip);
  }

  const figure = document.getElementById('figureModal');
  if (figure.showModal) {
    document.querySelectorAll('.paper-figure').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const image = figure.querySelector('img');
        image.alt = link.querySelector('img').alt;
        image.src = link.href;
        figure.showModal();
      });
    });
  }

  const list = document.getElementById('papers');
  const papers = Array.from(list.children);
  const byYear = papers.slice().sort((a, b) => b.dataset.year - a.dataset.year);
  const toggle = document.getElementById('show-all');
  const title = document.getElementById('pub-title');
  const filters = document.getElementById('filters');
  const year = document.getElementById('year-filter');
  const topic = document.getElementById('topic-filter');
  const count = document.getElementById('result-count');
  const selectedTitle = title.textContent;
  const allLabel = toggle.textContent;

  for (const y of new Set(byYear.map(paper => paper.dataset.year))) {
    year.add(new Option(y, y));
  }
  function filterPapers() {
    let visible = 0;
    papers.forEach(paper => {
      paper.hidden = filters.hidden ? !paper.classList.contains('featured') :
        (year.value !== '' && year.value !== paper.dataset.year) ||
        (topic.value !== '' && topic.value !== paper.dataset.topic);
      if (!paper.hidden) visible++;
    });
    count.textContent = visible ? `${visible} of ${papers.length}` : 'No matches. Try another year or topic.';
  }
  function showAll(all) {
    filters.hidden = !all;
    list.classList.toggle('compact', all);
    toggle.setAttribute('aria-pressed', String(all));
    toggle.textContent = all ? 'Show selected' : allLabel;
    title.textContent = all ? 'All publications and preprints' : selectedTitle;
    year.value = topic.value = '';
    list.append(...(all ? byYear : papers));
    filterPapers();
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => showAll(filters.hidden));
  year.addEventListener('change', filterPapers);
  topic.addEventListener('change', filterPapers);

  // A bookmarked paper can be outside the current selection or excluded by a filter.
  function revealTarget(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    if (target.matches('#papers article[hidden]')) showAll(true);
    if (target.matches('#research details')) target.open = true;
    if (target.matches('#papers article, #research details')) target.scrollIntoView();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) revealTarget(link.hash);
  });
  window.addEventListener('hashchange', () => revealTarget(location.hash));
  revealTarget(location.hash);
})();
