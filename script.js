/* ==========================================================================
   Stackly Health — shared behaviour
   NOTE: any NEW page must be added to REAL_PAGES below, or the link sweep
   will rewrite links to it and send visitors to 404.html.
   ========================================================================== */

/* Single source of truth for navigation. Header and burger both render
   from NAV — never append a link to one of them by hand. */
var NAV = [
  { href: 'about.html',           label: 'About' },
  { href: 'features.html',        label: 'Features' },
  { href: 'how-it-works.html',    label: 'How it works' },
  { href: 'symptom-checker.html', label: 'Symptom checker' },
  { href: 'medications.html',     label: 'Medications' },
  { href: 'records.html',         label: 'Records' },
  { href: 'pricing.html',         label: 'Pricing' },
  { href: 'contact.html',         label: 'Contact' }
];

var REAL_PAGES = [
  'index.html', 'about.html', 'features.html', 'how-it-works.html',
  'symptom-checker.html', 'medications.html', 'records.html', 'care-team.html',
  'pricing.html', 'security.html', 'contact.html', 'signin.html', 'signup.html',
  'dashboard-patient.html', 'dashboard-clinician.html', '404.html'
];

var CHAR_CAP = { name: 16, email: 64, password: 32, phone: 10, text: 600, num: 6 };

var COMMON_PW = ['password', 'password1', '12345678', 'qwerty123', 'abc12345',
  'letmein1', 'welcome1', 'iloveyou', 'admin123', 'passw0rd', 'football',
  '123456789', 'qwertyui', 'monkey12'];

function here() {
  var p = location.pathname.split('/').pop();
  return p === '' ? 'index.html' : p;
}

/* ---------------- navigation ---------------- */
function buildNav() {
  var cur = here();
  var desktop = document.getElementById('nav');
  var mobile = document.getElementById('mnav');

  if (desktop) {
    desktop.innerHTML = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.href === cur ? ' class="on"' : '') + '>' + n.label + '</a>';
    }).join('');
  }
  if (mobile) {
    // Rendered from the SAME array — no hand-added extras.
    mobile.innerHTML = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.href === cur ? ' class="on"' : '') + '>' + n.label + '</a>';
    }).join('') + '<div class="mnav-cta"><a class="btn btn-primary btn-block" href="signin.html">Sign in</a></div>';
  }

  var burger = document.getElementById('burger');
  if (burger && mobile) {
    burger.addEventListener('click', function () {
      var open = mobile.classList.toggle('open');
      burger.classList.toggle('on', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
}

/* ---------------- splash ---------------- */
function splashTo(url) {
  var s = document.getElementById('splash');
  if (!s) { location.href = url; return; }
  s.classList.add('on');
  setTimeout(function () { location.href = url; }, 1300);
}

function wireSplash() {
  [].forEach.call(document.querySelectorAll('[data-splash]'), function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); splashTo('index.html'); });
  });
}

/* ---------------- 404 sweep ----------------
   Every anchor whose target is not a real page is rewritten to 404.html.
   Placeholder hrefs are given real filenames in the markup (never "#"),
   so they are caught here rather than silently doing nothing. */
function sweepLinks() {
  [].forEach.call(document.querySelectorAll('a[href]'), function (a) {
    var raw = a.getAttribute('href');
    if (!raw) { a.setAttribute('href', '404.html'); return; }
    if (a.hasAttribute('data-splash')) return;
    if (/^(https?:|mailto:|tel:)/i.test(raw)) return;
    if (raw.charAt(0) === '#') { a.setAttribute('href', '404.html'); return; }
    var file = raw.split('#')[0].split('?')[0].split('/').pop();
    if (REAL_PAGES.indexOf(file) === -1) a.setAttribute('href', '404.html');
  });
}

/* ---------------- validation ---------------- */
function bubbleFor(input) {
  var f = input.closest('.field') || input.parentElement;
  return f ? f.querySelector('.bubble') : null;
}

function showErr(input, msg) {
  clearErr(input);
  var f = input.closest('.field');
  if (!f) return;
  var b = document.createElement('div');
  b.className = 'bubble';
  b.textContent = msg;
  f.appendChild(b);
  input.classList.add('bad');
  input.setAttribute('aria-invalid', 'true');
}

