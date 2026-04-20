/* Science Nonfiction Project — app.js */

// ── GA4 HELPERS ──────────────────────────────────────────
function trackEvent(eventName, params = {}) {
  if (typeof gtag === 'function') {
    gtag('event', eventName, params);
  }
}

function getFormName(formType) {
  const names = {
    informed: 'Stay Informed',
    cohort:   'Cohort Application',
    sponsor:  'Sponsor / Partner',
    hello:    'Say Hello'
  };
  return names[formType] || formType;
}

// ── ROUTING ──────────────────────────────────────────────
const VIEWS = ['home', 'research', 'prospectus', 'join'];

function getHash() {
  const h = window.location.hash.replace('#', '') || 'home';
  return VIEWS.includes(h) ? h : 'home';
}

function navigate(view) {
  if (!VIEWS.includes(view)) view = 'home';
  history.pushState(null, '', '#' + view);
  activateView(view);
  updateNavState(view);
  trackEvent('page_view', {
    page_title: view,
    page_location: window.location.href,
    page_path: '#' + view
  });
}

function activateView(view) {
  VIEWS.forEach(v => {
    const el = document.getElementById('view-' + v);
    if (el) el.classList.toggle('active', v === view);
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// ── LANDSCAPE EXPLORER ───────────────────────────────────
let landscapeData = null;

async function loadLandscape() {
  const res = await fetch('data/landscape.json');
  landscapeData = await res.json();
  renderFilters();
  renderCards('all');
  renderWhitespace();
  renderReferences();
}

function renderFilters() {
  const bar = document.getElementById('filter-bar');
  if (!bar || !landscapeData) return;

  const allBtn = document.createElement('button');
  allBtn.className = 'filter-btn active';
  allBtn.textContent = 'All';
  allBtn.dataset.cat = 'all';
  allBtn.addEventListener('click', () => setFilter('all'));
  bar.appendChild(allBtn);

  landscapeData.categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn';
    btn.textContent = cat.label;
    btn.dataset.cat = cat.id;
    btn.addEventListener('click', () => setFilter(cat.id));
    bar.appendChild(btn);
  });
}

function setFilter(catId) {
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === catId);
  });
  trackEvent('research_filter', { filter_category: catId });
  document.querySelectorAll('.org-card').forEach(card => {
    const show = catId === 'all' || card.dataset.cat === catId;
    card.classList.toggle('hidden', !show);
  });
}

function renderCards(filter) {
  const grid = document.getElementById('landscape-grid');
  if (!grid || !landscapeData) return;
  grid.innerHTML = '';

  landscapeData.categories.forEach(cat => {
    cat.orgs.forEach(org => {
      const card = document.createElement('div');
      card.className = 'org-card';
      card.dataset.cat = cat.id;

      const head = document.createElement('div');
      head.className = 'org-card-head';

      const nameWrap = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'org-name';
      name.textContent = org.shortname || org.name;
      nameWrap.appendChild(name);
      if (org.parent) {
        const parent = document.createElement('div');
        parent.className = 'org-parent';
        parent.textContent = org.parent;
        nameWrap.appendChild(parent);
      }
      head.appendChild(nameWrap);

      if (org.star) {
        const star = document.createElement('span');
        star.className = 'org-star';
        star.textContent = org.note || 'note';
        head.appendChild(star);
      }
      card.appendChild(head);

      const badge = document.createElement('span');
      badge.className = 'org-cat-badge';
      badge.textContent = cat.label;
      card.appendChild(badge);

      const desc = document.createElement('p');
      desc.className = 'org-desc';
      desc.textContent = org.description;
      card.appendChild(desc);

      if (org.merit) {
        const merit = document.createElement('div');
        merit.className = 'org-merit';
        const meritLabel = document.createElement('span');
        meritLabel.className = 'org-merit-label';
        meritLabel.textContent = '// what they prove';
        const meritText = document.createElement('p');
        meritText.textContent = org.merit;
        merit.appendChild(meritLabel);
        merit.appendChild(meritText);
        card.appendChild(merit);
      }

      const gap = document.createElement('div');
      gap.className = 'org-gap';
      const gapLabel = document.createElement('span');
      gapLabel.className = 'org-gap-label';
      gapLabel.textContent = '// the gap';
      const gapText = document.createElement('p');
      gapText.textContent = org.gap;
      gap.appendChild(gapLabel);
      gap.appendChild(gapText);
      card.appendChild(gap);

      if (org.url) {
        const link = document.createElement('a');
        link.className = 'org-link';
        link.href = org.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = org.url.replace('https://', '');
        link.addEventListener('click', () => {
          trackEvent('outbound_click', {
            link_url: org.url,
            link_text: org.shortname || org.name,
            link_category: cat.id
          });
        });
        card.appendChild(link);
      }

      grid.appendChild(card);
    });
  });
}

