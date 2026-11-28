// Mobile menu
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = 'Menu';
    }
  });
})();

// Calendar: hide engagements whose last day (data-end) has passed
(function () {
  var events = document.querySelectorAll('.calendar [data-end]');
  if (!events.length) return;
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var shown = 0;
  events.forEach(function (el) {
    var end = new Date(el.getAttribute('data-end') + 'T23:59:59');
    if (end < today) el.hidden = true; else shown++;
  });
  var empty = document.querySelector('.calendar-empty');
  if (empty && shown === 0) empty.hidden = false;
})();

// Engagements page: move finished engagements from "Upcoming" to "Past engagements"
(function () {
  var upcoming = document.getElementById('upcoming-list');
  var pastHeading = document.getElementById('past');
  if (!upcoming || !pastHeading) return;
  var today = new Date();
  today.setHours(0, 0, 0, 0);

  function pastListFor(year) {
    var list = document.querySelector('.event-list[data-year="' + year + '"]');
    if (list) return list;
    // Create the year heading and list in the right place (newest year first)
    var h = document.createElement('h3');
    h.className = 'year-heading';
    h.textContent = year;
    list = document.createElement('ol');
    list.className = 'event-list';
    list.setAttribute('data-year', year);
    var after = pastHeading;
    document.querySelectorAll('.event-list[data-year]').forEach(function (l) {
      if (Number(l.getAttribute('data-year')) > Number(year)) after = l;
    });
    after.after(h, list);
    return list;
  }

  // Upcoming is oldest-first and past is newest-first, so prepend each in turn
  Array.prototype.slice.call(upcoming.querySelectorAll(':scope > li[data-end]')).forEach(function (li) {
    var end = li.getAttribute('data-end');
    if (new Date(end + 'T23:59:59') < today) {
      pastListFor(end.slice(0, 4)).prepend(li);
    }
  });

  if (!upcoming.querySelector(':scope > li')) {
    var p = document.createElement('p');
    p.className = 'calendar-empty';
    p.textContent = 'New dates will be announced soon.';
    upcoming.replaceWith(p);
  }
})();

// Video: load the YouTube player only when tapped
document.querySelectorAll('.video-frame[data-youtube]').forEach(function (frame) {
  var btn = frame.querySelector('.video-play');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var id = frame.getAttribute('data-youtube');
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    iframe.title = btn.getAttribute('aria-label').replace('Play: ', '');
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
  });
});

// Respect reduced-motion: keep the hero clip still
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.hero video').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
}
