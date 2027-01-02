const $ = selector => document.querySelector(selector);
const header = $('header');
const menu = $('.menu');
const language = document.documentElement.lang;
const switchers = document.querySelectorAll('a[hreflang]');
const preference = 'north-atlas.language';

// Honor explicit page URLs. Only a fresh visit to the homepage uses the saved choice.
if (window.self === window.top && location.pathname === '/' && !location.hash && !location.search &&
    !document.referrer.startsWith(location.origin + '/')) {
  try {
    if (localStorage.getItem(preference) === 'pt-BR') {
      location.replace(document.querySelector('.languages a').href);
    }
  } catch { /* Blocked storage still permits normal language links. */ }
}
for (const link of switchers) {
  link.addEventListener('click', () => {
    try { localStorage.setItem(preference, link.hreflang); } catch { /* Optional. */ }
    link.hash = location.hash;
  });
}
function showMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  if (open) $('#menu a').focus();
}
menu.addEventListener('click', () => showMenu(!header.classList.contains('expanded')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) showMenu(false);
});
matchMedia('(max-width:900px)').addEventListener('change', () => showMenu(false));
function updateHeader() {
  header.classList.toggle('solid', window.scrollY > 10);
}
window.addEventListener('scroll', updateHeader, {passive:true});
updateHeader();

// Local copies never send a request or count in analytics.
const live = ['northatlasstudio.com', 'www.northatlasstudio.com'].includes(location.hostname);
// Retain legacy website prefills in memory only, before analytics loads.
const address = new URL(location.href);
const legacyWebsite = address.searchParams.get('site');
if (legacyWebsite !== null) {
  address.searchParams.delete('site');
  if (!address.hash && document.querySelector('#audit-form')) address.hash = 'audit-form';
  history.replaceState(history.state, '', address);
}

if (live) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', 'G-N7Q7ZZ4E64', {page_location: location.href});
  const analytics = document.createElement('script');
  analytics.async = true;
  analytics.src = 'https://www.googletagmanager.com/gtag/js?id=G-N7Q7ZZ4E64';
  document.head.append(analytics);
}

function track(name, params) {
  if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
}

for (const link of document.links) {
  const href = link.getAttribute('href');
  const label = link.textContent.trim().replace(/\s+/g, ' ').slice(0, 80);
  if (/^mailto:/i.test(href)) link.addEventListener('click', () => track('email_click', {link_text: label}));
  else if (/(^|\/)(contact|contato)\/?($|[#?])/.test(href)) {
    link.addEventListener('click', () => track('quote_request_click', {link_text: label, destination: href}));
  }
}

const panels = document.querySelectorAll('details[data-art]');
// Keep each diagram with its explanation when the service columns stack.
if (panels.length) {
  const mobile = matchMedia('(max-width:720px)');
  const stage = $('.service-grid .panel');
  function placeDiagrams() {
    for (const panel of panels) {
      const diagram = document.getElementById(panel.dataset.art);
      (mobile.matches ? panel : stage).append(diagram);
    }
  }
  mobile.addEventListener('change', placeDiagrams);
  placeDiagrams();
}

for (const panel of panels) {
  panel.addEventListener('toggle', () => {
    if (!panel.open) return;
    for (const item of panels) {
      if (item !== panel) item.open = false;
      document.getElementById(item.dataset.art).toggleAttribute('hidden', item !== panel);
    }
  });
}

function asWebsite(input) {
  const raw = input.trim();
  if (!raw || /\s|\\/.test(raw) || /^(?!https?:\/\/)[a-z][a-z0-9+.-]*:(?!\d+)/i.test(raw)) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
    const parts = url.hostname.split('.');
    if (url.username || url.password || parts.length < 2 ||
        parts.some(part => !/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))) return '';
    return url.href;
  } catch { return ''; }
}

function valid(field) {
  if (field.type === 'checkbox') return field.checked;
  const value = field.value.trim();
  if (!value) return !field.required;
  if (field.name === 'website') return Boolean(asWebsite(value));
  if (field.name === 'email') return field.validity.valid && /^[^@]+@[^@]+\.[^@.]+$/.test(value);
  return field.validity.valid;
}

function showError(field, invalid) {
  const error = document.getElementById(field.id + '-error');
  const help = document.getElementById(field.id + '-help');
  error.hidden = !invalid;
  field.setAttribute('aria-invalid', String(invalid));
  const ids = [help?.id, invalid && error.id].filter(Boolean);
  if (ids.length) field.setAttribute('aria-describedby', ids.join(' '));
  else field.removeAttribute('aria-describedby');
}