function clearErr(input) {
  var b = bubbleFor(input);
  if (b) b.remove();
  input.classList.remove('bad');
  input.removeAttribute('aria-invalid');
}

function validEmail(v) {
  if (!v) return 'Enter your email address.';
  if (/\s/.test(v)) return 'Email cannot contain spaces.';
  if ((v.match(/@/g) || []).length !== 1) return 'Use a format like name@example.com.';
  if (v.indexOf('..') !== -1) return 'Email cannot contain two dots in a row.';
  var parts = v.split('@');
  var local = parts[0], domain = parts[1];
  if (!local || !domain) return 'Use a format like name@example.com.';
  if (/^[.-]|[.-]$/.test(local)) return 'Email cannot start or end with a dot or hyphen.';
  if (/^[.-]|[.-]$/.test(domain)) return 'Domain cannot start or end with a dot or hyphen.';
  if (!/^[A-Za-z0-9._%+-]+$/.test(local)) return 'Use a format like name@example.com.';
  if (domain.indexOf('.') === -1) return 'Use a format like name@example.com.';
  var labels = domain.split('.');
  var tld = labels[labels.length - 1];
  for (var i = 0; i < labels.length; i++) {
    if (!labels[i]) return 'Use a format like name@example.com.';
    if (!/^[A-Za-z0-9-]+$/.test(labels[i])) return 'Use a format like name@example.com.';
  }
  if (/^[0-9]+$/.test(labels.slice(0, -1).join(''))) return 'Domain cannot be only numbers.';
  if (labels[0].length < 2) return 'Domain name is too short.';
  if (!/^[A-Za-z]{2,}$/.test(tld)) return 'Domain ending must be letters, like .com or .in.';
  return '';
}

function validPassword(v) {
  if (!v) return 'Enter a password.';
  if (v.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Z]/.test(v)) return 'Add an uppercase letter.';
  if (!/[a-z]/.test(v)) return 'Add a lowercase letter.';
  if (!/[0-9]/.test(v)) return 'Add a number.';
  if (!/[^A-Za-z0-9]/.test(v)) return 'Add a symbol, like ! or #.';
  if (COMMON_PW.indexOf(v.toLowerCase()) !== -1) return 'That password is too common. Choose another.';
  return '';
}

function checkField(el) {
  var kind = el.getAttribute('data-v');
  var v = (el.value || '').trim();
  var label = el.getAttribute('data-label') || 'This field';
  var msg = '';

  if (kind === 'name') {
    if (!v) msg = label + ' is required.';
    else if (!/^[A-Za-z ]+$/.test(v)) msg = 'Only alphabets are allowed.';
    else if (v.length < 2) msg = 'Enter at least 2 characters.';
  } else if (kind === 'email') {
    msg = validEmail(v);
  } else if (kind === 'phone') {
    if (!v) msg = 'Enter your phone number.';
    else if (!/^[0-9]+$/.test(v)) msg = 'Only numbers are allowed.';
    else if (v.length !== 10) msg = 'Enter exactly 10 digits.';
  } else if (kind === 'select') {
    if (!v) msg = 'Please choose an option.';
  } else if (kind === 'password') {
    msg = validPassword(el.value || '');
  } else if (kind === 'confirm') {
    var src = document.getElementById(el.getAttribute('data-match'));
    if (!v) msg = 'Re-enter your password.';
    else if (src && el.value !== src.value) msg = 'Passwords do not match.';
  } else if (kind === 'age') {
    if (!v) msg = 'Enter your age.';
    else if (!/^[0-9]+$/.test(v)) msg = 'Only numbers are allowed.';
    else if (+v < 1 || +v > 120) msg = 'Enter an age between 1 and 120.';
  } else if (kind === 'weight') {
    if (!v) msg = 'Enter your weight in kg.';
    else if (!/^[0-9]+(\.[0-9]+)?$/.test(v)) msg = 'Only numbers are allowed.';
    else if (+v < 2 || +v > 400) msg = 'Enter a weight between 2 and 400 kg.';
  } else if (kind === 'text') {
    if (!v) msg = label + ' is required.';
    else if (v.length < 10) msg = 'Please write at least 10 characters.';
  }

  if (msg) { showErr(el, msg); return false; }
  clearErr(el);
  return true;
}