function renderWhitespace() {
  const list = document.getElementById('whitespace-list');
  if (!list || !landscapeData) return;
  list.innerHTML = '';

  landscapeData.whitespace.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = 'whitespace-item';
    li.innerHTML = `<span class="ws-num">0${i + 1}</span><span class="ws-text">${item}</span>`;
    list.appendChild(li);
  });
}

function renderReferences() {
  const section = document.getElementById('references-section');
  if (!section || !landscapeData) return;

  const refs = landscapeData.references;

  // Books
  const booksGroup = section.querySelector('#ref-books');
  if (booksGroup && refs.books) {
    const list = booksGroup.querySelector('.ref-list');
    refs.books.forEach(book => {
      const li = document.createElement('li');
      li.className = 'ref-item';
      li.innerHTML = `
        <div class="ref-title-author">
          <span class="ref-title">${book.title}</span>
          <span class="ref-author">${book.author}</span>
          <span class="ref-year">${book.year}</span>
        </div>
        <p class="ref-note">${book.note}</p>
      `;
      list.appendChild(li);
    });
  }

  // Anthologies
  const anthGroup = section.querySelector('#ref-anthologies');
  if (anthGroup && refs.anthologies) {
    const list = anthGroup.querySelector('.ref-list');
    refs.anthologies.forEach(anth => {
      const li = document.createElement('li');
      li.className = 'ref-item';
      li.innerHTML = `
        <div class="ref-title-author">
          <span class="ref-title">${anth.title}</span>
          <span class="ref-author">${anth.org}</span>
          <span class="ref-year">${anth.year}</span>
        </div>
        <p class="ref-note">${anth.note}</p>
      `;
      list.appendChild(li);
    });
  }
}

// ── JOIN TABS ─────────────────────────────────────────────
function initJoinTabs() {
  document.querySelectorAll('.join-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.panel;
      document.querySelectorAll('.join-tab').forEach(t =>
        t.classList.toggle('active', t.dataset.panel === target));
      document.querySelectorAll('.join-panel').forEach(p =>
        p.classList.toggle('active', p.id === 'panel-' + target));
      trackEvent('join_tab_click', {
        tab_id: target,
        tab_name: getFormName(target)
      });
    });
  });
}

// ── FORMS ─────────────────────────────────────────────────
function initForms() {
  document.querySelectorAll('form[data-form]').forEach(form => {
    let formStarted = false;
    form.querySelectorAll('input, textarea, select').forEach(field => {
      field.addEventListener('focus', () => {
        if (!formStarted) {
          formStarted = true;
          trackEvent('form_start', {
            form_id: form.dataset.form,
            form_name: getFormName(form.dataset.form)
          });
        }
      });
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = form.querySelector('.form-submit');
      const success = form.querySelector('.form-success');
      if (!btn) return;

      btn.textContent = 'Sending...';
      btn.disabled = true;

      try {
        const data = new FormData(form);
        const res = await fetch(form.action, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        });

        const json = await res.json().catch(() => ({}));
        if (res.ok) {
          form.reset();
          btn.style.display = 'none';
          if (success) success.style.display = 'block';
          trackEvent('form_submit', {
            form_id: form.dataset.form,
            form_name: getFormName(form.dataset.form)
          });
        } else {
          console.error('Formspree error', res.status, json);
          btn.textContent = 'Try again';
          btn.disabled = false;
          trackEvent('form_error', {
            form_id: form.dataset.form,
            form_name: getFormName(form.dataset.form),
            error_status: res.status
          });
        }
      } catch (err) {
        console.error('Form submit error', err);
        btn.textContent = 'Try again';
        btn.disabled = false;
      }
    });
  });
}

