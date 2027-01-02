/* SipApp core: install prompt, plan transfer, offline support and daily ritual tracking. Loaded on every page. */
(function () {
  var W = window, D = document, LS;
  try { LS = W.localStorage; LS.setItem('sipapp.t', '1'); } catch (e) { LS = null; }
  function get(k, d) { try { var v = LS && LS.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function set(k, v) { try { LS && LS.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' }); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  var path = location.pathname;
  var standalone = (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) || W.navigator.standalone === true;
  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|TikTok|Twitter/i.test(ua);
  var android = /Android/i.test(ua);
  var samsung = /SamsungBrowser/.test(ua), edge = /EdgA?\//.test(ua);
  var chrome = /Chrome\/\d+/.test(ua) && !/Edg|OPR|Opera|SamsungBrowser|UCBrowser|MiuiBrowser|HeyTap|PHX|Phoenix|YaBrowser|Vivaldi|Brave|DuckDuckGo|SPIN|Spin|wv\)|Version\/\d/.test(ua);
  var capable = (ios && !/CriOS|FxiOS|EdgiOS/.test(ua)) || chrome || samsung || edge;   /* browsers that can install web apps */
  var on2027 = /^\/2027(\/|$)/.test(path), onFin = /^\/finance(\/|$)/.test(path);
  var APP = on2027 ? 'My 2027' : onFin ? 'SipFinance' : 'SipApp';
  var ICON = on2027 ? '/img/app/y27-192.png' : onFin ? '/img/app/fin-192.png' : '/img/app/icon-192.png';
  var TARGET = on2027 ? '/2027/install/' : onFin ? '/finance/' : '/get/';
  var FALL = encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome');
  var TOK = null;
  function intentURL() { return 'intent://' + location.host + TARGET + '?install=1' + (TOK ? '&plan=' + TOK : '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + FALL + ';end'; }
  function safariURL() { return 'x-safari-https://' + location.host + TARGET + '?install=1' + (TOK ? '#plan=' + TOK : ''); }
  function planLink() { return location.origin + '/2027/' + (TOK ? '#plan=' + TOK : ''); }
  W.SipCapable = capable; W.SipAndroid = android; W.SipOpenChrome = function () { location.href = intentURL(); };

  /* 1. Offline engine */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    W.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  /* 2. Daily ritual: reading today's DailySip or opening your 2027 plan counts */
  var t = today(), R = get('sipapp.r', {});
  R[t] = R[t] || {};
  if (/^\/daily\/(?!quiz\/)[a-z0-9-]+\/?$/.test(path)) R[t].read = 1;
  if (on2027) R[t].goal = 1;
  var keys = Object.keys(R).sort(); if (keys.length > 60) keys.slice(0, keys.length - 60).forEach(function (k) { delete R[k]; });
  set('sipapp.r', R);
  var visits = get('sipapp.v', 0) + 1; set('sipapp.v', visits);

  /* 3. Plan transfer: the 2027 plan travels inside a link, so it moves between browsers, apps and phones */
  var PK = 'sip2027.';
  function planObj() { var o = {}, n = 0; try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && k.indexOf(PK) === 0) { o[k.slice(PK.length)] = LS.getItem(k); n++; } } } catch (e) {} return n ? o : null; }
  function txt(v) { try { v = JSON.parse(v); } catch (e) {} return v; }
  function planInfo(o) {
    o = o || planObj(); if (!o) return null;
    var goals = [], word = txt(o.word || '""') || '', weeks = 0, letter = !!(o.letter && o.letter.length > 8);
    var g = txt(o.goals || '[]'); if (g && g.forEach) g.forEach(function (x) { if (!x) return; if (typeof x === 'string') { if (x.trim()) goals.push(x); return; } if (typeof x.goal === 'string' && x.goal.trim()) { goals.push(x.goal); return; } for (var k in x) { if (typeof x[k] === 'string' && x[k].trim().length > 2) { goals.push(x[k]); break; } } });
    var tr = txt(o.track || '{}'); if (tr && typeof tr === 'object') { var wk = {}; Object.keys(tr).forEach(function (k) { if (tr[k]) wk[String(k).split('-').pop()] = 1; }); weeks = Object.keys(wk).length; }
    if (typeof word !== 'string') word = '';
    if (!goals.length && !word && !weeks && !letter) return null;
    return { goals: goals, word: word, weeks: weeks, letter: letter };
  }
  function b64u(b) { var s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(x) { x = x.replace(/-/g, '+').replace(/_/g, '/'); while (x.length % 4) x += '='; var s = atob(x), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  function pack(o) {
    var bytes = new TextEncoder().encode(JSON.stringify(o));
    if (W.CompressionStream) { try { return new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer().then(function (a) { return 'z' + b64u(new Uint8Array(a)); }).catch(function () { return 'j' + b64u(bytes); }); } catch (e) {} }
    return Promise.resolve('j' + b64u(bytes));
  }
  function unpack(tk) {
    var b = unb64u(tk.slice(1));
    var p = tk[0] === 'z' ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (a) { return new Uint8Array(a); }) : Promise.resolve(b);
    return p.then(function (u) { return JSON.parse(new TextDecoder().decode(u)); });
  }
  function refreshToken() { var o = planObj(); if (!o || !planInfo(o)) { TOK = null; return Promise.resolve(null); } return pack(o).then(function (x) { TOK = x; try { D.dispatchEvent(new Event('sipplan:ready')); } catch (e) {} return x; }).catch(function () { return null; }); }
  function importToken(tk, quiet) {
    return unpack(tk).then(function (o) {
      if (!o || typeof o !== 'object') throw new Error('empty');
      var cur = planObj(), same = cur && JSON.stringify(cur) === JSON.stringify(o);
      if (same) return 'same';
      if (cur && planInfo(cur) && !quiet && !confirm('Load the 2027 plan from this link? It replaces the plan saved here.')) return 'kept';
      for (var k in o) { try { LS.setItem(PK + k, o[k]); } catch (e) {} }
      set('sipplan.moved', Date.now());
      return 'loaded';
    });
  }
  function readIncoming() {
    var m = /(?:^|[#&?])plan=([A-Za-z0-9_-]{8,})/.exec(location.hash) || /(?:^|[?&])plan=([A-Za-z0-9_-]{8,})/.exec(location.search);
    if (!m) return;
    var clean = location.pathname + location.search.replace(/([?&])plan=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash.replace(/#?plan=[^&]*&?/, '').replace(/^#$/, '');
    importToken(m[1]).then(function (r) {
      try { history.replaceState(null, '', clean); } catch (e) {}
      if (r === 'loaded') { try { sessionStorage.setItem('sipplan.toast', '1'); } catch (e) {} location.reload(); }
      else if (r === 'same') toast('Your 2027 plan is already here.');
    }).catch(function () { try { history.replaceState(null, '', clean); } catch (e) {} toast('That plan link could not be read. Try opening it in Chrome or Safari.'); });
  }
  W.SipPlan = { info: function () { return planInfo(); }, token: function () { return TOK; }, link: planLink, refresh: refreshToken, load: importToken };

  function toast(m, ms) {
    addCss(); var x = D.createElement('div'); x.className = 'sipapp-toast'; x.textContent = m; D.body.appendChild(x);
    setTimeout(function () { x.classList.add('on'); }, 20); setTimeout(function () { x.classList.remove('on'); setTimeout(function () { x.remove(); }, 400); }, ms || 3200);
  }
  function copy(text, btn, done) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { if (btn) btn.textContent = done || 'Copied'; })
      .catch(function () { prompt('Copy this link', text); });
  }

  /* 4. Install prompt */
  var css = '.sipapp-pill{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:999px;background:#070B14;color:#fff;border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 40px -14px rgba(0,0,0,.6);font:800 14px/1 system-ui,-apple-system,"DM Sans",sans-serif;cursor:pointer;transform:translateY(140%);transition:transform .45s cubic-bezier(.2,.9,.3,1.2)}' +
    '.sipapp-pill.on{transform:none}.sipapp-pill img{width:34px;height:34px;border-radius:9px}.sipapp-pill small{display:block;font:600 11px system-ui,sans-serif;color:#9FB0C8;margin-top:3px}.sipapp-x{margin-left:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font:700 13px system-ui;cursor:pointer}' +
    '.sipapp-sheet{position:fixed;inset:0;z-index:2147483001;background:rgba(7,11,20,.55);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .25s}.sipapp-sheet.on{opacity:1}' +
    '.sipapp-card{width:min(520px,100%);background:#fff;color:#0B1220;border-radius:26px 26px 0 0;padding:22px 22px calc(22px + env(safe-area-inset-bottom));font:16px/1.55 system-ui,-apple-system,"DM Sans",sans-serif;transform:translateY(30px);transition:transform .3s}.sipapp-sheet.on .sipapp-card{transform:none}' +
    '.sipapp-card h3{font:600 26px/1.15 Fraunces,Georgia,serif;margin:10px 0 4px}.sipapp-card p{margin:0 0 12px;color:#4A5568}.sipapp-card ol{margin:6px 0 14px;padding-left:22px}.sipapp-card li{margin:7px 0}.sipapp-card .hd{display:flex;gap:14px;align-items:center}.sipapp-card .hd img{width:64px;height:64px;border-radius:16px}' +
    '.sipapp-card .bn{display:block;width:100%;border:0;border-radius:999px;padding:15px;font:800 16px system-ui,sans-serif;background:#070B14;color:#fff;cursor:pointer;margin-top:6px}.sipapp-card .bn.l{background:#F1F5F9;color:#0B1220}.sipapp-card .bar{height:4px;border-radius:4px;background:linear-gradient(90deg,#E11D74,#8B5CF6,#33BFB4,#4C7BE0,#10B981,#E0475F);margin:-4px 0 6px}' +
    '.sipapp-card ul.b{list-style:none;padding:0;margin:8px 0 14px}.sipapp-card ul.b li{padding-left:22px;position:relative}.sipapp-card ul.b li:before{content:"";position:absolute;left:4px;top:.62em;width:8px;height:8px;border-radius:50%;background:#8B5CF6}' +
    '.sipapp-ico{display:inline-block;vertical-align:-4px;width:20px;height:20px}' +
    '.sipapp-home{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147482999;width:46px;height:46px;border-radius:50%;background:#070B14;border:1px solid rgba(255,255,255,.18);display:grid;place-items:center;box-shadow:0 12px 30px -10px rgba(0,0,0,.6)}';
  css += '.sipapp-toast{position:fixed;left:50%;top:calc(16px + env(safe-area-inset-top));transform:translate(-50%,-20px);opacity:0;z-index:2147483002;background:#fff;color:#0B1220;font:800 15px/1.35 system-ui,-apple-system,"DM Sans",sans-serif;padding:12px 18px;border-radius:999px;box-shadow:0 16px 40px -10px rgba(0,0,0,.5);transition:all .35s;max-width:92vw;text-align:center}.sipapp-toast.on{opacity:1;transform:translate(-50%,0)}' +
    '.sipapp-card .sum{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:#F6F1F8;border:1px solid #EADCEF;margin:4px 0 12px}.sipapp-card .sum b{display:block;font-size:15px}.sipapp-card .sum span{font-size:13.5px;color:#4A5568}' +
    '.sipapp-card .note{font-size:13.5px;color:#6B7280;margin:8px 0 0}.sipapp-card input{width:100%;font:600 15px system-ui,sans-serif;padding:13px 14px;border-radius:14px;border:1.5px solid #D9DEE7;margin-top:8px}' +
    '.sipapp-card .step0{display:flex;gap:10px;align-items:center;margin:6px 0 10px}.sipapp-card .step0 .bn{margin:0}';
  function addCss() { if (D.getElementById('sipapp-css')) return; var s = D.createElement('style'); s.id = 'sipapp-css'; s.textContent = css; D.head.appendChild(s); }
  var SHARE = '<svg class="sipapp-ico" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  var PLUS = '<svg class="sipapp-ico" viewBox="0 0 24 24" fill="none" stroke="#0B1220" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var DOTS = '<svg class="sipapp-ico" viewBox="0 0 24 24" fill="#0B1220"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  var COMPASS = '<svg class="sipapp-ico" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="#2563EB"/></svg>';
  var deferred = null, shown = false, pill;
  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; W.SipCanInstall = true; try { D.dispatchEvent(new Event('sipapp:installable')); } catch (x) {} schedule(); });
  W.addEventListener('appinstalled', function () { set('sipapp.installed', 1); hide(); try { W.gtag && gtag('event', on2027 ? 'my2027_installed' : onFin ? 'sipfinance_installed' : 'sipapp_installed'); } catch (e) {} });
  function dismissed() { var d = get('sipapp.dismiss', 0); return d && (Date.now() - d) < 5 * 864e5; }
  function eligible() { return !standalone && !get(on2027 ? 'sipapp.installed27' : onFin ? 'sipapp.installedFin' : 'sipapp.installed', 0); }
  function showPill() {
    if (shown || !eligible() || dismissed() || /^\/(app|get)\//.test(path) || /^\/2027\/install/.test(path)) return; shown = true; addCss();
    pill = D.createElement('div'); pill.className = 'sipapp-pill'; pill.setAttribute('role', 'button'); pill.setAttribute('aria-label', 'Install ' + APP);
    pill.innerHTML = '<img src="' + ICON + '" alt=""><span>' + (on2027 ? 'Put My 2027 on your phone' : onFin ? 'Add SipFinance to your phone' : 'Get SipApp') + '<small>' + (on2027 ? 'Your plan, one tap away' : onFin ? 'Analyse any stock in one tap' : 'Free app, no app store') + '</small></span><button class="sipapp-x" aria-label="Close">×</button>';
    D.body.appendChild(pill); requestAnimationFrame(function () { setTimeout(function () { pill.classList.add('on'); }, 30); });
    pill.addEventListener('click', function (e) { if (e.target.classList.contains('sipapp-x')) { e.stopPropagation(); set('sipapp.dismiss', Date.now()); hide(); return; } W.SipInstall(); });
  }
  function hide() { if (pill) { pill.classList.remove('on'); setTimeout(function () { pill && pill.remove(); pill = null; }, 500); } }
  function schedule() { if (!eligible()) return; setTimeout(showPill, visits > 1 ? 2500 : 9000); }
  function sheet(html) {
    addCss(); var s = D.createElement('div'); s.className = 'sipapp-sheet'; s.innerHTML = '<div class="sipapp-card" role="dialog" aria-modal="true" aria-label="Install ' + APP + '">' + html + '<button class="bn l" data-close>Close</button></div>';
    D.body.appendChild(s); requestAnimationFrame(function () { s.classList.add('on'); });
    s.addEventListener('click', function (e) { if (e.target === s || e.target.hasAttribute('data-close')) { s.classList.remove('on'); setTimeout(function () { s.remove(); }, 250); } });
    return s;
  }
  function head() {
    var p = on2027 && planInfo();
    var h = '<div class="bar"></div><div class="hd"><img src="' + ICON + '" alt="' + APP + ' icon"><div><h3>' + (on2027 ? 'Put My 2027 on your home screen' : onFin ? 'Put SipFinance on your home screen' : 'Get SipApp') + '</h3><p style="margin:0">Free. No app store. No sign-up.</p></div></div>';
    if (p) h += '<div class="sum"><img src="' + ICON + '" alt="" style="width:40px;height:40px;border-radius:10px"><div><b>Your plan comes with you</b><span>' + (p.word ? 'Word: ' + esc(p.word) + ' · ' : '') + p.goals.length + ' goal' + (p.goals.length === 1 ? '' : 's') + (p.weeks ? ' · ' + p.weeks + ' week' + (p.weeks === 1 ? '' : 's') + ' tracked' : '') + '</span></div></div>';
    else if (onFin) h += '<ul class="b"><li>Analyse any Nigerian, US or African stock in one tap</li><li>BUY, HOLD or SELL with plain reasons</li><li>Compare stocks, funds and Treasury bills</li></ul>';
    else if (on2027) h += '<ul class="b"><li>Your goals, weekly tracker and partner in one tap</li><li>A gentle weekly check-in so 2027 does not slip away</li><li>Works offline, uses almost no space</li></ul>';
    else h += '<ul class="b"><li>DailySip news and the daily quiz, one tap away</li><li>Every SIPCONSULTS tool: life, study, business, leaders, nations</li><li>Your 2027 goals, streak and progress in one place</li><li>Opens fast and works even with poor network</li></ul>';
    return h;
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  W.SipInstall = function () {
    try { W.gtag && gtag('event', on2027 ? 'my2027_install_click' : 'sipapp_install_click'); } catch (e) {}
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { set(on2027 ? 'sipapp.installed27' : onFin ? 'sipapp.installedFin' : 'sipapp.installed', 1); hide(); } deferred = null; }); return; }
    if (standalone) { location.href = on2027 ? '/2027/' : onFin ? '/finance/#check' : '/app/'; return; }
    refreshToken().then(function () { openGuide(); });
  };
  function openGuide() {
    var p = on2027 && planInfo();
    /* iPhone and iPad */
    if (ios) {
      var html = head();
      if (!capable) html += '<p><b>This browser cannot add apps to your home screen.</b> Open this page in Safari:</p><a class="bn" href="' + safariURL() + '" style="display:block;text-align:center;text-decoration:none">Open in Safari' + (p ? ' with my plan' : '') + '</a><p class="note">Nothing happens? Tap the menu and choose <b>Open in Safari</b>' + (p ? ', then paste your plan link there.' : '.') + '</p>';
      else {
        if (p) html += '<p style="margin:0 0 6px"><b>Step 1: copy your plan.</b> On iPhone the home-screen app keeps its own storage, so your plan moves in with this link.</p><div class="step0"><button class="bn" id="sipCopyPlan">Copy my plan</button></div>';
        html += '<p style="margin:10px 0 0"><b>' + (p ? 'Step 2: add it.' : 'In Safari:') + '</b></p><ol><li>Tap the Share button ' + SHARE + ' at the bottom (or top) of the screen.</li><li>Scroll down and tap <b>Add to Home Screen</b> ' + PLUS + ', then <b>Add</b>.</li>' + (p ? '<li>Open <b>My 2027</b> from your home screen and tap <b>Paste my plan</b>.</li>' : '') + '</ol>';
        html += '<p class="note">No "Add to Home Screen"? You are inside another app\'s browser (WhatsApp, Instagram). Tap the compass ' + COMPASS + ' or the menu and choose <b>Open in Safari</b>.</p>';
      }
      html += '<button class="bn l" id="sipCopyLink" style="margin-top:10px">' + (p ? 'Copy my plan link' : 'Copy the link') + '</button>';
      var s = sheet(html); wireCopy(s, p); return;
    }
    /* Android browsers that cannot install (SPIN, WhatsApp, Facebook, Opera Mini and others) */
    if (android && (!capable || inApp)) {
      var s2 = sheet(head() + '<a class="bn" href="' + intentURL() + '" style="display:block;text-align:center;text-decoration:none">Install ' + APP + ' with Chrome</a><p class="note">This browser cannot install apps. The button opens Chrome' + (p ? ' and carries your plan with you' : '') + ', where one more tap installs ' + APP + '. No Chrome? It takes you to get it free.</p><button class="bn l" id="sipCopyLink" style="margin-top:10px">' + (p ? 'Copy my plan link instead' : 'Copy the link instead') + '</button>');
      wireCopy(s2, p); return;
    }
    /* Chrome, Samsung Internet, Edge: wait for the browser to allow one-tap install */
    var manual = '<p style="margin-top:10px"><b>Or from the menu:</b></p><ol><li>Tap the browser menu ' + DOTS + ' (top right).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Tap <b>Install</b>. ' + APP + ' appears next to your other apps.</li></ol>';
    var s3 = sheet(head() + '<button class="bn" id="sipappGo" disabled style="opacity:.55">Getting ' + APP + ' ready…</button><p id="sipappWait" style="margin:10px 0 0;font-size:14px;text-align:center">Keep this open for a few seconds.</p>' + manual);
    var btn = s3.querySelector('#sipappGo'), waitP = s3.querySelector('#sipappWait'), tries = 0;
    function ready() { btn.disabled = false; btn.style.opacity = 1; btn.textContent = 'Install ' + APP + ' now'; waitP.textContent = 'One tap, then Install.';
      btn.onclick = function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { set(on2027 ? 'sipapp.installed27' : onFin ? 'sipapp.installedFin' : 'sipapp.installed', 1); hide(); s3.remove(); } deferred = null; }); }; }
    if (deferred) ready();
    else { var iv = setInterval(function () { tries++; if (deferred) { clearInterval(iv); ready(); } else if (tries > 75 || !D.body.contains(s3)) { clearInterval(iv); if (D.body.contains(s3)) { btn.style.display = 'none'; waitP.innerHTML = 'Use the menu steps below. It takes 10 seconds.'; } } }, 600); }
  }
  function wireCopy(s, p) {
    var a = s.querySelector('#sipCopyPlan'), b = s.querySelector('#sipCopyLink');
    if (a) a.onclick = function () { copy(planLink(), a, 'Plan copied. Now add it below.'); set('sipplan.copied', Date.now()); };
    if (b) b.onclick = function () { copy(p ? planLink() : location.origin + TARGET, b, p ? 'Copied. Paste it in Safari or Chrome.' : 'Copied'); };
  }
  W.SipShare = function () {
    var data = { title: 'SipApp by SIPCONSULTS', text: 'DailySip news, the daily quiz and free tools for life, study and business. Get SipApp free:', url: location.origin + '/app/' };
    if (navigator.share) navigator.share(data).catch(function () {}); else W.open('https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url), '_blank');
  };

  /* 5. Inside the My 2027 app with an empty plan (iPhone keeps app storage separate): bring the plan in */
  function restoreCard() {
    if (!on2027 || /install/.test(path) || planInfo() || get('sipplan.skip', 0) || !standalone) return;
    var s = sheet('<div class="bar"></div><div class="hd"><img src="/img/app/y27-192.png" alt=""><div><h3>Bring your plan in</h3><p style="margin:0">Made your plan in Safari or another browser? Bring it here in one tap.</p></div></div>' +
      '<button class="bn" id="sipPaste">Paste my plan</button><input id="sipPlanIn" placeholder="Or paste your plan link here" autocomplete="off"><button class="bn l" id="sipLoad" style="margin-top:8px">Load plan</button><button class="bn l" id="sipFresh" style="margin-top:8px">Start a new plan</button>');
    function load(v) { var m = /plan=([A-Za-z0-9_-]{8,})/.exec(v || ''); if (!m) { toast('No plan link found. Copy it again from Safari.'); return; } importToken(m[1], true).then(function () { try { sessionStorage.setItem('sipplan.toast', '1'); } catch (e) {} location.reload(); }).catch(function () { toast('That link could not be read.'); }); }
    s.querySelector('#sipPaste').onclick = function () { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(load).catch(function () { toast('Tap the box below, then Paste.'); s.querySelector('#sipPlanIn').focus(); }); else s.querySelector('#sipPlanIn').focus(); };
    s.querySelector('#sipLoad').onclick = function () { load(s.querySelector('#sipPlanIn').value); };
    s.querySelector('#sipFresh').onclick = function () { set('sipplan.skip', 1); s.remove(); };
  }

  /* 6. The plan box on the 2027 pages: install, save a backup link, send it to yourself */
  function planBox() {
    var box = D.getElementById('sipPlanBox'); if (!box) return;
    function draw() {
      var p = planInfo();
      var sum = box.querySelector('[data-sum]'); if (sum) sum.innerHTML = p ? ('<b>Your plan is saved on this phone.</b> ' + (p.word ? 'Word: <i>' + esc(p.word) + '</i> · ' : '') + p.goals.length + ' goal' + (p.goals.length === 1 ? '' : 's') + (p.weeks ? ' · ' + p.weeks + ' week' + (p.weeks === 1 ? '' : 's') + ' tracked' : '') + '.') : '<b>No plan on this phone yet.</b> Start below, or open your plan link if you made it somewhere else.';
      var ins = box.querySelector('[data-install]'); if (ins) { ins.style.display = standalone ? 'none' : ''; ins.onclick = function (e) { e.preventDefault(); W.SipInstall(); }; }
      var bk = box.querySelector('[data-backup]'), wa = box.querySelector('[data-wa]');
      [bk, wa].forEach(function (x) { if (x) x.style.display = p ? '' : 'none'; });
      if (bk) bk.onclick = function (e) { e.preventDefault(); refreshToken().then(function () { copy(planLink(), bk, 'Plan link copied. Keep it safe.'); }); };
      if (wa) wa.onclick = function (e) { e.preventDefault(); refreshToken().then(function () { W.open('https://wa.me/?text=' + encodeURIComponent('My 2027 plan backup. Open this link to bring my plan back on any phone: ' + planLink()), '_blank'); }); };
    }
    draw(); D.addEventListener('sipplan:ready', draw); setInterval(draw, 8000);
  }

  function boot() {
    readIncoming();
    try { if (sessionStorage.getItem('sipplan.toast')) { sessionStorage.removeItem('sipplan.toast'); setTimeout(function () { toast('Your 2027 plan is here. Welcome back.', 4200); }, 400); } } catch (e) {}
    refreshToken();
    if (eligible()) schedule();
    if (standalone && !/^\/(app|2027)\//.test(path)) {
      addCss(); var h = D.createElement('a'); h.className = 'sipapp-home'; h.href = '/app/'; h.setAttribute('aria-label', 'SipApp home');
      h.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>';
      D.body.appendChild(h);
    }
    if (standalone) { try { W.gtag && gtag('event', on2027 ? 'my2027_open' : 'sipapp_open'); } catch (e) {} }
    if (/[?&]install=1/.test(location.search) && eligible()) setTimeout(function () { W.SipInstall(); }, 900);
    setTimeout(restoreCard, 700);
    planBox();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