function capFor(el) {
  var k = el.getAttribute('data-v');
  if (k === 'name') return CHAR_CAP.name;
  if (k === 'email') return CHAR_CAP.email;
  if (k === 'password' || k === 'confirm') return CHAR_CAP.password;
  if (k === 'phone') return CHAR_CAP.phone;
  if (k === 'text') return CHAR_CAP.text;
  if (k === 'age' || k === 'weight') return CHAR_CAP.num;
  return 0;
}

function wireForms() {
  [].forEach.call(document.querySelectorAll('[data-v]'), function (el) {
    var cap = capFor(el);
    if (cap && el.tagName !== 'SELECT') el.setAttribute('maxlength', String(cap));
    el.addEventListener('blur', function () { checkField(el); });
    el.addEventListener('input', function () {
      if (cap && el.value.length > cap) el.value = el.value.slice(0, cap);
      clearErr(el);
    });
    if (el.tagName === 'SELECT') el.addEventListener('change', function () { clearErr(el); });
  });

  [].forEach.call(document.querySelectorAll('form[data-form]'), function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      [].forEach.call(form.querySelectorAll('[data-v]'), function (el) {
        if (!checkField(el)) ok = false;
      });

      var consent = form.querySelector('[data-required-check]');
      if (consent && !consent.checked) {
        alert(consent.getAttribute('data-msg') || 'Please tick the required box to continue.');
        ok = false;
      }
      if (!ok) {
        var bad = form.querySelector('.bad');
        if (bad) bad.focus();
        return;
      }
      onFormOk(form);
    });
  });

  /* password reveal — measured against the INPUT box, not the field wrapper */
  [].forEach.call(document.querySelectorAll('.pw-wrap'), function (wrap) {
    var inp = wrap.querySelector('input');
    var btn = wrap.querySelector('.pw-toggle');
    if (!inp || !btn) return;
    function place() {
      btn.style.top = (inp.offsetTop + (inp.offsetHeight - btn.offsetHeight) / 2) + 'px';
    }
    place();
    window.addEventListener('resize', place);
    btn.addEventListener('click', function () {
      var show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });
}

function onFormOk(form) {
  var kind = form.getAttribute('data-form');
  if (kind === 'signup') {
    var nm = form.querySelector('[name=firstName]');
    sessionStorage.setItem('sh_name', nm ? nm.value.trim() : '');
    sessionStorage.setItem('sh_role', roleValue(form));
    alert('Account created. Please sign in to continue.');
    location.href = 'signin.html';
  } else if (kind === 'signin') {
    var role = roleValue(form);
    var em = form.querySelector('[name=email]');
    var stored = sessionStorage.getItem('sh_name');
    var name = stored && stored.length ? stored : niceName(em ? em.value : '');
    sessionStorage.setItem('sh_name', name);
    sessionStorage.setItem('sh_role', role);
    location.href = role === 'clinician' ? 'dashboard-clinician.html' : 'dashboard-patient.html';
  } else if (kind === 'newsletter') {
    alert('Thanks — you are on the list. Look out for the monthly clinical digest.');
    form.reset();
  } else {
    alert('Thanks. Your message has reached the Stackly Health team — we reply within one working day.');
    form.reset();
  }
}

function niceName(email) {
  var base = (email || '').split('@')[0].replace(/[^A-Za-z ]/g, ' ').trim();
  if (!base) return 'there';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function roleValue(form) {
  var r = form.querySelector('input[name=role]:checked');
  return r ? r.value : 'patient';
}

function wireRoles() {
  [].forEach.call(document.querySelectorAll('.role input'), function (inp) {
    inp.addEventListener('change', function () {
      [].forEach.call(document.querySelectorAll('.role'), function (l) { l.classList.remove('on'); });
      var lab = inp.closest('.role');
      if (lab) lab.classList.add('on');
    });
    if (inp.checked) { var l0 = inp.closest('.role'); if (l0) l0.classList.add('on'); }
  });
}

/* ---------------- dashboards ---------------- */
function wireDash() {
  var slot = document.getElementById('who');
  if (!slot) return;
  var rp = document.getElementById('rolePill');
  var pageDefault = (rp && rp.getAttribute('data-default')) || 'Patient';
  var name = sessionStorage.getItem('sh_name');
  var role = sessionStorage.getItem('sh_role') || pageDefault.toLowerCase();
  if (name && name.length) {
    slot.textContent = (role === 'clinician') ? ('Dr ' + name) : name;
  } else {
    slot.textContent = (role === 'clinician') ? 'Doctor' : 'there';
  }
  if (rp) rp.textContent = role === 'clinician' ? 'Clinician' : 'Patient';
  var out = document.getElementById('logout');
  if (out) out.addEventListener('click', function (e) {
    e.preventDefault();
    sessionStorage.removeItem('sh_name');
    sessionStorage.removeItem('sh_role');
    location.href = 'signin.html';
  });
}

/* ---------------- reveal ---------------- */
function wireReveal() {
  var els = document.querySelectorAll('.rv');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    [].forEach.call(els, function (e) { e.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        var d = en.target.getAttribute('data-d') || 0;
        setTimeout(function () { en.target.classList.add('in'); }, +d);
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
  [].forEach.call(els, function (e) { io.observe(e); });
}

function wireChart() {
  var chart = document.getElementById('chart');
  if (!chart) return;
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) {
      [].forEach.call(chart.querySelectorAll('.bar'), function (b, i) {
        setTimeout(function () { b.style.height = b.getAttribute('data-h') + '%'; }, i * 110);
      });
      io.disconnect();
    }
  }, { threshold: 0.3 });
  io.observe(chart);
}

/* ---------------- accordion / carousel / saves ---------------- */
function wireAcc() {
  [].forEach.call(document.querySelectorAll('.acc-q'), function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.acc-item');
      var body = item.querySelector('.acc-a');
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
      body.style.maxHeight = open ? body.scrollHeight + 'px' : '0px';
    });
  });
}

