/* SipApp: install prompt, offline support and daily ritual tracking. Loaded on every page. */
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
  var capable = ios || chrome || samsung || edge;   /* browsers that can install web apps */
  var FALL = encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome');
  var intent = 'intent://' + location.host + '/get/?install=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + FALL + ';end';
  W.SipCapable = capable; W.SipAndroid = android; W.SipOpenChrome = function () { location.href = intent; };

  /* 1. Offline engine */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    W.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  /* 2. Daily ritual: reading today's DailySip or opening your 2027 plan counts */
  var t = today(), R = get('sipapp.r', {});
  R[t] = R[t] || {};
  if (/^\/daily\/(?!quiz\/)[a-z0-9-]+\/?$/.test(path)) R[t].read = 1;
  if (/^\/2027\/?/.test(path)) R[t].goal = 1;
  var keys = Object.keys(R).sort(); if (keys.length > 60) keys.slice(0, keys.length - 60).forEach(function (k) { delete R[k]; });
  set('sipapp.r', R);
  var visits = get('sipapp.v', 0) + 1; set('sipapp.v', visits);

  /* 3. Install prompt */
  var deferred = null, shown = false;
  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; W.SipCanInstall = true; D.dispatchEvent(new Event('sipapp:installable')); schedule(); });
  W.addEventListener('appinstalled', function () { set('sipapp.installed', 1); hide(); try { W.gtag && gtag('event', 'sipapp_installed'); } catch (e) {} });

  var css = '.sipapp-pill{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:999px;background:#070B14;color:#fff;border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 40px -14px rgba(0,0,0,.6);font:800 14px/1 system-ui,-apple-system,"DM Sans",sans-serif;cursor:pointer;transform:translateY(140%);transition:transform .45s cubic-bezier(.2,.9,.3,1.2)}' +
    '.sipapp-pill.on{transform:none}.sipapp-pill img{width:34px;height:34px;border-radius:9px}.sipapp-pill small{display:block;font:600 11px system-ui,sans-serif;color:#9FB0C8;margin-top:3px}.sipapp-x{margin-left:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font:700 13px system-ui;cursor:pointer}' +
    '.sipapp-sheet{position:fixed;inset:0;z-index:2147483001;background:rgba(7,11,20,.55);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .25s}.sipapp-sheet.on{opacity:1}' +
    '.sipapp-card{width:min(520px,100%);background:#fff;color:#0B1220;border-radius:26px 26px 0 0;padding:22px 22px calc(22px + env(safe-area-inset-bottom));font:16px/1.55 system-ui,-apple-system,"DM Sans",sans-serif;transform:translateY(30px);transition:transform .3s}.sipapp-sheet.on .sipapp-card{transform:none}' +
    '.sipapp-card h3{font:600 26px/1.15 Fraunces,Georgia,serif;margin:10px 0 4px}.sipapp-card p{margin:0 0 12px;color:#4A5568}.sipapp-card ol{margin:6px 0 14px;padding-left:22px}.sipapp-card li{margin:7px 0}.sipapp-card .hd{display:flex;gap:14px;align-items:center}.sipapp-card .hd img{width:64px;height:64px;border-radius:16px}' +
    '.sipapp-card .bn{display:block;width:100%;border:0;border-radius:999px;padding:15px;font:800 16px system-ui,sans-serif;background:#070B14;color:#fff;cursor:pointer;margin-top:6px}.sipapp-card .bn.l{background:#F1F5F9;color:#0B1220}.sipapp-card .bar{height:4px;border-radius:4px;background:linear-gradient(90deg,#E11D74,#8B5CF6,#33BFB4,#4C7BE0,#10B981,#E0475F);margin:-4px 0 6px}' +
    '.sipapp-card ul.b{list-style:none;padding:0;margin:8px 0 14px}.sipapp-card ul.b li{padding-left:22px;position:relative}.sipapp-card ul.b li:before{content:"";position:absolute;left:4px;top:.62em;width:8px;height:8px;border-radius:50%;background:#8B5CF6}' +
    '.sipapp-ico{display:inline-block;vertical-align:-4px;width:20px;height:20px}' +
    '.sipapp-home{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147482999;width:46px;height:46px;border-radius:50%;background:#070B14;border:1px solid rgba(255,255,255,.18);display:grid;place-items:center;box-shadow:0 12px 30px -10px rgba(0,0,0,.6)}';
  function addCss() { if (D.getElementById('sipapp-css')) return; var s = D.createElement('style'); s.id = 'sipapp-css'; s.textContent = css; D.head.appendChild(s); }
  var SHARE = '<svg class="sipapp-ico" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  var PLUS = '<svg class="sipapp-ico" viewBox="0 0 24 24" fill="none" stroke="#0B1220" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var DOTS = '<svg class="sipapp-ico" viewBox="0 0 24 24" fill="#0B1220"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  var pill;
  function dismissed() { var d = get('sipapp.dismiss', 0); return d && (Date.now() - d) < 5 * 864e5; }
  function eligible() { return !standalone && !get('sipapp.installed', 0); }
  function showPill() {
    if (shown || !eligible() || dismissed() || path.indexOf('/app/') === 0 || path.indexOf('/get/') === 0) return; shown = true; addCss();
    pill = D.createElement('div'); pill.className = 'sipapp-pill'; pill.setAttribute('role', 'button'); pill.setAttribute('aria-label', 'Install SipApp');
    pill.innerHTML = '<img src="/img/app/icon-192.png" alt=""><span>Get SipApp<small>Free app, no app store</small></span><button class="sipapp-x" aria-label="Close">×</button>';
    D.body.appendChild(pill); requestAnimationFrame(function () { setTimeout(function () { pill.classList.add('on'); }, 30); });
    pill.addEventListener('click', function (e) { if (e.target.classList.contains('sipapp-x')) { e.stopPropagation(); set('sipapp.dismiss', Date.now()); hide(); return; } W.SipInstall(); });
  }
  function hide() { if (pill) { pill.classList.remove('on'); setTimeout(function () { pill && pill.remove(); pill = null; }, 500); } }
  function schedule() { if (!eligible()) return; setTimeout(showPill, visits > 1 ? 2500 : 9000); }

  function sheet(html) {
    addCss(); var s = D.createElement('div'); s.className = 'sipapp-sheet'; s.innerHTML = '<div class="sipapp-card" role="dialog" aria-modal="true" aria-label="Install SipApp">' + html + '<button class="bn l" data-close>Close</button></div>';
    D.body.appendChild(s); requestAnimationFrame(function () { s.classList.add('on'); });
    s.addEventListener('click', function (e) { if (e.target === s || e.target.hasAttribute('data-close')) { s.classList.remove('on'); setTimeout(function () { s.remove(); }, 250); } });
    return s;
  }
  var HEAD = '<div class="bar"></div><div class="hd"><img src="/img/app/icon-192.png" alt="SipApp icon"><div><h3>Get SipApp</h3><p style="margin:0">Free. No app store. No sign-up.</p></div></div>' +
    '<ul class="b"><li>DailySip news and the daily quiz, one tap away</li><li>Every SIPCONSULTS tool: life, study, business, leaders, nations</li><li>Your 2027 goals, streak and progress in one place</li><li>Opens fast and works even with poor network</li></ul>';
  W.SipInstall = function () {
    try { W.gtag && gtag('event', 'sipapp_install_click'); } catch (e) {}
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { set('sipapp.installed', 1); hide(); } deferred = null; }); return; }
    if (standalone) { location.href = '/app/'; return; }
    if (ios) { sheet(HEAD + '<p><b>On iPhone or iPad, in Safari:</b></p><ol><li>Tap the Share button ' + SHARE + ' at the bottom of the screen.</li><li>Scroll down and tap <b>Add to Home Screen</b> ' + PLUS + '.</li><li>Tap <b>Add</b>. SipApp appears next to your other apps.</li></ol>'); return; }
    if (android && (!capable || inApp)) {
      var ns = sheet(HEAD + '<a class="bn" href="' + intent + '" style="display:block;text-align:center;text-decoration:none">Install SipApp with Chrome</a><p style="margin:10px 0 0;font-size:14px">This browser cannot install apps, so we open this page in Chrome, where one more tap installs SipApp. No Chrome? The button takes you to get it free.</p><button class="bn l" id="sipappCopy" style="margin-top:10px">Copy the link instead</button>');
      ns.querySelector('#sipappCopy').onclick = function () { var b = this, L = location.origin + '/get/'; (navigator.clipboard ? navigator.clipboard.writeText(L) : Promise.reject()).then(function () { b.textContent = 'Copied. Paste it into Chrome.'; }).catch(function () { prompt('Copy this link and open it in Chrome', L); }); };
      return;
    }
    if (inApp) { sheet(HEAD + '<p><b>You are inside another app\'s browser.</b></p><ol><li>Tap the menu ' + DOTS + ' or the compass icon.</li><li>Choose <b>Open in Safari</b>.</li><li>Tap <b>Get SipApp</b> again and follow the steps.</li></ol>'); return; }
    var manual = '<p style="margin-top:10px"><b>Or do it from the menu:</b></p><ol><li>Tap the browser menu ' + DOTS + ' (top right).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Tap <b>Install</b>. SipApp appears next to your other apps.</li></ol>';
    // Chrome, Samsung Internet, Edge: wait for the browser to allow one-tap install
    var s = sheet(HEAD + '<button class="bn" id="sipappGo" disabled style="opacity:.55">Getting SipApp ready…</button><p id="sipappWait" style="margin:10px 0 0;font-size:14px;text-align:center">Keep this open for a few seconds.</p>' + manual);
    var btn = s.querySelector('#sipappGo'), waitP = s.querySelector('#sipappWait'), tries = 0;
    function ready() { btn.disabled = false; btn.style.opacity = 1; btn.textContent = 'Install SipApp now'; waitP.textContent = 'One tap, then Install.';
      btn.onclick = function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { set('sipapp.installed', 1); hide(); s.remove(); } deferred = null; }); }; }
    if (deferred) ready();
    else { var iv = setInterval(function () { tries++; if (deferred) { clearInterval(iv); ready(); } else if (tries > 75 || !D.body.contains(s)) { clearInterval(iv); if (D.body.contains(s)) { btn.style.display = 'none'; waitP.innerHTML = 'Use the menu steps below. It takes 10 seconds.'; } } }, 600); }
  };
  W.SipShare = function () {
    var data = { title: 'SipApp by SIPCONSULTS', text: 'DailySip news, the daily quiz and free tools for life, study and business. Get SipApp free:', url: location.origin + '/app/' };
    if (navigator.share) navigator.share(data).catch(function () {}); else W.open('https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url), '_blank');
  };

  function boot() {
    // iPhone and other browsers without an install event: offer the guide after a short while
    if (eligible()) schedule();
    // Inside the installed app: a home button on every page except the app home
    if (standalone && path.indexOf('/app/') !== 0) {
      addCss(); var h = D.createElement('a'); h.className = 'sipapp-home'; h.href = '/app/'; h.setAttribute('aria-label', 'SipApp home');
      h.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>';
      D.body.appendChild(h);
    }
    if (standalone) { try { W.gtag && gtag('event', 'sipapp_open'); } catch (e) {} }
    if (/[?&]install=1/.test(location.search) && eligible()) setTimeout(function () { W.SipInstall(); }, 700);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
