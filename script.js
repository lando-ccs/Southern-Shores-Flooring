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

  // Room tabs + angle dots: swap the photo pair in the slider
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ba-tab'));
  var views = Array.prototype.slice.call(document.querySelectorAll('.ba-view'));
  var pager = document.querySelector('.ba-pager');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.ba-step'));
  var current = []; // the shots of the room on screen
  var afterImg = slider.querySelector('.ba-img--after');
  var beforeImg = slider.querySelector('.ba-img--before');
  var afterTag = slider.querySelector('.ba-tag--after');
  var defaultTag = afterTag ? afterTag.textContent : '';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fill(img, view, side) {
    img.loading = 'eager';
    img.sizes = view.dataset.sizes;
    img.srcset = view.dataset[side + 'Srcset'];
    img.src = view.dataset[side + 'Src'];
    img.alt = view.dataset[side + 'Alt'];
    img.width = Number(view.dataset.w);
    img.height = Number(view.dataset.h);
  }

  function show(view) {
    if (view.getAttribute('aria-pressed') === 'true') return;
    views.forEach(function (v) { v.setAttribute('aria-pressed', v === view ? 'true' : 'false'); });

    var swap = function () {
      fill(afterImg, view, 'after');
      fill(beforeImg, view, 'before');
      afterImg.style.objectPosition = view.dataset.afterPosition || '';
      if (afterTag) afterTag.textContent = view.dataset.tag || defaultTag;
      slider.style.setProperty('--ratio', view.dataset.ratio);
      set(50);
      var ready = [afterImg, beforeImg].map(function (img) {
        return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      });
      Promise.all(ready).then(function () { slider.classList.remove('is-switching'); });
    };

    if (reduceMotion) { swap(); return; }
    slider.classList.add('is-switching');
    setTimeout(swap, 250); // let the old photos fade out first
  }

  function selectRoom(tab, moveFocus) {
    if (tab.getAttribute('aria-selected') === 'true') return;
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    if (moveFocus) tab.focus();
    slider.setAttribute('aria-labelledby', tab.id);

    current = views.filter(function (v) { return v.dataset.room === tab.dataset.room; });
    views.forEach(function (v) { v.hidden = current.indexOf(v) === -1; });
    if (pager) pager.hidden = current.length < 2; // no switcher for a room with one shot
    if (current.length) show(current[0]);
  }

  views.forEach(function (view) {
    view.addEventListener('click', function () { show(view); });
  });

  // Arrows step through the room's shots and wrap around
  steps.forEach(function (button) {
    button.addEventListener('click', function () {
      var at = current.findIndex(function (v) { return v.getAttribute('aria-pressed') === 'true'; });
      var next = (at + Number(button.dataset.step) + current.length) % current.length;
      show(current[next]);
    });
  });

  var startTab = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
  if (startTab) current = views.filter(function (v) { return v.dataset.room === startTab.dataset.room; });
  if (pager) pager.hidden = current.length < 2;

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectRoom(tab, false); });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (event.key === 'Home') next = tabs[0];
      if (event.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      event.preventDefault();
      selectRoom(next, true);
    });
  });
})();

// ---------- Videos: load and play only while on screen ----------
(function () {
  var videos = Array.prototype.slice.call(document.querySelectorAll('video[data-src]'));
  if (!videos.length) return;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load(video) {
    if (!video.poster && video.dataset.poster) video.poster = video.dataset.poster;
  }
  function start(video) {
    load(video);
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.muted = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  videos.forEach(function (video) {
    var card = video.closest('.video-card');
    var button = card && card.querySelector('.video-toggle');
    video.userPaused = false;

    video.addEventListener('play', function () {
      if (card) card.classList.add('is-playing');
      if (button) button.setAttribute('aria-label', 'Pause video');
    });
    video.addEventListener('pause', function () {
      if (card) card.classList.remove('is-playing');
      if (button) button.setAttribute('aria-label', 'Play video');
    });

    if (button) {
      if (reduceMotion) card.classList.add('big-play');
      button.addEventListener('click', function () {
        if (video.paused) { video.userPaused = false; start(video); }
        else { video.userPaused = true; video.pause(); }
      });
    }
  });

  if (!('IntersectionObserver' in window)) {
    videos.forEach(load);
    return;
  }

  // Fetch the poster image a little before the video scrolls into view
  var nearby = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      load(entry.target);
      nearby.unobserve(entry.target);
    });
  }, { rootMargin: '300px 0px' });

  // Play while at least half on screen; pause once it leaves
  var onScreen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (entry.isIntersecting) {
        if (!reduceMotion && !video.userPaused) start(video);
      } else if (!video.paused) {
        video.pause();
      }
    });
  }, { threshold: 0.5 });

  videos.forEach(function (video) {
    nearby.observe(video);
    onScreen.observe(video);
  });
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