function wireCarousel() {
  var c = document.getElementById('carou');
  if (!c) return;
  var slides = c.querySelectorAll('.slide');
  var i = 0;
  function go(n) {
    i = (n + slides.length) % slides.length;
    [].forEach.call(slides, function (s, k) { s.classList.toggle('on', k === i); });
    var pos = document.getElementById('carouPos');
    if (pos) pos.textContent = (i + 1) + ' / ' + slides.length;
  }
  var p = document.getElementById('cPrev'), n = document.getElementById('cNext');
  if (p) p.addEventListener('click', function () { go(i - 1); });
  if (n) n.addEventListener('click', function () { go(i + 1); });
  go(0);
}

function wireSaves() {
  [].forEach.call(document.querySelectorAll('.save'), function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var on = b.classList.toggle('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.querySelector('.save-t').textContent = on ? 'Saved' : 'Save';
    });
  });
}

/* ---------------- tools ---------------- */
function wireBMI() {
  var h = document.getElementById('bmiH'), w = document.getElementById('bmiW');
  if (!h || !w) return;
  function calc() {
    var hv = +h.value / 100, wv = +w.value;
    var b = wv / (hv * hv);
    document.getElementById('bmiHv').textContent = h.value + ' cm';
    document.getElementById('bmiWv').textContent = w.value + ' kg';
    document.getElementById('bmiOut').textContent = b.toFixed(1);
    var band = b < 18.5 ? 'Underweight' : b < 23 ? 'Healthy range' : b < 25 ? 'Above healthy range' : b < 30 ? 'Overweight' : 'Obese';
    document.getElementById('bmiBand').textContent = band;
  }
  h.addEventListener('input', calc);
  w.addEventListener('input', calc);
  calc();
}

function wireDose() {
  var w = document.getElementById('doseW'), s = document.getElementById('doseS');
  if (!w || !s) return;
  function calc() {
    var wv = +w.value, mg = +s.value;
    document.getElementById('doseWv').textContent = w.value + ' kg';
    document.getElementById('doseSv').textContent = s.value + ' mg/kg';
    document.getElementById('doseOut').textContent = Math.round(wv * mg);
    document.getElementById('doseDay').textContent = Math.round(wv * mg * 3) + ' mg over 3 doses';
  }
  w.addEventListener('input', calc);
  s.addEventListener('input', calc);
  calc();
}