// ── TYPEWRITER ────────────────────────────────────────────
const TERMINAL_LINES = [
  'The Artemis II crew just flew further from Earth than any human ever has.',
  'Project Hail Mary is the biggest film of 2026.',
  'Science fiction fuels the imagination that makes real science possible.',
  null,   // blank line
  'Space and climate builders have a storytelling deficit. The public can\'t imagine what they\'re building.',
  'SF writers need access to frontier science to make their work sharper.',
  'The gap between them is a networking problem. We\'re building the connective tissue.',
];

let typingDone = false;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runTypewriter() {
  if (typingDone) return;
  typingDone = true;

  const container = document.getElementById('home-terminal-lines');
  const comment   = document.getElementById('home-comment');
  if (!container) return;

  await sleep(350);   // brief pause after page load before typing starts

  for (const text of TERMINAL_LINES) {
    // blank line = spacer + pause
    if (text === null) {
      const gap = document.createElement('div');
      gap.className = 'terminal-line gap';
      container.appendChild(gap);
      await sleep(420);
      continue;
    }

    const line = document.createElement('div');
    line.className = 'terminal-line active';
    container.appendChild(line);

    for (const char of text) {
      line.textContent += char;
      // slight pause at sentence-ending punctuation
      const pause = /[.!?]$/.test(line.textContent) ? 80 : 13;
      await sleep(pause);
    }

    line.classList.remove('active');
    await sleep(200);
  }

  // all lines done — fade in status comment
  await sleep(300);
  if (comment) comment.classList.add('visible');
}

// ── BOTTOM NAV ───────────────────────────────────────────
function initNav() {
  const drawer = document.getElementById('bnav-drawer');
  const toggle = document.getElementById('bnav-toggle');
  const viewLabel = document.getElementById('bnav-view-label');
  const cta = document.querySelector('.bnav-cta');

  // Toggle drawer
  toggle.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    drawer.setAttribute('aria-hidden', !open);
  });

  // Close drawer on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.bottom-nav')) {
      closeDrawer();
    }
  });

  // Close drawer on scroll
  window.addEventListener('scroll', () => closeDrawer(), { passive: true });

  // Drawer item navigation
  document.querySelectorAll('.bnav-item').forEach(item => {
    item.addEventListener('click', () => {
      navigate(item.dataset.nav);
      closeDrawer();
    });
  });

  // CTA navigation
  if (cta) {
    cta.addEventListener('click', e => {
      e.preventDefault();
      navigate('join');
      closeDrawer();
    });
  }
}

function closeDrawer() {
  const drawer = document.getElementById('bnav-drawer');
  const toggle = document.getElementById('bnav-toggle');
  if (!drawer) return;
  drawer.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  drawer.setAttribute('aria-hidden', 'true');
}

function updateNavState(view) {
  // Update view label
  const viewLabel = document.getElementById('bnav-view-label');
  if (viewLabel) viewLabel.textContent = '// ' + view;

  // Update active drawer item
  document.querySelectorAll('.bnav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.nav === view);
  });
}

// ── INIT ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Inline [data-nav] links (prospectus, research intro, etc.)
  document.querySelectorAll('[data-nav]:not(.bnav-item):not(.bnav-cta)').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  // Home cards
  document.querySelectorAll('[data-goto]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.goto));
  });

  // Back/forward
  window.addEventListener('popstate', () => {
    activateView(getHash());
    updateNavState(getHash());
  });

  // Initial route
  activateView(getHash());
  updateNavState(getHash());

  // Start typewriter if landing on home
  if (getHash() === 'home') runTypewriter();

  // Load landscape data
  loadLandscape();

  // Join tabs
  initJoinTabs();

  // Forms
  initForms();

  // Nav
  initNav();

  // Outbound link tracking
  document.querySelectorAll('a[target="_blank"]').forEach(a => {
    a.addEventListener('click', () => {
      trackEvent('outbound_click', {
        link_url: a.href,
        link_text: a.textContent.trim()
      });
    });
  });
});
