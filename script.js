// ---------- Motion: scroll reveal + nav shadow ----------
(function () {
  var root = document.documentElement;
  root.classList.add('motion-ready'); // tells the safety net in <head> that this file ran

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('[data-reveal]');

  // Cards in the same row come in one after another (60ms apart)
  document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
    var kids = group.querySelectorAll(':scope > [data-reveal]');
    kids.forEach(function (el, i) { el.style.setProperty('--reveal-delay', (i * 60) + 'ms'); });
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // each element animates only once
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { observer.observe(el); });
  }

  // Soft shadow under the nav once the page is scrolled
  var header = document.querySelector('.site-header');
  if (header) {
    var ticking = false;
    var update = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 4);
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
})();

// ---------- Before / after drag-to-compare ----------
(function () {
  var slider = document.querySelector('.ba-slider');
  if (!slider) return;
  var handle = slider.querySelector('.ba-handle');
  var pos = 50;
  var dragging = false;

  function set(value) {
    pos = Math.max(0, Math.min(100, value));
    slider.style.setProperty('--pos', pos + '%');
    slider.classList.toggle('hide-before', pos < 14);
    slider.classList.toggle('hide-after', pos > 86);
    var rounded = Math.round(pos);
    handle.setAttribute('aria-valuenow', rounded);
    handle.setAttribute('aria-valuetext', rounded + '% before photo showing');
  }

  function fromPointer(event) {
    var box = slider.getBoundingClientRect();
    set(((event.clientX - box.left) / box.width) * 100);
  }

  slider.addEventListener('pointerdown', function (event) {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = true;
    slider.setPointerCapture(event.pointerId);
    fromPointer(event);
  });
  slider.addEventListener('pointermove', function (event) { if (dragging) fromPointer(event); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (type) {
    slider.addEventListener(type, function () { dragging = false; });
  });

  handle.addEventListener('keydown', function (event) {
    var step = event.shiftKey ? 10 : 5;
    var keys = {
      ArrowLeft: pos - step, ArrowDown: pos - step,
      ArrowRight: pos + step, ArrowUp: pos + step,
      PageDown: pos - 20, PageUp: pos + 20,
      Home: 0, End: 100
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    set(keys[event.key]);
  });

  set(50);
})();

// ---------- Estimate form ----------
// Sends to Web3Forms without leaving the page, then shows the thank-you message.
(function () {
  var form = document.getElementById('estimate-form');
  if (!form) return;

  var status = form.querySelector('.form-status');
  var button = form.querySelector('button[type="submit"]');
  var thanks = document.getElementById('form-thanks');
  var fallback = 'Please call or text 843-742-9776.';

  // Plain-English error messages for fields that need a certain format
  // (the browser's built-in messages are vague, like "Match the requested format").
  form.querySelectorAll('[data-error]').forEach(function (field) {
    field.addEventListener('invalid', function () {
      if (field.validity.valueMissing) field.setCustomValidity('');
      else field.setCustomValidity(field.dataset.error);
    });
    field.addEventListener('input', function () { field.setCustomValidity(''); });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    // Spam trap: real people never tick this hidden box.
    if (form.botcheck.checked) return;

    var key = form.access_key.value;
    if (!key || key.indexOf('YOUR_') === 0) {
      status.textContent = "The form isn't connected yet. " + fallback;
      return;
    }

    var data = {};
    new FormData(form).forEach(function (value, name) { data[name] = value; });

    var label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        if (!result.success) throw new Error(result.message || 'Send failed');
        form.reset();
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function () {
        status.textContent = "Sorry, that didn't go through. " + fallback;
      })
      .then(function () {
        button.disabled = false;
        button.textContent = label;
      });
  });
})();