function requests() {
  const pt = language === 'pt-BR';
  const modes = [...document.querySelectorAll('.modes a')].map(link => {
    const form = $(link.hash);
    const prefix = form.id === 'audit-form' ? 'site' : 'business';
    return {
      link, form, heading: $('#' + prefix + '-heading'), context: $('#' + prefix + '-context'),
      done: $('#' + prefix + '-done'), review: form.querySelector('.review'),
      fields: [...form.querySelectorAll('.field input,.field textarea,.field select')],
      initialLabel: form.querySelector('button span').textContent,
      button: form.querySelector('button'), failure: form.querySelector('.failure'),
      sending: form.querySelector('.sending'), pending: false, complete: false, started: false,
      method: prefix === 'site' ? 'free_site_audit_form' : 'ai_business_audit_form'
    };
  });
  let current;
  const [business, site] = modes;
  // An assistant can fill the form, but only the owner's own click or key press ticks the box.
  const read = business.form.querySelector('#business-read');
  let awaitingOwner = false;
  read?.addEventListener('click', event => {
    if (event.isTrusted) awaitingOwner = !read.checked;
  });
  function discardToolCheck() {
    if (awaitingOwner && read) read.checked = false;
  }
  read?.addEventListener('input', discardToolCheck);
  read?.addEventListener('change', discardToolCheck);
  if (legacyWebsite) site.form.elements.website.value = asWebsite(legacyWebsite);

  function refresh() {
    for (const mode of modes) {
      const inactive = mode !== current;
      mode.link.setAttribute('aria-current', String(!inactive));
      mode.heading.hidden = mode.context.hidden = inactive;
      mode.form.hidden = inactive || mode.complete;
      mode.done.hidden = inactive || !mode.complete;
      for (const el of mode.form.elements) el.disabled = mode.form.hidden || mode.pending;
      mode.done.querySelector('button').disabled = mode.done.hidden;
      mode.sending.hidden = !mode.pending;
    }
  }

  function select(mode, scroll) {
    current = mode;
    refresh();
    if (scroll) $('.intake').scrollIntoView({behavior: 'instant', block: 'start'});
  }

  function fromAddress() {
    if (location.hash === '#top' && current) return;
    const mode = modes.find(item => item.link.hash === location.hash) || business;
    select(mode, Boolean(location.hash));
  }

  function payload(mode) {
    const data = new FormData(mode.form);
    const website = mode.form.elements.website.value.trim();
    if (website) data.set('website', asWebsite(website));
    if (mode === business && read) {
      data.delete(read.name);
      data.set(read.dataset.emailLabel, pt ? (read.checked ? 'Sim' : 'Não') : (read.checked ? 'Yes' : 'No'));
    }
    return data;
  }

  async function send(mode) {
    if (mode !== current || mode.pending || mode.complete) {
      return pt ? 'Este pedido já está em andamento.' : 'This request is already being handled.';
    }
    if (mode === business) discardToolCheck();
    const invalid = mode.fields.filter(field => !valid(field));
    for (const field of mode.fields) showError(field, invalid.includes(field));
    mode.failure.hidden = true;
    if (invalid.length) {
      invalid[0].focus();
      return document.getElementById(invalid[0].id + '-error').textContent;
    }
    const body = payload(mode);
    mode.pending = true;
    mode.review.hidden = true;
    refresh();
    let ok = false;
    try {
      ok = !live || (await fetch(mode.form.action, {method: 'POST', body, headers: {Accept: 'application/json'}})).ok;
    } catch { /* Shown as a failure below. */ }
    mode.pending = false;
    mode.complete = ok;
    mode.failure.hidden = ok;
    mode.button.querySelector('span').textContent = ok ? mode.initialLabel : mode.button.dataset.retry;
    if (ok) {
      mode.form.reset();
      const method = pt ? mode.method + '_pt_contact_page' : mode.method;
      track('generate_lead', {method});
      track('contact_form_submit', {form_id: mode.form.id, method});
    }
    refresh();
    if (mode === current) (ok ? mode.done : mode.button).focus();
    return ok ? mode.done.querySelector('h2').textContent : mode.failure.textContent.trim();
  }

  for (const mode of modes) {
    mode.link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (location.hash !== mode.link.hash) history.pushState(null, '', mode.link.hash);
      select(mode, false);
    });
    mode.form.addEventListener('input', event => {
      const field = event.target;
      if (!mode.started) {
        mode.started = true;
        track('form_start', {form_id: mode.form.id});
      }
      if (field.getAttribute('aria-invalid') === 'true' && valid(field)) showError(field, false);
      mode.failure.hidden = true;
    });
    mode.form.addEventListener('submit', event => {
      event.preventDefault();
      const result = send(mode);
      if (event.agentInvoked && typeof event.respondWith === 'function') event.respondWith(result);
    });
    mode.done.querySelector('button').addEventListener('click', () => {
      mode.complete = false;
      mode.form.reset();
      for (const field of mode.fields) showError(field, false);
      refresh();
      mode.fields[0].focus();
    });
  }

  function toolEvent(event) {
    const mode = modes.find(item => item.form.getAttribute('toolname') === event.toolName);
    if (!mode || mode.pending) return;
    if (event.type === 'toolcancel') {
      if (mode === business) {
        discardToolCheck();
        awaitingOwner = false;
      }
      mode.review.hidden = true;
      return;
    }
    if (mode === business && read) {
      awaitingOwner = true;
      read.checked = false;
      showError(read, false);
      queueMicrotask(discardToolCheck);
    }
    mode.complete = false;
    mode.failure.hidden = true;
    mode.review.hidden = false;
    if (location.hash !== mode.link.hash) history.replaceState(null, '', mode.link.hash);
    select(mode, true);
  }
  const targets = [window];
  if (document.modelContext?.addEventListener) targets.push(document.modelContext);
  for (const target of targets) {
    target.addEventListener('toolactivated', toolEvent);
    target.addEventListener('toolcancel', toolEvent);
  }
  window.addEventListener('hashchange', fromAddress);
  window.addEventListener('pageshow', event => { if (event.persisted) fromAddress(); });
  fromAddress();
}
if ($('.modes')) requests();
