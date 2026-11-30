/* ------------------------------------------------------------------
   Shared invitation data + helpers for all five versions.
   - INVITE: the exact wording and event details (single source of truth)
   - Invite.eventCard(): card markup (each version styles it)
   - Invite.ics(): Apple / Outlook calendar file, both events, Asia/Kolkata
   - Invite.countdown(), Invite.music(), Invite.grain(), Invite.onIdle()
   - Invite.onFirstTap(), Invite.tapCue(): nothing moves until the first tap
   - Invite.settings: auto-scroll on/off + writing speed, from settings.json
     (edited on the /admin page)
   - Invite.frame(): place the photo so the clasped hands land on a target point
------------------------------------------------------------------- */
(function () {
  "use strict";

  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/[^/]*$/, "") : "../shared/";
  })();

  var INVITE = {
    blessing: "With the blessings of God Almighty",
    hosts: "Mr. Jose Michael & Mrs. Delna Jose",
    hostsAddress: "Erakathu House, Bangalore",
    invitation: "request the pleasure of your presence at the marriage of their son",
    groom: "Samuel Jose",
    connector: "with",
    bride: "Christeena Chacko",
    brideParents: "d/o Mr. Chacko C V & Mrs. Beena Chacko",
    brideAddress: "Chirackal Manavalan House, Ayroor P O",
    footer: "With love, the Jose family",
    photoAlt: "Samuel and Christeena holding hands in warm golden light",
    photo: BASE + "hero.jpg",
    music: BASE + "music.mp3",
    // Focal point of the clasped hands in hero.jpg (fraction of width/height)
    hands: { x: 0.337, y: 0.69 },
    photoSize: { w: 1334, h: 2000 },
    // 10 Jan 2027, 3:00 PM IST
    target: Date.UTC(2027, 0, 10, 9, 30, 0),
    events: [
      {
        id: "matrimony",
        name: "Holy Matrimony",
        day: "Sunday",
        date: "10 January 2027",
        dateShort: "Sun · 10 Jan 2027",
        time: "3:00 PM",
        venue: ["St Thomas Church, HAL", "Jeevan Bima Nagar, Bengaluru"],
        map: "https://maps.app.goo.gl/r3G1Q3aFHgnMkExk7",
        gcal: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Holy+Matrimony+%E2%80%94+Samuel+%26+Christeena&dates=20270110T093000Z/20270110T113000Z&location=St+Thomas+Church,+HAL,+Jeevan+Bima+Nagar,+Bengaluru",
        start: "20270110T150000",
        end: "20270110T170000",
        location: "St Thomas Church, HAL, Jeevan Bima Nagar, Bengaluru"
      },
      {
        id: "reception",
        name: "Wedding Reception",
        day: "Sunday",
        date: "10 January 2027",
        dateShort: "Sun · 10 Jan 2027",
        time: "from 7:00 PM",
        venue: ["The Lily Pond", "Balagere Main Road, Bengaluru"],
        map: "https://maps.app.goo.gl/ro5bjaEdzCzWSvpM9",
        gcal: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Wedding+Reception+%E2%80%94+Samuel+%26+Christeena&dates=20270110T133000Z/20270110T163000Z&location=The+Lily+Pond,+Balagere+Main+Road,+Bengaluru",
        start: "20270110T190000",
        end: "20270110T220000",
        location: "The Lily Pond, Balagere Main Road, Bengaluru"
      }
    ]
  };

  var ICON = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11.2A6.5 6.5 0 0 1 12 3.3a6.5 6.5 0 0 1 6.5 6.5C18.5 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---------- Event card markup ---------- */
  function eventCard(ev, opts) {
    opts = opts || {};
    var tag = opts.tag || "article";
    var h = opts.heading || "h3";
    var menuId = "cal-" + ev.id + (opts.suffix || "");
    return (
      "<" + tag + ' class="ev ' + (opts.cls || "") + '" aria-labelledby="ev-' + ev.id + (opts.suffix || "") + '">' +
      (opts.before || "") +
      "<" + h + ' class="ev-name" id="ev-' + ev.id + (opts.suffix || "") + '">' + esc(ev.name) + "</" + h + ">" +
      '<p class="ev-when"><span class="ev-day">' + esc(ev.day + ", " + ev.date) + '</span><span class="ev-time">' + esc(ev.time) + "</span></p>" +
      '<p class="ev-venue"><span>' + esc(ev.venue[0]) + "</span><span>" + esc(ev.venue[1]) + "</span></p>" +
      (opts.actions === false ? "" :
      '<div class="ev-actions">' +
      '<a class="btn" href="' + esc(ev.map) + '" target="_blank" rel="noopener">' + ICON.pin + "<span>Directions</span></a>" +
      '<div class="cal"><button class="btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="' + menuId + '">' + ICON.cal + "<span>Add to calendar</span></button>" +
      '<div class="cal-menu" id="' + menuId + '" hidden>' +
      '<a href="' + esc(ev.gcal) + '" target="_blank" rel="noopener">Google Calendar</a>' +
      '<button type="button" data-ics>Apple Calendar (.ics)<small>Adds both events</small></button>' +
      "</div></div></div>") +
      (opts.after || "") +
      "</" + tag + ">"
    );
  }

  /* ---------- .ics (both events, Asia/Kolkata) ---------- */
  function icsText() {
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jose family//Wedding invitation//EN",
      "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Samuel & Christeena",
      "BEGIN:VTIMEZONE", "TZID:Asia/Kolkata", "BEGIN:STANDARD", "DTSTART:19700101T000000",
      "TZOFFSETFROM:+0530", "TZOFFSETTO:+0530", "TZNAME:IST", "END:STANDARD", "END:VTIMEZONE"
    ];
    INVITE.events.forEach(function (ev) {
      lines.push(
        "BEGIN:VEVENT",
        "UID:" + ev.id + "-20270110@samuel-christeena",
        "DTSTAMP:" + stamp,
        "DTSTART;TZID=Asia/Kolkata:" + ev.start,
        "DTEND;TZID=Asia/Kolkata:" + ev.end,
        "SUMMARY:" + ev.name + " — Samuel & Christeena",
        "LOCATION:" + ev.location.replace(/,/g, "\\,"),
        "DESCRIPTION:Directions: " + ev.map,
        "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", "DESCRIPTION:" + ev.name, "END:VALARM",
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }
  function downloadIcs() {
    var blob = new Blob([icsText()], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "samuel-christeena-wedding.ics";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  /* ---------- Wire calendar menus inside a root ---------- */
  var openMenu = null;
  function closeMenu(focusBtn) {
    if (!openMenu) return;
    openMenu.menu.hidden = true;
    openMenu.btn.setAttribute("aria-expanded", "false");
    if (focusBtn) openMenu.btn.focus();
    openMenu = null;
  }
  function wire(root) {
    (root || document).querySelectorAll(".cal").forEach(function (cal) {
      if (cal.dataset.wired) return;
      cal.dataset.wired = "1";
      var btn = cal.querySelector("button[aria-controls]");
      var menu = cal.querySelector(".cal-menu");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var isOpen = openMenu && openMenu.menu === menu;
        closeMenu();
        if (isOpen) return;
        // open upwards if there isn't room below
        var r = btn.getBoundingClientRect();
        cal.classList.toggle("up", window.innerHeight - r.bottom < 150);
        menu.hidden = false;
        btn.setAttribute("aria-expanded", "true");
        openMenu = { menu: menu, btn: btn };
        var first = menu.querySelector("a,button");
        if (first) first.focus({ preventScroll: true });
      });
      menu.addEventListener("click", function (e) {
        e.stopPropagation();
        if (e.target.closest("[data-ics]")) downloadIcs();
        if (e.target.closest("a,button")) setTimeout(closeMenu, 50);
      });
    });
  }
  document.addEventListener("click", function () { closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(true); });

  /* ---------- Countdown (days · hours · minutes) ---------- */
  function countdown(root) {
    var d = root.querySelector('[data-cd="d"]'),
        h = root.querySelector('[data-cd="h"]'),
        m = root.querySelector('[data-cd="m"]');
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    function tick() {
      var diff = Math.max(0, INVITE.target - Date.now());
      var mins = Math.floor(diff / 60000);
      d.textContent = Math.floor(mins / 1440);
      h.textContent = pad(Math.floor((mins % 1440) / 60));
      m.textContent = pad(mins % 60);
      if (diff === 0) root.classList.add("cd-done");
    }
    tick();
    setInterval(tick, 20000);
  }
  function countdownHTML(cls) {
    return '<div class="cd ' + (cls || "") + '" role="timer" aria-label="Time until the wedding">' +
      '<div class="cd-unit"><span class="cd-num" data-cd="d">0</span><span class="cd-lab">days</span></div>' +
      '<span class="cd-dot" aria-hidden="true">·</span>' +
      '<div class="cd-unit"><span class="cd-num" data-cd="h">00</span><span class="cd-lab">hours</span></div>' +
      '<span class="cd-dot" aria-hidden="true">·</span>' +
      '<div class="cd-unit"><span class="cd-num" data-cd="m">00</span><span class="cd-lab">minutes</span></div>' +
      "</div>";
  }

  /* ---------- Live settings ----------
     settings.json is edited from the /admin page (it commits through the
     GitHub API, and Pages redeploys in about a minute). Each page fetches it
     fresh on load; until it arrives, or if it fails, the defaults below apply.
     The object is updated in place, so code that reads it each time it needs a
     value picks up the change.
       autoScroll   – false: nothing scrolls on its own (the guest scrolls)
       writingSpeed – 1 is normal; 2 writes twice as fast, 0.5 half as fast */
  var settings = { autoScroll: true, writingSpeed: 1 };
  var settingsReady = (window.fetch ? fetch(BASE + "settings.json?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (j) {
      if (typeof j.autoScroll === "boolean") settings.autoScroll = j.autoScroll;
      var w = +j.writingSpeed;
      if (w > 0) settings.writingSpeed = Math.min(4, Math.max(.25, w));
    })
    .catch(function () {}) : Promise.resolve()).then(function () { return settings; });

  /* ---------- First tap ----------
     Nothing moves on its own and no sound plays until the guest's first tap
     (or key press). onFirstTap(cb) runs cb then, or at once if it already
     happened. tapCue() shows a quiet "tap to begin" until that tap. */
  var tapped = false, tapCbs = [];
  var TAP_EVS = ["pointerup", "touchend", "click", "keydown"];
  function firstTap() {
    if (tapped) return;
    tapped = true;
    TAP_EVS.forEach(function (e) { window.removeEventListener(e, firstTap, true); });
    tapCbs.splice(0).forEach(function (cb) { try { cb(); } catch (err) { setTimeout(function () { throw err; }); } });
  }
  TAP_EVS.forEach(function (e) { window.addEventListener(e, firstTap, { capture: true, passive: true }); });
  function onFirstTap(cb) { if (tapped) cb(); else tapCbs.push(cb); }
  function tapCue(text, delay) {
    if (tapped) return;
    var c = document.createElement("p");
    c.className = "tap-cue"; c.setAttribute("aria-hidden", "true");
    c.textContent = text || "tap to begin";
    document.body.appendChild(c);
    var t = setTimeout(function () { c.classList.add("show"); }, delay == null ? 1200 : delay);
    onFirstTap(function () {
      clearTimeout(t); c.classList.remove("show");
      setTimeout(function () { c.remove(); }, 900);
    });
  }

  /* ---------- Background music ---------- */
  /* No button: phones only allow sound after a tap, so the song starts on the
     guest's first tap or key press and loops. Volume is left to the phone. It
     pauses while the page is in the background and resumes when they return. */
  function music() {
    var audio = null, started = false, resume = false;
    var evs = ["pointerdown", "touchend", "click", "keydown"];
    function start() {
      if (started) return;
      if (!audio) {
        audio = new Audio(INVITE.music);
        audio.loop = true;
        audio.addEventListener("error", stop);
      }
      var p = audio.play();
      if (p && p.then) p.then(ok, function () {}); else ok();
    }
    function ok() { started = true; stop(); }
    function stop() { evs.forEach(function (e) { window.removeEventListener(e, start, true); }); }
    evs.forEach(function (e) { window.addEventListener(e, start, { capture: true, passive: true }); });
    document.addEventListener("visibilitychange", function () {
      if (!audio || !started) return;
      if (document.hidden) { resume = !audio.paused; audio.pause(); }
      else if (resume) audio.play().catch(function () {});
    });
  }

  /* ---------- Grain overlay ---------- */
  function grain() {
    var g = document.createElement("div");
    g.className = "grain";
    g.setAttribute("aria-hidden", "true");
    document.body.appendChild(g);
  }

  /* ---------- Idle auto-advance ---------- */
  function onIdle(ms, cb) {
    var t, done = false;
    var evs = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"];
    function reset() { if (done) return; clearTimeout(t); t = setTimeout(fire, ms); }
    function fire() { if (done) return; cancel(); cb(); }
    function cancel() {
      done = true; clearTimeout(t);
      evs.forEach(function (e) { window.removeEventListener(e, reset, true); });
    }
    evs.forEach(function (e) { window.addEventListener(e, reset, { capture: true, passive: true }); });
    reset();
    return cancel;
  }

  /* ---------- Frame the photo: hands at (tx, ty) inside box (W x H) ----------
     Non-destructive: computes size + offset for an absolutely positioned <img>
     so it always covers the box and the hands sit on the requested point. */
  function frameRect(W, H, tx, ty, minScale) {
    var p = INVITE.photoSize, f = INVITE.hands;
    var s = Math.max(
      W / p.w, H / p.h,
      tx / (f.x * p.w), (W - tx) / ((1 - f.x) * p.w),
      ty / (f.y * p.h), (H - ty) / ((1 - f.y) * p.h)
    ) * (minScale || 1);
    var w = p.w * s, h = p.h * s;
    var left = Math.min(0, Math.max(W - w, tx - f.x * w));
    var top = Math.min(0, Math.max(H - h, ty - f.y * h));
    return { w: w, h: h, left: left, top: top, hx: left + f.x * w, hy: top + f.y * h };
  }
  function frame(img, box, tx, ty, minScale) {
    var W = box.clientWidth, H = box.clientHeight;
    var r = frameRect(W, H, typeof tx === "function" ? tx(W, H) : tx, typeof ty === "function" ? ty(W, H) : ty, minScale);
    img.style.cssText += ";position:absolute;object-fit:fill;max-width:none;width:" + r.w + "px;height:" + r.h + "px;left:" + r.left + "px;top:" + r.top + "px;inset:auto;";
    img.style.left = r.left + "px"; img.style.top = r.top + "px";
    return r;
  }

  // an invitation should always open at the beginning of its story
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  var rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.INVITE = INVITE;
  window.Invite = {
    data: INVITE, icon: ICON, esc: esc,
    eventCard: eventCard, wire: wire, ics: downloadIcs, icsText: icsText,
    countdown: countdown, countdownHTML: countdownHTML,
    music: music, grain: grain, onIdle: onIdle, onFirstTap: onFirstTap, tapCue: tapCue,
    get tapped() { return tapped; },
    settings: settings, settingsReady: settingsReady,
    frame: frame, frameRect: frameRect,
    reducedMotion: rm
  };
})();
