/* Sale Weeks: rendert Hub und Kaufpfade aus window.SALE (offers.js). Kein Build, keine Abhängigkeiten. */
(function () {
  'use strict';
  var S = window.SALE, C = S.campaign;
  var body = document.body;
  var PAGE = body.getAttribute('data-page');
  var ROOT = body.getAttribute('data-root') || '';
  var FILE = location.protocol === 'file:';
  var params = new URLSearchParams(location.search);

  /* ---------- Zustand: Phase und Prüfmodus ---------- */
  var REVIEW = params.has('pruefen');
  function phaseByDate() {
    var now = Date.now();
    if (now < Date.parse(C.start)) return 'pre';
    if (now > Date.parse(C.end)) return 'post';
    return 'live';
  }
  var PHASE = params.get('phase') || (C.previewBar ? 'live' : phaseByDate());
  if (['pre', 'live', 'post'].indexOf(PHASE) < 0) PHASE = phaseByDate();
  var LIVE = PHASE === 'live';
  body.classList.add('phase-' + PHASE);
  if (REVIEW) body.classList.add('is-review');

  /* ---------- Kaufpfade ---------- */
  var PATHS = [
    { key: 'handys', path: 'handys/', label: 'Handy ohne Abo', short: 'Ohne Abo', icon: 'phone', text: 'Geräte zum Sofortpreis, auch gebraucht von jusit.' },
    { key: 'handy-mit-abo', path: 'handy-mit-abo/', label: 'Handy mit Abo', short: 'Mit Abo', icon: 'bundle', text: 'Neues Handy plus Abo, Gerät einmalig oder in Raten.' },
    { key: 'handyabos', path: 'handyabos/', label: 'Nur Abo', short: 'Nur Abo', icon: 'sim', text: 'Mobilabos für die Schweiz, Europa und Reisen.' },
    { key: 'internet-tv', path: 'internet-tv/', label: 'Internet & TV', short: 'Internet & TV', icon: 'tv', text: 'Internet für zu Hause, mit oder ohne TV.' },
    { key: 'zubehoer', path: 'zubehoer/', label: 'Zubehör', short: 'Zubehör', icon: 'audio', text: 'Audio, Smartwatches, Laden & Schutz, Apfelkiste.' }
  ];
  function href(path) { return ROOT + path + (FILE ? 'index.html' : ''); }
  function pathOf(key) { for (var i = 0; i < PATHS.length; i++) if (PATHS[i].key === key) return PATHS[i]; }

  /* ---------- Helfer ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function chf(n) {
    var p = Number(n).toFixed(2).split('.');
    var i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '’');
    return p[1] === '00' ? i + '.–' : i + '.' + p[1];
  }
  function pct(price, was) { return was ? Math.round((1 - price / was) * 100) : 0; }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function visible(list) {
    return list.filter(function (o) { return REVIEW || !o.pending; })
      .sort(function (a, b) { return (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0); });
  }

  var ICONS = {
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.5h3"/>',
    tablet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M11 18h2"/>',
    bundle: '<rect x="3" y="3" width="8.5" height="15" rx="1.8"/><path d="M15 7h6M18 4v6M14 15h7M14 19h7"/>',
    sim: '<path d="M7 2.5h7l4 4v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z"/><rect x="8.5" y="11" width="7" height="7" rx="1"/>',
    tv: '<rect x="2.5" y="4" width="19" height="12.5" rx="1.8"/><path d="M8 20.5h8M12 16.5v4"/>',
    audio: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.5"/>',
    watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6l.8-3.5h4.4L15 6M9 18l.8 3.5h4.4L15 18M12 9.5V12l1.8 1.2"/>',
    charge: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    home: '<path d="M3 11 12 3.5 21 11v9.5H3z"/><path d="M9.5 20.5v-6h5v6"/>',
    used: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4.5v4h-4"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    sell: '<path d="M3 12.5 11.5 4H20v8.5L11.5 21z"/><circle cx="15.5" cy="8.5" r="1.4"/>',
    rate: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'
  };
  function icon(name, cls) { return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>'; }

  /* ---------- Bausteine ---------- */
  function priceBlock(o, opt) {
    opt = opt || {};
    var unit = opt.unit ? '<span class="pr-unit">' + opt.unit + '</span>' : '';
    var from = (o.from || opt.from) ? '<span class="pr-from">ab</span> ' : (o.upTo ? '<span class="pr-from">bis</span> ' : '');
    var star = opt.star ? '<sup>*</sup>' : '';
    var showSale = LIVE && o.was;
    var p = '<div class="price">' +
      '<span class="pr-main"><span class="sr">Preis CHF </span>' + from + '<b>' + chf(o.price) + '</b>' + unit + star + '</span>';
    if (showSale) p += '<span class="pr-was"><span class="sr">statt </span><s>' + chf(o.was) + '</s></span>';
    return p + '</div>';
  }
  function pctTag(o) {
    if (!LIVE || !o.was) return '';
    return '<span class="tag-pct">-' + pct(o.price, o.was) + '%</span>';
  }
  function reviewNotes(o, extra) {
    if (!REVIEW) return '';
    var n = [];
    if (o.pending) n.push('<b>Nicht freigegeben:</b> ' + esc(o.pending));
    if (o.note) n.push(esc(o.note));
    if (!o.url && !extra) n.push('Ziel-URL fehlt');
    if (extra) n = n.concat(extra);
    if (o.src) n.push('Katalog ' + esc(o.src));
    return n.length ? '<div class="rv">' + n.join('<br>') + '</div>' : '';
  }
  function cta(o, label, intent, opt) {
    opt = opt || {};
    var url = o.url || opt.fallback || '#';
    var ext = opt.external;
    return '<a class="btn ' + (opt.cls || 'btn-primary') + '" href="' + esc(url) + '"' +
      (ext ? ' rel="noopener"' : '') +
      ' data-track="offer" data-intent="' + intent + '" data-offer="' + esc(o.id) + '"' + (ext ? ' data-external="1"' : '') + '>' +
      esc(label) + (ext ? icon('ext', 'ico-s') : '') + '</a>';
  }
  function soldOutBlock(o, pool, intent, pagePath) {
    if (!o.soldOut) return '';
    var alt = pool.filter(function (x) { return x !== o && !x.soldOut && !x.pending && (x.type === o.type || x.group === o.group); }).slice(0, 2);
    return '<div class="soldout"><b>Ausverkauft.</b> ' + (alt.length ? 'Ähnliche Sale-Angebote: ' + alt.map(function (a) {
      return '<a href="#' + a.id + '" data-track="replacement" data-intent="' + intent + '" data-offer="' + a.id + '">' + esc(a.brand ? a.brand + ' ' : '') + esc(a.name) + '</a>';
    }).join(', ') : '') + '</div>';
  }
  function cardClasses(o, more) {
    return 'card ' + (more || '') + (o.pending ? ' is-pending' : '') + (o.soldOut ? ' is-soldout' : '');
  }

  /* Gerät (ohne Abo / Zubehör / jusit) */
  function productCard(o, opt) {
    opt = opt || {};
    var used = opt.used;
    var vis = used ? 'used' : (o.type || o.group || 'box');
    if (vis === 'watch' || vis === 'audio' || vis === 'charge' || vis === 'home' || vis === 'phone' || vis === 'tablet' || vis === 'used') {} else vis = 'box';
    var badges = '';
    if (used) badges += '<span class="tag tag-used">Gebraucht · jusit</span>';
    if (!used && !o.was && LIVE) badges += '<span class="tag tag-plain">Regulärer Preis</span>';
    if (o.budget && !used) badges += '<span class="tag tag-plain">Unter CHF 400</span>';
    var flex = (o.flexrate && LIVE && !used) ? '<p class="meta">Auch mit FLEXRATE in Raten zahlbar</p>' : '';
    var label = o.soldOut ? 'Details ansehen' : (used ? 'Zum jusit-Bestand' : 'Zum Angebot');
    return '<article class="' + cardClasses(o, 'card-product' + (used ? ' card-used' : '')) + '" id="' + esc(o.id) + '">' +
      '<div class="visual v-' + vis + '">' + icon(used ? (o.type || 'phone') : vis) + pctTag(o) + '</div>' +
      '<div class="card-body">' +
      (badges ? '<div class="badges">' + badges + '</div>' : '') +
      '<p class="brand">' + esc(o.brand || '') + '</p>' +
      '<h3 class="name">' + esc(o.name) + '</h3>' +
      '<p class="spec">' + esc(o.spec || '') + '</p>' +
      priceBlock(o) + flex +
      soldOutBlock(o, opt.pool || [], opt.intent, opt.pagePath) +
      '<div class="card-cta">' + cta(o, label, opt.intent, { external: used && S.jusit.external && !!S.jusit.url, fallback: used ? S.jusit.url : null }) +
      (used && S.jusit.external ? '<p class="hint">Weiter zu jusit.ch</p>' : '') + '</div>' +
      reviewNotes(o, used && !S.jusit.url ? ['jusit-Ziel-URL fehlt'] : null) +
      '</div></article>';
  }

  /* Handy mit Abo */
  function bundleCard(b) {
    var p = S.plans[b.plan];
    var total = b.price + p.price * p.months;
    var rows =
      '<div class="bd-col"><h4>Gerät</h4>' +
        priceBlock(b, { star: true }) +
        '<p class="meta">einmalig oder in 24 Raten: erste Rate CHF ' + chf(b.firstRate) + ', danach 23 × CHF ' + chf(b.rate) + '. Zins- und gebührenfrei.</p>' +
      '</div>' +
      '<div class="bd-col"><h4>Abo ' + esc(p.provider + ' ' + p.name) + '</h4>' +
        priceBlock(p, { unit: '/Mt.', star: true }) +
        '<p class="meta">Aktionspreis für ' + p.months + ' Monate, danach CHF ' + chf(p.was) + '/Mt.</p>' +
      '</div>';
    var facts = '<ul class="facts">' +
      '<li>' + icon('check', 'ico-s') + (p.minTerm ? 'Mindestvertragsdauer ' + p.minTerm + ' Monate' : 'Rabatt gilt ' + p.months + ' Monate') + '</li>' +
      '<li>' + icon('check', 'ico-s') + 'Aktivierung ' + (p.activation.waived ? 'geschenkt (statt CHF ' + chf(p.activation.fee) + ')' : 'CHF ' + chf(p.activation.fee)) + '</li>' +
      (p.credit.withDevice ? '<li>' + icon('check', 'ico-s') + 'Im Shop: CHF 100.– Guthaben · Online: CHF 100.– Gutschein</li>' : '') +
      '</ul>';
    var details = '<details class="plan-details"><summary>Leistungen ' + esc(p.name) + '</summary>' +
      '<p><b>Schweiz:</b> ' + p.ch.map(esc).join(', ') + '</p><p><b>Ausland:</b> ' + p.abroad.map(esc).join(', ') + '</p></details>';
    return '<article class="' + cardClasses(b, 'card-bundle') + '" id="' + esc(b.id) + '" data-provider="' + esc(p.provider.toLowerCase()) + '" data-brand="' + esc(b.brand.toLowerCase()) + '">' +
      '<header class="bd-head"><div class="visual v-phone">' + icon('phone') + pctTag(b) + '</div><div>' +
        '<p class="brand">' + esc(b.brand) + '</p><h3 class="name">' + esc(b.name) + '</h3><p class="spec">' + esc(b.spec) + '</p>' +
        '<p class="with">mit <b>' + esc(p.provider + ' ' + p.name) + '</b></p></div></header>' +
      '<div class="bd-grid">' + rows + '</div>' + facts +
      (LIVE ? '<p class="total">Total über ' + p.months + ' Monate (Gerät + Abo): <b>CHF ' + chf(total) + '</b></p>' : '') +
      details +
      '<div class="card-cta">' + cta(b, 'Bundle konfigurieren', 'handy-mit-abo') +
      '<a class="btn btn-ghost" href="' + esc(S.services.shopFinderUrl || '#shops') + '" data-track="service" data-intent="handy-mit-abo" data-offer="shopfinder">Beratung im Shop</a></div>' +
      reviewNotes(b, !p.minTerm ? ['Mindestvertragsdauer fehlt in der Swisscom/Wingo-Fussnote'].concat(b.url ? [] : ['Ziel-URL fehlt']) : null) +
      '</article>';
  }

  /* Nur Abo */
  function simCard(o) {
    var row = function (k, v) { return '<div class="cmp-row"><dt>' + k + '</dt><dd>' + v + '</dd></div>'; };
    return '<article class="' + cardClasses(o, 'card-plan') + '" id="' + esc(o.id) + '" data-need="' + o.need.join(' ') + '">' +
      '<header class="pl-head"><span class="prov prov-' + esc(o.provider.toLowerCase()) + '">' + esc(o.provider) + '</span>' + pctTag(o) + '</header>' +
      '<h3 class="name">' + esc(o.name) + '</h3>' +
      priceBlock(o, { unit: '/Mt.', star: true }) +
      '<dl class="cmp">' +
        row('Daten & Anrufe Schweiz', esc(o.data) + ' / ' + esc(o.calls)) +
        row('Daten im Ausland', esc(o.roaming)) +
        row('Anrufe Ausland', esc(o.roamingCalls)) +
        row('Aktionsdauer', o.months + ' Monate, danach CHF ' + chf(o.was) + '/Mt.') +
        row('Mindestdauer', o.minTerm ? o.minTerm + ' Monate' : '–') +
        row('Aktivierung', o.activation.waived ? 'geschenkt (statt CHF ' + chf(o.activation.fee) + ')' : 'CHF ' + chf(o.activation.fee)) +
        (o.extra ? row('Extra', esc(o.extra)) : '') +
      '</dl>' +
      '<div class="card-cta">' + cta(o, 'Abo abschliessen', 'handyabos') + '</div>' +
      reviewNotes(o) + '</article>';
  }

  /* Internet & TV */
  function homeCard(o) {
    return '<article class="' + cardClasses(o, 'card-plan card-home') + '" id="' + esc(o.id) + '" data-kind="' + o.kind + '">' +
      '<header class="pl-head"><span class="prov prov-' + esc(o.provider.toLowerCase()) + '">' + esc(o.provider) + '</span>' +
      '<span class="tag tag-plain">' + (o.kind === 'tv' ? 'Internet + TV' : 'Nur Internet') + '</span>' + pctTag(o) + '</header>' +
      '<h3 class="name">' + esc(o.name) + '</h3>' +
      priceBlock(o, { unit: '/Mt.', star: true }) +
      '<ul class="facts">' + o.features.map(function (f) { return '<li>' + icon('check', 'ico-s') + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<dl class="cmp">' +
        '<div class="cmp-row"><dt>Aktionsdauer</dt><dd>' + o.months + ' Monate, danach CHF ' + chf(o.was) + '/Mt.</dd></div>' +
        '<div class="cmp-row"><dt>Aktivierung</dt><dd>' + (o.activation.waived ? 'geschenkt' + (o.activation.fee ? ' (statt CHF ' + chf(o.activation.fee) + ')' : '') : 'CHF ' + chf(o.activation.fee)) + '</dd></div>' +
        (o.extra ? '<div class="cmp-row"><dt>Extra</dt><dd>' + esc(o.extra) + '</dd></div>' : '') +
      '</dl>' +
      '<div class="card-cta">' + cta(o, 'Verfügbarkeit prüfen & abschliessen', 'internet-tv') +
      '<a class="btn btn-ghost" href="' + esc(S.services.shopFinderUrl || '#shops') + '" data-track="service" data-intent="internet-tv" data-offer="shopfinder">Beratung im Shop</a></div>' +
      reviewNotes(o) + '</article>';
  }

  /* Apfelkiste */
  function akCard(o) {
    return '<article class="' + cardClasses(o, 'card-mini') + '" id="' + esc(o.id) + '">' +
      '<div class="mini-top"><span class="tag tag-ak">Apfelkiste</span>' + pctTag(o) + '</div>' +
      '<h4 class="name">' + esc(o.name) + '</h4><p class="spec">' + esc(o.spec) + '</p>' +
      priceBlock(o) + cta(o, 'Ansehen', 'zubehoer', { cls: 'btn-link' }) + reviewNotes(o) + '</article>';
  }

  /* Vor Start / nach Ende: statt Sale-Karten */
  function phaseNotice(intent) {
    var p = pathOf(intent);
    if (PHASE === 'pre') {
      return '<div class="notice"><h3>Die Sale-Preise gelten vom ' + esc(C.label) + '.</h3>' +
        '<p>Bis dahin findest du unsere regulären Angebote' + (p ? ' für «' + esc(p.label) + '»' : '') + ' im Shop.</p>' +
        '<a class="btn btn-primary" href="' + esc(C.afterSaleLinks[0].href) + '" data-track="phase" data-intent="' + intent + '">Reguläre Angebote ansehen</a></div>';
    }
    return '<div class="notice"><h3>Die Sale Weeks sind vorbei.</h3><p>Danke fürs Vorbeischauen. Diese Aktionen laufen gerade:</p><p class="notice-links">' +
      C.afterSaleLinks.map(function (l) { return '<a class="btn btn-ghost" href="' + esc(l.href) + '" data-track="phase" data-intent="' + intent + '">' + esc(l.label) + '</a>'; }).join(' ') + '</p></div>';
  }
  function emptyState(msg, resetLabel) {
    return '<div class="empty"><p>' + msg + '</p>' + (resetLabel ? '<button type="button" class="btn btn-ghost" data-reset>' + resetLabel + '</button>' : '') + '</div>';
  }

  /* ---------- Rahmen: Kopf, Kaufpfad-Navigation, Fuss ---------- */
  function renderChrome() {
    var top = $('#top');
    if (top) {
      top.innerHTML =
        '<div class="wrap top-inner">' +
        '<a class="logo" href="' + href('') + '" data-track="nav" data-intent="hub" aria-label="mobilezone Sale Weeks, Übersicht"><span class="lg-a">mobile</span><span class="lg-b">zone</span></a>' +
        '<span class="top-campaign"><span class="pill-sale">SALE</span> ' + esc(C.label) + '</span>' +
        (PAGE !== 'hub' ? '<a class="top-all" href="' + href('') + '" data-track="nav" data-intent="hub">← Alle Sale-Angebote</a>' : '') +
        '</div>';
    }
    var nav = $('#pathnav');
    if (nav) {
      nav.innerHTML = '<div class="wrap"><ul>' +
        (PAGE !== 'hub' ? '<li><a href="' + href('') + '" data-track="nav" data-intent="hub">Alle Sale-Angebote</a></li>' : '') +
        PATHS.map(function (p) {
          return '<li><a href="' + href(p.path) + '"' + (p.key === PAGE ? ' aria-current="page"' : '') + ' data-track="nav" data-intent="' + p.key + '">' + icon(p.icon, 'ico-s') + esc(p.label) + '</a></li>';
        }).join('') + '</ul></div>';
    }
    var foot = $('#foot');
    if (foot) {
      foot.innerHTML = '<div class="wrap foot-inner">' +
        '<div><a class="logo logo-inv" href="' + href('') + '"><span class="lg-a">mobile</span><span class="lg-b">zone</span></a>' +
        '<p>Sale Weeks ' + esc(C.label) + '. In über 125 Shops und online.</p></div>' +
        '<ul class="foot-links">' + PATHS.map(function (p) { return '<li><a href="' + href(p.path) + '" data-track="nav" data-intent="' + p.key + '">' + esc(p.label) + '</a></li>'; }).join('') + '</ul>' +
        '<ul class="foot-links"><li><a href="' + esc(S.services.sellUrl) + '" data-track="service" data-offer="sell">Altes Handy verkaufen</a></li>' +
        '<li><a href="' + esc(S.services.flexrateUrl || '#flexrate') + '" data-track="service" data-offer="flexrate">FLEXRATE Ratenzahlung</a></li>' +
        '<li><a href="' + esc(S.services.shopFinderUrl || '#shops') + '" data-track="service" data-offer="shopfinder">Shop finden</a></li></ul>' +
        '</div>';
    }
  }

  function renderPreviewBar() {
    if (!C.previewBar) return;
    var bar = document.createElement('div');
    bar.className = 'preview-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Vorschau-Werkzeuge');
    function link(set) {
      var q = new URLSearchParams(location.search);
      Object.keys(set).forEach(function (k) { if (set[k] === null) q.delete(k); else q.set(k, set[k]); });
      var s = q.toString().replace(/pruefen=(&|$)/, 'pruefen$1');
      return location.pathname + (s ? '?' + s : '') + location.hash;
    }
    var phases = [['pre', 'Vor Start'], ['live', 'Aktion läuft'], ['post', 'Nach Ende']];
    bar.innerHTML = '<span class="pb-title">Vorschau</span>' +
      phases.map(function (p) { return '<a href="' + link({ phase: p[0] }) + '"' + (PHASE === p[0] ? ' aria-current="true"' : '') + '>' + p[1] + '</a>'; }).join('') +
      '<a class="pb-review" href="' + link({ pruefen: REVIEW ? null : '' }) + '"' + (REVIEW ? ' aria-current="true"' : '') + '>Prüfmodus ' + (REVIEW ? 'an' : 'aus') + '</a>';
    body.appendChild(bar);
  }

  /* ---------- Filter (per URL teilbar: ?filter=apple) ---------- */
  function setupFilters(groupEl, items, render) {
    var chips = $$('[data-f]', groupEl);
    var current = params.get('filter') || 'alle';
    if (!chips.some(function (c) { return c.getAttribute('data-f') === current; })) current = 'alle';
    function apply(f, push) {
      current = f;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-f') === f)); });
      render(f);
      if (push) {
        var q = new URLSearchParams(location.search);
        if (f === 'alle') q.delete('filter'); else q.set('filter', f);
        var s = q.toString().replace(/pruefen=(&|$)/, 'pruefen$1');
        history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
        track({ event: 'sale_filter', sale_intent: PAGE, filter: f });
      }
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.getAttribute('data-f'), true); }); });
    document.addEventListener('click', function (e) { if (e.target.closest('[data-reset]')) apply('alle', true); });
    apply(current, false);
    return function () { render(current); };
  }

  function fillTerms(keys) {
    var el = $('#terms');
    if (!el) return;
    var t = keys.map(function (k) { return S.terms[k]; }).filter(Boolean);
    if (!t.length) { el.hidden = true; return; }
    el.innerHTML = '<div class="wrap"><h2 class="h-small">Konditionen</h2>' + t.map(function (x) { return '<p>* ' + esc(x) + '</p>'; }).join('') + '</div>';
  }

  /* ---------- Seiten ---------- */
  var pages = {};

  pages.hub = function () {
    $('#intents').innerHTML = PATHS.map(function (p) {
      return '<li><a class="intent" href="' + href(p.path) + '" data-track="intent" data-intent="' + p.key + '">' +
        '<span class="intent-ico">' + icon(p.icon) + '</span><span class="intent-txt"><b>' + esc(p.label) + '</b><span>' + esc(p.text) + '</span></span>' + icon('arrow', 'ico-arr') + '</a></li>';
    }).join('');

    var deals = $('#deals');
    if (!LIVE) { deals.innerHTML = phaseNotice('hub'); }
    else {
      var all = {};
      S.devices.forEach(function (o) { all[o.id] = { o: o, k: 'handys', kind: 'Ohne Abo' }; });
      S.accessories.forEach(function (o) { all[o.id] = { o: o, k: 'zubehoer', kind: 'Zubehör' }; });
      S.bundles.forEach(function (o) { all[o.id] = { o: o, k: 'handy-mit-abo', kind: 'Mit Abo' }; });
      S.simOnly.forEach(function (o) { all[o.id] = { o: o, k: 'handyabos', kind: 'Nur Abo' }; });
      S.home.forEach(function (o) { all[o.id] = { o: o, k: 'internet-tv', kind: 'Internet & TV' }; });
      deals.innerHTML = S.topDeals.map(function (id) { return all[id]; }).filter(function (d) { return d && (REVIEW || (!d.o.pending && !d.o.soldOut)); }).map(function (d) {
        var o = d.o, title, sub, price, ico;
        if (d.k === 'handy-mit-abo') {
          var p = S.plans[o.plan];
          title = o.brand + ' ' + o.name; sub = 'mit ' + p.provider + ' ' + p.name + ' für CHF ' + chf(p.price) + '/Mt. (' + p.months + ' Mt.)';
          price = priceBlock(o, { star: true }); ico = 'bundle';
        } else if (d.k === 'handyabos' || d.k === 'internet-tv') {
          title = o.name; sub = o.provider + ' · Aktionspreis ' + o.months + ' Monate, danach CHF ' + chf(o.was) + '/Mt.';
          price = priceBlock(o, { unit: '/Mt.', star: true }); ico = d.k === 'handyabos' ? 'sim' : 'tv';
        } else {
          title = o.brand + ' ' + o.name; sub = o.spec + ' · ohne Abo';
          price = priceBlock(o); ico = o.type || o.group || 'phone';
        }
        var url = o.url || (href(pathOf(d.k).path) + '#' + o.id);
        return '<li><a class="' + cardClasses(o, 'deal') + '" href="' + esc(url) + '" data-track="topdeal" data-intent="' + d.k + '" data-offer="' + o.id + '">' +
          '<span class="deal-kind">' + esc(d.kind) + '</span>' +
          '<span class="visual v-' + ico + '">' + icon(ico) + pctTag(o) + '</span>' +
          '<span class="deal-body"><b class="name">' + esc(title) + '</b><span class="spec">' + esc(sub) + '</span>' + price + '</span>' +
          '<span class="deal-go">Zum Angebot ' + icon('arrow', 'ico-s') + '</span>' + reviewNotes(o) + '</a></li>';
      }).join('');
    }
    // jusit-Kachel
    var j = S.jusit.items.filter(function (x) { return !x.pending; });
    var minJ = Math.min.apply(null, j.map(function (x) { return x.price; }));
    $('#jusit-from').textContent = LIVE ? 'Gebrauchte iPhones, Galaxy und Tablets ab CHF ' + chf(minJ) : 'Gebrauchte iPhones, Galaxy und Tablets';
    // Apfelkiste-Kachel: Gutschein nur bis 17.01. und nur während der Aktion
    var v = S.apfelkiste.voucher;
    if (LIVE && (Date.now() <= Date.parse(v.until) || C.previewBar)) {
      $('#ak-voucher').innerHTML = '<b>CHF ' + v.value + '.– Rabatt</b> auf apfelkiste.ch ab CHF ' + v.min + '.– mit Code <code>' + v.code + '</code>, gültig bis 17.01.2027.*';
    } else { $('#ak-voucher').remove(); }
    $('#sell-ex').textContent = 'Zum Beispiel CHF ' + chf(S.sellExample.amount) + ' für ein ' + S.sellExample.device + ', ' + S.sellExample.spec + '.';
    fillTerms(LIVE ? ['devices', 'swisscom-blue-mobile-l', 'salt-europe-max', 'swisscom-blue-internet-tv-l'] : []);
    if (LIVE) $('#terms').insertAdjacentHTML('beforeend', '<div class="wrap"><p>* ' + esc(S.apfelkiste.voucher.terms) + '</p></div>');
  };

  pages.handys = function () {
    var grid = $('#grid');
    var pool = S.devices.concat(S.jusit.items);
    if (!LIVE) { grid.outerHTML = phaseNotice('handys'); $('#filters').hidden = true; fillTerms([]); return; }
    var preds = {
      alle: function () { return true; },
      apple: function (o) { return o.brand === 'Apple'; },
      samsung: function (o) { return o.brand === 'Samsung'; },
      google: function (o) { return o.brand === 'Google'; },
      budget: function (o) { return o.price <= 400; },
      tablets: function (o) { return o.type === 'tablet'; },
      gebraucht: function (o) { return o.used; }
    };
    var items = S.devices.map(function (o) { return o; }).concat(S.jusit.items.map(function (o) { o.used = true; return o; }));
    var onlyAvail = $('#only-avail');
    function render(f) {
      var list = visible(items).filter(preds[f] || preds.alle).filter(function (o) { return !(onlyAvail && onlyAvail.checked && o.soldOut); });
      var neu = list.filter(function (o) { return !o.used; }), used = list.filter(function (o) { return o.used; });
      var html = '';
      if (neu.length) html += '<div class="grid">' + neu.map(function (o) { return productCard(o, { intent: 'handys', pool: pool }); }).join('') + '</div>';
      if (used.length) html += '<h3 class="sub-h" id="gebraucht">' + icon('used', 'ico-s') + ' Gebraucht von jusit <span>Geprüft, wiederaufbereitet, in der Schweiz</span></h3>' +
        '<div class="grid">' + used.map(function (o) { return productCard(o, { intent: 'handys', used: true, pool: pool }); }).join('') + '</div>';
      grid.innerHTML = html || emptyState('In dieser Auswahl gibt es gerade keine Sale-Angebote.', 'Alle Geräte zeigen');
      $('#count').textContent = list.length + (list.length === 1 ? ' Angebot' : ' Angebote');
    }
    var rerender = setupFilters($('#filters'), items, render);
    if (onlyAvail) onlyAvail.addEventListener('change', rerender);
    fillTerms(['devices', 'jusit']);
  };

  pages['handy-mit-abo'] = function () {
    var grid = $('#grid');
    if (!LIVE) { grid.outerHTML = phaseNotice('handy-mit-abo'); $('#filters').hidden = true; fillTerms([]); return; }
    var items = S.bundles;
    function render(f) {
      var list = visible(items).filter(function (b) {
        if (f === 'alle') return true;
        return S.plans[b.plan].provider.toLowerCase() === f || b.brand.toLowerCase() === f;
      });
      grid.innerHTML = list.length ? '<div class="grid grid-wide">' + list.map(bundleCard).join('') + '</div>' : emptyState('Für diese Auswahl gibt es gerade kein freigegebenes Bundle.', 'Alle Bundles zeigen');
      $('#count').textContent = list.length + (list.length === 1 ? ' Bundle' : ' Bundles');
    }
    // Filter ohne freigegebene Angebote ausblenden (z.B. Wingo bis zur Korrektur)
    $$('[data-f]', $('#filters')).forEach(function (c) {
      var f = c.getAttribute('data-f');
      if (f !== 'alle' && !visible(items).some(function (b) { return S.plans[b.plan].provider.toLowerCase() === f || b.brand.toLowerCase() === f; })) c.hidden = true;
    });
    setupFilters($('#filters'), items, render);
    var used = {}; visible(items).forEach(function (b) { used[b.plan] = 1; });
    fillTerms(Object.keys(used));
  };

  pages.handyabos = function () {
    var grid = $('#grid');
    if (!LIVE) { grid.outerHTML = phaseNotice('handyabos'); $('#filters').hidden = true; fillTerms([]); return; }
    var items = S.simOnly;
    function render(f) {
      var list = visible(items).filter(function (o) { return f === 'alle' || o.need.indexOf(f) > -1; });
      grid.innerHTML = list.length ? '<div class="grid grid-plans">' + list.map(simCard).join('') + '</div>' : emptyState('Für diesen Bedarf gibt es gerade kein Sale-Abo. Alle Abos findest du im Abo-Vergleich.', 'Alle Sale-Abos zeigen');
      $('#count').textContent = list.length + (list.length === 1 ? ' Abo' : ' Abos');
    }
    setupFilters($('#filters'), items, render);
    fillTerms(visible(items).map(function (o) { return o.id; }));
  };

  pages['internet-tv'] = function () {
    var grid = $('#grid');
    if (!LIVE) { grid.outerHTML = phaseNotice('internet-tv'); $('#filters').hidden = true; fillTerms([]); return; }
    var items = S.home;
    function render(f) {
      var list = visible(items).filter(function (o) { return f === 'alle' || o.kind === f; });
      grid.innerHTML = list.length ? '<div class="grid grid-plans">' + list.map(homeCard).join('') + '</div>' :
        emptyState(f === 'internet' ? 'Aktuell gibt es kein Sale-Angebot nur für Internet. Das Kombiangebot mit TV ist oft kaum teurer, oder du vergleichst unsere regulären Internet-Abos.' : 'Keine Angebote in dieser Auswahl.', 'Alle Angebote zeigen');
      $('#count').textContent = list.length + (list.length === 1 ? ' Angebot' : ' Angebote');
    }
    setupFilters($('#filters'), items, render);
    fillTerms(visible(items).map(function (o) { return o.id; }));
  };

  pages.zubehoer = function () {
    var groups = [['audio', 'Audio'], ['watch', 'Smartwatches & Wearables'], ['charge', 'Laden, Schutz & Tracking'], ['home', 'Home & Entertainment']];
    var pool = S.accessories;
    groups.forEach(function (g) {
      var el = $('#g-' + g[0]);
      if (!el) return;
      if (!LIVE) { el.innerHTML = g[0] === 'audio' ? phaseNotice('zubehoer') : ''; return; }
      var list = visible(pool.filter(function (o) { return o.group === g[0]; }));
      el.innerHTML = list.length ? '<div class="grid">' + list.map(function (o) { return productCard(o, { intent: 'zubehoer', pool: pool }); }).join('') + '</div>' : emptyState('Gerade keine Angebote in dieser Kategorie.');
    });
    if (!LIVE) $$('.acc-sec:not(#audio)').forEach(function (s) { s.hidden = true; });
    // Apfelkiste: reguläres Neu-Sortiment, nach Themen statt unter Handy-Zubehör versteckt
    var themes = [['handy', 'Handy & Kabel'], ['licht', 'Licht & Wohnen'], ['haushalt', 'Haushalt, Tier & Auto'], ['kids', 'Kids & Kreativ']];
    $('#ak-themes').innerHTML = themes.map(function (t) {
      var list = visible(S.apfelkiste.items.filter(function (o) { return o.theme === t[0]; }));
      return '<section class="ak-theme" id="ak-' + t[0] + '"><h3 class="sub-h">' + esc(t[1]) + ' <span>' + list.length + ' Produkte</span></h3><div class="grid grid-mini">' + list.map(akCard).join('') + '</div></section>';
    }).join('');
    var v = S.apfelkiste.voucher, vEl = $('#ak-voucher');
    if (LIVE && (Date.now() <= Date.parse(v.until) || C.previewBar)) {
      vEl.innerHTML = '<div><p class="v-kicker">Nur auf apfelkiste.ch · bis 17. Januar 2027</p><p class="v-big">CHF ' + v.value + '.– Rabatt ab CHF ' + v.min + '.–</p>' +
        '<p>Code bei der Bestellung eingeben: <code>' + v.code + '</code></p><p class="meta">' + esc(v.terms) + '</p></div>' +
        '<a class="btn btn-ak" href="' + esc(S.apfelkiste.externalUrl) + '" rel="noopener" data-track="external" data-intent="zubehoer" data-offer="apfelkiste-voucher" data-external="1">Weiter zu apfelkiste.ch' + icon('ext', 'ico-s') + '</a>';
    } else vEl.remove();
    fillTerms(LIVE ? ['devices'] : []);
  };

  /* ---------- Tracking: Einstiegsquelle, Kaufpfad, Angebot ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(o) { o.entry_source = sessionStorage && safeGet('sale_src'); o.page_intent = PAGE; window.dataLayer.push(o); }
  function safeGet(k) { try { return sessionStorage.getItem(k) || 'direct'; } catch (e) { return 'direct'; } }
  try {
    var src = params.get('utm_source') || params.get('src');
    if (src) sessionStorage.setItem('sale_src', src + (params.get('utm_campaign') ? '/' + params.get('utm_campaign') : ''));
    else if (!sessionStorage.getItem('sale_src')) sessionStorage.setItem('sale_src', document.referrer ? new URL(document.referrer).hostname : 'direct');
  } catch (e) {}
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-track]');
    if (!a) return;
    track({
      event: a.getAttribute('data-external') ? 'sale_external_click' : 'sale_click',
      link_type: a.getAttribute('data-track'),
      sale_intent: a.getAttribute('data-intent') || PAGE,
      offer_id: a.getAttribute('data-offer') || null,
      destination: a.getAttribute('href')
    });
  });

  /* ---------- Start ---------- */
  renderChrome();
  if (pages[PAGE]) pages[PAGE]();
  $$('[data-phase-text]').forEach(function (el) {
    var t = { pre: 'Startet am 11. Januar 2027', live: 'Nur vom ' + C.label, post: 'Die Sale Weeks sind vorbei' }[PHASE];
    el.textContent = t;
  });
  if (C.catalogPdf) $$('[data-catalog]').forEach(function (el) { el.hidden = false; el.querySelector('a').href = C.catalogPdf; });
  renderPreviewBar();
  // Lokal geöffnet (file://): Ordner-Links auf index.html zeigen lassen.
  if (FILE) $$('a[href]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (/^(https?:|#|mailto:|tel:)/.test(h) || /index\.html/.test(h)) return;
    a.setAttribute('href', h.replace(/(^|\/)(\?|#|$)/, '$1index.html$2'));
  });
  track({ event: 'sale_view', sale_phase: PHASE });
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) { t.classList.add('is-target'); setTimeout(function () { t.scrollIntoView(); }, 0); } }
})();
