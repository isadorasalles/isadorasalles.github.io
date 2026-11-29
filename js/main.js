(function () {
  var navLinks = document.querySelectorAll('.nav-link, .brand');
  var panels = document.querySelectorAll('.panel');
  var navMenu = document.getElementById('navMenu');
  var navToggler = document.getElementById('navToggler');
  var themeToggle = document.getElementById('themeToggle');
  var validIds = Array.prototype.map.call(panels, function (p) { return p.getAttribute('data-panel'); });

  var TITLES = {
    'about': 'Isadora Salles',
    'publications': 'Publications | Isadora Salles',
    'cv': 'CV | Isadora Salles',
    'outside-work': 'Outside Work | Isadora Salles'
  };

  // Old addresses keep working: #research, #education, #hobbies/forro, etc.
  var LEGACY = {
    'research': 'publications',
    'education': 'cv',
    'experience': 'cv',
    'hobbies': 'outside-work',
    'contact': 'about',
    'sobre': 'about',
    'educacao': 'cv',
    'publicacoes': 'publications',
    'contato': 'about'
  };

  function closeMenu() {
    if (navMenu) navMenu.classList.remove('open');
    if (navToggler) navToggler.setAttribute('aria-expanded', 'false');
  }

  function showSection(id, updateHash) {
    var parts = (id || 'about').split('/');
    if (LEGACY[parts[0]]) {
      parts[0] = LEGACY[parts[0]];
      if (parts[0] === 'cv' || parts[0] === 'about' || parts[0] === 'publications') { parts = [parts[0]]; }
    }
    var topId = parts[0];

    if (validIds.indexOf(topId) === -1) {
      topId = 'about';
      parts = ['about'];
    }
    var fullId = parts.join('/');

    panels.forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-panel') === topId);
    });
    navLinks.forEach(function (l) {
      l.classList.toggle('active', l.classList.contains('nav-link') && l.getAttribute('data-target') === topId);
    });
    document.body.classList.toggle('on-about', topId === 'about');
    document.title = TITLES[topId] || 'Isadora Salles';

    if (topId === 'outside-work') {
      var view = 'main';
      if (parts[1] === 'travel') {
        view = parts[2] ? 'travel-detail' : 'travel-list';
      } else if (parts[1] === 'forro') {
        view = parts[2] === 'red-necklace-exam' ? 'forro-red-exam' : (parts[2] ? 'forro-detail' : 'forro-list');
      }
      document.querySelectorAll('[data-panel="outside-work"] .hobbies-view').forEach(function (v) {
        v.classList.toggle('active', v.getAttribute('data-view') === view);
      });
    }

    if (updateHash !== false && location.hash.replace('#', '') !== fullId) {
      history.pushState(null, '', '#' + fullId);
    }
    closeMenu();
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('[data-target]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      showSection(el.getAttribute('data-target'));
    });
  });

  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      showSection(el.getAttribute('data-goto'));
    });
  });

  if (navToggler) {
    navToggler.addEventListener('click', function () {
      var open = navMenu.classList.toggle('open');
      navToggler.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  window.addEventListener('hashchange', function () {
    showSection(location.hash.replace('#', ''), false);
  });
  window.addEventListener('popstate', function () {
    showSection(location.hash.replace('#', ''), false);
  });

  var initial = (location.hash || '#about').replace('#', '');
  showSection(initial, false);
})();

// ---------- photo galleries lightbox ----------
(function () {
  var lightbox = document.getElementById('lightbox');
  if (!lightbox) return;
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var closeBtn = lightbox.querySelector('.lightbox-close');
  var prevBtn = lightbox.querySelector('.lightbox-prev');
  var nextBtn = lightbox.querySelector('.lightbox-next');

  var currentGroup = [];
  var currentIndex = -1;

  function render() {
    var btn = currentGroup[currentIndex];
    if (!btn) return;
    lightboxImg.src = btn.getAttribute('data-full');
    lightboxImg.alt = btn.querySelector('img').alt || '';
    if (lightboxCaption) { lightboxCaption.textContent = btn.getAttribute('data-caption') || ''; }
  }

  function open(group, index) {
    currentGroup = group;
    currentIndex = index;
    render();
    lightbox.classList.add('open');
  }

  function close() {
    lightbox.classList.remove('open');
    lightboxImg.src = '';
    if (lightboxCaption) { lightboxCaption.textContent = ''; }
    currentGroup = [];
    currentIndex = -1;
  }

  function showPrev() {
    if (!currentGroup.length) return;
    currentIndex = (currentIndex - 1 + currentGroup.length) % currentGroup.length;
    render();
  }

  function showNext() {
    if (!currentGroup.length) return;
    currentIndex = (currentIndex + 1) % currentGroup.length;
    render();
  }

  ['.travel-gallery', '.about-gallery-scroll'].forEach(function (containerSelector) {
    document.querySelectorAll(containerSelector).forEach(function (container) {
      var group = Array.prototype.slice.call(container.querySelectorAll('button'));
      group.forEach(function (btn, index) {
        btn.addEventListener('click', function () {
          open(group, index);
        });
      });
    });
  });

  closeBtn.addEventListener('click', close);
  if (prevBtn) { prevBtn.addEventListener('click', showPrev); }
  if (nextBtn) { nextBtn.addEventListener('click', showNext); }
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) close();
  });
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });
})();
