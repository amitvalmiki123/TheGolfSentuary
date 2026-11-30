/* ==========================================================================
   Portfolio app — hash router, views, motion. Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.MAX_DATA;
  var CATS = window.MAX_CATEGORIES || {};
  var view = document.getElementById("view");
  var nav = document.getElementById("nav");

  /* ------------------------------ helpers ------------------------------ */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isExternal(url) { return /^https?:/i.test(String(url || "")); }
  var heroTimer = null;

  function heroPhotos() {
    var p = D.profile;
    var list = (p.photos && p.photos.length) ? p.photos : (p.avatar ? [p.avatar] : []);
    return list.filter(Boolean);
  }

  function orbMedia() {
    var photos = heroPhotos();
    if (!photos.length) {
      return '<div class="orb-inner">' +
        '<span class="mono">Hello, I am</span>' +
        "<strong>" + esc(D.profile.alias) + "</strong>" +
        "<em>" + esc(D.profile.role) + "</em>" +
      "</div>";
    }
    var slides = photos.map(function (src, i) {
      return '<img class="orb-slide' + (i === 0 ? " is-active" : "") + '" src="' + esc(src) + '"' +
        ' alt="' + esc(D.profile.name) + (photos.length > 1 ? " — photo " + (i + 1) : "") + '"' +
        ' loading="' + (i === 0 ? "eager" : "lazy") + '" decoding="async" />';
    }).join("");
    var dots = photos.length > 1
      ? '<div class="orb-dots">' + photos.map(function (_, i) {
          return '<button type="button" class="orb-dot' + (i === 0 ? " is-active" : "") +
            '" data-slide="' + i + '" aria-label="Show photo ' + (i + 1) + '"></button>';
        }).join("") + "</div>"
      : "";
    return '<div class="orb-slider">' + slides + "</div>" + dots;
  }

  function appLink(slug, key) {
    var app = D.apps.filter(function (a) { return a.slug === slug; })[0];
    return (app && app.links && app.links[key]) || "";
  }
  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function mq(query) {
    try { return window.matchMedia(query).matches; } catch (e) { return false; }
  }
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }

  /* ------------------------------- icons ------------------------------- */
  var I = {
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5l-7 7"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.2 12H5.2L4 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    wordpress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M4 9h6.5l2 9M20 9h-5l-3.4 12M7 9l4 12"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .8a11.2 11.2 0 0 0-3.5 21.8c.6.1.8-.2.8-.6v-2c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.3-5.1-5.6 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 3 1.1a10.4 10.4 0 0 1 5.5 0c2.1-1.4 3-1.1 3-1.1.6 1.5.2 2.6.1 2.9.7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.3-5.1 5.6.4.4.8 1.1.8 2.2v3.3c0 .4.2.7.8.6A11.2 11.2 0 0 0 12 .8Z"/></svg>',
  };

  /* ------------------------------- routes ------------------------------ */
  var ROUTES = [
    { id: "home", label: "Dashboard", icon: "grid" },
    { id: "projects", label: "Projects", icon: "layers", badge: D.projects.length },
    { id: "websites", label: "Websites", icon: "globe", badge: D.projects.filter(function (p) { return p.category !== "app"; }).length },
    { id: "apps", label: "Apps", icon: "phone", badge: D.apps.length },
    { id: "skills", label: "Skills", icon: "spark" },
    { id: "about", label: "About", icon: "user" },
    { id: "contact", label: "Contact", icon: "mail" },
  ];

  function renderNav() {
    nav.innerHTML = ROUTES.map(function (r) {
      return (
        '<a class="nav-link" data-route="' + r.id + '" href="#/' + r.id + '">' +
        r.icon + '<span>' + r.label + "</span>" +
        (r.badge ? '<span class="badge">' + r.badge + "</span>" : "") +
        "</a>"
      );
    }).join("");
  }

  /* ------------------------------ pieces ------------------------------- */
  function projectCard(p, i) {
    return (
      '<article class="card accent-' + p.accent + ' reveal" style="--i:' + (i % 9) + '">' +
        '<div class="thumb"><span class="kind">' + esc(CATS[p.category] ? CATS[p.category].label : p.category) + "</span>" +
          '<span class="initials">' + esc(p.initials) + "</span>" +
          '<span class="year">' + esc(p.year) + "</span>" +
        "</div>" +
        '<div class="card-body">' +
          '<h3 class="h3">' + esc(p.title) + "</h3>" +
          "<p>" + esc(p.description) + "</p>" +
          '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
          (p.demoPass
            ? '<button type="button" class="demo-note" data-copy="' + esc(p.demoPass) + '" title="Click to copy the password">🔒 Store preview password: <code>' + esc(p.demoPass) + "</code> <span>copy</span></button>"
            : "") +
          '<div class="card-foot">' +
            (p.demo
              ? '<a class="chip-link live" href="' + esc(p.demo) + '"' + (isExternal(p.demo) ? ' target="_blank" rel="noopener"' : "") + ">" + esc(p.demoLabel || "Live site") + " " + I.ext + "</a>"
              : '<a class="chip-link" href="' + esc(p.repo) + '" target="_blank" rel="noopener">Source code ' + I.ext + "</a>") +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function appCard(a, i) {
    var icon = a.icon
      ? '<div class="app-icon"><img src="' + esc(a.icon) + '" alt="' + esc(a.name) + ' icon" loading="lazy" /></div>'
      : '<div class="app-icon letter">' + esc(a.name.slice(0, 2).toUpperCase()) + "</div>";
    var actions = [];
    if (a.links.apk) actions.push('<a class="btn btn-primary sm" href="' + esc(a.links.apk) + '" target="_blank" rel="noopener" download>' + I.download + " " + esc(a.links.apkLabel || "Download APK") + "</a>");
    if (a.links.web) actions.push('<a class="btn sm" href="' + esc(a.links.web) + '" target="_blank" rel="noopener">' + esc(a.links.webLabel || "Release notes") + "</a>");
    if (a.links.repo) actions.push('<a class="btn sm" href="' + esc(a.links.repo) + '" target="_blank" rel="noopener">' + I.github + " Source</a>");
    return (
      '<article class="app-card reveal" style="--i:' + i + '">' +
        icon +
        '<div class="app-body">' +
          '<div class="app-head"><h3 class="h3">' + esc(a.name) + '</h3><span class="pill"><span class="live-dot"></span>' + esc(a.meta) + "</span></div>" +
          '<p class="muted" style="margin:0;font-size:13.4px">' + esc(a.tagline) + "</p>" +
          "<p>" + esc(a.description) + "</p>" +
          '<ul class="app-features">' + a.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
          '<div class="app-actions">' + actions.join("") + "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function svcCard(s) {
    return (
      '<div class="svc reveal"><div class="svc-icon">' + (I[s.icon] || I.code) + "</div>" +
      '<h3 class="h3">' + esc(s.title) + "</h3><p>" + esc(s.text) + "</p></div>"
    );
  }

  /* -------------------------------- views ------------------------------ */
  var pages = {};

  pages.home = function () {
    var featured = D.projects.slice(0, 3);
    return (
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<span class="pill"><span class="live-dot"></span>' + esc(D.profile.availability) + "</span>" +
          '<h1 class="h1" style="margin-top:16px">Hi, I\'m <span class="grad-text">Amit</span>.<br />I build websites &amp; apps.</h1>' +
          '<p class="lede">' + esc(D.profile.tagline) + "</p>" +
          '<div class="hero-cta">' +
            '<a class="btn btn-primary" href="#/projects">View my work ' + I.arrow + "</a>" +
            '<a class="btn" href="#/apps">' + I.download + " Get MaxMusic</a>" +
            '<a class="btn btn-ghost" href="#/contact">Hire me</a>' +
          "</div>" +
          '<div class="hero-meta">' +
            "<span>" + I.pin + esc(D.profile.location) + "</span>" +
            '<span>' + I.mail + '<a href="mailto:' + esc(D.profile.email) + '">' + esc(D.profile.email) + "</a></span>" +
            '<span>' + I.github + '<a href="' + esc(D.profile.github) + '" target="_blank" rel="noopener">github.com/amitvalmiki123</a></span>' +
          "</div>" +
        "</div>" +
        '<div class="hero-visual">' +
          '<div class="orb">' + orbMedia() + "</div>" +
          '<span class="orbit-chip c1"><i></i>WordPress</span>' +
          '<span class="orbit-chip c2"><i></i>Shopify</span>' +
          '<span class="orbit-chip c3"><i></i>AI Skilled</span>' +
          '<span class="orbit-chip c4"><i></i>Code with AI</span>' +
        "</div>" +
      "</section>" +

      '<section class="stats">' +
        D.stats.map(function (s, i) {
          return '<div class="stat reveal" style="--i:' + i + '"><b data-count="' + s.value + '" data-suffix="' + esc(s.suffix) + '">' + s.value + esc(s.suffix) + '</b><span>' + esc(s.label) + "</span></div>";
        }).join("") +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><p class="eyebrow">Right now</p><h2 class="h2">' + esc(D.now.title) + "</h2></div>" +
        '<a class="link-arrow" href="#/apps">See the app ' + I.arrow + "</a></div>" +
        '<div class="reveal" style="padding:20px;border:1px solid var(--border);border-radius:18px;background:var(--surface);display:flex;gap:16px;align-items:center;flex-wrap:wrap">' +
          '<div class="app-icon" style="width:64px;height:64px;border-radius:18px"><img src="assets/img/maxmusic-192.png" alt="MaxMusic icon" loading="lazy" /></div>' +
          '<div style="flex:1;min-width:200px"><p style="margin:0;color:var(--muted);font-size:13.4px">' + D.now.text + "</p></div>" +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<a class="btn btn-primary sm" href="' + esc(appLink("maxmusic", "apk")) + '" target="_blank" rel="noopener" download>' + I.download + " Download APK</a>" +
            '<a class="btn sm" href="' + esc(appLink("maxmusic", "web")) + '" target="_blank" rel="noopener">Open on PC</a>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><p class="eyebrow">What I do</p><h2 class="h2">Services</h2></div>' +
        '<a class="link-arrow" href="#/contact">Start a project ' + I.arrow + "</a></div>" +
        '<div class="grid cols-2">' + D.services.map(svcCard).join("") + "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><p class="eyebrow">Selected work</p><h2 class="h2">Featured projects</h2></div>' +
        '<a class="link-arrow" href="#/projects">All ' + D.projects.length + " projects " + I.arrow + "</a></div>" +
        '<div class="grid cols-3">' + featured.map(projectCard).join("") + "</div>" +
      "</section>" +

      marquee() +

      '<section class="section" style="margin-bottom:0">' +
        '<div class="reveal" style="padding:clamp(22px,3vw,36px);border-radius:26px;border:1px solid var(--border);background:linear-gradient(150deg,rgba(139,92,255,.16),rgba(255,79,216,.08) 55%,transparent);display:flex;gap:20px;justify-content:space-between;align-items:center;flex-wrap:wrap">' +
          '<div><p class="eyebrow" style="margin-bottom:8px">Let\'s build something</p><h2 class="h2">Got a website or app idea?</h2>' +
          '<p class="muted" style="margin:8px 0 0;font-size:13.4px">Tell me what you need — I\'ll reply with an honest scope and timeline.</p></div>' +
          '<a class="btn btn-primary" href="#/contact">Get in touch ' + I.arrow + "</a>" +
        "</div>" +
      "</section>"
    );
  };

  function marquee() {
    var items = D.tools.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
    return '<div class="marquee" aria-hidden="true"><div class="marquee-track">' + items + items + "</div></div>";
  }

  var filters = { cat: "all", q: "" };

  pages.projects = function () {
    return (
      '<header class="page-head">' +
        '<p class="eyebrow">Work</p>' +
        '<h1 class="h2">All projects</h1>' +
        '<p class="lede">Websites, stores and apps I have designed and built — from client Shopify themes to a full Android music app.</p>' +
      "</header>" +
      '<div class="filters" id="filters">' +
        Object.keys(CATS).map(function (k) {
          var c = D.projects.filter(function (p) { return k === "all" || p.category === k; }).length;
          return '<button class="chip" data-cat="' + k + '">' + esc(CATS[k].label) + '<span class="count">' + c + "</span></button>";
        }).join("") +
        '<label class="search">' + '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>' +
          '<input id="projSearch" type="search" placeholder="Search projects…" autocomplete="off" />' +
        "</label>" +
      "</div>" +
      '<div class="grid cols-3" id="projGrid"></div>' +
      '<p class="empty" id="projEmpty" hidden>No project matches that filter.</p>'
    );
  };

  pages.websites = function () {
    var groups = [
      { cat: "shopify", title: "Shopify stores & themes", sub: "Custom storefronts, Dawn-based themes and inner-page template sets." },
      { cat: "wordpress", title: "WordPress sites", sub: "Business builds with custom fields, flexible sections and an editable dashboard." },
      { cat: "web", title: "Hand-coded websites", sub: "Plain HTML, CSS and JavaScript — landing pages and brand sites built for speed." },
    ];
    return (
      '<header class="page-head">' +
        '<p class="eyebrow">Client work</p>' +
        '<h1 class="h2">Websites</h1>' +
        '<p class="lede">Stores and sites built for real businesses — the kind of work where the owner has to be able to update it without calling you every week.</p>' +
      "</header>" +
      groups.map(function (g) {
        var items = D.projects.filter(function (p) { return p.category === g.cat; });
        return (
          '<section class="section">' +
            '<div class="section-head"><div><p class="eyebrow">' + items.length + " project" + (items.length === 1 ? "" : "s") + "</p>" +
              '<h2 class="h2" style="font-size:clamp(19px,2vw,24px)">' + esc(g.title) + "</h2>" +
              '<p class="muted" style="margin:6px 0 0;font-size:13px">' + esc(g.sub) + "</p></div></div>" +
            '<div class="grid cols-3">' + items.map(projectCard).join("") + "</div>" +
          "</section>"
        );
      }).join("")
    );
  };

  pages.apps = function () {
    return (
      '<header class="page-head">' +
        '<p class="eyebrow">Products</p>' +
        '<h1 class="h2">Apps</h1>' +
        '<p class="lede">Things I build, ship and maintain myself — including MaxMusic, a full Android music app with background playback, offline downloads and a real update system.</p>' +
      "</header>" +
      '<div class="grid" style="gap:16px">' + D.apps.map(appCard).join("") + "</div>" +
      '<section class="section" style="margin-top:34px">' +
        '<div class="reveal" style="padding:22px;border-radius:20px;border:1px dashed var(--border);background:var(--surface)">' +
          '<h3 class="h3" style="margin-bottom:6px">Installing the apps</h3>' +
          '<p class="muted" style="margin:0;font-size:13px">Tap <strong>Download APK</strong>, then open the file on Android and allow installs from your browser when asked. Both builds are Android-only — on iPhone, use the web version in Safari with <em>Add to Home Screen</em>.</p>' +
        "</div>" +
      "</section>"
    );
  };

  pages.skills = function () {
    return (
      '<header class="page-head">' +
        '<p class="eyebrow">Toolbox</p>' +
        '<h1 class="h2">Skills &amp; stack</h1>' +
        '<p class="lede">What I actually use day to day. Levels are honest: “Advanced” means I ship production work with it, not that I have read the docs once.</p>' +
      "</header>" +
      marquee() +
      '<div class="skill-grid">' +
        D.skills.map(function (s, i) {
          return (
            '<div class="skill-card reveal" style="--i:' + i + '">' +
              "<header><h3 class=\"h3\">" + esc(s.group) + '</h3><span class="level">' + esc(s.level) + "</span></header>" +
              '<div class="bar"><i data-score="' + s.score + '"></i></div>' +
              '<div class="skill-chips">' + s.items.map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div>" +
            "</div>"
          );
        }).join("") +
      "</div>" +
      '<section class="section" style="margin-top:34px">' +
        '<div class="section-head"><div><p class="eyebrow">Also comfortable with</p><h2 class="h2" style="font-size:clamp(19px,2vw,24px)">Working knowledge</h2></div></div>' +
        '<div class="grid cols-2">' +
          '<div class="svc reveal"><h3 class="h3">Shipping</h3><p>Android release builds, keystore signing, GitHub Actions pipelines, APK distribution, PWA installs and updater feeds.</p></div>' +
          '<div class="svc reveal" style="--i:1"><h3 class="h3">Performance</h3><p>Image and font optimisation, lazy loading, provider pagination, IndexedDB caching and keeping a first load under a second.</p></div>' +
        "</div>" +
      "</section>"
    );
  };

  pages.about = function () {
    return (
      '<header class="page-head">' +
        '<p class="eyebrow">About</p>' +
        '<h1 class="h2">A developer who ships</h1>' +
      "</header>" +
      '<div class="about-grid">' +
        '<div class="prose">' +
          D.profile.bio.map(function (p) { return "<p>" + p + "</p>"; }).join("") +
          '<div class="hero-cta"><a class="btn btn-primary" href="#/contact">Work with me ' + I.arrow + "</a>" +
          '<a class="btn" href="' + esc(D.profile.github) + '" target="_blank" rel="noopener">' + I.github + " GitHub</a></div>" +
        "</div>" +
        '<aside class="profile-card reveal">' +
          (D.profile.avatar
            ? '<div class="monogram photo"><img src="' + esc(D.profile.avatar) + '" alt="' + esc(D.profile.name) + '" /></div>'
            : '<div class="monogram"><span>AV</span></div>') +
          "<dl>" +
            "<div><dt>Name</dt><dd>" + esc(D.profile.name) + " · “" + esc(D.profile.alias) + "”</dd></div>" +
            "<div><dt>Role</dt><dd>" + esc(D.profile.role) + "</dd></div>" +
            "<div><dt>Based in</dt><dd>" + esc(D.profile.location) + "</dd></div>" +
            "<div><dt>Availability</dt><dd>" + esc(D.profile.availability) + "</dd></div>" +
            "<div><dt>Email</dt><dd><a href=\"mailto:" + esc(D.profile.email) + '">' + esc(D.profile.email) + "</a></dd></div>" +
          "</dl>" +
        "</aside>" +
      "</div>" +
      '<section class="section" style="margin-top:44px">' +
        '<div class="section-head"><div><p class="eyebrow">Journey</p><h2 class="h2" style="font-size:clamp(20px,2.2vw,26px)">Milestones</h2></div></div>' +
        '<div class="timeline">' +
          D.timeline.map(function (t) {
            return '<div class="tl-item reveal"><time>' + esc(t.time) + '</time><h3 class="h3">' + esc(t.title) + "</h3><p>" + esc(t.text) + "</p></div>";
          }).join("") +
        "</div>" +
      "</section>" +
      '<section class="section">' +
        '<div class="section-head"><div><p class="eyebrow">How I work</p><h2 class="h2" style="font-size:clamp(20px,2.2vw,26px)">Services</h2></div></div>' +
        '<div class="grid cols-2">' + D.services.map(svcCard).join("") + "</div>" +
      "</section>"
    );
  };

  pages.contact = function () {
    return (
      '<header class="page-head">' +
        '<p class="eyebrow">Contact</p>' +
        '<h1 class="h2">Let\'s talk</h1>' +
        '<p class="lede">Need a website, a Shopify store or an Android app? Send a short brief — what it is, who it is for and roughly when you need it. ' + esc(D.profile.responseTime) + ".</p>" +
      "</header>" +
      '<div class="contact-grid">' +
        '<div class="contact-card reveal">' +
          '<h3 class="h3">Direct</h3>' +
          '<p class="muted" style="margin:4px 0 0;font-size:13px">Fastest way to reach me.</p>' +
          '<div class="copy-row"><code>' + esc(D.profile.email) + "</code>" +
            '<button class="btn sm" id="copyEmail">Copy</button></div>' +
          '<div class="app-actions" style="margin-top:14px">' +
            '<a class="btn" href="mailto:' + esc(D.profile.email) + '?subject=Project%20enquiry">' + I.mail + " Send email</a>" +
            '<a class="btn" href="' + esc(D.profile.github) + '" target="_blank" rel="noopener">' + I.github + " GitHub</a>" +
          "</div>" +
          '<div class="side-card" style="margin-top:18px">' +
            '<span class="live-dot"></span><div><strong>' + esc(D.profile.availability) + "</strong><p>" + esc(D.profile.location) + " · Remote worldwide</p></div>" +
          "</div>" +
        "</div>" +
        '<div class="contact-card reveal" style="--i:1">' +
          '<h3 class="h3">Project brief</h3>' +
          '<p class="muted" style="margin:4px 0 0;font-size:13px">This opens your mail app with everything filled in.</p>' +
          '<form class="form" id="briefForm">' +
            '<div class="field"><label for="fName">Your name</label><input id="fName" name="name" required placeholder="Amit Sharma" /></div>' +
            '<div class="field"><label for="fType">What do you need?</label><input id="fType" name="type" placeholder="Shopify store / WordPress site / Android app" /></div>' +
            '<div class="field"><label for="fMsg">Short brief</label><textarea id="fMsg" name="message" required placeholder="A few lines about the project, timeline and budget range…"></textarea></div>' +
            '<button class="btn btn-primary" type="submit">Send brief ' + I.arrow + "</button>" +
            '<p class="form-note">No forms server, no tracking — it simply opens your email client.</p>' +
          "</form>" +
        "</div>" +
      "</div>"
    );
  };

  /* ----------------------------- interactions -------------------------- */
  var io = null;
  function observeReveals() {
    var nodes = view.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    nodes.forEach(function (n) { io.observe(n); });
  }

  function animateCounters() {
    // The markup already contains the final number, so search engines, link
    // previews and no-JS readers never see a half-counted value. The count-up
    // only runs when the card is actually on screen.
    view.querySelectorAll("[data-count]").forEach(function (node) {
      var target = Number(node.getAttribute("data-count")) || 0;
      var suffix = node.getAttribute("data-suffix") || "";
      if (mq("(prefers-reduced-motion: reduce)")) { node.textContent = target + suffix; return; }

      function run() {
        var start = performance.now();
        var dur = 950;
        node.textContent = "0" + suffix;
        function tick(now) {
          var t = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - t, 3);
          node.textContent = Math.round(target * eased) + suffix;
          if (t < 1) requestAnimationFrame(tick);
          else node.textContent = target + suffix;
        }
        requestAnimationFrame(tick);
      }

      if (!("IntersectionObserver" in window)) { node.textContent = target + suffix; return; }
      var once = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { once.disconnect(); run(); }
        });
      }, { threshold: 0.5 });
      once.observe(node);
    });
  }

  function initHeroSlider() {
    var slider = view.querySelector(".orb-slider");
    if (!slider) return;
    var slides = [].slice.call(slider.querySelectorAll(".orb-slide"));
    if (slides.length < 2) return;
    var dots = [].slice.call(view.querySelectorAll(".orb-dot"));
    var index = 0;
    var reduce = mq("(prefers-reduced-motion: reduce)");

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === index); });
    }
    function stop() { if (heroTimer) { clearInterval(heroTimer); heroTimer = null; } }
    function start() {
      stop();
      if (reduce) return;
      heroTimer = setInterval(function () { show(index + 1); }, 4200);
    }

    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        show(Number(d.getAttribute("data-slide")) || 0);
        start();
      });
    });
    var host = view.querySelector(".hero-visual");
    if (host) {
      host.addEventListener("mouseenter", stop);
      host.addEventListener("mouseleave", start);
      host.addEventListener("focusin", stop);
      host.addEventListener("focusout", start);
    }
    start();
  }

  function animateBars() {
    view.querySelectorAll(".bar i[data-score]").forEach(function (bar) {
      var score = Number(bar.getAttribute("data-score")) || 0;
      setTimeout(function () { bar.style.width = score + "%"; }, 150);
    });
  }

  function projectList() {
    var grid = document.getElementById("projGrid");
    if (!grid) return;
    var q = filters.q.trim().toLowerCase();
    var list = D.projects.filter(function (p) {
      var okCat = filters.cat === "all" || p.category === filters.cat;
      var hay = (p.title + " " + p.description + " " + p.tags.join(" ") + " " + (CATS[p.category] ? CATS[p.category].label : "")).toLowerCase();
      return okCat && (!q || hay.indexOf(q) !== -1);
    });
    grid.innerHTML = list.map(projectCard).join("");
    var empty = document.getElementById("projEmpty");
    if (empty) empty.hidden = list.length > 0;
    var chips = document.querySelectorAll("#filters .chip");
    chips.forEach(function (c) { c.classList.toggle("active", c.getAttribute("data-cat") === filters.cat); });
    observeReveals();
  }

  function wireProjects() {
    var bar = document.getElementById("filters");
    if (!bar) return;
    bar.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      filters.cat = chip.getAttribute("data-cat");
      projectList();
    });
    var input = document.getElementById("projSearch");
    if (input) {
      input.value = filters.q;
      input.addEventListener("input", function () {
        filters.q = input.value;
        projectList();
      });
    }
    projectList();
  }

  function wireContact() {
    var copy = document.getElementById("copyEmail");
    if (copy) {
      copy.addEventListener("click", function () {
        var email = D.profile.email;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(function () { toast("Email copied"); }, function () { toast(email); });
        } else {
          toast(email);
        }
      });
    }
    var form = document.getElementById("briefForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = (document.getElementById("fName").value || "").trim();
        var type = (document.getElementById("fType").value || "").trim();
        var msg = (document.getElementById("fMsg").value || "").trim();
        var subject = "Project enquiry" + (type ? " — " + type : "");
        var body = "Hi Amit,\n\n" + msg + "\n\n— " + name;
        window.location.href = "mailto:" + D.profile.email +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);
        toast("Opening your mail app…");
      });
    }
  }

  /* -------------------------------- router ----------------------------- */
  function currentRoute() {
    var raw = (location.hash || "").replace(/^#\/?/, "").split("?")[0].trim();
    return pages[raw] ? raw : "home";
  }

  function setActive(id) {
    nav.querySelectorAll(".nav-link").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === id);
      if (a.getAttribute("data-route") === id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.title = (id === "home" ? "Amit Valmiki — Web & App Developer" : ROUTES.filter(function (r) { return r.id === id; })[0].label + " — Amit Valmiki");
  }

  function render() {
    var id = currentRoute();
    if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
    view.innerHTML = pages[id]();
    view.classList.remove("enter");
    void view.offsetWidth;
    view.classList.add("enter");
    setActive(id);
    observeReveals();
    animateCounters();
    animateBars();
    if (id === "home") initHeroSlider();
    if (id === "projects") wireProjects();
    if (id === "contact") wireContact();
    closeNav();
  }

  function go(id) {
    if (currentRoute() === id) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    location.hash = "#/" + id;
  }

  window.addEventListener("hashchange", function () {
    render();
    window.scrollTo({ top: 0, behavior: "auto" });
  });

  /* ------------------------------ chrome ------------------------------- */
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem("max-theme"); } catch (e) {}
    var theme = saved || "dark";
    document.documentElement.setAttribute("data-theme", theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#07060B" : "#F5F3FB");
    [document.getElementById("themeBtn"), document.getElementById("themeBtnMobile")].forEach(function (btn) {
      if (!btn) return;
      btn.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("max-theme", next); } catch (e) {}
        if (meta) meta.setAttribute("content", next === "dark" ? "#07060B" : "#F5F3FB");
      });
    });
  }

  function initNav() {
    var menuBtn = document.getElementById("menuBtn");
    var scrim = document.getElementById("scrim");
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      scrim.hidden = !open;
    });
    scrim.addEventListener("click", closeNav);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }
  function closeNav() {
    document.body.classList.remove("nav-open");
    var menuBtn = document.getElementById("menuBtn");
    var scrim = document.getElementById("scrim");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    if (scrim) scrim.hidden = true;
  }

  function initSpotlight() {
    var spot = document.getElementById("spotlight");
    if (!spot || !mq("(hover: hover) and (pointer: fine)")) return;
    window.addEventListener("pointermove", function (e) {
      spot.classList.add("on");
      spot.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
    }, { passive: true });
  }

  function initScrollMeter() {
    var bar = document.getElementById("scrollbar");
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, p)) + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------------------- command palette ------------------------ */
  var palette, paletteInput, paletteList, paletteItems = [], paletteSel = 0;

  function buildPaletteItems() {
    var items = ROUTES.map(function (r) {
      return { label: r.label, hint: "Page", icon: r.icon, action: function () { go(r.id); } };
    });
    D.projects.forEach(function (p) {
      items.push({
        label: p.title,
        hint: (CATS[p.category] ? CATS[p.category].label : "Project") + (p.demo ? " · live" : " · source"),
        icon: "layers",
        action: function () {
          var target = p.demo || p.repo;
          if (target) window.open(target, "_blank", "noopener");
        },
      });
    });
    D.apps.forEach(function (a) {
      items.push({ label: a.name, hint: "App", icon: "phone", action: function () { go("apps"); } });
    });
    return items;
  }

  function drawPalette() {
    var q = paletteInput.value.trim().toLowerCase();
    var list = paletteItems.filter(function (it) {
      return !q || (it.label + " " + it.hint).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 9);
    paletteSel = 0;
    if (!list.length) {
      paletteList.innerHTML = '<div class="palette-empty">Nothing found — try “Shopify”, “app” or “contact”.</div>';
      return;
    }
    paletteList.innerHTML = list.map(function (it, i) {
      return '<button class="palette-item' + (i === 0 ? " sel" : "") + '" data-i="' + i + '">' +
        '<span class="pi-icon">' + (I[it.icon] || I.layers) + "</span>" +
        "<span><strong>" + esc(it.label) + "</strong><small>" + esc(it.hint) + "</small></span></button>";
    }).join("");
    paletteItems._current = list;
    paletteList.querySelectorAll(".palette-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var it = list[Number(btn.getAttribute("data-i"))];
        closePalette();
        it.action();
      });
    });
  }

  function openPalette() {
    palette.hidden = false;
    paletteInput.value = "";
    drawPalette();
    setTimeout(function () { paletteInput.focus(); }, 30);
  }
  function closePalette() { palette.hidden = true; }

  function initPalette() {
    palette = document.getElementById("palette");
    paletteInput = document.getElementById("paletteInput");
    paletteList = document.getElementById("paletteList");
    paletteItems = buildPaletteItems();
    var btn = document.getElementById("paletteBtn");
    if (btn) btn.addEventListener("click", openPalette);
    palette.addEventListener("click", function (e) { if (e.target === palette) closePalette(); });
    paletteInput.addEventListener("input", drawPalette);
    paletteInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closePalette(); return; }
      if (e.key === "Enter") {
        var list = paletteItems._current || [];
        var it = list[paletteSel] || list[0];
        if (it) { closePalette(); it.action(); }
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        paletteSel = Math.max(0, paletteSel + (e.key === "ArrowDown" ? 1 : -1));
        paletteList.querySelectorAll(".palette-item").forEach(function (n, i) {
          n.classList.toggle("sel", i === paletteSel);
        });
      }
    });
    document.addEventListener("keydown", function (e) {
      var mod = e.metaKey || e.ctrlKey;
      if (mod && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (palette.hidden) openPalette(); else closePalette();
      }
      if (e.key === "/" && document.activeElement === document.body) {
        e.preventDefault();
        openPalette();
      }
    });
  }

  function initCopyNotes() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".demo-note[data-copy]") : null;
      if (!btn) return;
      var text = btn.getAttribute("data-copy") || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast("Password copied"); }, function () { toast(text); });
      } else {
        toast(text);
      }
    });
  }

  /* -------------------------------- boot ------------------------------- */
  renderNav();
  initTheme();
  initNav();
  initSpotlight();
  initScrollMeter();
  initPalette();
  initCopyNotes();
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
  render();
})();