/* symptom checker: small branching flow */
var TRIAGE = {
  start: {
    q: 'What is troubling you most right now?',
    a: [
      { t: 'Chest pain or tightness', go: 'chest' },
      { t: 'Fever and body ache', go: 'fever' },
      { t: 'Persistent cough', go: 'cough' },
      { t: 'Headache', go: 'head' }
    ]
  },
  chest: {
    q: 'Is the pain spreading to your arm, jaw or back, or are you short of breath?',
    a: [
      { t: 'Yes, one or both', end: 'emergency' },
      { t: 'No, it is localised and mild', end: 'soon' }
    ]
  },
  fever: {
    q: 'How long have you had the fever?',
    a: [
      { t: 'Under 3 days', end: 'self' },
      { t: '3 to 5 days', end: 'soon' },
      { t: 'More than 5 days, or above 39°C', end: 'urgent' }
    ]
  },
  cough: {
    q: 'Is there blood in what you cough up, or weight loss over recent weeks?',
    a: [
      { t: 'Yes', end: 'urgent' },
      { t: 'No, dry cough only', end: 'self' },
      { t: 'No, but it has lasted over 3 weeks', end: 'soon' }
    ]
  },
  head: {
    q: 'Did it start suddenly and severely, with neck stiffness or vision change?',
    a: [
      { t: 'Yes', end: 'emergency' },
      { t: 'No, it builds gradually', end: 'self' }
    ]
  }
};

var ENDINGS = {
  emergency: {
    dot: 'dot-alert', chip: 'chip-alert', t: 'Seek emergency care now',
    p: 'These features need assessment without delay. Call 108 for an ambulance, or go to the nearest emergency department. Do not drive yourself.'
  },
  urgent: {
    dot: 'dot-warn', chip: 'chip-warn', t: 'See a doctor within 24 hours',
    p: 'Book an urgent consultation today. Bring a note of your temperature readings and any medicines you have taken.'
  },
  soon: {
    dot: 'dot-warn', chip: 'chip-warn', t: 'Book an appointment this week',
    p: 'This is worth a proper examination, though it does not appear to be an emergency. Track your symptoms in the app in the meantime.'
  },
  self: {
    dot: '', chip: '', t: 'Self-care and monitoring',
    p: 'Rest, fluids and monitoring are reasonable first steps. Come back to this checker if anything worsens or new symptoms appear.'
  }
};

function wireTriage() {
  var box = document.getElementById('triage');
  if (!box) return;
  var node = 'start';

  function render() {
    var n = TRIAGE[node];
    box.innerHTML = '<span class="dotlabel"><span class="dot"></span>Question</span>' +
      '<h3>' + n.q + '</h3>' +
      n.a.map(function (o, i) {
        return '<button class="q-opt" data-i="' + i + '">' + o.t + '</button>';
      }).join('');
    [].forEach.call(box.querySelectorAll('.q-opt'), function (b) {
      b.addEventListener('click', function () {
        var o = n.a[+b.getAttribute('data-i')];
        if (o.end) { finish(o.end); } else { node = o.go; render(); }
      });
    });
  }

  function finish(key) {
    var e = ENDINGS[key];
    box.innerHTML =
      '<span class="dotlabel"><span class="dot ' + e.dot + '"></span>Guidance</span>' +
      '<h3>' + e.t + '</h3><p>' + e.p + '</p>' +
      '<div class="notice notice-alert" style="margin:16px 0"><strong>This is not medical advice.</strong> ' +
      'Stackly Health offers general guidance only and cannot diagnose. If you believe this is an emergency, call 108 immediately.</div>' +
      '<button class="btn btn-ghost" id="againBtn">Start again</button>';
    var again = document.getElementById('againBtn');
    if (again) again.addEventListener('click', function () { node = 'start'; render(); });
  }

  render();
}

/* ---------------- boot ---------------- */
document.addEventListener('DOMContentLoaded', function () {
  buildNav();
  sweepLinks();      // must run after buildNav so generated links are swept too
  wireSplash();
  wireForms();
  wireRoles();
  wireDash();
  wireReveal();
  wireChart();
  wireAcc();
  wireCarousel();
  wireSaves();
  wireBMI();
  wireDose();
  wireTriage();
});
